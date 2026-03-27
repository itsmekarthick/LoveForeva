"""Proposal Planning API endpoints"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel
from typing import Optional, List
from sqlalchemy import select, or_

from app.core.database import get_db
from app.core.security import get_current_user_id
from app.models.couple import Couple
from app.models.proposal import Proposal

router = APIRouter()


class CreateProposalRequest(BaseModel):
    """Create proposal request"""
    title: str = "The Proposal"
    vision: Optional[str] = None
    proposal_type: Optional[str] = None  # public, private, surprise, adventure
    location_preference: Optional[str] = None
    budget: Optional[float] = None
    planned_proposal_date: Optional[str] = None  # ISO format

    class Config:
        json_schema_extra = {
            "example": {
                "title": "The Proposal",
                "vision": "A romantic surprise proposal",
                "proposal_type": "surprise",
                "location_preference": "beach",
                "budget": 5000,
                "planned_proposal_date": "2026-06-15"
            }
        }


class UpdateProposalProgressRequest(BaseModel):
    """Update proposal progress"""
    planning_stage: Optional[str] = None
    completion_percentage: Optional[float] = None
    she_said_yes: Optional[bool] = None

    class Config:
        json_schema_extra = {
            "example": {
                "planning_stage": "executing",
                "completion_percentage": 75.5,
                "she_said_yes": True
            }
        }


class ProposalResponse(BaseModel):
    """Proposal response"""
    id: str
    title: str
    planning_stage: str
    completion_percentage: float
    she_said_yes: Optional[bool]
    planned_proposal_date: Optional[str]
    budget: Optional[float]
    created_at: str

    class Config:
        json_schema_extra = {
            "example": {
                "id": "550e8400-e29b-41d4-a716-446655440000",
                "title": "The Proposal",
                "planning_stage": "planning",
                "completion_percentage": 50.0,
                "she_said_yes": None,
                "planned_proposal_date": "2026-06-15",
                "budget": 5000.0,
                "created_at": "2026-02-08T10:30:00"
            }
        }


@router.post("", status_code=status.HTTP_201_CREATED, response_model=ProposalResponse)
async def create_proposal(
    request: CreateProposalRequest,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """
    Start planning a proposal

    **Endpoint**: `POST /api/v1/proposals`

    Create a new proposal plan for your couple
    """
    try:
        # Get user's couple
        result = await db.execute(
            select(Couple).where(
                or_(Couple.user1_id == user_id, Couple.user2_id == user_id)
            )
        )
        couple = result.scalar_one_or_none()

        if not couple:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Couple not found. Please create a couple first."
            )

        # Convert date if provided
        from datetime import datetime
        planned_date = None
        if request.planned_proposal_date:
            planned_date = datetime.fromisoformat(request.planned_proposal_date)

        # Create proposal
        proposal = Proposal(
            couple_id=couple.id,
            planner_user_id=user_id,
            recipient_user_id=couple.user2_id if couple.user1_id == user_id else couple.user1_id,
            title=request.title,
            vision=request.vision,
            proposal_type=request.proposal_type,
            location_preference=request.location_preference,
            budget=request.budget,
            planned_proposal_date=planned_date,
            planning_stage="initial",
        )

        db.add(proposal)
        await db.commit()
        await db.refresh(proposal)

        return {
            "id": str(proposal.id),
            "title": proposal.title,
            "planning_stage": proposal.planning_stage,
            "completion_percentage": proposal.completion_percentage,
            "she_said_yes": proposal.she_said_yes,
            "planned_proposal_date": proposal.planned_proposal_date.isoformat() if proposal.planned_proposal_date else None,
            "budget": proposal.budget,
            "created_at": proposal.created_at.isoformat(),
        }

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )


@router.get("", response_model=Optional[ProposalResponse])
async def get_proposal(
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """
    Get proposal for current couple

    **Endpoint**: `GET /api/v1/proposals`
    """
    try:
        # Get user's couple
        result = await db.execute(
            select(Couple).where(
                or_(Couple.user1_id == user_id, Couple.user2_id == user_id)
            )
        )
        couple = result.scalar_one_or_none()

        if not couple:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Couple not found"
            )

        # Get proposal
        proposal_result = await db.execute(
            select(Proposal).where(Proposal.couple_id == couple.id).order_by(Proposal.created_at.desc())
        )
        proposal = proposal_result.scalar_one_or_none()

        if not proposal:
            return None

        return {
            "id": str(proposal.id),
            "title": proposal.title,
            "planning_stage": proposal.planning_stage,
            "completion_percentage": proposal.completion_percentage,
            "she_said_yes": proposal.she_said_yes,
            "planned_proposal_date": proposal.planned_proposal_date.isoformat() if proposal.planned_proposal_date else None,
            "budget": proposal.budget,
            "created_at": proposal.created_at.isoformat(),
        }

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )


@router.put("/{proposal_id}", response_model=ProposalResponse)
async def update_proposal(
    proposal_id: str,
    request: UpdateProposalProgressRequest,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """
    Update proposal progress

    **Endpoint**: `PUT /api/v1/proposals/{proposal_id}`

    Update planning stage, completion %, or outcome
    """
    try:
        result = await db.execute(
            select(Proposal).where(Proposal.id == proposal_id)
        )
        proposal = result.scalar_one_or_none()

        if not proposal:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Proposal not found"
            )

        # Update fields
        if request.planning_stage:
            proposal.planning_stage = request.planning_stage
        if request.completion_percentage is not None:
            proposal.completion_percentage = request.completion_percentage
        if request.she_said_yes is not None:
            proposal.she_said_yes = request.she_said_yes
            if request.she_said_yes:
                from datetime import datetime
                proposal.said_yes_date = datetime.utcnow()
                proposal.planning_stage = "completed"

        db.add(proposal)
        await db.commit()
        await db.refresh(proposal)

        return {
            "id": str(proposal.id),
            "title": proposal.title,
            "planning_stage": proposal.planning_stage,
            "completion_percentage": proposal.completion_percentage,
            "she_said_yes": proposal.she_said_yes,
            "planned_proposal_date": proposal.planned_proposal_date.isoformat() if proposal.planned_proposal_date else None,
            "budget": proposal.budget,
            "created_at": proposal.created_at.isoformat(),
        }

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )


@router.post("/{proposal_id}/checklist", response_model=dict)
async def add_checklist_item(
    proposal_id: str,
    request: dict,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """
    Add a checklist item to proposal

    **Endpoint**: `POST /api/v1/proposals/{proposal_id}/checklist`
    """
    try:
        import uuid as uuid_module

        result = await db.execute(select(Proposal).where(Proposal.id == proposal_id))
        proposal = result.scalar_one_or_none()

        if not proposal:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Proposal not found")

        items = list(proposal.checklist_items or [])
        new_item = {
            "id": str(uuid_module.uuid4()),
            "title": request.get("title", ""),
            "completed": False,
            "category": request.get("category", "general"),
            "importance": request.get("importance", "medium"),
        }
        items.append(new_item)
        proposal.checklist_items = items

        completed = sum(1 for i in items if i.get("completed"))
        proposal.completion_percentage = round((completed / len(items)) * 100) if items else 0

        db.add(proposal)
        await db.commit()
        await db.refresh(proposal)

        return {
            "checklist_items": proposal.checklist_items,
            "completion_percentage": proposal.completion_percentage,
        }

    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.patch("/{proposal_id}/checklist/{item_id}", response_model=dict)
async def toggle_checklist_item(
    proposal_id: str,
    item_id: str,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """
    Toggle a checklist item's completed state

    **Endpoint**: `PATCH /api/v1/proposals/{proposal_id}/checklist/{item_id}`
    """
    try:
        result = await db.execute(select(Proposal).where(Proposal.id == proposal_id))
        proposal = result.scalar_one_or_none()

        if not proposal:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Proposal not found")

        items = list(proposal.checklist_items or [])
        for item in items:
            if item.get("id") == item_id:
                item["completed"] = not item.get("completed", False)
                break

        proposal.checklist_items = items
        completed = sum(1 for i in items if i.get("completed"))
        proposal.completion_percentage = round((completed / len(items)) * 100) if items else 0

        db.add(proposal)
        await db.commit()
        await db.refresh(proposal)

        return {
            "checklist_items": proposal.checklist_items,
            "completion_percentage": proposal.completion_percentage,
        }

    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.delete("/{proposal_id}/checklist/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_checklist_item(
    proposal_id: str,
    item_id: str,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """
    Delete a checklist item

    **Endpoint**: `DELETE /api/v1/proposals/{proposal_id}/checklist/{item_id}`
    """
    try:
        result = await db.execute(select(Proposal).where(Proposal.id == proposal_id))
        proposal = result.scalar_one_or_none()

        if not proposal:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Proposal not found")

        items = [i for i in (proposal.checklist_items or []) if i.get("id") != item_id]
        proposal.checklist_items = items
        completed = sum(1 for i in items if i.get("completed"))
        proposal.completion_percentage = round((completed / len(items)) * 100) if items else 0

        db.add(proposal)
        await db.commit()
        return None

    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.get("/checklist/{proposal_id}", response_model=List[dict])
async def get_proposal_checklist(
    proposal_id: str,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """
    Get proposal planning checklist

    **Endpoint**: `GET /api/v1/proposals/{proposal_id}/checklist`
    """
    try:
        result = await db.execute(
            select(Proposal).where(Proposal.id == proposal_id)
        )
        proposal = result.scalar_one_or_none()

        if not proposal:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Proposal not found"
            )

        return proposal.checklist_items or []

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )
