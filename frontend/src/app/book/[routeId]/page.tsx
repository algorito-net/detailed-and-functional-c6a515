"use client";

import { useState, useEffect } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { cn } from "@/lib/utils";

// ─── Types ───────────────────────────────────────────────────────────────────

interface Route {
  id: number;
  name: string;
  slug: string;
  category: string;
  difficulty: string;
  duration_minutes: number;
  distance_km: number;
  price_per_person: number;
  image_url?: string;
  meeting_point?: string;
  whats_included?: string[];
}

interface BookingConfirmation {
  booking_reference: string;
  route_name: string;
  date: string;
  participants: number;
  total_price: number;
  guest_name: string;
  guest_email: string;
}

// ─── Zod Schema ──────────────────────────────────────────────────────────────

const guestSchema = z.object({
  first_name: z.string().min(2, "First name must be at least 2 characters"),
  last_name: z.string().min(2, "Last name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  phone: z
    .string()
    .min(7, "Phone number must be at least 7 digits")
    .regex(/^[+\d\s\-()]+$/, "Invalid phone number format"),
  special_requests: z.string().max(500, "Max 500 characters").optional(),
});

type GuestFormData = z.infer<typeof guestSchema>;

// ─── Progress Indicator ──────────────────────────────────────────────────────

function ProgressIndicator({ step }: { step: number }) {
  const steps = [
    { label: "Review", icon: "📋" },
    { label: "Details", icon: "👤" },
    { label: "Confirmed", icon: "✅" },
  ];

  return (
    <div className="flex items-center justify-center gap-0 mb-10">
      {steps.map((s, i) => {
        const idx = i + 1;
        const isCompleted = step > idx;
        const isActive = step === idx;

        return (
          <div key={s.label} className="flex items-center">
            <div className="flex flex-col items-center gap-1.5">
              <div
                className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300",
                  isCompleted
                    ? "bg-primary text-primary-foreground scale-95"
                    : isActive
                    ? "bg-primary text-primary-foreground ring-4 ring-primary/20"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {isCompleted ? (
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.5}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                ) : (
                  idx
                )}
              </div>
              <span
                className={cn(
                  "text-xs font-medium",
                  isActive ? "text-primary" : "text-muted-foreground"
                )}
              >
                {s.label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div
                className={cn(
                  "w-16 md:w-24 h-0.5 mx-2 mb-5 transition-all duration-500",
                  step > idx ? "bg-primary" : "bg-border"
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Step 1: Review Summary ──────────────────────────────────────────────────

function StepReview({
  route,
  date,
  participants,
  onNext,
}: {
  route: Route;
  date: string;
  participants: number;
  onNext: () => void;
}) {
  const totalPrice = route.price_per_person * participants;
  const durationHours = Math.floor((route.duration_minutes ?? 180) / 60);
  const durationMins = (route.duration_minutes ?? 180) % 60;

  const difficultyColor: Record<string, string> = {
    easy: "text-green-400",
    moderate: "text-yellow-400",
    hard: "text-orange-400",
    expert: "text-red-400",
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h2 className="text-2xl font-bold text-foreground mb-1">
        Review Your Booking
      </h2>
      <p className="text-muted-foreground mb-8">
        Confirm the details before proceeding to guest information.
      </p>

      <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden mb-6">
        {/* Route Image */}
        <div className="relative h-52 overflow-hidden">
          <img
            src={
              route.image_url ||
              `https://picsum.photos/seed/${route.slug || route.id}/1200/600`
            }
            alt={route.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-4 left-4">
            <span className="inline-flex items-center rounded-full bg-primary/90 px-3 py-1 text-xs font-semibold text-primary-foreground uppercase tracking-wide">
              {route.category}
            </span>
          </div>
          <div className="absolute bottom-4 right-4">
            <span
              className={cn(
                "inline-flex items-center rounded-full bg-black/50 px-3 py-1 text-xs font-semibold capitalize backdrop-blur-sm",
                difficultyColor[route.difficulty] ?? "text-foreground"
              )}
            >
              {route.difficulty}
            </span>
          </div>
        </div>

        {/* Route Details */}
        <div className="p-6">
          <h3 className="text-xl font-bold text-foreground mb-4">
            {route.name}
          </h3>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {[
              {
                label: "Date",
                value: date
                  ? new Date(date).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })
                  : "Not selected",
                icon: "📅",
              },
              {
                label: "Participants",
                value: `${participants} ${participants === 1 ? "person" : "people"}`,
                icon: "👥",
              },
              {
                label: "Duration",
                value:
                  durationMins > 0
                    ? `${durationHours}h ${durationMins}m`
                    : `${durationHours}h`,
                icon: "⏱️",
              },
              {
                label: "Distance",
                value: `${route.distance_km} km`,
                icon: "📍",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl bg-muted p-3 flex flex-col gap-1"
              >
                <span className="text-lg">{item.icon}</span>
                <span className="text-xs text-muted-foreground font-medium">
                  {item.label}
                </span>
                <span className="text-sm font-semibold text-foreground">
                  {item.value}
                </span>
              </div>
            ))}
          </div>

          {/* Price Breakdown */}
          <div className="rounded-xl border border-border p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">
                €{Number(route.price_per_person).toFixed(2)} × {participants}{" "}
                {participants === 1 ? "person" : "people"}
              </span>
              <span className="text-foreground font-medium">
                €{totalPrice.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Service fee</span>
              <span className="text-foreground font-medium">€0.00</span>
            </div>
            <div className="border-t border-border pt-2 flex justify-between">
              <span className="font-bold text-foreground">Total</span>
              <span className="font-bold text-primary text-lg">
                €{totalPrice.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Included items */}
      {route.whats_included && route.whats_included.length > 0 && (
        <div className="rounded-2xl border border-border bg-card p-5 mb-6">
          <h4 className="font-semibold text-foreground mb-3 text-sm uppercase tracking-wide">
            What&apos;s Included
          </h4>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {route.whats_included.map((item, i) => (
              <li
                key={i}
                className="flex items-center gap-2 text-sm text-muted-foreground"
              >
                <span className="text-primary">✓</span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}

      <button
        onClick={onNext}
        className="w-full rounded-xl bg-primary text-primary-foreground py-3.5 font-semibold text-base hover:opacity-90 active:scale-95 transition-all duration-200 shadow-lg shadow-primary/20"
      >
        Continue to Guest Details →
      </button>
    </div>
  );
}

// ─── Step 2: Guest Details Form ──────────────────────────────────────────────

function StepGuestDetails({
  onNext,
  onBack,
  isSubmitting,
}: {
  onNext: (data: GuestFormData) => void;
  onBack: () => void;
  isSubmitting: boolean;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<GuestFormData>({
    resolver: zodResolver(guestSchema),
  });

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h2 className="text-2xl font-bold text-foreground mb-1">
        Guest Details
      </h2>
      <p className="text-muted-foreground mb-8">
        We&apos;ll send your booking confirmation and route instructions here.
      </p>

      <form onSubmit={handleSubmit(onNext)} className="space-y-5">
        {/* Name Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">
              First Name <span className="text-destructive">*</span>
            </label>
            <input
              {...register("first_name")}
              placeholder="Maria"
              className={cn(
                "w-full rounded-lg border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all",
                errors.first_name ? "border-destructive" : "border-border"
              )}
            />
            {errors.first_name && (
              <p className="text-xs text-destructive mt-1">
                {errors.first_name.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">
              Last Name <span className="text-destructive">*</span>
            </label>
            <input
              {...register("last_name")}
              placeholder="García"
              className={cn(
                "w-full rounded-lg border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all",
                errors.last_name ? "border-destructive" : "border-border"
              )}
            />
            {errors.last_name && (
              <p className="text-xs text-destructive mt-1">
                {errors.last_name.message}
              </p>
            )}
          </div>
        </div>

        {/* Email */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">
            Email Address <span className="text-destructive">*</span>
          </label>
          <input
            {...register("email")}
            type="email"
            placeholder="maria@example.com"
            className={cn(
              "w-full rounded-lg border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all",
              errors.email ? "border-destructive" : "border-border"
            )}
          />
          {errors.email && (
            <p className="text-xs text-destructive mt-1">
              {errors.email.message}
            </p>
          )}
        </div>

        {/* Phone */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">
            Phone Number <span className="text-destructive">*</span>
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm select-none">
              +
            </span>
            <input
              {...register("phone")}
              type="tel"
              placeholder="34 612 345 678"
              className={cn(
                "w-full rounded-lg border bg-background pl-6 pr-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all",
                errors.phone ? "border-destructive" : "border-border"
              )}
            />
          </div>
          {errors.phone && (
            <p className="text-xs text-destructive mt-1">
              {errors.phone.message}
            </p>
          )}
        </div>

        {/* Special Requests */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">
            Special Requests{" "}
            <span className="text-muted-foreground font-normal">
              (optional)
            </span>
          </label>
          <textarea
            {...register("special_requests")}
            rows={4}
            placeholder="Dietary requirements, accessibility needs, occasion celebrations..."
            className={cn(
              "w-full rounded-lg border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all resize-none",
              errors.special_requests ? "border-destructive" : "border-border"
            )}
          />
          {errors.special_requests && (
            <p className="text-xs text-destructive mt-1">
              {errors.special_requests.message}
            </p>
          )}
          <p className="text-xs text-muted-foreground">
            We&apos;ll do our best to accommodate your requests.
          </p>
        </div>

        {/* Privacy note */}
        <div className="rounded-xl bg-muted p-4 flex gap-3 items-start">
          <span className="text-lg mt-0.5">🔒</span>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Your personal data is processed securely and will only be used to
            manage your booking. We never share your details with third parties.
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onBack}
            className="flex-1 rounded-xl border border-border bg-card text-foreground py-3.5 font-semibold text-sm hover:bg-muted active:scale-95 transition-all duration-200"
          >
            ← Back
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-[2] rounded-xl bg-primary text-primary-foreground py-3.5 font-semibold text-sm hover:opacity-90 active:scale-95 transition-all duration-200 shadow-lg shadow-primary/20 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <svg
                  className="w-4 h-4 animate-spin"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v8z"
                  />
                </svg>
                Confirming Booking…
              </>
            ) : (
              "Confirm Booking →"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

// ─── Step 3: Confirmation ────────────────────────────────────────────────────

function StepConfirmation({
  confirmation,
  route,
}: {
  confirmation: BookingConfirmation;
  route: Route;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(confirmation.booking_reference);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({
        title: `Booking Confirmed – ${confirmation.route_name}`,
        text: `I've booked a nature route in Ibiza! Reference: ${confirmation.booking_reference}`,
        url: window.location.href,
      });
    } else {
      handleCopy();
    }
  };

  const handleDownload = () => {
    const content = [
      "IBIZA NATURE ROUTES — BOOKING CONFIRMATION",
      "=".repeat(45),
      "",
      `Booking Reference: ${confirmation.booking_reference}`,
      `Route: ${confirmation.route_name}`,
      `Date: ${new Date(confirmation.date).toLocaleDateString("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })}`,
      `Participants: ${confirmation.participants}`,
      `Total Paid: €${confirmation.total_price.toFixed(2)}`,
      "",
      "GUEST INFORMATION",
      "-".repeat(20),
      `Name: ${confirmation.guest_name}`,
      `Email: ${confirmation.guest_email}`,
      "",
      "MEETING POINT",
      "-".repeat(20),
      route.meeting_point || "Details will be sent via email",
      "",
      "WHAT TO BRING",
      "-".repeat(20),
      "• Comfortable walking shoes",
      "• Sun protection (hat, sunscreen, sunglasses)",
      "• Water bottle (min. 1.5L)",
      "• Light snack or packed lunch",
      "• Camera",
      "",
      "Generated by Ibiza Nature Routes — ibizanatureroutes.com",
    ].join("\n");

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `booking-${confirmation.booking_reference}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 text-center">
      {/* Success Icon */}
      <div className="flex justify-center mb-6">
        <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center ring-8 ring-primary/5">
          <svg
            className="w-10 h-10 text-primary"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
      </div>

      <h2 className="text-3xl font-bold text-foreground mb-2">
        You&apos;re all set! 🎉
      </h2>
      <p className="text-muted-foreground mb-8 max-w-md mx-auto">
        Your adventure in Ibiza is confirmed. We&apos;ve sent full details to{" "}
        <span className="text-foreground font-medium">
          {confirmation.guest_email}
        </span>
        .
      </p>

      {/* Booking Reference */}
      <div className="rounded-2xl border border-primary/30 bg-primary/5 p-6 mb-6 text-left">
        <p className="text-xs text-muted-foreground uppercase tracking-widest font-medium mb-2">
          Booking Reference
        </p>
        <div className="flex items-center justify-between gap-4">
          <span className="text-2xl font-bold text-primary tracking-widest font-mono">
            {confirmation.booking_reference}
          </span>
          <button
            onClick={handleCopy}
            className="rounded-lg border border-border bg-card px-3 py-1.5 text-sm font-medium text-foreground hover:bg-muted active:scale-95 transition-all"
          >
            {copied ? "Copied!" : "Copy"}
          </button>
        </div>
      </div>

      {/* Summary Card */}
      <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden mb-6 text-left">
        <div className="relative h-36 overflow-hidden">
          <img
            src={
              route.image_url ||
              `https://picsum.photos/seed/${route.slug || route.id}/1200/600`
            }
            alt={route.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-3 left-4 right-4">
            <h3 className="text-white font-bold text-lg leading-tight">
              {confirmation.route_name}
            </h3>
          </div>
        </div>

        <div className="p-5 grid grid-cols-3 gap-4">
          {[
            {
              label: "Date",
              value: new Date(confirmation.date).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short",
                year: "numeric",
              }),
            },
            {
              label: "Guests",
              value: `${confirmation.participants} ${
                confirmation.participants === 1 ? "person" : "people"
              }`,
            },
            {
              label: "Total Paid",
              value: `€${confirmation.total_price.toFixed(2)}`,
            },
          ].map((item) => (
            <div key={item.label}>
              <p className="text-xs text-muted-foreground mb-0.5">
                {item.label}
              </p>
              <p className="font-semibold text-sm text-foreground">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Instructions */}
      <div className="rounded-2xl border border-border bg-card p-5 mb-6 text-left">
        <h4 className="font-semibold text-foreground mb-4 flex items-center gap-2">
          <span>📋</span> What Happens Next
        </h4>
        <ol className="space-y-3">
          {[
            {
              step: "1",
              text: "Check your inbox for a detailed confirmation email with all route information.",
            },
            {
              step: "2",
              text: `Meet your guide at ${route.meeting_point || "the designated meeting point (see email)"} 10 minutes before start time.`,
            },
            {
              step: "3",
              text: "Wear comfortable shoes, bring water and sun protection — and enjoy Ibiza's nature!",
            },
          ].map((item) => (
            <li key={item.step} className="flex gap-3 items-start">
              <span className="w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                {item.step}
              </span>
              <span className="text-sm text-muted-foreground leading-relaxed">
                {item.text}
              </span>
            </li>
          ))}
        </ol>
      </div>

      {/* What to bring */}
      <div className="rounded-2xl border border-border bg-card p-5 mb-8 text-left">
        <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
          <span>🎒</span> What to Bring
        </h4>
        <ul className="grid grid-cols-2 gap-2">
          {[
            "Comfortable walking shoes",
            "Sun hat & sunscreen",
            "Water (min. 1.5L)",
            "Light snack or lunch",
            "Camera or phone",
            "Sense of adventure",
          ].map((item) => (
            <li
              key={item}
              className="flex items-center gap-2 text-sm text-muted-foreground"
            >
              <span className="text-primary text-xs">✓</span>
              {item}
            </li>
          ))}
        </ul>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3">
        <button
          onClick={handleDownload}
          className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-border bg-card text-foreground py-3 font-semibold text-sm hover:bg-muted active:scale-95 transition-all duration-200"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
            />
          </svg>
          Download Confirmation
        </button>
        <button
          onClick={handleShare}
          className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground py-3 font-semibold text-sm hover:opacity-90 active:scale-95 transition-all duration-200 shadow-lg shadow-primary/20"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
            />
          </svg>
          Share Booking
        </button>
      </div>

      <p className="text-xs text-muted-foreground mt-6">
        Questions? Contact us at{" "}
        <a
          href="mailto:hello@ibizanatureroutes.com"
          className="text-primary hover:underline"
        >
          hello@ibizanatureroutes.com
        </a>
      </p>
    </div>
  );
}

// ─── Main Page ───────────────────────────────────────────────────────────────

export default function BookingPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const routeId = params.routeId as string;

  const date = searchParams.get("date") || "";
  const participants = parseInt(searchParams.get("participants") || "2", 10);

  const [step, setStep] = useState(1);
  const [route, setRoute] = useState<Route | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<BookingConfirmation | null>(
    null
  );

  // Fetch route details
  useEffect(() => {
    const fetchRoute = async () => {
      try {
        setLoading(true);
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/api/routes/${routeId}`
        );
        if (!res.ok) throw new Error("Route not found");
        const data = await res.json();
        setRoute(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load route");
      } finally {
        setLoading(false);
      }
    };
    fetchRoute();
  }, [routeId]);

  const handleGuestSubmit = async (data: GuestFormData) => {
    if (!route) return;

    setIsSubmitting(true);
    try {
      const payload = {
        route_id: route.id,
        date,
        participants,
        total_price: route.price_per_person * participants,
        guest_first_name: data.first_name,
        guest_last_name: data.last_name,
        guest_email: data.email,
        guest_phone: data.phone,
        special_requests: data.special_requests || null,
      };

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/api/bookings`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || "Failed to create booking");
      }

      const result = await res.json();

      setConfirmation({
        booking_reference:
          result.booking_reference ||
          `IBZ-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
        route_name: route.name,
        date,
        participants,
        total_price: route.price_per_person * participants,
        guest_name: `${data.first_name} ${data.last_name}`,
        guest_email: data.email,
      });

      setStep(3);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong. Try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Loading State ──
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          <p className="text-muted-foreground text-sm">
            Loading your booking…
          </p>
        </div>
      </div>
    );
  }

  // ── Error State ──
  if (error && !route) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="text-5xl mb-4">😔</div>
          <h2 className="text-2xl font-bold text-foreground mb-2">
            Route Not Found
          </h2>
          <p className="text-muted-foreground mb-6">{error}</p>
          <a
            href="/routes"
            className="inline-flex items-center gap-2 rounded-xl bg-primary text-primary-foreground px-6 py-3 font-semibold hover:opacity-90 transition-all active:scale-95"
          >
            Browse All Routes
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <a
            href={route ? `/routes/${route.slug || routeId}` : "/routes"}
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Back to route
          </a>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground">
            Book Your Adventure
          </h1>
          <p className="text-muted-foreground mt-1">
            Ibiza Nature Routes — secure & instant confirmation
          </p>
        </div>

        {/* Progress */}
        <ProgressIndicator step={step} />

        {/* Global error banner */}
        {error && route && (
          <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 mb-6 flex items-center gap-3">
            <span className="text-destructive text-lg">⚠️</span>
            <p className="text-sm text-destructive">{error}</p>
            <button
              onClick={() => setError(null)}
              className="ml-auto text-destructive hover:opacity-70"
            >
              ×
            </button>
          </div>
        )}

        {/* Step Content */}
        <div className="rounded-2xl border border-border bg-card shadow-sm p-6 md:p-8">
          {step === 1 && route && (
            <StepReview
              route={route}
              date={date}
              participants={participants}
              onNext={() => {
                setStep(2);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />
          )}

          {step === 2 && route && (
            <StepGuestDetails
              onNext={handleGuestSubmit}
              onBack={() => {
                setStep(1);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              isSubmitting={isSubmitting}
            />
          )}

          {step === 3 && confirmation && route && (
            <StepConfirmation confirmation={confirmation} route={route} />
          )}
        </div>

        {/* Trust Badges */}
        {step < 3 && (
          <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-muted-foreground">
            {[
              { icon: "🔒", label: "Secure Checkout" },
              { icon: "✅", label: "Instant Confirmation" },
              { icon: "↩️", label: "Free Cancellation 48h" },
              { icon: "🌿", label: "Eco-Certified Guides" },
            ].map((badge) => (
              <div key={badge.label} className="flex items-center gap-1.5">
                <span>{badge.icon}</span>
                <span>{badge.label}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}