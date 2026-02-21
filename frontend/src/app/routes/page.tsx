"use client";

import { useState, useEffect, useCallback } from "react";
import { cn } from "@/lib/utils";

// ─── Types ────────────────────────────────────────────────────────────────────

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
  max_participants: number;
  price_per_person: number | string;
  rating: number;
  review_count: number;
  image_url?: string;
  meeting_point?: string;
}

type Difficulty = "Easy" | "Moderate" | "Hard";

const CATEGORIES = [
  { value: "hiking", label: "Hiking" },
  { value: "cycling", label: "Cycling" },
  { value: "kayaking", label: "Kayaking" },
  { value: "birdwatching", label: "Birdwatching" },
  { value: "snorkeling", label: "Snorkeling" },
  { value: "photography", label: "Photography" },
  { value: "wildlife", label: "Wildlife" },
  { value: "geological", label: "Geological" },
  { value: "multi_activity", label: "Multi Activity" },
];

const DIFFICULTIES: Difficulty[] = ["Easy", "Moderate", "Hard"];

const DIFFICULTY_COLORS: Record<string, string> = {
  easy: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  Easy: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  moderate: "bg-amber-500/20 text-amber-400 border-amber-500/30",
  Moderate: "bg-amber-500/20 text-amber-400 border-amber-500/30",
  hard: "bg-rose-500/20 text-rose-400 border-rose-500/30",
  Hard: "bg-rose-500/20 text-rose-400 border-rose-500/30",
};

// ─── Route Card ───────────────────────────────────────────────────────────────

function RouteCard({ route }: { route: Route }) {
  const name = route.title || route.name || "Unnamed Route";
  const durationHours =
    route.duration_hours ?? (route.duration_minutes ? route.duration_minutes / 60 : 0);
  const price =
    typeof route.price_per_person === "string"
      ? parseFloat(route.price_per_person)
      : route.price_per_person;
  const difficultyKey = route.difficulty?.toLowerCase();
  const difficultyLabel =
    route.difficulty.charAt(0).toUpperCase() + route.difficulty.slice(1).toLowerCase();

  const imageUrl =
    route.image_url ||
    `https://picsum.photos/seed/${route.slug || route.id}/400/300`;

  const categoryLabel =
    CATEGORIES.find((c) => c.value === route.category)?.label || route.category;

  return (
    <article
      className={cn(
        "group rounded-2xl border border-border bg-card shadow-sm",
        "hover:shadow-xl hover:shadow-primary/5 hover:scale-[1.02]",
        "transition-all duration-300 overflow-hidden flex flex-col"
      )}
    >
      {/* Image */}
      <div className="relative overflow-hidden aspect-[4/3]">
        <img
          src={imageUrl}
          alt={`${name} - nature route in Ibiza`}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            (e.target as HTMLImageElement).src = `https://picsum.photos/seed/${name.replace(/\s+/g, "-")}/400/300`;
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />

        {/* Category badge */}
        <span className="absolute top-3 left-3 rounded-full px-2.5 py-0.5 text-xs font-medium bg-background/80 text-foreground backdrop-blur-sm border border-border">
          {categoryLabel}
        </span>

        {/* Price */}
        <div className="absolute bottom-3 right-3 rounded-xl px-3 py-1.5 bg-primary text-primary-foreground text-sm font-semibold shadow-lg">
          €{price.toFixed(0)}<span className="text-xs font-normal opacity-80">/person</span>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-col flex-1 p-5 gap-3">
        {/* Difficulty */}
        <span
          className={cn(
            "self-start rounded-full px-2.5 py-0.5 text-xs font-medium border",
            DIFFICULTY_COLORS[difficultyKey] || DIFFICULTY_COLORS[route.difficulty] || "bg-muted text-muted-foreground border-border"
          )}
        >
          {difficultyLabel}
        </span>

        {/* Title */}
        <h3 className="text-foreground font-semibold text-lg leading-snug line-clamp-2 group-hover:text-primary transition-colors">
          {name}
        </h3>

        {/* Description */}
        <p className="text-muted-foreground text-sm leading-relaxed line-clamp-2 flex-1">
          {route.short_description || route.description}
        </p>

        {/* Stats row */}
        <div className="flex items-center gap-4 pt-1 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {durationHours < 1
              ? `${Math.round(durationHours * 60)}min`
              : `${durationHours % 1 === 0 ? durationHours : durationHours.toFixed(1)}h`}
          </span>
          {route.distance_km && (
            <span className="flex items-center gap-1.5">
              <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              </svg>
              {route.distance_km}km
            </span>
          )}
          <span className="flex items-center gap-1.5">
            <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Max {route.max_participants}
          </span>
        </div>

        {/* Rating */}
        {route.review_count > 0 && (
          <div className="flex items-center gap-1.5 text-sm">
            <span className="flex">
              {Array.from({ length: 5 }).map((_, i) => (
                <svg
                  key={i}
                  className={cn("w-3.5 h-3.5", i < Math.round(route.rating) ? "text-amber-400" : "text-muted")}
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </span>
            <span className="text-foreground font-medium">{route.rating.toFixed(1)}</span>
            <span className="text-muted-foreground">({route.review_count})</span>
          </div>
        )}

        {/* CTA */}
        <a
          href={`/routes/${route.slug}`}
          className={cn(
            "mt-2 w-full rounded-lg px-4 py-2.5 text-sm font-medium text-center",
            "bg-primary text-primary-foreground",
            "hover:opacity-90 active:scale-95 transition-all duration-150",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          )}
        >
          View Route & Book
        </a>
      </div>
    </article>
  );
}

// ─── Skeleton Card ────────────────────────────────────────────────────────────

function SkeletonCard() {
  return (
    <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden animate-pulse">
      <div className="aspect-[4/3] bg-muted" />
      <div className="p-5 space-y-3">
        <div className="h-5 w-16 rounded-full bg-muted" />
        <div className="h-6 w-3/4 rounded-lg bg-muted" />
        <div className="space-y-1.5">
          <div className="h-4 w-full rounded bg-muted" />
          <div className="h-4 w-5/6 rounded bg-muted" />
        </div>
        <div className="flex gap-4 pt-1">
          <div className="h-4 w-12 rounded bg-muted" />
          <div className="h-4 w-12 rounded bg-muted" />
          <div className="h-4 w-14 rounded bg-muted" />
        </div>
        <div className="h-10 w-full rounded-lg bg-muted mt-2" />
      </div>
    </div>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────

function EmptyState({ onReset }: { onReset: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 px-6 text-center animate-in fade-in duration-500">
      <div className="relative mb-6">
        <div className="w-32 h-32 rounded-full bg-muted flex items-center justify-center">
          <svg
            className="w-16 h-16 text-muted-foreground"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
            />
          </svg>
        </div>
        <div className="absolute -top-1 -right-1 w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
          <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </div>
      </div>
      <h3 className="text-xl font-semibold text-foreground mb-2">No routes found</h3>
      <p className="text-muted-foreground max-w-sm mb-6">
        We couldn't find any routes matching your current filters. Try adjusting your
        search criteria or explore all available routes.
      </p>
      <button
        onClick={onReset}
        className="rounded-lg px-6 py-2.5 font-medium bg-primary text-primary-foreground hover:opacity-90 active:scale-95 transition-all"
      >
        Clear All Filters
      </button>
    </div>
  );
}

// ─── Filter Sidebar ───────────────────────────────────────────────────────────

interface Filters {
  difficulties: string[];
  maxDuration: number;
  categories: string[];
}

interface FilterSidebarProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
  totalCount: number;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

function FilterSidebar({
  filters,
  onChange,
  totalCount,
  mobileOpen,
  onMobileClose,
}: FilterSidebarProps) {
  const toggleDifficulty = (d: string) => {
    const next = filters.difficulties.includes(d)
      ? filters.difficulties.filter((x) => x !== d)
      : [...filters.difficulties, d];
    onChange({ ...filters, difficulties: next });
  };

  const toggleCategory = (c: string) => {
    const next = filters.categories.includes(c)
      ? filters.categories.filter((x) => x !== c)
      : [...filters.categories, c];
    onChange({ ...filters, categories: next });
  };

  const hasActiveFilters =
    filters.difficulties.length > 0 ||
    filters.categories.length > 0 ||
    filters.maxDuration < 12;

  const sidebarContent = (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-foreground font-semibold text-lg">Filters</h2>
        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <button
              onClick={() => onChange({ difficulties: [], maxDuration: 12, categories: [] })}
              className="text-xs text-primary hover:opacity-80 transition-opacity"
            >
              Clear all
            </button>
          )}
          <button
            onClick={onMobileClose}
            className="lg:hidden p-1.5 rounded-lg bg-muted hover:bg-muted/80 transition-colors"
            aria-label="Close filters"
          >
            <svg className="w-4 h-4 text-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      <p className="text-muted-foreground text-sm -mt-4">
        {totalCount} route{totalCount !== 1 ? "s" : ""} available
      </p>

      {/* Difficulty */}
      <div className="space-y-3">
        <h3 className="text-foreground font-medium text-sm uppercase tracking-wider">
          Difficulty
        </h3>
        <div className="space-y-2">
          {DIFFICULTIES.map((d) => {
            const key = d.toLowerCase();
            const checked = filters.difficulties.includes(d);
            return (
              <label
                key={d}
                className={cn(
                  "flex items-center gap-3 p-2.5 rounded-lg cursor-pointer transition-colors",
                  checked ? "bg-primary/10" : "hover:bg-muted"
                )}
              >
                <div
                  className={cn(
                    "w-4 h-4 rounded flex items-center justify-center border transition-colors flex-shrink-0",
                    checked
                      ? "bg-primary border-primary"
                      : "border-border bg-background"
                  )}
                  onClick={() => toggleDifficulty(d)}
                >
                  {checked && (
                    <svg className="w-3 h-3 text-primary-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleDifficulty(d)}
                  className="sr-only"
                />
                <span className={cn("text-sm font-medium flex-1", DIFFICULTY_COLORS[d])}>
                  {d}
                </span>
                <span
                  className={cn(
                    "rounded-full w-1.5 h-1.5",
                    key === "easy"
                      ? "bg-emerald-400"
                      : key === "moderate"
                      ? "bg-amber-400"
                      : "bg-rose-400"
                  )}
                />
              </label>
            );
          })}
        </div>
      </div>

      {/* Divider */}
      <div className="border-t border-border" />

      {/* Duration Range */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-foreground font-medium text-sm uppercase tracking-wider">
            Max Duration
          </h3>
          <span className="text-primary text-sm font-semibold">
            {filters.maxDuration < 12 ? `${filters.maxDuration}h` : "Any"}
          </span>
        </div>
        <div className="space-y-2 px-1">
          <input
            type="range"
            min={1}
            max={12}
            step={0.5}
            value={filters.maxDuration}
            onChange={(e) => onChange({ ...filters, maxDuration: parseFloat(e.target.value) })}
            className={cn(
              "w-full h-1.5 rounded-full appearance-none cursor-pointer",
              "bg-muted [&::-webkit-slider-thumb]:appearance-none",
              "[&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4",
              "[&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary",
              "[&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:cursor-pointer",
              "[&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-background",
              "[&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4",
              "[&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-primary",
              "[&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-background"
            )}
            style={{
              background: `linear-gradient(to right, hsl(var(--primary)) 0%, hsl(var(--primary)) ${((filters.maxDuration - 1) / 11) * 100}%, hsl(var(--muted)) ${((filters.maxDuration - 1) / 11) * 100}%)`,
            }}
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>1h</span>
            <span>6h</span>
            <span>12h+</span>
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="border-t border-border" />

      {/* Categories */}
      <div className="space-y-3">
        <h3 className="text-foreground font-medium text-sm uppercase tracking-wider">
          Category
        </h3>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const selected = filters.categories.includes(cat.value);
            return (
              <button
                key={cat.value}
                onClick={() => toggleCategory(cat.value)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-medium border transition-all duration-150",
                  "active:scale-95",
                  selected
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background text-muted-foreground border-border hover:border-primary/50 hover:text-foreground"
                )}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-64 flex-shrink-0">
        <div className="sticky top-6 rounded-2xl border border-border bg-card p-6 shadow-sm">
          {sidebarContent}
        </div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            onClick={onMobileClose}
          />
          <aside className="absolute left-0 top-0 bottom-0 w-80 max-w-[90vw] bg-card border-r border-border overflow-y-auto p-6 animate-in slide-in-from-left duration-300">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function RoutesPage() {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [sortBy, setSortBy] = useState<"rating" | "price_asc" | "price_desc" | "duration">("rating");

  const [filters, setFilters] = useState<Filters>({
    difficulties: [],
    maxDuration: 12,
    categories: [],
  });

  const fetchRoutes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (filters.difficulties.length > 0) {
        filters.difficulties.forEach((d) => params.append("difficulty", d.toLowerCase()));
      }
      if (filters.categories.length > 0) {
        filters.categories.forEach((c) => params.append("category", c));
      }
      if (filters.maxDuration < 12) {
        params.set("max_duration_hours", String(filters.maxDuration));
      }

      const url = `/api/routes${params.toString() ? `?${params.toString()}` : ""}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Failed to fetch routes (${res.status})`);
      const data = await res.json();
      setRoutes(Array.isArray(data) ? data : data.routes || data.items || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load routes");
      // Fallback demo data
      setRoutes(DEMO_ROUTES);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchRoutes();
  }, [fetchRoutes]);

  const sortedRoutes = [...routes].sort((a, b) => {
    const aPrice = typeof a.price_per_person === "string" ? parseFloat(a.price_per_person) : a.price_per_person;
    const bPrice = typeof b.price_per_person === "string" ? parseFloat(b.price_per_person) : b.price_per_person;
    if (sortBy === "rating") return b.rating - a.rating;
    if (sortBy === "price_asc") return aPrice - bPrice;
    if (sortBy === "price_desc") return bPrice - aPrice;
    if (sortBy === "duration") {
      const aDur = a.duration_hours ?? (a.duration_minutes ? a.duration_minutes / 60 : 0);
      const bDur = b.duration_hours ?? (b.duration_minutes ? b.duration_minutes / 60 : 0);
      return aDur - bDur;
    }
    return 0;
  });

  const activeFilterCount =
    filters.difficulties.length +
    filters.categories.length +
    (filters.maxDuration < 12 ? 1 : 0);

  const handleResetFilters = () => {
    setFilters({ difficulties: [], maxDuration: 12, categories: [] });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Header */}
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0">
          <img
            src="https://picsum.photos/seed/ibiza-routes-hero/1200/400"
            alt="Ibiza nature landscape"
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/70 to-background" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="max-w-2xl animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="inline-flex items-center gap-2 rounded-full px-3 py-1 bg-primary/10 border border-primary/20 text-primary text-xs font-medium mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              Explore Ibiza's Natural Wonders
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground leading-tight mb-4">
              Nature Routes &
              <span className="text-primary"> Adventures</span>
            </h1>
            <p className="text-muted-foreground text-lg leading-relaxed">
              Discover hidden coves, ancient trails, and breathtaking landscapes across
              the island. Expert-guided experiences for all skill levels.
            </p>
          </div>
        </div>
      </section>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Toolbar */}
        <div className="flex items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            {/* Mobile filter toggle */}
            <button
              onClick={() => setMobileFilterOpen(true)}
              className={cn(
                "lg:hidden flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium border transition-colors",
                activeFilterCount > 0
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-foreground border-border hover:bg-muted"
              )}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
              Filters
              {activeFilterCount > 0 && (
                <span className="rounded-full w-5 h-5 flex items-center justify-center bg-primary-foreground text-primary text-xs font-bold">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {/* Results count */}
            <span className="text-muted-foreground text-sm hidden sm:block">
              {loading ? (
                <span className="inline-block w-24 h-4 rounded bg-muted animate-pulse" />
              ) : (
                <>
                  <span className="text-foreground font-semibold">{sortedRoutes.length}</span>{" "}
                  route{sortedRoutes.length !== 1 ? "s" : ""} found
                </>
              )}
            </span>
          </div>

          {/* Sort */}
          <div className="flex items-center gap-2">
            <label htmlFor="sort" className="text-sm text-muted-foreground hidden sm:block whitespace-nowrap">
              Sort by:
            </label>
            <select
              id="sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className={cn(
                "rounded-lg border border-border bg-card text-foreground text-sm px-3 py-2",
                "focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary",
                "cursor-pointer"
              )}
            >
              <option value="rating">Top Rated</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="duration">Shortest First</option>
            </select>
          </div>
        </div>

        {/* Active filter pills */}
        {activeFilterCount > 0 && (
          <div className="flex flex-wrap gap-2 mb-6 animate-in fade-in duration-300">
            {filters.difficulties.map((d) => (
              <span
                key={d}
                className="flex items-center gap-1.5 rounded-full px-3 py-1 bg-primary/10 border border-primary/20 text-primary text-xs font-medium"
              >
                {d}
                <button
                  onClick={() =>
                    setFilters((f) => ({
                      ...f,
                      difficulties: f.difficulties.filter((x) => x !== d),
                    }))
                  }
                  className="hover:opacity-70 transition-opacity"
                  aria-label={`Remove ${d} filter`}
                >
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </span>
            ))}
            {filters.categories.map((c) => {
              const label = CATEGORIES.find((x) => x.value === c)?.label || c;
              return (
                <span
                  key={c}
                  className="flex items-center gap-1.5 rounded-full px-3 py-1 bg-primary/10 border border-primary/20 text-primary text-xs font-medium"
                >
                  {label}
                  <button
                    onClick={() =>
                      setFilters((f) => ({
                        ...f,
                        categories: f.categories.filter((x) => x !== c),
                      }))
                    }
                    className="hover:opacity-70 transition-opacity"
                    aria-label={`Remove ${label} filter`}
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </span>
              );
            })}
            {filters.maxDuration < 12 && (
              <span className="flex items-center gap-1.5 rounded-full px-3 py-1 bg-primary/10 border border-primary/20 text-primary text-xs font-medium">
                ≤ {filters.maxDuration}h
                <button
                  onClick={() => setFilters((f) => ({ ...f, maxDuration: 12 }))}
                  className="hover:opacity-70 transition-opacity"
                  aria-label="Remove duration filter"
                >
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </span>
            )}
          </div>
        )}

        {/* Error banner */}
        {error && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-amber-400 text-sm mb-6 flex items-center gap-2">
            <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span>Showing demo data — {error}</span>
          </div>
        )}

        {/* Main layout: sidebar + grid */}
        <div className="flex gap-8">
          <FilterSidebar
            filters={filters}
            onChange={setFilters}
            totalCount={sortedRoutes.length}
            mobileOpen={mobileFilterOpen}
            onMobileClose={() => setMobileFilterOpen(false)}
          />

          {/* Route grid */}
          <div className="flex-1 min-w-0">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
                  <SkeletonCard key={i} />
                ))}
              </div>
            ) : sortedRoutes.length === 0 ? (
              <EmptyState onReset={handleResetFilters} />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 animate-in fade-in duration-500">
                {sortedRoutes.map((route, index) => (
                  <div
                    key={route.id}
                    className="animate-in fade-in slide-in-from-bottom-4"
                    style={{ animationDelay: `${index * 60}ms`, animationDuration: "400ms" }}
                  >
                    <RouteCard route={route} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Demo Fallback Data ───────────────────────────────────────────────────────

const DEMO_ROUTES: Route[] = [
  {
    id: 1,
    name: "Ses Salines Salt Flats Walk",
    slug: "ses-salines-salt-flats",
    category: "wildlife",
    description:
      "Explore the stunning Ses Salines Natural Park, a protected wetland home to flamingos and over 200 bird species.",
    short_description:
      "Flamingo sightings and shimmering salt pans in a protected coastal wetland.",
    difficulty: "Easy",
    distance_km: 6.0,
    duration_hours: 2.5,
    max_participants: 15,
    price_per_person: 25,
    rating: 4.9,
    review_count: 128,
    image_url: "https://picsum.photos/seed/ses-salines/400/300",
  },
  {
    id: 2,
    name: "Es Vedrà Coastal Path",
    slug: "es-vedra-coastal-path",
    category: "hiking",
    description:
      "Trek along dramatic cliffs with breathtaking views of the mysterious Es Vedrà rock formation rising from the sea.",
    short_description:
      "Dramatic clifftop trail with iconic views of Es Vedrà rising from the Mediterranean.",
    difficulty: "Moderate",
    distance_km: 8.5,
    duration_hours: 4.0,
    max_participants: 10,
    price_per_person: 45,
    rating: 4.8,
    review_count: 96,
    image_url: "https://picsum.photos/seed/es-vedra/400/300",
  },
  {
    id: 3,
    name: "Cap Blanc Aquifer Tour",
    slug: "cap-blanc-aquifer",
    category: "geological",
    description:
      "Descend into the mysterious underground world of Cap Blanc, revealing a submerged freshwater aquifer.",
    short_description:
      "Guided cave tour through ancient stalactite formations and underground pools.",
    difficulty: "Moderate",
    distance_km: 4.5,
    duration_hours: 3.0,
    max_participants: 10,
    price_per_person: 55,
    rating: 4.7,
    review_count: 64,
    image_url: "https://picsum.photos/seed/cap-blanc/400/300",
  },
  {
    id: 4,
    name: "Puig de Missa Summit",
    slug: "puig-de-missa-summit",
    category: "hiking",
    description:
      "Ascend to the highest accessible peak in Santa Eulalia for panoramic island views at golden hour.",
    short_description:
      "Sunset hike to a hilltop church with sweeping 360° views across the island.",
    difficulty: "Easy",
    distance_km: 3.2,
    duration_hours: 1.5,
    max_participants: 20,
    price_per_person: 20,
    rating: 4.6,
    review_count: 203,
    image_url: "https://picsum.photos/seed/puig-missa/400/300",
  },
  {
    id: 5,
    name: "Cala Llonga Sea Kayaking",
    slug: "cala-llonga-kayaking",
    category: "kayaking",
    description:
      "Paddle through crystal-clear waters past hidden sea caves and secret coves only accessible by kayak.",
    short_description:
      "Guided kayak adventure discovering hidden caves and secret beaches by sea.",
    difficulty: "Moderate",
    distance_km: 7.0,
    duration_hours: 3.5,
    max_participants: 8,
    price_per_person: 65,
    rating: 4.9,
    review_count: 87,
    image_url: "https://picsum.photos/seed/kayak-ibiza/400/300",
  },
  {
    id: 6,
    name: "Serra Grossa Night Trek",
    slug: "serra-grossa-night-trek",
    category: "hiking",
    description:
      "A challenging night ascent through pine forests revealing a sky full of stars and bioluminescent organisms.",
    short_description:
      "Dramatic midnight hike under Ibiza's unpolluted star-filled skies.",
    difficulty: "Hard",
    distance_km: 12.0,
    duration_hours: 6.0,
    max_participants: 8,
    price_per_person: 75,
    rating: 4.8,
    review_count: 42,
    image_url: "https://picsum.photos/seed/night-trek/400/300",
  },
];