"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Leaf, Menu, X, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Routes", href: "/routes" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export default function NavBar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 60);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-in-out",
          scrolled
            ? "bg-card/95 backdrop-blur-md shadow-sm border-b border-border"
            : "bg-transparent"
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Logo */}
            <Link
              href="/"
              className="flex items-center gap-2 group flex-shrink-0"
              onClick={() => setMobileOpen(false)}
            >
              <div
                className={cn(
                  "flex items-center justify-center w-9 h-9 rounded-xl transition-all duration-300",
                  "bg-primary/10 group-hover:bg-primary/20"
                )}
              >
                <Leaf
                  className="w-5 h-5 text-primary transition-transform duration-300 group-hover:rotate-12"
                  strokeWidth={2}
                />
              </div>
              <span
                className={cn(
                  "text-xl font-bold tracking-tight transition-colors duration-300",
                  scrolled
                    ? "text-foreground"
                    : "text-foreground"
                )}
                style={{ fontFamily: "'Space Grotesk', sans-serif" }}
              >
                Ibiza
                <span className="text-primary">Nature</span>
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "relative px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                    "text-muted-foreground hover:text-foreground hover:bg-muted/50",
                    "after:absolute after:bottom-1 after:left-4 after:right-4 after:h-[2px]",
                    "after:bg-primary after:rounded-full after:scale-x-0 after:transition-transform after:duration-200",
                    "hover:after:scale-x-100"
                  )}
                  style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Desktop CTA */}
            <div className="hidden md:flex items-center gap-3">
              <Link
                href="/routes"
                className={cn(
                  "inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold",
                  "bg-primary text-primary-foreground",
                  "hover:opacity-90 active:scale-95 transition-all duration-200",
                  "shadow-sm hover:shadow-md"
                )}
                style={{ fontFamily: "'Space Grotesk', sans-serif" }}
              >
                Book a Route
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Mobile Hamburger */}
            <button
              className={cn(
                "md:hidden flex items-center justify-center w-10 h-10 rounded-lg",
                "text-foreground hover:bg-muted/50 transition-colors duration-200",
                "active:scale-95"
              )}
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
            >
              <span
                className={cn(
                  "absolute transition-all duration-300",
                  mobileOpen ? "opacity-100 rotate-0" : "opacity-0 rotate-90"
                )}
              >
                <X className="w-5 h-5" />
              </span>
              <span
                className={cn(
                  "absolute transition-all duration-300",
                  mobileOpen ? "opacity-0 -rotate-90" : "opacity-100 rotate-0"
                )}
              >
                <Menu className="w-5 h-5" />
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <div
          className={cn(
            "md:hidden overflow-hidden transition-all duration-300 ease-in-out",
            "border-t border-border bg-card/98 backdrop-blur-md",
            mobileOpen ? "max-h-[400px] opacity-100" : "max-h-0 opacity-0"
          )}
        >
          <nav className="flex flex-col px-4 py-4 gap-1">
            {NAV_LINKS.map((link, i) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center px-4 py-3 rounded-xl text-base font-medium",
                  "text-muted-foreground hover:text-foreground hover:bg-muted/50",
                  "transition-all duration-200 active:scale-[0.98]",
                  "animate-in slide-in-from-top-2 fade-in"
                )}
                style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  animationDelay: `${i * 50}ms`,
                  animationFillMode: "both",
                }}
              >
                {link.label}
              </Link>
            ))}

            <div className="pt-3 pb-1 px-1">
              <Link
                href="/routes"
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center justify-center gap-2 w-full px-5 py-3 rounded-xl",
                  "text-sm font-semibold bg-primary text-primary-foreground",
                  "hover:opacity-90 active:scale-95 transition-all duration-200",
                  "shadow-sm animate-in slide-in-from-top-2 fade-in"
                )}
                style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  animationDelay: "200ms",
                  animationFillMode: "both",
                }}
              >
                Book a Route
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </nav>
        </div>
      </header>

      {/* Mobile overlay backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-background/60 backdrop-blur-sm md:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}
    </>
  );
}