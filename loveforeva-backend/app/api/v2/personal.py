"""Personal API v2 endpoints - solo features without requiring a group"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from uuid import UUID
from datetime import datetime
import logging

from app.core.database import get_db
from app.core.security import get_current_user_id
from app.models.itinerary import Itinerary, ItineraryDay, ItineraryActivity
from app.models.album import GroupAlbum, AlbumPhoto
from app.models.gift import Gift
from app.models.milestone import Milestone

logger = logging.getLogger(__name__)
router = APIRouter()


# ─── Personal Itineraries ─────────────────────────────────────────────────────

@router.get("/itineraries")
async def list_personal_itineraries(
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """List user's personal itineraries (not tied to any group)."""
    result = await db.execute(
        select(Itinerary)
        .where(Itinerary.group_id.is_(None), Itinerary.created_by_user_id == user_id)
        .order_by(Itinerary.created_at.desc())
    )
    itineraries = result.scalars().all()
    return [
        {
            "id": str(i.id),
            "title": i.title,
            "description": i.description,
            "category": i.category,
            "itinerary_type": i.itinerary_type,
            "estimated_cost": i.estimated_cost,
            "location": i.location,
            "start_date": i.start_date.isoformat() if i.start_date else None,
            "end_date": i.end_date.isoformat() if i.end_date else None,
            "status": i.status,
            "is_ai_generated": i.is_ai_generated,
            "created_at": i.created_at.isoformat(),
        }
        for i in itineraries
    ]


@router.post("/itineraries", status_code=status.HTTP_201_CREATED)
async def create_personal_itinerary(
    request: dict,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Create a personal itinerary (no group)."""
    itinerary = Itinerary(
        group_id=None,
        created_by_user_id=user_id,
        title=request["title"],
        description=request.get("description"),
        category=request.get("category", "custom"),
        itinerary_type=request.get("itinerary_type", "single_day"),
        budget_min=request.get("budget_min"),
        budget_max=request.get("budget_max"),
        estimated_cost=request.get("estimated_cost"),
        location=request.get("location"),
        start_date=request.get("start_date"),
        end_date=request.get("end_date"),
        duration_minutes=request.get("duration_minutes"),
        tags=request.get("tags", []),
        what_to_bring=request.get("what_to_bring", []),
        tips=request.get("tips"),
    )
    db.add(itinerary)
    await db.flush()

    for d in request.get("days", []):
        day = ItineraryDay(
            itinerary_id=itinerary.id,
            day_number=d["day_number"],
            date=d.get("date"),
            title=d.get("title"),
            notes=d.get("notes"),
        )
        db.add(day)
        await db.flush()

        for a in d.get("activities", []):
            activity = ItineraryActivity(
                itinerary_id=itinerary.id,
                day_id=day.id,
                step_number=a.get("step_number", 1),
                time=a.get("time"),
                activity=a["activity"],
                description=a.get("description"),
                location=a.get("location"),
                estimated_cost=a.get("estimated_cost"),
                duration_minutes=a.get("duration_minutes"),
            )
            db.add(activity)

    await db.commit()
    await db.refresh(itinerary)
    return {"id": str(itinerary.id), "title": itinerary.title, "status": itinerary.status}


@router.get("/itineraries/{itinerary_id}")
async def get_personal_itinerary(
    itinerary_id: UUID,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Get a personal itinerary with days and activities."""
    result = await db.execute(
        select(Itinerary).where(
            Itinerary.id == itinerary_id,
            Itinerary.group_id.is_(None),
            Itinerary.created_by_user_id == user_id,
        )
    )
    itinerary = result.scalar_one_or_none()
    if not itinerary:
        raise HTTPException(status_code=404, detail="Itinerary not found")

    days_result = await db.execute(
        select(ItineraryDay).where(ItineraryDay.itinerary_id == itinerary_id).order_by(ItineraryDay.day_number)
    )
    days = days_result.scalars().all()

    acts_result = await db.execute(
        select(ItineraryActivity).where(ItineraryActivity.itinerary_id == itinerary_id).order_by(ItineraryActivity.step_number)
    )
    activities = acts_result.scalars().all()

    days_map = {}
    for d in days:
        days_map[str(d.id)] = {
            "id": str(d.id),
            "day_number": d.day_number,
            "date": d.date.isoformat() if d.date else None,
            "title": d.title,
            "notes": d.notes,
            "activities": [],
        }

    for a in activities:
        day_key = str(a.day_id) if a.day_id else None
        act = {
            "id": str(a.id),
            "step_number": a.step_number,
            "time": a.time,
            "activity": a.activity,
            "description": a.description,
            "location": a.location,
            "estimated_cost": a.estimated_cost,
            "duration_minutes": a.duration_minutes,
        }
        if day_key and day_key in days_map:
            days_map[day_key]["activities"].append(act)

    return {
        "id": str(itinerary.id),
        "title": itinerary.title,
        "description": itinerary.description,
        "category": itinerary.category,
        "itinerary_type": itinerary.itinerary_type,
        "budget_min": itinerary.budget_min,
        "budget_max": itinerary.budget_max,
        "estimated_cost": itinerary.estimated_cost,
        "location": itinerary.location,
        "start_date": itinerary.start_date.isoformat() if itinerary.start_date else None,
        "end_date": itinerary.end_date.isoformat() if itinerary.end_date else None,
        "status": itinerary.status,
        "is_ai_generated": itinerary.is_ai_generated,
        "tags": itinerary.tags,
        "what_to_bring": itinerary.what_to_bring,
        "tips": itinerary.tips,
        "days": list(days_map.values()),
        "created_at": itinerary.created_at.isoformat(),
    }


@router.delete("/itineraries/{itinerary_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_personal_itinerary(
    itinerary_id: UUID,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Delete a personal itinerary."""
    result = await db.execute(
        select(Itinerary).where(
            Itinerary.id == itinerary_id,
            Itinerary.group_id.is_(None),
            Itinerary.created_by_user_id == user_id,
        )
    )
    itinerary = result.scalar_one_or_none()
    if not itinerary:
        raise HTTPException(status_code=404, detail="Itinerary not found")
    await db.delete(itinerary)
    await db.commit()


@router.post("/itineraries/generate")
async def generate_personal_itinerary(
    request: dict,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Generate AI-powered itinerary suggestions for a solo user."""
    try:
        from app.services.itinerary_service import ItineraryService
        ideas = await ItineraryService.generate_itinerary(
            db=db,
            group=None,
            budget_min=request.get("budget_min"),
            budget_max=request.get("budget_max"),
            category=request.get("category"),
            location=request.get("location"),
            duration_days=request.get("duration_days", 1),
            preferences=request.get("preferences"),
        )
        return {"ideas": ideas}
    except Exception as e:
        logger.error(f"AI personal itinerary generation failed: {e}")
        raise HTTPException(status_code=500, detail="Failed to generate itinerary")


# ─── Personal Albums ───────────────────────────────────────────────────────────

@router.get("/albums")
async def list_personal_albums(
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """List user's personal albums."""
    result = await db.execute(
        select(GroupAlbum)
        .where(GroupAlbum.group_id.is_(None), GroupAlbum.created_by_user_id == user_id)
        .order_by(GroupAlbum.created_at.desc())
    )
    albums = result.scalars().all()
    return [
        {
            "id": str(a.id),
            "title": a.title,
            "description": a.description,
            "cover_image_url": a.cover_image_url,
            "album_type": a.album_type,
            "photo_count": a.photo_count,
            "created_at": a.created_at.isoformat(),
        }
        for a in albums
    ]


@router.post("/albums", status_code=status.HTTP_201_CREATED)
async def create_personal_album(
    request: dict,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Create a personal album."""
    album = GroupAlbum(
        group_id=None,
        created_by_user_id=user_id,
        title=request["title"],
        description=request.get("description"),
        album_type=request.get("album_type", "general"),
    )
    db.add(album)
    await db.commit()
    await db.refresh(album)
    return {"id": str(album.id), "title": album.title}


@router.get("/albums/{album_id}")
async def get_personal_album(
    album_id: UUID,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Get personal album with photos."""
    result = await db.execute(
        select(GroupAlbum).where(
            GroupAlbum.id == album_id,
            GroupAlbum.group_id.is_(None),
            GroupAlbum.created_by_user_id == user_id,
        )
    )
    album = result.scalar_one_or_none()
    if not album:
        raise HTTPException(status_code=404, detail="Album not found")

    photos_result = await db.execute(
        select(AlbumPhoto).where(AlbumPhoto.album_id == album_id).order_by(AlbumPhoto.created_at.desc())
    )
    photos = photos_result.scalars().all()

    return {
        "id": str(album.id),
        "title": album.title,
        "description": album.description,
        "cover_image_url": album.cover_image_url,
        "photo_count": album.photo_count,
        "photos": [
            {
                "id": str(p.id),
                "image_url": p.image_url,
                "thumbnail_url": p.thumbnail_url,
                "caption": p.caption,
                "created_at": p.created_at.isoformat(),
            }
            for p in photos
        ],
        "created_at": album.created_at.isoformat(),
    }


@router.post("/albums/{album_id}/photos", status_code=status.HTTP_201_CREATED)
async def add_personal_photo(
    album_id: UUID,
    request: dict,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Add a photo to a personal album."""
    result = await db.execute(
        select(GroupAlbum).where(
            GroupAlbum.id == album_id,
            GroupAlbum.group_id.is_(None),
            GroupAlbum.created_by_user_id == user_id,
        )
    )
    album = result.scalar_one_or_none()
    if not album:
        raise HTTPException(status_code=404, detail="Album not found")

    photo = AlbumPhoto(
        album_id=album_id,
        uploaded_by_user_id=user_id,
        image_url=request["image_url"],
        thumbnail_url=request.get("thumbnail_url"),
        storage_path=request.get("storage_path", request["image_url"]),
        caption=request.get("caption"),
    )
    db.add(photo)
    album.photo_count += 1
    if not album.cover_image_url:
        album.cover_image_url = request["image_url"]

    await db.commit()
    await db.refresh(photo)
    return {"id": str(photo.id), "image_url": photo.image_url}


@router.delete("/albums/{album_id}/photos/{photo_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_personal_photo(
    album_id: UUID,
    photo_id: UUID,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Delete a photo from a personal album."""
    # Verify album ownership
    album_result = await db.execute(
        select(GroupAlbum).where(
            GroupAlbum.id == album_id, GroupAlbum.group_id.is_(None), GroupAlbum.created_by_user_id == user_id
        )
    )
    if not album_result.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Album not found")

    result = await db.execute(
        select(AlbumPhoto).where(AlbumPhoto.id == photo_id, AlbumPhoto.album_id == album_id)
    )
    photo = result.scalar_one_or_none()
    if not photo:
        raise HTTPException(status_code=404, detail="Photo not found")

    await db.delete(photo)
    album_r = await db.execute(select(GroupAlbum).where(GroupAlbum.id == album_id))
    album = album_r.scalar_one_or_none()
    if album:
        album.photo_count = max(0, album.photo_count - 1)
    await db.commit()


# ─── Personal Gifts ────────────────────────────────────────────────────────────

@router.get("/gifts")
async def list_personal_gifts(
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """List user's personal gift ideas."""
    result = await db.execute(
        select(Gift)
        .where(Gift.gifter_user_id == user_id, Gift.group_id.is_(None), Gift.couple_id.is_(None))
        .order_by(Gift.created_at.desc())
    )
    gifts = result.scalars().all()
    return [
        {
            "id": str(g.id),
            "gift_name": g.gift_name,
            "description": g.description,
            "category": g.category,
            "occasion": g.occasion,
            "occasion_date": g.occasion_date.isoformat() if g.occasion_date else None,
            "price": g.price,
            "status": g.status,
            "purchase_url": g.purchase_url,
            "created_at": g.created_at.isoformat(),
        }
        for g in gifts
    ]


@router.post("/gifts", status_code=status.HTTP_201_CREATED)
async def create_personal_gift(
    request: dict,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Create a personal gift idea."""
    gift = Gift(
        couple_id=None,
        group_id=None,
        gifter_user_id=user_id,
        recipient_user_id=request.get("recipient_user_id"),
        gift_name=request["gift_name"],
        description=request.get("description"),
        category=request.get("category", "other"),
        occasion=request.get("occasion", "other"),
        occasion_date=request.get("occasion_date", datetime.utcnow()),
        price=request.get("price"),
        purchase_url=request.get("purchase_url"),
        status=request.get("status", "wishlist"),
    )
    db.add(gift)
    await db.commit()
    await db.refresh(gift)
    return {"id": str(gift.id), "gift_name": gift.gift_name}


@router.delete("/gifts/{gift_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_personal_gift(
    gift_id: UUID,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Delete a personal gift idea."""
    result = await db.execute(
        select(Gift).where(Gift.id == gift_id, Gift.gifter_user_id == user_id, Gift.group_id.is_(None))
    )
    gift = result.scalar_one_or_none()
    if not gift:
        raise HTTPException(status_code=404, detail="Gift not found")
    await db.delete(gift)
    await db.commit()


# ─── Personal Milestones ──────────────────────────────────────────────────────

@router.get("/milestones")
async def list_personal_milestones(
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """List user's personal milestones."""
    result = await db.execute(
        select(Milestone)
        .where(Milestone.created_by_user_id == user_id, Milestone.group_id.is_(None), Milestone.couple_id.is_(None))
        .order_by(Milestone.milestone_date.desc())
    )
    milestones = result.scalars().all()
    return [
        {
            "id": str(m.id),
            "title": m.title,
            "description": m.description,
            "milestone_type": m.milestone_type,
            "milestone_date": m.milestone_date.isoformat() if m.milestone_date else None,
            "location": m.location,
            "created_at": m.created_at.isoformat(),
        }
        for m in milestones
    ]


@router.post("/milestones", status_code=status.HTTP_201_CREATED)
async def create_personal_milestone(
    request: dict,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Create a personal milestone."""
    milestone = Milestone(
        couple_id=None,
        group_id=None,
        created_by_user_id=user_id,
        title=request["title"],
        description=request.get("description"),
        milestone_type=request.get("milestone_type", "custom"),
        milestone_date=request.get("milestone_date", datetime.utcnow().date()),
        location=request.get("location"),
    )
    db.add(milestone)
    await db.commit()
    await db.refresh(milestone)
    return {"id": str(milestone.id), "title": milestone.title}


@router.delete("/milestones/{milestone_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_personal_milestone(
    milestone_id: UUID,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Delete a personal milestone."""
    result = await db.execute(
        select(Milestone).where(
            Milestone.id == milestone_id,
            Milestone.created_by_user_id == user_id,
            Milestone.group_id.is_(None),
        )
    )
    milestone = result.scalar_one_or_none()
    if not milestone:
        raise HTTPException(status_code=404, detail="Milestone not found")
    await db.delete(milestone)
    await db.commit()
