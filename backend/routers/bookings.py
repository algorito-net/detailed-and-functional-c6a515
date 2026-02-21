from __future__ import annotations

import uuid
import logging
from datetime import datetime
from decimal import Decimal
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr, Field, field_validator
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import Booking, RouteSlot, NatureRoute

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/bookings", tags=["bookings"])


# ---------------------------------------------------------------------------
# Pydantic schemas
# ---------------------------------------------------------------------------


class BookingCreate(BaseModel):
    first_name: str = Field(..., min_length=1, max_length=100, strip_whitespace=True)
    last_name: str = Field(..., min_length=1, max_length=100, strip_whitespace=True)
    email: EmailStr
    phone: str = Field(..., min_length=7, max_length=30, strip_whitespace=True)
    participants: int = Field(..., ge=1, le=20)
    slot_id: int = Field(..., gt=0)
    special_requests: str | None = Field(default=None, max_length=1000, strip_whitespace=True)

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, v: str) -> str:
        digits = "".join(c for c in v if c.isdigit())
        if len(digits) < 7:
            raise ValueError("Phone number must contain at least 7 digits")
        return v


class RouteSlotRead(BaseModel):
    id: int
    starts_at: datetime
    duration_minutes: int
    price_per_person: Decimal
    capacity: int
    spots_booked: int

    model_config = {"from_attributes": True}


class NatureRouteRead(BaseModel):
    id: int
    name: str
    description: str | None
    location: str | None

    model_config = {"from_attributes": True}


class BookingRead(BaseModel):
    id: int
    reference_code: str
    first_name: str
    last_name: str
    email: str
    phone: str
    participants: int
    special_requests: str | None
    status: str
    total_price: Decimal
    created_at: datetime
    slot: RouteSlotRead
    route: NatureRouteRead

    # Convenience fields for the confirmation page
    guest_name: str
    guest_email: str
    route_name: str
    slot_starts_at: datetime

    model_config = {"from_attributes": True}

    @classmethod
    def from_orm_with_relations(
        cls,
        booking: "Booking",
        slot: "RouteSlot",
        route: "NatureRoute",
    ) -> "BookingRead":
        return cls(
            id=booking.id,
            reference_code=booking.reference_code,
            first_name=booking.first_name,
            last_name=booking.last_name,
            email=booking.email,
            phone=booking.phone,
            participants=booking.participants,
            special_requests=booking.special_requests,
            status=booking.status,
            total_price=booking.total_price,
            created_at=booking.created_at,
            slot=RouteSlotRead.model_validate(slot),
            route=NatureRouteRead.model_validate(route),
            # Confirmation page convenience fields
            guest_name=f"{booking.first_name} {booking.last_name}",
            guest_email=booking.email,
            route_name=route.name,
            slot_starts_at=slot.starts_at,
        )


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------


@router.post(
    "/",
    response_model=BookingRead,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new nature route booking",
)
async def create_booking(
    payload: BookingCreate,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> BookingRead:
    """
    Create a booking for a nature route slot.

    Validates that the slot exists, is not in the past, and has sufficient
    remaining capacity for the requested number of participants. The spots_booked
    counter is incremented atomically within the same transaction to prevent
    overbooking under concurrent load.
    """
    async with db.begin():
        # 1. Fetch the slot with a row-level lock to prevent concurrent overbooking.
        slot_result = await db.execute(
            select(RouteSlot)
            .where(RouteSlot.id == payload.slot_id)
            .with_for_update()
        )
        slot: RouteSlot | None = slot_result.scalar_one_or_none()

        if slot is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Slot with id={payload.slot_id} does not exist.",
            )

        # 2. Reject bookings for slots that have already started.
        if slot.starts_at <= datetime.utcnow():
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="This slot has already started or passed. Please choose a future slot.",
            )

        # 3. Validate capacity.
        available = slot.capacity - slot.spots_booked
        if payload.participants > available:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=(
                    f"Not enough capacity. Requested {payload.participants} spot(s) "
                    f"but only {available} remain for this slot."
                ),
            )

        # 4. Fetch the parent route (needed for total_price and response).
        route_result = await db.execute(
            select(NatureRoute).where(NatureRoute.id == slot.route_id)
        )
        route: NatureRoute | None = route_result.scalar_one_or_none()

        if route is None:
            logger.error(
                "Data integrity issue: slot %s references missing route %s",
                slot.id,
                slot.route_id,
            )
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Associated route not found. Please contact support.",
            )

        # 5. Compute total price.
        total_price = slot.price_per_person * payload.participants

        # 6. Increment spots_booked atomically.
        await db.execute(
            update(RouteSlot)
            .where(RouteSlot.id == slot.id)
            .values(spots_booked=RouteSlot.spots_booked + payload.participants)
        )

        # 7. Create the booking record.
        reference_code = str(uuid.uuid4())
        booking = Booking(
            reference_code=reference_code,
            slot_id=slot.id,
            first_name=payload.first_name,
            last_name=payload.last_name,
            email=payload.email,
            phone=payload.phone,
            participants=payload.participants,
            special_requests=payload.special_requests or None,
            total_price=total_price,
            status="confirmed",
        )
        db.add(booking)
        await db.flush()  # Populate booking.id before commit.

        logger.info(
            "Booking created: ref=%s slot=%s participants=%s email=%s",
            reference_code,
            slot.id,
            payload.participants,
            payload.email,
        )

    # Reload slot to reflect updated spots_booked after commit.
    refreshed_slot_result = await db.execute(
        select(RouteSlot).where(RouteSlot.id == slot.id)
    )
    refreshed_slot = refreshed_slot_result.scalar_one()

    return BookingRead.from_orm_with_relations(booking, refreshed_slot, route)


@router.get(
    "/{reference_code}",
    response_model=BookingRead,
    summary="Retrieve a booking by reference code",
)
async def get_booking(
    reference_code: str,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> BookingRead:
    """
    Retrieve a booking by its UUID reference code for use on the confirmation page.

    Returns all information needed to render the confirmation: route name,
    date/time, participants, total price, guest name, guest email, and status.
    """
    reference_code = reference_code.strip()

    if not reference_code:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="reference_code must not be empty.",
        )

    # Validate UUID format before hitting the DB to avoid leaking impl details.
    try:
        uuid.UUID(reference_code)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Booking not found.",
        )

    booking_result = await db.execute(
        select(Booking).where(Booking.reference_code == reference_code)
    )
    booking: Booking | None = booking_result.scalar_one_or_none()

    if booking is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Booking not found.",
        )

    slot_result = await db.execute(
        select(RouteSlot).where(RouteSlot.id == booking.slot_id)
    )
    slot: RouteSlot | None = slot_result.scalar_one_or_none()

    if slot is None:
        logger.error(
            "Data integrity issue: booking %s references missing slot %s",
            booking.id,
            booking.slot_id,
        )
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Booking slot data not found. Please contact support.",
        )

    route_result = await db.execute(
        select(NatureRoute).where(NatureRoute.id == slot.route_id)
    )
    route: NatureRoute | None = route_result.scalar_one_or_none()

    if route is None:
        logger.error(
            "Data integrity issue: slot %s references missing route %s",
            slot.id,
            slot.route_id,
        )
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Route data not found. Please contact support.",
        )

    return BookingRead.from_orm_with_relations(booking, slot, route)