"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Flame, UserRound } from "lucide-react";
import SkimLogo from "./SkimLogo";
import { loadStreak } from "@/lib/streaks";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/bookmarks", label: "Bookmarks" },
  { href: "/profile", label: "Profile" },
  { href: "/welcome", label: "About" },
];

export default function Nav() {
  const pathname = usePathname();
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    setStreak(loadStreak().current);
    const onFocus = () => setStreak(loadStreak().current);
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [pathname]);

  return (
    <header className="relative z-40">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          href="/"
          aria-label="Skim home"
          className="shrink-0 rounded-xl"
          onClick={(e) => {
            if (pathname === "/") {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          }}
        >
          <SkimLogo compact />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => {
            const active = l.href === "/" ? pathname === "/" : pathname === l.href;
            return (
              <Link
                key={l.label}
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={`relative rounded-full px-3.5 py-2 text-sm font-bold transition-colors duration-200 ${
                  active ? "text-[#fff6e3]" : "text-[var(--mist)] hover:text-white"
                }`}
              >
                {l.label}
                {active && (
                  <span className="absolute inset-x-3.5 -bottom-0.5 h-[3px] rounded-full bg-[#ffc94d]" aria-hidden="true" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          {streak > 0 && (
            <Link
              href="/profile"
              aria-label={`${streak} day reading streak — view profile`}
              title={`${streak}-day streak`}
              className="flex items-center gap-1.5 rounded-full border border-[#ffc94d]/30 bg-[#ffc94d]/10 px-3 py-1.5 text-xs font-black text-[#ffc94d] transition-colors hover:bg-[#ffc94d]/20"
            >
              <Flame className="h-4 w-4" strokeWidth={2.4} aria-hidden="true" />
              <span className="tnum">{streak}</span>
            </Link>
          )}
          {/* Mobile profile shortcut — the bottom tab bar carries the full nav */}
          <Link
            href="/profile"
            aria-label="Profile"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-[#fff6e3] transition-colors hover:bg-white/10 md:hidden"
          >
            <UserRound className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </header>
  );
}
