"use client";

import Link from "next/link";
import { Star, MapPin, Clock, Users, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface RouteCardProps {
  id: number;
  title: string;
  slug: string;
  category: string;
  difficulty: string;
  distanceKm: number;
  durationHours: number;
  pricePerPerson: number;
  rating?: number;
  reviewCount?: number;
  imageUrl?: string;
}

const DIFFICULTY_CONFIG: Record<
  string,
  { label: string; className: string }
> = {
  easy: {
    label: "Easy",
    className: "bg-muted text-muted-foreground border border-border",
  },
  moderate: {
    label: "Moderate",
    className: "bg-primary/10 text-primary border border-primary/20",
  },
  hard: {
    label: "Hard",
    className: "bg-primary/20 text-primary border border-primary/30",
  },
  expert: {
    label: "Expert",
    className: "bg-primary text-primary-foreground border border-primary",
  },
};

const CATEGORY_LABELS: Record<string, string> = {
  hiking: "Hiking",
  cycling: "Cycling",
  kayaking: "Kayaking",
  birdwatching: "Birdwatching",
  snorkeling: "Snorkeling",
  photography: "Photography",
  multi_activity: "Multi-Activity",
  wildlife: "Wildlife",
  geological: "Geological",
};

function StarRating({ rating, count }: { rating: number; count?: number }) {
  const full = Math.floor(rating);
  const partial = rating - full;
  const empty = 5 - Math.ceil(rating);

  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5">
        {Array.from({ length: full }).map((_, i) => (
          <Star
            key={`full-${i}`}
            size={13}
            className="fill-primary text-primary"
          />
        ))}
        {partial > 0 && (
          <span className="relative inline-block">
            <Star size={13} className="text-border" />
            <span
              className="absolute inset-0 overflow-hidden"
              style={{ width: `${partial * 100}%` }}
            >
              <Star size={13} className="fill-primary text-primary" />
            </span>
          </span>
        )}
        {Array.from({ length: empty }).map((_, i) => (
          <Star key={`empty-${i}`} size={13} className="text-border" />
        ))}
      </div>
      <span className="text-xs font-medium text-foreground">
        {rating.toFixed(1)}
      </span>
      {count !== undefined && (
        <span className="text-xs text-muted-foreground">({count})</span>
      )}
    </div>
  );
}

export default function RouteCard({
  id,
  title,
  slug,
  category,
  difficulty,
  distanceKm,
  durationHours,
  pricePerPerson,
  rating,
  reviewCount,
  imageUrl,
}: RouteCardProps) {
  const difficultyKey = difficulty?.toLowerCase() ?? "easy";
  const difficultyConfig =
    DIFFICULTY_CONFIG[difficultyKey] ?? DIFFICULTY_CONFIG.easy;

  const categoryLabel = CATEGORY_LABELS[category] ?? category;

  const formattedDuration =
    durationHours < 1
      ? `${Math.round(durationHours * 60)}m`
      : durationHours % 1 === 0
      ? `${durationHours}h`
      : `${Math.floor(durationHours)}h ${Math.round((durationHours % 1) * 60)}m`;

  const resolvedImage =
    imageUrl ?? `https://picsum.photos/seed/${slug}/600/400`;

  return (
    <Link
      href={`/routes/${id}`}
      className={cn(
        "group relative flex flex-col rounded-2xl border border-border bg-card shadow-sm",
        "hover:shadow-lg hover:shadow-primary/5 hover:border-primary/20",
        "hover:scale-[1.02] transition-all duration-200",
        "animate-in fade-in slide-in-from-bottom-4 duration-500",
        "overflow-hidden"
      )}
    >
      {/* ── Image ─────────────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden aspect-[3/2] bg-muted">
        <img
          src={`https://picsum.photos/seed/${slug}/600/400`}
          alt={`${title} — ${categoryLabel} route in Ibiza`}
          className={cn(
            "w-full h-full object-cover",
            "transition-transform duration-500 ease-out",
            "group-hover:scale-110"
          )}
          loading="lazy"
        />

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-card/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Category chip — top left */}
        <div className="absolute top-3 left-3">
          <span className="inline-flex items-center rounded-full bg-card/80 backdrop-blur-sm border border-border px-2.5 py-1 text-xs font-medium text-foreground">
            {categoryLabel}
          </span>
        </div>

        {/* Difficulty badge — top right */}
        <div className="absolute top-3 right-3">
          <span
            className={cn(
              "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold backdrop-blur-sm",
              difficultyConfig.className
            )}
          >
            {difficultyConfig.label}
          </span>
        </div>
      </div>

      {/* ── Body ──────────────────────────────────────────────────────────── */}
      <div className="flex flex-col flex-1 p-5 gap-3">
        {/* Title */}
        <h3 className="font-semibold text-base leading-snug text-foreground line-clamp-2 group-hover:text-primary transition-colors duration-150">
          {title}
        </h3>

        {/* Rating */}
        {rating !== undefined && rating > 0 && (
          <StarRating rating={rating} count={reviewCount} />
        )}

        {/* Distance / Duration chips */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-muted border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground">
            <MapPin size={12} className="text-primary flex-shrink-0" />
            {distanceKm.toFixed(1)} km
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-muted border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground">
            <Clock size={12} className="text-primary flex-shrink-0" />
            {formattedDuration}
          </span>
        </div>

        {/* Divider */}
        <div className="border-t border-border" />

        {/* Price + CTA */}
        <div className="flex items-center justify-between mt-auto">
          <div className="flex flex-col">
            <span className="text-xs text-muted-foreground leading-none mb-0.5">
              From
            </span>
            <span className="text-lg font-bold text-foreground leading-none">
              €{pricePerPerson.toFixed(0)}
              <span className="text-xs font-normal text-muted-foreground ml-1">
                / person
              </span>
            </span>
          </div>

          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold",
              "bg-primary text-primary-foreground",
              "group-hover:bg-primary/90 active:scale-95",
              "transition-all duration-150"
            )}
          >
            Book now
            <ChevronRight
              size={12}
              className="transition-transform duration-150 group-hover:translate-x-0.5"
            />
          </span>
        </div>
      </div>
    </Link>
  );
}