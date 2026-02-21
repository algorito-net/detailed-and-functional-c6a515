from __future__ import annotations

from datetime import date as DateType
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select, and_, func
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.database import get_db
from app.models import Route, RouteSlot

router = APIRouter(prefix="/api/routes", tags=["routes"])


# ─── Pydantic Schemas ─────────────────────────────────────────────────────────


class SlotOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    route_id: int
    date: DateType
    start_time: str
    end_time: Optional[str] = None
    max_participants: int
    booked_count: int
    remaining_capacity: int
    price_per_person: Optional[float] = None
    guide_name: Optional[str] = None
    is_available: bool


class RouteListOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    slug: str
    category: str
    difficulty: str
    short_description: Optional[str] = None
    description: Optional[str] = None
    distance_km: Optional[float] = None
    duration_minutes: Optional[int] = None
    price_per_person: float
    rating: Optional[float] = None
    review_count: int = 0
    image_url: Optional[str] = None
    meeting_point: Optional[str] = None
    max_participants: int


class RouteDetailOut(RouteListOut):
    whats_included: Optional[list[str]] = Field(default_factory=list)
    what_to_bring: Optional[list[str]] = Field(default_factory=list)
    highlights: Optional[list[str]] = Field(default_factory=list)
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    cancellation_policy: Optional[str] = None
    slots: list[SlotOut] = Field(default_factory=list)


class RoutesListResponse(BaseModel):
    total: int
    items: list[RouteListOut]


# ─── Helpers ──────────────────────────────────────────────────────────────────


def _build_slot_out(slot: RouteSlot) -> SlotOut:
    remaining = slot.max_participants - slot.booked_count
    return SlotOut(
        id=slot.id,
        route_id=slot.route_id,
        date=slot.date,
        start_time=str(slot.start_time),
        end_time=str(slot.end_time) if slot.end_time else None,
        max_participants=slot.max_participants,
        booked_count=slot.booked_count,
        remaining_capacity=remaining,
        price_per_person=float(slot.price_per_person) if slot.price_per_person is not None else None,
        guide_name=slot.guide_name,
        is_available=remaining > 0,
    )


def _build_route_list_out(route: Route) -> RouteListOut:
    return RouteListOut(
        id=route.id,
        name=route.name,
        slug=route.slug,
        category=route.category,
        difficulty=route.difficulty,
        short_description=route.short_description,
        description=route.description,
        distance_km=float(route.distance_km) if route.distance_km is not None else None,
        duration_minutes=route.duration_minutes,
        price_per_person=float(route.price_per_person),
        rating=float(route.rating) if route.rating is not None else None,
        review_count=route.review_count or 0,
        image_url=route.image_url,
        meeting_point=route.meeting_point,
        max_participants=route.max_participants,
    )


def _build_route_detail_out(route: Route) -> RouteDetailOut:
    slots_out = sorted(
        [_build_slot_out(s) for s in route.slots],
        key=lambda s: (s.date, s.start_time),
    )
    return RouteDetailOut(
        id=route.id,
        name=route.name,
        slug=route.slug,
        category=route.category,
        difficulty=route.difficulty,
        short_description=route.short_description,
        description=route.description,
        distance_km=float(route.distance_km) if route.distance_km is not None else None,
        duration_minutes=route.duration_minutes,
        price_per_person=float(route.price_per_person),
        rating=float(route.rating) if route.rating is not None else None,
        review_count=route.review_count or 0,
        image_url=route.image_url,
        meeting_point=route.meeting_point,
        max_participants=route.max_participants,
        whats_included=route.whats_included or [],
        what_to_bring=route.what_to_bring or [],
        highlights=route.highlights or [],
        latitude=float(route.latitude) if route.latitude is not None else None,
        longitude=float(route.longitude) if route.longitude is not None else None,
        cancellation_policy=route.cancellation_policy,
        slots=slots_out,
    )


# ─── Endpoints ────────────────────────────────────────────────────────────────


@router.get("/", response_model=RoutesListResponse, summary="List nature routes")
async def list_routes(
    category: Optional[str] = Query(None, description="Filter by category slug"),
    difficulty: Optional[str] = Query(None, description="Filter by difficulty: easy | moderate | hard"),
    db: AsyncSession = Depends(get_db),
) -> RoutesListResponse:
    """
    Return all active routes ordered by rating descending.
    Optionally filter by `category` and/or `difficulty`.
    """
    filters = [Route.is_active.is_(True)]

    if category:
        filters.append(func.lower(Route.category) == category.lower().strip())

    if difficulty:
        filters.append(func.lower(Route.difficulty) == difficulty.lower().strip())

    stmt = (
        select(Route)
        .where(and_(*filters))
        .order_by(Route.rating.desc().nulls_last(), Route.review_count.desc())
    )

    result = await db.execute(stmt)
    routes = result.scalars().all()

    return RoutesListResponse(
        total=len(routes),
        items=[_build_route_list_out(r) for r in routes],
    )


@router.get("/{route_id}", response_model=RouteDetailOut, summary="Get route detail with slots")
async def get_route(
    route_id: int,
    db: AsyncSession = Depends(get_db),
) -> RouteDetailOut:
    """
    Return a single route by its ID including all associated time slots.
    """
    stmt = (
        select(Route)
        .where(and_(Route.id == route_id, Route.is_active.is_(True)))
        .options(selectinload(Route.slots))
    )
    result = await db.execute(stmt)
    route = result.scalar_one_or_none()

    if route is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Route with id={route_id} not found.",
        )

    return _build_route_detail_out(route)


@router.get(
    "/{route_id}/slots",
    response_model=list[SlotOut],
    summary="List available slots for a route",
)
async def list_route_slots(
    route_id: int,
    date: Optional[DateType] = Query(None, description="Filter slots by date (YYYY-MM-DD)"),
    db: AsyncSession = Depends(get_db),
) -> list[SlotOut]:
    """
    Return available (remaining_capacity > 0) time slots for a given route.
    Optionally filter by exact `date`.
    """
    # Verify the route exists and is active
    route_stmt = select(Route.id).where(
        and_(Route.id == route_id, Route.is_active.is_(True))
    )
    route_result = await db.execute(route_stmt)
    if route_result.scalar_one_or_none() is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Route with id={route_id} not found.",
        )

    slot_filters = [
        RouteSlot.route_id == route_id,
        (RouteSlot.max_participants - RouteSlot.booked_count) > 0,
    ]

    if date is not None:
        slot_filters.append(RouteSlot.date == date)

    slot_stmt = (
        select(RouteSlot)
        .where(and_(*slot_filters))
        .order_by(RouteSlot.date.asc(), RouteSlot.start_time.asc())
    )

    slot_result = await db.execute(slot_stmt)
    slots = slot_result.scalars().all()

    return [_build_slot_out(s) for s in slots]