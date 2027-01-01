"use client";

import { useCallback } from "react";
import { Brain, Heart, Sparkles, Zap } from "lucide-react";
import Nav from "./Nav";
import SkimLogo from "./SkimLogo";

export default function Landing() {
  const dismiss = useCallback(() => {
    try {
      localStorage.setItem("skim_visited", "1");
    } catch {}
    // Hard navigation is more reliable here than router.push during hydration.
    window.location.assign("/");
  }, []);

  return (
    <div className="skim-doodle min-h-dvh bg-[#0f1b3e]">
      <Nav />

      <Hero onStart={dismiss} />
      <Features />

      <section className="relative z-10 mx-auto max-w-6xl px-4 pb-16 pt-2 text-center sm:px-6">
        <button
          type="button"
          onClick={() => {
            try {
              localStorage.setItem("skim_visited", "1");
            } catch {}
            window.location.assign("/");
          }}
          className="font-display rounded-full bg-[#ffc94d] px-8 py-4 text-base font-bold text-[#0f1b3e] shadow-[0_18px_40px_-16px_rgba(0,0,0,0.7)] transition hover:scale-[1.02] active:scale-[0.99]"
        >
          Start Skimming →
        </button>
        <p className="mt-3 text-xs font-bold text-[#fff6e3]/70">
          No account needed — your saves, streaks and notes stay on this device.
        </p>
      </section>

      <footer className="bg-[#0f1b3e] px-4 pb-28 pt-2 text-center text-sm font-semibold text-[#fff6e3]/65 md:pb-10">
        Skim · Swipe. Read. Grow. · Thoughtful reads, made to stick.
      </footer>
    </div>
  );
}

function Hero({ onStart }: { onStart: () => void }) {
  return (
    <div className="relative overflow-hidden px-4 pb-14 pt-6 sm:px-6 sm:pt-8">
      <span className="pointer-events-none absolute left-[8%] top-[32%] text-xl text-[#ffc94d]/70">✦</span>
      <span className="pointer-events-none absolute left-[32%] top-[12%] text-sm text-[#fff6e3]/40">✦</span>
      <span className="pointer-events-none absolute right-[38%] top-[8%] text-lg text-[#ffc94d]/80">✦</span>
      <div className="pointer-events-none absolute -left-20 bottom-10 h-64 w-64 rounded-full bg-[#2b2a5e]/50 blur-2xl" />

      <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-2">
        <div className="text-center lg:text-left">
          <SkimLogo />
          <h1 className="font-display mt-3 text-3xl font-semibold leading-snug text-white sm:text-4xl">
            <span className="mr-2 inline-block -rotate-6 text-[#ffc94d]">›</span>
            Swipe. Read.{" "}
            <span className="relative text-[#ffc94d]">
              Grow.
              <svg viewBox="0 0 120 16" className="absolute -bottom-2 left-0 h-3 w-full">
                <path d="M4 10 Q60 2 116 10" stroke="#ffc94d" strokeWidth="4" strokeLinecap="round" fill="none" />
              </svg>
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-[#fff6e3]/80 lg:mx-0 lg:text-lg">
            Thoughtful stories from Medium, picked around the topics you care about.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <button
              onClick={onStart}
              className="font-display rounded-full bg-[#ffc94d] px-7 py-3.5 text-base font-bold text-[#0f1b3e] shadow-[0_18px_40px_-16px_rgba(0,0,0,0.7)] transition hover:scale-[1.02] active:scale-[0.99]"
            >
              Start Reading →
            </button>
          </div>

        </div>

        <PhoneMockup />
      </div>
    </div>
  );
}

function PhoneMockup() {
  return (
    <div className="relative mx-auto hidden w-full max-w-[380px] select-none sm:block">
      <div className="pointer-events-none absolute -right-6 top-2 rotate-12 text-3xl text-[#ffc94d]">✦</div>
      <div className="pointer-events-none absolute -left-8 top-20 text-2xl text-[#ffc94d]/80">✦</div>
      <svg className="absolute -left-10 top-16 h-16 w-16 text-[#fff6e3]/70" viewBox="0 0 64 64" fill="none">
        <path d="M8 8 C24 40, 40 44, 56 32" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 6" />
        <path d="M48 24 L57 31 L46 35" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div className="relative rotate-[3deg] rounded-[32px] border-[3px] border-[#2a345f] bg-[#0b1230] p-3 shadow-[0_30px_80px_rgba(0,0,0,0.5)]">
        <div className="rounded-[24px] bg-[#121c45] p-4">
          <div className="mb-3 flex items-center justify-between px-1">
            <span className="text-xs font-bold text-white/90">9:41</span>
            <span className="flex items-center gap-1 text-xs text-white/70">📶 🔋</span>
          </div>
          <div className="flex items-center justify-between">
            <SkimLogo compact />
            <span className="text-lg text-white/70">🔖</span>
          </div>
          <div className="mt-4 flex gap-2 overflow-hidden text-xs">
            <span className="shrink-0 rounded-full bg-[#ffc94d] px-3 py-1 font-bold text-[#0f1b3e]">For You</span>
            <span className="shrink-0 rounded-full border border-white/20 px-3 py-1 text-white/70">Self-Improvement</span>
            <span className="shrink-0 rounded-full border border-white/20 px-3 py-1 text-white/70">Psychology</span>
          </div>
          <div className="mt-3 overflow-hidden rounded-2xl bg-[#0f1b3e]">
            <div className="relative flex h-36 items-center justify-center overflow-hidden bg-gradient-to-br from-[#18265c] via-[#101c46] to-[#0a1230]">
              <div
                className="absolute inset-0 opacity-50"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.10) 1px, transparent 0)",
                  backgroundSize: "20px 20px",
                }}
                aria-hidden="true"
              />
              <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.07]">
                <Sparkles className="h-7 w-7 text-[#ffc94d]" strokeWidth={1.8} aria-hidden="true" />
              </span>
            </div>
            <div className="bg-[#1a2455] p-4">
              <p className="font-display text-xl font-bold leading-tight text-white">
                Small Habits,
                <br />
                Big Changes
              </p>
              <p className="mt-1 text-sm text-white/70">A simple guide to building a better you.</p>
              <p className="mt-3 flex items-center gap-2 text-xs font-bold text-white/80">
                <span className="flex h-5 w-5 items-center justify-center rounded bg-white text-[10px] font-black text-black">
                  M
                </span>{" "}
                Medium · 6 min read
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Features() {
  const items = [
    { icon: Sparkles, title: "Curated for You", text: "Thought-provoking reads, handpicked from Medium." },
    { icon: Brain, title: "Grow Your Mind", text: "Learn new ideas, build better habits." },
    { icon: Heart, title: "A Healthier You", text: "Swap mindless scrolling for reads that recharge you." },
    { icon: Zap, title: "One Story at a Time", text: "Small reads. Real takeaways. Momentum." },
  ];
  return (
    <>
      <h2 className="sr-only">Why readers love Skim</h2>
      <div className="relative z-10 mx-auto grid max-w-6xl grid-cols-1 gap-6 rounded-[24px] bg-[#fff6e3] px-6 py-8 text-[#0f1b3e] shadow-[0_20px_60px_rgba(0,0,0,0.25)] sm:grid-cols-2 lg:mx-6 lg:grid-cols-4 xl:mx-auto">
      {items.map((it) => (
        <div key={it.title} className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#ffc94d]/25 text-[#0f1b3e]">
            <it.icon className="h-6 w-6" strokeWidth={2.1} aria-hidden="true" />
          </span>
          <div>
            <h3 className="font-display text-base font-bold leading-tight">{it.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-[#2b3352]">{it.text}</p>
          </div>
        </div>
      ))}
      </div>
    </>
  );
}
