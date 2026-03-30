"""Expense tracking models - Splitwise-like group expense splitting"""
from sqlalchemy import Column, String, DateTime, Text, ForeignKey, Float, Date, Index, UniqueConstraint
from datetime import datetime
import uuid

from app.core.database import Base
from app.core.types import UUIDType


class Expense(Base):
    """A group expense — who paid what"""
    __tablename__ = "expenses"

    id = Column(UUIDType, primary_key=True, default=uuid.uuid4)
    group_id = Column(UUIDType, ForeignKey("groups.id", ondelete="CASCADE"), nullable=False, index=True)
    paid_by_user_id = Column(UUIDType, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    created_by_user_id = Column(UUIDType, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)

    title = Column(String(255), nullable=False)
    amount = Column(Float, nullable=False)
    currency = Column(String(3), default="USD", nullable=False)
    category = Column(String(50), default="other", nullable=False)
    split_type = Column(String(20), default="equal", nullable=False)
    date = Column(Date, nullable=True)
    notes = Column(Text, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    __table_args__ = (
        Index("idx_expense_group_date", "group_id", "date"),
    )


class ExpenseShare(Base):
    """Each person's share of an expense"""
    __tablename__ = "expense_shares"

    id = Column(UUIDType, primary_key=True, default=uuid.uuid4)
    expense_id = Column(UUIDType, ForeignKey("expenses.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(UUIDType, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    amount = Column(Float, nullable=False)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    __table_args__ = (
        UniqueConstraint("expense_id", "user_id", name="uq_expense_share"),
        Index("idx_share_expense", "expense_id"),
    )


class Settlement(Base):
    """Payment between members to settle debts"""
    __tablename__ = "settlements"

    id = Column(UUIDType, primary_key=True, default=uuid.uuid4)
    group_id = Column(UUIDType, ForeignKey("groups.id", ondelete="CASCADE"), nullable=False, index=True)
    from_user_id = Column(UUIDType, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    to_user_id = Column(UUIDType, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    amount = Column(Float, nullable=False)
    notes = Column(Text, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    __table_args__ = (
        Index("idx_settlement_group", "group_id", "created_at"),
    )
