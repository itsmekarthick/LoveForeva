"""Expenses API v2 — Splitwise-like group expense tracking"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_, and_
from uuid import UUID
from datetime import datetime, date
from collections import defaultdict
import logging

from app.core.database import get_db
from app.core.security import get_current_user_id
from app.core.authorization import get_user_group_membership
from app.models.group import GroupMember
from app.models.user import User
from app.models.expense import Expense, ExpenseShare, Settlement

logger = logging.getLogger(__name__)
router = APIRouter()


# ─── Helpers ───────────────────────────────────────────────────────────────────

async def _get_active_members(db, group_id):
    result = await db.execute(
        select(GroupMember.user_id, User.first_name, User.last_name)
        .join(User, User.id == GroupMember.user_id)
        .where(GroupMember.group_id == group_id, GroupMember.status == "active")
    )
    return {str(r[0]): f"{r[1]} {r[2]}" for r in result.all()}


async def _serialize_expense(db, expense):
    shares_result = await db.execute(
        select(ExpenseShare, User.first_name, User.last_name)
        .join(User, User.id == ExpenseShare.user_id)
        .where(ExpenseShare.expense_id == expense.id)
    )
    shares = [
        {
            "id": str(s.id), "user_id": str(s.user_id), "amount": s.amount,
            "user_first_name": fn, "user_last_name": ln,
        }
        for s, fn, ln in shares_result.all()
    ]

    payer_id = expense.paid_by_user_id
    payer_row = None
    if payer_id:
        payer = await db.execute(select(User.first_name, User.last_name).where(User.id == str(payer_id)))
        payer_row = payer.one_or_none()

    return {
        "id": str(expense.id),
        "group_id": str(expense.group_id),
        "paid_by_user_id": str(expense.paid_by_user_id) if expense.paid_by_user_id else None,
        "paid_by_first_name": payer_row[0] if payer_row else None,
        "paid_by_last_name": payer_row[1] if payer_row else None,
        "title": expense.title,
        "amount": expense.amount,
        "currency": expense.currency,
        "category": expense.category,
        "split_type": expense.split_type,
        "date": expense.date.isoformat() if expense.date else None,
        "notes": expense.notes,
        "shares": shares,
        "created_by_user_id": str(expense.created_by_user_id) if expense.created_by_user_id else None,
        "created_at": expense.created_at.isoformat(),
    }


# ─── Balances (must be before /{expense_id} to avoid capture) ─────────────────

@router.get("/{group_id}/expenses/balances")
async def get_balances(
    group_id: UUID,
    membership: GroupMember = Depends(get_user_group_membership),
    db: AsyncSession = Depends(get_db),
):
    """Calculate who owes whom — the core Splitwise feature."""
    members = await _get_active_members(db, group_id)

    # Fetch all expenses with shares
    expenses_result = await db.execute(
        select(Expense).where(Expense.group_id == group_id)
    )
    expenses = expenses_result.scalars().all()

    # Fetch all shares
    expense_ids = [e.id for e in expenses]
    shares_result = await db.execute(
        select(ExpenseShare).where(ExpenseShare.expense_id.in_(expense_ids))
    ) if expense_ids else None
    all_shares = shares_result.scalars().all() if shares_result else []

    # Build expense -> payer map
    expense_payer = {str(e.id): str(e.paid_by_user_id) for e in expenses}

    # Fetch settlements
    settlements_result = await db.execute(
        select(Settlement).where(Settlement.group_id == group_id)
    )
    settlements = settlements_result.scalars().all()

    # Calculate net balance per person
    # Positive = owed money (others owe you), Negative = you owe money
    net = defaultdict(float)
    total_spend = 0.0
    person_paid = defaultdict(float)
    person_owed = defaultdict(float)

    for expense in expenses:
        total_spend += expense.amount
        payer_id = str(expense.paid_by_user_id)
        person_paid[payer_id] += expense.amount

    for share in all_shares:
        uid = str(share.user_id)
        eid = str(share.expense_id)
        payer_id = expense_payer.get(eid)
        person_owed[uid] += share.amount

        if uid != payer_id:
            net[uid] -= share.amount   # this person owes
            net[payer_id] += share.amount  # payer is owed

    for s in settlements:
        net[str(s.from_user_id)] += s.amount   # paid off debt
        net[str(s.to_user_id)] -= s.amount     # received payment

    # Greedy simplification — minimize transactions
    debtors = []  # (amount_owed, user_id) — negative net
    creditors = []  # (amount_owed, user_id) — positive net

    for uid, balance in net.items():
        if balance < -0.01:
            debtors.append([abs(balance), uid])
        elif balance > 0.01:
            creditors.append([balance, uid])

    debtors.sort(reverse=True)
    creditors.sort(reverse=True)

    simplified_balances = []
    i, j = 0, 0
    while i < len(debtors) and j < len(creditors):
        debt_amt, debtor = debtors[i]
        credit_amt, creditor = creditors[j]
        settle_amt = round(min(debt_amt, credit_amt), 2)

        if settle_amt > 0.01:
            simplified_balances.append({
                "from_user_id": debtor,
                "from_name": members.get(debtor, "Unknown"),
                "to_user_id": creditor,
                "to_name": members.get(creditor, "Unknown"),
                "amount": settle_amt,
            })

        debtors[i][0] -= settle_amt
        creditors[j][0] -= settle_amt
        if debtors[i][0] < 0.01:
            i += 1
        if creditors[j][0] < 0.01:
            j += 1

    # Per-person summary
    per_person = []
    for uid, name in members.items():
        per_person.append({
            "user_id": uid,
            "name": name,
            "total_paid": round(person_paid.get(uid, 0), 2),
            "total_owed": round(person_owed.get(uid, 0), 2),
            "net_balance": round(net.get(uid, 0), 2),
        })

    return {
        "balances": simplified_balances,
        "total_group_spend": round(total_spend, 2),
        "per_person": per_person,
    }


# ─── Settlements (before /{expense_id}) ───────────────────────────────────────

@router.get("/{group_id}/expenses/settlements")
async def list_settlements(
    group_id: UUID,
    membership: GroupMember = Depends(get_user_group_membership),
    db: AsyncSession = Depends(get_db),
):
    """List settlement history."""
    result = await db.execute(
        select(Settlement, User.first_name, User.last_name)
        .join(User, User.id == Settlement.from_user_id)
        .where(Settlement.group_id == group_id)
        .order_by(Settlement.created_at.desc())
    )
    rows = result.all()

    settlements = []
    for s, from_fn, from_ln in rows:
        to_result = await db.execute(
            select(User.first_name, User.last_name).where(User.id == s.to_user_id)
        )
        to_row = to_result.one_or_none()
        settlements.append({
            "id": str(s.id),
            "group_id": str(s.group_id),
            "from_user_id": str(s.from_user_id),
            "from_first_name": from_fn,
            "from_last_name": from_ln,
            "to_user_id": str(s.to_user_id),
            "to_first_name": to_row[0] if to_row else None,
            "to_last_name": to_row[1] if to_row else None,
            "amount": s.amount,
            "notes": s.notes,
            "created_at": s.created_at.isoformat(),
        })
    return settlements


@router.post("/{group_id}/expenses/settlements", status_code=status.HTTP_201_CREATED)
async def create_settlement(
    group_id: UUID,
    request: dict,
    membership: GroupMember = Depends(get_user_group_membership),
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Record a settlement payment between members."""
    from_uid = request.get("from_user_id")
    to_uid = request.get("to_user_id")
    amount = request.get("amount")

    if not from_uid or not to_uid or not amount:
        raise HTTPException(status_code=400, detail="from_user_id, to_user_id, and amount are required")
    if str(from_uid) == str(to_uid):
        raise HTTPException(status_code=400, detail="Cannot settle with yourself")
    if amount <= 0:
        raise HTTPException(status_code=400, detail="Amount must be positive")

    settlement = Settlement(
        group_id=group_id,
        from_user_id=from_uid,
        to_user_id=to_uid,
        amount=amount,
        notes=request.get("notes"),
    )
    db.add(settlement)
    await db.commit()
    await db.refresh(settlement)

    return {"id": str(settlement.id), "amount": settlement.amount, "created_at": settlement.created_at.isoformat()}


# ─── Expenses CRUD ─────────────────────────────────────────────────────────────

@router.get("/{group_id}/expenses")
async def list_expenses(
    group_id: UUID,
    membership: GroupMember = Depends(get_user_group_membership),
    db: AsyncSession = Depends(get_db),
):
    """List all expenses for a group."""
    result = await db.execute(
        select(Expense)
        .where(Expense.group_id == group_id)
        .order_by(Expense.date.desc().nullslast(), Expense.created_at.desc())
    )
    expenses = result.scalars().all()
    return [await _serialize_expense(db, e) for e in expenses]


@router.post("/{group_id}/expenses", status_code=status.HTTP_201_CREATED)
async def create_expense(
    group_id: UUID,
    request: dict,
    membership: GroupMember = Depends(get_user_group_membership),
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Create an expense with automatic share calculation."""
    title = request.get("title")
    amount = request.get("amount")
    if not title or not amount or amount <= 0:
        raise HTTPException(status_code=400, detail="title and positive amount are required")

    split_type = request.get("split_type", "equal")
    paid_by = request.get("paid_by_user_id")
    if not paid_by:
        raise HTTPException(status_code=400, detail="paid_by_user_id is required")

    expense_date = None
    if request.get("date"):
        try:
            expense_date = date.fromisoformat(request["date"])
        except ValueError:
            expense_date = None

    expense = Expense(
        group_id=group_id,
        paid_by_user_id=paid_by,
        created_by_user_id=user_id,
        title=title,
        amount=amount,
        currency=request.get("currency", "USD"),
        category=request.get("category", "other"),
        split_type=split_type,
        date=expense_date,
        notes=request.get("notes"),
    )
    db.add(expense)
    await db.flush()

    # Compute shares
    shares_input = request.get("shares", [])

    if split_type == "equal":
        if shares_input:
            participant_ids = [s["user_id"] for s in shares_input]
        else:
            # Split among all active members
            members = await _get_active_members(db, group_id)
            participant_ids = list(members.keys())

        n = len(participant_ids)
        if n == 0:
            raise HTTPException(status_code=400, detail="No participants for split")

        per_person = round(amount / n, 2)
        remainder = round(amount - per_person * n, 2)

        for i, uid in enumerate(participant_ids):
            share_amt = per_person + (remainder if i == n - 1 else 0)
            db.add(ExpenseShare(expense_id=expense.id, user_id=uid, amount=share_amt))

    elif split_type == "exact":
        if not shares_input:
            raise HTTPException(status_code=400, detail="shares required for exact split")
        total = sum(s.get("amount", 0) for s in shares_input)
        if abs(total - amount) > 0.01:
            raise HTTPException(status_code=400, detail=f"Shares sum ({total}) doesn't match expense amount ({amount})")
        for s in shares_input:
            db.add(ExpenseShare(expense_id=expense.id, user_id=s["user_id"], amount=s["amount"]))

    elif split_type == "percentage":
        if not shares_input:
            raise HTTPException(status_code=400, detail="shares required for percentage split")
        total_pct = sum(s.get("percentage", 0) for s in shares_input)
        if abs(total_pct - 100) > 0.1:
            raise HTTPException(status_code=400, detail=f"Percentages sum to {total_pct}, not 100")
        for s in shares_input:
            share_amt = round(amount * s["percentage"] / 100, 2)
            db.add(ExpenseShare(expense_id=expense.id, user_id=s["user_id"], amount=share_amt))

    await db.commit()
    await db.refresh(expense)
    return await _serialize_expense(db, expense)


@router.delete("/{group_id}/expenses/{expense_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_expense(
    group_id: UUID,
    expense_id: UUID,
    membership: GroupMember = Depends(get_user_group_membership),
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Delete an expense. Only creator or admin/owner can delete."""
    result = await db.execute(
        select(Expense).where(Expense.id == expense_id, Expense.group_id == group_id)
    )
    expense = result.scalar_one_or_none()
    if not expense:
        raise HTTPException(status_code=404, detail="Expense not found")
    if str(expense.created_by_user_id) != user_id and membership.role not in ("admin", "owner"):
        raise HTTPException(status_code=403, detail="Not authorized to delete this expense")
    await db.delete(expense)
    await db.commit()
