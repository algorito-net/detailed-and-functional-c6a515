"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Waves,
  TreePine,
  Sunset,
  Binoculars,
  ArrowRight,
  Star,
  Clock,
  MapPin,
  ChevronRight,
  Mail,
  Mountain,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Route {
  id: number;
  title?: string;
  name?: string;
  slug: string;
  category: string;
  description: string;
  short_description?: string;
  difficulty: string;
  distance_km?: number;
  duration_hours?: number;
  duration_minutes?: number;
  price_per_person?: number;
  price?: number;
  rating?: number;
  review_count?: number;
  image_url?: string;
}

const CATEGORIES = [
  {
    label: "Coastal Cliffs",
    icon: Waves,
    description: "Dramatic sea-carved limestone edges",
    seed: "coastal-cliffs",
    color: "text-primary",
  },
  {
    label: "Pine Forests",
    icon: TreePine,
    description: "Ancient aromatic pine canopies",
    seed: "pine-forest",
    color: "text-primary",
  },
  {
    label: "Salt Flats",
    icon: Binoculars,
    description: "Flamingo habitat & shimmering pans",
    seed: "salt-flats",
    color: "text-primary",
  },
  {
    label: "Sunset Viewpoints",
    icon: Sunset,
    description: "Iconic hilltop golden-hour vistas",
    seed: "sunset-viewpoint",
    color: "text-primary",
  },
];

const TESTIMONIALS = [
  {
    name: "Sofia Martínez",
    location: "Barcelona, Spain",
    text: "The Es Vedrà coastal path left me speechless. Our guide knew every hidden cove and the booking process was seamless.",
    rating: 5,
    avatar: "sofia-m",
  },
  {
    name: "James Howell",
    location: "London, UK",
    text: "Absolutely the best way to experience Ibiza. The salt flats at sunrise with flamingos — I'll never forget it.",
    rating: 5,
    avatar: "james-h",
  },
  {
    name: "Lena Brandt",
    location: "Berlin, Germany",
    text: "We did three routes in one week. Professional guides, small groups, and scenery that rivals anything in the Mediterranean.",
    rating: 5,
    avatar: "lena-b",
  },
];

const DIFFICULTY_COLORS: Record<string, string> = {
  easy: "bg-muted text-muted-foreground",
  Easy: "bg-muted text-muted-foreground",
  moderate: "bg-muted text-primary",
  Moderate: "bg-muted text-primary",
  hard: "bg-muted text-foreground",
  Hard: "bg-muted text-foreground",
};

function RouteCard({ route }: { route: Route }) {
  const title = route.title ?? route.name ?? "Unnamed Route";
  const price = route.price_per_person ?? route.price ?? 0;
  const durationHours =
    route.duration_hours ??
    (route.duration_minutes ? route.duration_minutes / 60 : null);
  const imageUrl =
    route.image_url ??
    `https://picsum.photos/seed/${route.slug}/400/300`;

  return (
    <article className="group rounded-2xl border border-border bg-card shadow-sm hover:shadow-md hover:scale-[1.02] transition-all duration-200 overflow-hidden flex flex-col">
      <div className="relative overflow-hidden aspect-[4/3]">
        <img
          src={imageUrl}
          alt={`Scenic view of ${title}`}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background/60 to-transparent" />
        <span
          className={cn(
            "absolute top-3 right-3 rounded-full px-2.5 py-0.5 text-xs font-medium",
            DIFFICULTY_COLORS[route.difficulty] ?? "bg-muted text-muted-foreground"
          )}
        >
          {route.difficulty}
        </span>
        {(route.rating ?? 0) > 0 && (
          <div className="absolute bottom-3 left-3 flex items-center gap-1 bg-background/80 backdrop-blur-sm rounded-full px-2.5 py-1">
            <Star className="w-3.5 h-3.5 fill-primary text-primary" />
            <span className="text-xs font-medium text-foreground">
              {route.rating?.toFixed(1)}
            </span>
            {route.review_count ? (
              <span className="text-xs text-muted-foreground">
                ({route.review_count})
              </span>
            ) : null}
          </div>
        )}
      </div>

      <div className="p-5 flex flex-col flex-1 gap-3">
        <div>
          <span className="text-xs font-medium text-primary uppercase tracking-widest">
            {route.category}
          </span>
          <h3 className="mt-1 text-lg font-semibold text-foreground leading-snug">
            {title}
          </h3>
          {route.short_description && (
            <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
              {route.short_description}
            </p>
          )}
        </div>

        <div className="flex items-center gap-4 text-sm text-muted-foreground mt-auto">
          {durationHours && (
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              {durationHours % 1 === 0
                ? `${durationHours}h`
                : `${durationHours.toFixed(1)}h`}
            </span>
          )}
          {route.distance_km && (
            <span className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4" />
              {route.distance_km} km
            </span>
          )}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-border">
          <div>
            <span className="text-xs text-muted-foreground">From</span>
            <p className="text-xl font-bold text-foreground">
              €{Number(price).toFixed(0)}
              <span className="text-sm font-normal text-muted-foreground ml-1">
                / person
              </span>
            </p>
          </div>
          <Link
            href={`/routes/${route.slug}`}
            className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground active:scale-95 transition-transform"
          >
            Book Now
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}

function StarRow({ count }: { count: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: count }).map((_, i) => (
        <Star key={i} className="w-4 h-4 fill-primary text-primary" />
      ))}
    </div>
  );
}

export default function HomePage() {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [loadingRoutes, setLoadingRoutes] = useState(true);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    const fetchRoutes = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"}/api/routes?limit=6`
        );
        if (res.ok) {
          const data = await res.json();
          setRoutes(Array.isArray(data) ? data : data.routes ?? data.items ?? []);
        }
      } catch {
        // silently fail — show empty state
      } finally {
        setLoadingRoutes(false);
      }
    };
    fetchRoutes();
  }, []);

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
    }
  };

  return (
    <div className="flex flex-col">
      {/* ─── Hero ─────────────────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <img
          src="https://picsum.photos/seed/ibiza-nature/1600/900"
          alt="Aerial view of Ibiza's rugged natural coastline at golden hour"
          className="absolute inset-0 w-full h-full object-cover"
        />
        {/* gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/40 to-background/90" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center py-24">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/60 backdrop-blur-sm px-4 py-1.5 text-sm font-medium text-primary mb-6">
            <Mountain className="w-4 h-4" />
            Expert-guided nature experiences
          </span>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-foreground leading-[1.1] tracking-tight max-w-4xl mx-auto">
            Discover Ibiza{" "}
            <span className="text-primary">Beyond the Beach</span>
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Trek ancient pine forests, stand atop dramatic sea cliffs, and
            wander flamingo-filled salt flats. Real Ibiza awaits — one guided
            route at a time.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/routes"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-base font-semibold text-primary-foreground shadow-lg hover:opacity-90 active:scale-95 transition-all duration-200"
            >
              Browse Routes
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="#how-it-works"
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-card/60 backdrop-blur-sm px-6 py-3 text-base font-semibold text-foreground hover:bg-card active:scale-95 transition-all duration-200"
            >
              How It Works
              <ChevronRight className="w-5 h-5" />
            </Link>
          </div>

          <div className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-2xl mx-auto">
            {[
              { label: "Curated Routes", value: "40+" },
              { label: "Expert Guides", value: "12" },
              { label: "Happy Hikers", value: "3,000+" },
              { label: "Avg Rating", value: "4.9★" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-border bg-card/50 backdrop-blur-sm p-4"
              >
                <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 animate-bounce">
          <div className="w-px h-8 bg-gradient-to-b from-transparent to-border" />
          <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground" />
        </div>
      </section>

      {/* ─── Featured Categories ───────────────────────────────────────────── */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground tracking-tight">
              Explore by Terrain
            </h2>
            <p className="mt-3 text-muted-foreground max-w-xl mx-auto">
              Ibiza's wild interior and coastline offer four distinct landscapes
              — each with its own magic.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <Link
                  key={cat.label}
                  href={`/routes?category=${encodeURIComponent(cat.label.toLowerCase().replace(" ", "-"))}`}
                  className="group rounded-2xl border border-border bg-card shadow-sm hover:shadow-md hover:scale-[1.02] transition-all duration-200 overflow-hidden"
                >
                  <div className="relative h-36 overflow-hidden">
                    <img
                      src={`https://picsum.photos/seed/${cat.seed}/400/200`}
                      alt={`${cat.label} landscape in Ibiza`}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
                    <div className="absolute bottom-3 left-3 rounded-xl bg-card/70 backdrop-blur-sm p-2">
                      <Icon className={cn("w-5 h-5", cat.color)} />
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-foreground">{cat.label}</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {cat.description}
                    </p>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary">
                      Explore routes
                      <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── How It Works ─────────────────────────────────────────────────── */}
      <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground tracking-tight">
              How It Works
            </h2>
            <p className="mt-3 text-muted-foreground max-w-xl mx-auto">
              From browsing to boots-on-ground in three easy steps.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                title: "Pick Your Route",
                desc: "Browse 40+ curated trails filtered by difficulty, duration, and terrain type.",
                icon: MapPin,
              },
              {
                step: "02",
                title: "Choose a Date & Book",
                desc: "Select an available slot, choose your group size, and secure your spot instantly.",
                icon: Clock,
              },
              {
                step: "03",
                title: "Meet Your Guide",
                desc: "Show up at the meeting point — everything else is handled by our expert local guides.",
                icon: Mountain,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-2xl border border-border bg-card p-6 shadow-sm flex flex-col gap-4"
                >
                  <div className="flex items-start justify-between">
                    <div className="rounded-xl bg-primary/10 p-3">
                      <Icon className="w-6 h-6 text-primary" />
                    </div>
                    <span className="text-4xl font-black text-muted-foreground/20 leading-none">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-foreground">
                    {item.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── Featured Routes ───────────────────────────────────────────────── */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold text-foreground tracking-tight">
                Featured Routes
              </h2>
              <p className="mt-2 text-muted-foreground">
                Handpicked experiences for every kind of nature lover.
              </p>
            </div>
            <Link
              href="/routes"
              className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:opacity-80 transition-opacity shrink-0"
            >
              View all routes
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loadingRoutes ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden animate-pulse"
                >
                  <div className="aspect-[4/3] bg-muted" />
                  <div className="p-5 space-y-3">
                    <div className="h-3 bg-muted rounded-full w-1/3" />
                    <div className="h-5 bg-muted rounded-full w-3/4" />
                    <div className="h-3 bg-muted rounded-full w-full" />
                    <div className="h-3 bg-muted rounded-full w-2/3" />
                    <div className="pt-3 border-t border-border flex justify-between items-center">
                      <div className="h-8 bg-muted rounded-full w-20" />
                      <div className="h-9 bg-muted rounded-lg w-24" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : routes.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {routes.map((route) => (
                <RouteCard key={route.id} route={route} />
              ))}
            </div>
          ) : (
            /* Fallback placeholder cards when API is unavailable */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                {
                  id: 1,
                  slug: "es-vedra-coastal-path",
                  title: "Es Vedrà Coastal Path",
                  category: "coastal",
                  difficulty: "Moderate",
                  distance_km: 8.5,
                  duration_hours: 4,
                  price_per_person: 55,
                  rating: 4.9,
                  review_count: 142,
                  short_description:
                    "Traverse dramatic sea cliffs overlooking Ibiza's most mystical rock.",
                  image_url: "https://picsum.photos/seed/es-vedra/400/300",
                },
                {
                  id: 2,
                  slug: "ses-salines-salt-flats",
                  title: "Ses Salines Salt Flats",
                  category: "wildlife",
                  difficulty: "Easy",
                  distance_km: 6,
                  duration_hours: 2.5,
                  price_per_person: 25,
                  rating: 4.8,
                  review_count: 98,
                  short_description:
                    "Wander flamingo habitat across shimmering pink salt pans at sunrise.",
                  image_url: "https://picsum.photos/seed/salt-flats-ibiza/400/300",
                },
                {
                  id: 3,
                  slug: "pine-forest-interior",
                  title: "Santa Agnès Pine Circuit",
                  category: "forest",
                  difficulty: "Easy",
                  distance_km: 5.2,
                  duration_hours: 2,
                  price_per_person: 30,
                  rating: 4.7,
                  review_count: 76,
                  short_description:
                    "Loop through fragrant pine woodland bursting with wildflowers.",
                  image_url: "https://picsum.photos/seed/pine-ibiza/400/300",
                },
                {
                  id: 4,
                  slug: "cap-blanc-aquifer",
                  title: "Cap Blanc Underground",
                  category: "geological",
                  difficulty: "Moderate",
                  distance_km: 4.5,
                  duration_hours: 3,
                  price_per_person: 45,
                  rating: 4.9,
                  review_count: 54,
                  short_description:
                    "Descend into ancient caves and crystalline underground pools.",
                  image_url: "https://picsum.photos/seed/cave-ibiza/400/300",
                },
                {
                  id: 5,
                  slug: "sa-talaia-summit",
                  title: "Sa Talaia Summit Trek",
                  category: "mountain",
                  difficulty: "Hard",
                  distance_km: 12,
                  duration_hours: 5.5,
                  price_per_person: 65,
                  rating: 5.0,
                  review_count: 38,
                  short_description:
                    "Conquer Ibiza's highest peak for 360° island panoramas.",
                  image_url: "https://picsum.photos/seed/summit-ibiza/400/300",
                },
                {
                  id: 6,
                  slug: "sunset-benirras-walk",
                  title: "Benirràs Sunset Walk",
                  category: "viewpoint",
                  difficulty: "Easy",
                  distance_km: 3.5,
                  duration_hours: 1.5,
                  price_per_person: 20,
                  rating: 4.8,
                  review_count: 211,
                  short_description:
                    "Catch Ibiza's legendary sunset from a dramatic clifftop perch.",
                  image_url: "https://picsum.photos/seed/sunset-ibiza/400/300",
                },
              ].map((route) => (
                <RouteCard key={route.id} route={route} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ─── Testimonials ─────────────────────────────────────────────────── */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground tracking-tight">
              What Hikers Say
            </h2>
            <p className="mt-3 text-muted-foreground max-w-xl mx-auto">
              Real stories from real adventurers who traded beach towels for
              trail dust.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.name}
                className="rounded-2xl border border-border bg-card p-6 shadow-sm flex flex-col gap-4"
              >
                <StarRow count={t.rating} />
                <p className="text-sm text-foreground leading-relaxed flex-1">
                  &ldquo;{t.text}&rdquo;
                </p>
                <div className="flex items-center gap-3 pt-4 border-t border-border">
                  <img
                    src={`https://picsum.photos/seed/${t.avatar}/100/100`}
                    alt={`Portrait of ${t.name}`}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <div>
                    <p className="text-sm font-semibold text-foreground">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.location}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Newsletter ────────────────────────────────────────────────────── */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-2xl mx-auto text-center">
          <div className="rounded-2xl border border-border bg-card p-8 sm:p-12 shadow-sm">
            <div className="flex justify-center mb-5">
              <div className="rounded-xl bg-primary/10 p-4">
                <Mail className="w-7 h-7 text-primary" />
              </div>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
              Stay in the Loop
            </h2>
            <p className="mt-3 text-muted-foreground">
              Get seasonal route drops, early-bird discounts, and wild Ibiza
              dispatches straight to your inbox.
            </p>

            {subscribed ? (
              <div className="mt-8 rounded-xl border border-border bg-muted px-6 py-4">
                <p className="text-sm font-medium text-foreground">
                  🌿 You're in! Watch your inbox for Ibiza nature goodness.
                </p>
              </div>
            ) : (
              <form
                onSubmit={handleNewsletterSubmit}
                className="mt-8 flex flex-col sm:flex-row gap-3"
              >
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="your@email.com"
                  className="flex-1 rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground active:scale-95 transition-transform hover:opacity-90 whitespace-nowrap"
                >
                  Subscribe Free
                </button>
              </form>
            )}

            <p className="mt-4 text-xs text-muted-foreground">
              No spam, ever. Unsubscribe with one click.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}