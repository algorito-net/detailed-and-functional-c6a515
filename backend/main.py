from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select

from database import Base, engine, AsyncSessionLocal
from models import Route
import routes
import bookings


async def seed_routes(session):
    result = await session.execute(select(Route))
    existing = result.scalars().first()
    if existing:
        return

    sample_routes = [
        Route(
            name="Ses Salines Salt Flats",
            description=(
                "Explore the stunning Ses Salines Natural Park, a protected wetland and salt flat "
                "ecosystem stretching between Ibiza and Formentera. Home to flamingos and over 200 bird species, "
                "this flat coastal walk offers breathtaking views of shimmering salt pans and the crystalline sea."
            ),
            difficulty="easy",
            duration_hours=2.5,
            distance_km=6.0,
            price_per_person=25.0,
            max_participants=15,
            available_slots=15,
            location="Ses Salines, Sant Josep de sa Talaia",
            highlights='["Flamingo sightings", "Salt pan landscapes", "Coastal dunes", "Protected bird sanctuary", "Views towards Formentera"]',
            image_url="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800",
            category="wildlife",
            is_active=True,
        ),
        Route(
            name="Cap Blanc Aquifer",
            description=(
                "Descend into the mysterious underground world of Cap Blanc, one of Ibiza's hidden natural "
                "treasures. This guided cave tour reveals a submerged freshwater aquifer with dramatic stalactite "
                "formations, ancient geological history, and crystal-clear underground pools carved by millennia of water flow."
            ),
            difficulty="moderate",
            duration_hours=3.0,
            distance_km=4.5,
            price_per_person=45.0,
            max_participants=10,
            available_slots=8,
            location="Cap Blanc, Sant Antoni de Portmany",
            highlights='["Underground cave system", "Freshwater aquifer", "Stalactite formations", "Geological history", "Subterranean pools"]',
            image_url="https://images.unsplash.com/photo-1504701954957-2010ec3bcec1?w=800",
            category="geological",
            is_active=True,
        ),
        Route(
            name="Es Vedrà Coastal Path",
            description=(
                "Trek along the rugged southwestern coastline with uninterrupted views of Es Vedrà, the mythical "
                "rock island rising 382 metres from the sea. This dramatic coastal path winds through fragrant "
                "maquis scrubland, passing secluded coves and ancient watchtowers with legends of magnetic energy and mythological sirens."
            ),
            difficulty="moderate",
            duration_hours=4.0,
            distance_km=9.5,
            price_per_person=35.0,
            max_participants=12,
            available_slots=10,
            location="Es Vedrà, Sant Josep de sa Talaia",
            highlights='["Es Vedrà rock views", "Ancient watchtower Torre des Savinar", "Wild coastal cliffs", "Hidden coves", "Maquis scrubland flora"]',
            image_url="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800",
            category="coastal",
            is_active=True,
        ),
        Route(
            name="Cala d'Hort Sunset Hike",
            description=(
                "Join this magical late-afternoon hike timed to arrive at the cliff tops above Cala d'Hort beach "
                "for one of Ibiza's most celebrated sunsets. With Es Vedrà silhouetted against a blazing sky, "
                "this moderate trail through pine and juniper woodland rewards hikers with an unforgettable natural spectacle."
            ),
            difficulty="moderate",
            duration_hours=3.5,
            distance_km=7.0,
            price_per_person=40.0,
            max_participants=12,
            available_slots=12,
            location="Cala d'Hort, Sant Josep de sa Talaia",
            highlights='["Sunset over Es Vedrà", "Cala d\'Hort beach views", "Pine and juniper woodland", "Cliff top panoramas", "Golden hour photography"]',
            image_url="https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=800",
            category="scenic",
            is_active=True,
        ),
        Route(
            name="Pine Forest of Corona",
            description=(
                "Wander through one of Ibiza's last remaining ancient pine forests in the remote northern municipality "
                "of Sant Joan de Labritja. This peaceful woodland trail passes centuries-old Aleppo pines, "
                "traditional dry-stone walls, and hidden rural chapels, offering a tranquil escape into the island's authentic interior landscape."
            ),
            difficulty="easy",
            duration_hours=2.0,
            distance_km=5.0,
            price_per_person=20.0,
            max_participants=20,
            available_slots=18,
            location="Corona, Sant Joan de Labritja",
            highlights='["Ancient Aleppo pine forest", "Dry-stone wall terraces", "Rural chapels", "Wildlife spotting", "Traditional Ibizan countryside"]',
            image_url="https://images.unsplash.com/photo-1448375240586-882707db888b?w=800",
            category="forest",
            is_active=True,
        ),
    ]

    session.add_all(sample_routes)
    await session.commit()


@asynccontextmanager
async def lifespan(app: FastAPI):
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as session:
        await seed_routes(session)

    yield


app = FastAPI(
    title="Ibiza Nature Routes API",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(routes.router)
app.include_router(bookings.router)


@app.get("/health")
async def health():
    return {"status": "ok", "service": "ibiza-nature-routes"}