from __future__ import annotations

import re
import uuid
from datetime import date, datetime, time
from decimal import Decimal
from enum import Enum
from typing import Annotated, Optional

from pydantic import (
    BaseModel,
    ConfigDict,
    EmailStr,
    Field,
    computed_field,
    field_validator,
    model_validator,
)


# ---------------------------------------------------------------------------
# Enums
# ---------------------------------------------------------------------------


class DifficultyLevel(str, Enum):
    easy = "easy"
    moderate = "moderate"
    hard = "hard"
    expert = "expert"


class BookingStatus(str, Enum):
    pending = "pending"
    confirmed = "confirmed"
    cancelled = "cancelled"
    completed = "completed"


class RouteCategory(str, Enum):
    hiking = "hiking"
    cycling = "cycling"
    kayaking = "kayaking"
    birdwatching = "birdwatching"
    snorkeling = "snorkeling"
    photography = "photography"
    multi_activity = "multi_activity"


# ---------------------------------------------------------------------------
# Route schemas
# ---------------------------------------------------------------------------


class RouteBase(BaseModel):
    """Shared fields for all route representations."""

    model_config = ConfigDict(from_attributes=True)

    name: Annotated[
        str,
        Field(
            min_length=3,
            max_length=120,
            description="Display name of the nature route",
            examples=["Es Vedrà Coastal Trek"],
        ),
    ]
    slug: Annotated[
        str,
        Field(
            min_length=3,
            max_length=120,
            pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$",
            description="URL-friendly identifier (lowercase, hyphens only)",
            examples=["es-vedra-coastal-trek"],
        ),
    ]
    description: Annotated[
        str,
        Field(
            min_length=20,
            max_length=4000,
            description="Full markdown-compatible description of the route",
        ),
    ]
    short_description: Annotated[
        str,
        Field(
            min_length=10,
            max_length=300,
            description="One-sentence teaser shown on cards",
        ),
    ]
    category: RouteCategory
    difficulty: DifficultyLevel
    duration_minutes: Annotated[
        int,
        Field(
            gt=0,
            le=1440,
            description="Estimated duration in minutes (max 24 h)",
        ),
    ]
    distance_km: Annotated[
        Decimal,
        Field(
            gt=Decimal("0"),
            le=Decimal("200"),
            decimal_places=2,
            description="Route distance in kilometres",
        ),
    ]
    max_participants: Annotated[
        int,
        Field(
            ge=1,
            le=50,
            description="Maximum group size per slot",
        ),
    ]
    price_per_person: Annotated[
        Decimal,
        Field(
            ge=Decimal("0"),
            decimal_places=2,
            description="Price in EUR per participant",
        ),
    ]
    meeting_point: Annotated[
        str,
        Field(
            max_length=300,
            description="Human-readable meeting point description",
        ),
    ]
    latitude: Annotated[
        Optional[float],
        Field(
            default=None,
            ge=-90.0,
            le=90.0,
            description="GPS latitude of the meeting point",
        ),
    ]
    longitude: Annotated[
        Optional[float],
        Field(
            default=None,
            ge=-180.0,
            le=180.0,
            description="GPS longitude of the meeting point",
        ),
    ]
    image_url: Annotated[
        Optional[str],
        Field(
            default=None,
            max_length=500,
            description="Hero image URL",
        ),
    ]
    gallery_urls: Annotated[
        list[str],
        Field(
            default_factory=list,
            max_length=10,
            description="Up to 10 additional image URLs",
        ),
    ]
    included_items: Annotated[
        list[str],
        Field(
            default_factory=list,
            description="Items/services included in the price",
        ),
    ]
    requirements: Annotated[
        list[str],
        Field(
            default_factory=list,
            description="Physical or equipment requirements",
        ),
    ]
    is_active: Annotated[
        bool,
        Field(
            default=True,
            description="Whether the route is published and bookable",
        ),
    ]

    @field_validator("gallery_urls", mode="before")
    @classmethod
    def validate_gallery_urls(cls, v: object) -> list[str]:
        if v is None:
            return []
        if isinstance(v, list) and len(v) > 10:
            raise ValueError("A route may have at most 10 gallery images.")
        return v  # type: ignore[return-value]

    @model_validator(mode="after")
    def validate_coordinates_together(self) -> RouteBase:
        lat, lon = self.latitude, self.longitude
        if (lat is None) != (lon is None):
            raise ValueError(
                "Both latitude and longitude must be provided together, or neither."
            )
        return self


class RouteCreate(RouteBase):
    """Schema used when creating a new route (POST /routes)."""

    pass


class RouteRead(RouteBase):
    """Schema returned when reading a route; includes DB-generated fields
    and a computed *available* flag derived from active slots."""

    id: uuid.UUID
    created_at: datetime
    updated_at: datetime

    # Injected by the service layer before serialisation
    total_upcoming_slots: Annotated[
        int,
        Field(
            default=0,
            description="Number of future slots still accepting bookings",
        ),
    ]

    @computed_field  # type: ignore[misc]
    @property
    def available(self) -> bool:
        """True when the route is active and has at least one bookable slot."""
        return self.is_active and self.total_upcoming_slots > 0

    model_config = ConfigDict(from_attributes=True)


# ---------------------------------------------------------------------------
# Available-slot schema
# ---------------------------------------------------------------------------


class AvailableSlotRead(BaseModel):
    """A single bookable time slot returned by the availability endpoint."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    route_id: uuid.UUID
    slot_date: date = Field(description="Calendar date of the slot (YYYY-MM-DD)")
    start_time: time = Field(description="Local start time of the slot (HH:MM:SS)")
    end_time: time = Field(description="Estimated local end time (HH:MM:SS)")
    max_participants: int = Field(ge=1)
    booked_count: int = Field(ge=0, default=0)
    is_active: bool = Field(default=True)

    @computed_field  # type: ignore[misc]
    @property
    def seats_remaining(self) -> int:
        return max(self.max_participants - self.booked_count, 0)

    @computed_field  # type: ignore[misc]
    @property
    def is_fully_booked(self) -> bool:
        return self.booked_count >= self.max_participants


# ---------------------------------------------------------------------------
# Booking schemas
# ---------------------------------------------------------------------------

_EMAIL_RE = re.compile(
    r"^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+"
    r"@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?"
    r"(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*"
    r"\.[a-zA-Z]{2,}$"
)


class BookingCreate(BaseModel):
    """Schema for creating a new booking (POST /bookings)."""

    model_config = ConfigDict(str_strip_whitespace=True)

    slot_id: Annotated[
        uuid.UUID,
        Field(description="UUID of the AvailableSlot to book"),
    ]
    participant_name: Annotated[
        str,
        Field(
            min_length=2,
            max_length=120,
            description="Full name of the lead participant",
            examples=["María García"],
        ),
    ]
    email: Annotated[
        EmailStr,
        Field(
            description="Contact e-mail address — used for confirmation",
            examples=["maria@example.com"],
        ),
    ]
    phone: Annotated[
        Optional[str],
        Field(
            default=None,
            max_length=30,
            description="Optional phone number including country code",
            examples=["+34 600 123 456"],
        ),
    ]
    participants: Annotated[
        int,
        Field(
            ge=1,
            le=20,
            description="Number of participants (1–20)",
        ),
    ]
    special_requests: Annotated[
        Optional[str],
        Field(
            default=None,
            max_length=1000,
            description="Dietary needs, accessibility requests, etc.",
        ),
    ]
    accept_terms: Annotated[
        bool,
        Field(
            description="Participant must accept terms and conditions",
        ),
    ]

    @field_validator("email", mode="after")
    @classmethod
    def validate_email_format(cls, v: str) -> str:
        v = v.strip().lower()
        if not _EMAIL_RE.match(v):
            raise ValueError(
                "Invalid e-mail address. Please provide a valid address "
                "(e.g. name@domain.com)."
            )
        return v

    @field_validator("phone", mode="before")
    @classmethod
    def validate_phone(cls, v: object) -> Optional[str]:
        if v is None or v == "":
            return None
        if not isinstance(v, str):
            raise ValueError("Phone must be a string.")
        cleaned = re.sub(r"[\s\-().+]", "", str(v))
        if not cleaned.isdigit():
            raise ValueError(
                "Phone number may only contain digits, spaces, hyphens, "
                "parentheses, and a leading '+'."
            )
        if len(cleaned) < 7 or len(cleaned) > 15:
            raise ValueError("Phone number must be between 7 and 15 digits.")
        return str(v).strip()

    @field_validator("participant_name", mode="after")
    @classmethod
    def validate_participant_name(cls, v: str) -> str:
        if not re.search(r"[a-zA-ZÀ-ÿ]", v):
            raise ValueError("Participant name must contain at least one letter.")
        return v

    @field_validator("accept_terms", mode="after")
    @classmethod
    def must_accept_terms(cls, v: bool) -> bool:
        if not v:
            raise ValueError(
                "You must accept the terms and conditions to complete a booking."
            )
        return v

    @field_validator("participants", mode="after")
    @classmethod
    def participants_range(cls, v: int) -> int:
        # Redundant with Field(ge/le) but provides a richer error message
        if v < 1:
            raise ValueError("At least 1 participant is required.")
        if v > 20:
            raise ValueError(
                "Online bookings are limited to 20 participants. "
                "For larger groups please contact us directly."
            )
        return v


class BookingRead(BaseModel):
    """Schema returned after creating or fetching a booking."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    reference_code: Annotated[
        str,
        Field(
            description="Human-readable 8-character booking reference (e.g. IBZ-A3F9)",
            examples=["IBZ-A3F9"],
        ),
    ]
    slot_id: uuid.UUID
    route_id: uuid.UUID
    route_name: str
    slot_date: date
    start_time: time
    participant_name: str
    email: str
    phone: Optional[str]
    participants: int
    price_per_person: Decimal
    total_price: Decimal
    status: BookingStatus
    special_requests: Optional[str]
    created_at: datetime
    updated_at: datetime

    @computed_field  # type: ignore[misc]
    @property
    def is_cancellable(self) -> bool:
        """A booking can be cancelled if it is still pending or confirmed."""
        return self.status in (BookingStatus.pending, BookingStatus.confirmed)


# ---------------------------------------------------------------------------
# Health-check schema
# ---------------------------------------------------------------------------


class HealthResponse(BaseModel):
    """Returned by GET /health."""

    status: Annotated[
        str,
        Field(
            description="Overall service status",
            examples=["ok"],
        ),
    ]
    version: Annotated[
        str,
        Field(
            description="Application version string",
            examples=["1.0.0"],
        ),
    ]
    database: Annotated[
        str,
        Field(
            description="Database connectivity status",
            examples=["connected", "unreachable"],
        ),
    ]
    environment: Annotated[
        str,
        Field(
            description="Deployment environment",
            examples=["production", "development"],
        ),
    ]
    timestamp: Annotated[
        datetime,
        Field(description="UTC timestamp of the health-check response"),
    ]