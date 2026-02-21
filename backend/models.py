import uuid
import enum
from datetime import datetime, date, time
from typing import Any

from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    Float,
    Boolean,
    DateTime,
    Date,
    Time,
    ForeignKey,
    Enum as SAEnum,
    Numeric,
    func,
)
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship, DeclarativeBase


class Base(DeclarativeBase):
    pass


class DifficultyLevel(str, enum.Enum):
    easy = "Easy"
    moderate = "Moderate"
    hard = "Hard"


class BookingStatus(str, enum.Enum):
    pending = "Pending"
    confirmed = "Confirmed"
    cancelled = "Cancelled"


class Route(Base):
    __tablename__ = "routes"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    title = Column(String(255), nullable=False, index=True)
    slug = Column(String(255), nullable=False, unique=True, index=True)
    category = Column(String(100), nullable=False, index=True)
    description = Column(Text, nullable=False)
    highlights = Column(JSONB, nullable=False, default=list)
    difficulty = Column(
        SAEnum(DifficultyLevel, name="difficulty_level", create_type=True),
        nullable=False,
        index=True,
    )
    distance_km = Column(Float, nullable=False)
    duration_hours = Column(Float, nullable=False)
    max_participants = Column(Integer, nullable=False, default=12)
    price_per_person = Column(Numeric(10, 2), nullable=False)
    rating = Column(Float, nullable=False, default=0.0)
    review_count = Column(Integer, nullable=False, default=0)
    image_url = Column(String(1024), nullable=True)
    meeting_point = Column(String(512), nullable=False)
    whats_included = Column(JSONB, nullable=False, default=list)
    created_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())

    # Relationships
    available_slots = relationship(
        "AvailableSlot",
        back_populates="route",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
    bookings = relationship(
        "Booking",
        back_populates="route",
        cascade="all, delete-orphan",
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return f"<Route id={self.id} slug={self.slug!r} difficulty={self.difficulty}>"


class AvailableSlot(Base):
    __tablename__ = "available_slots"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    route_id = Column(
        Integer,
        ForeignKey("routes.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    date = Column(Date, nullable=False, index=True)
    time = Column(Time, nullable=False)
    spots_total = Column(Integer, nullable=False)
    spots_booked = Column(Integer, nullable=False, default=0)

    # Relationships
    route = relationship("Route", back_populates="available_slots", lazy="selectin")
    bookings = relationship(
        "Booking",
        back_populates="slot",
        cascade="all, delete-orphan",
        lazy="selectin",
    )

    @property
    def spots_available(self) -> int:
        return max(0, self.spots_total - self.spots_booked)

    @property
    def is_available(self) -> bool:
        return self.spots_available > 0

    def __repr__(self) -> str:
        return (
            f"<AvailableSlot id={self.id} route_id={self.route_id} "
            f"date={self.date} time={self.time} "
            f"spots={self.spots_booked}/{self.spots_total}>"
        )


class Booking(Base):
    __tablename__ = "bookings"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    route_id = Column(
        Integer,
        ForeignKey("routes.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    slot_id = Column(
        Integer,
        ForeignKey("available_slots.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    reference_code = Column(
        UUID(as_uuid=True),
        nullable=False,
        unique=True,
        index=True,
        default=uuid.uuid4,
    )
    guest_name = Column(String(255), nullable=False)
    guest_email = Column(String(255), nullable=False, index=True)
    guest_phone = Column(String(50), nullable=False)
    participants = Column(Integer, nullable=False, default=1)
    total_price = Column(Numeric(10, 2), nullable=False)
    special_requests = Column(Text, nullable=True)
    status = Column(
        SAEnum(BookingStatus, name="booking_status", create_type=True),
        nullable=False,
        default=BookingStatus.pending,
        index=True,
    )
    created_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())

    # Relationships
    route = relationship("Route", back_populates="bookings", lazy="selectin")
    slot = relationship("AvailableSlot", back_populates="bookings", lazy="selectin")

    def __repr__(self) -> str:
        return (
            f"<Booking id={self.id} ref={self.reference_code} "
            f"guest={self.guest_email!r} status={self.status}>"
        )