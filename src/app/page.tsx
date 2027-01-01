"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { BookOpen } from "lucide-react";
import { TOPICS, DEFAULT_TOPICS } from "@/lib/topics";
import { rankArticles, loadSignals, recordDismissed, undismiss } from "@/lib/personalize";
import { useFeed } from "@/hooks/useFeed";
import Nav from "@/components/Nav";
import ExploreTopics from "@/components/ExploreTopics";
import InfiniteFeed, { FeedSkeleton } from "@/components/Feed";
import Reader from "@/components/Reader";
import GoToTop from "@/components/GoToTop";
import SkimLogo from "@/components/SkimLogo";

export default function Home() {
  const router = useRouter();
  const feed = useFeed();
  const [readerUrl, setReaderUrl] = useState<string | null>(null);
  const [hiddenIds, setHiddenIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const deep = params.get("article");
      if (deep) {
        try {
          localStorage.setItem("skim_visited", "1");
        } catch {}
        let decoded = deep;
        try {
          decoded = decodeURIComponent(deep);
        } catch {
          decoded = deep; // malformed encoding — use raw value
        }
        setReaderUrl(decoded);
        return;
      }
      const visited = localStorage.getItem("skim_visited");
      if (!visited) router.replace("/welcome");
    } catch {}
  }, [router]);

  useEffect(() => {
    setHiddenIds(loadSignals().dismissed);
  }, [feed.hydrated]);

  const signals = useMemo(() => loadSignals(), [feed.articles.length, hiddenIds.length]);
  const ranked = useMemo(() => rankArticles(feed.articles, signals), [feed.articles, signals]);
  const visible = useMemo(() => ranked.slice(0, feed.visibleCount), [ranked, feed.visibleCount]);
  const selectedLabels = useMemo(
    () =>
      (feed.selected ?? [])
        .map((slug) => TOPICS.find((t) => t.slug === slug)?.label)
        .filter((x): x is string => !!x),
    [feed.selected]
  );

  if (!feed.hydrated) {
    return (
      <div className="flex h-dvh items-center justify-center bg-[#0f1b3e]">
        <SkimLogo compact />
      </div>
    );
  }

  const selected = feed.selected;

  return (
    <div className="skim-doodle min-h-dvh bg-[#0f1b3e]">
      <div className="sticky top-0 z-40 bg-[#0f1b3e]/95 backdrop-blur-sm">
        <Nav />
      </div>

      <CompactHero onStart={() => feed.feedRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })} />

      <section
        ref={feed.feedRef}
        className="relative -mt-6 rounded-t-[32px] bg-[#fff6e3] px-4 pb-16 pt-9 sm:px-6 sm:pt-11"
      >
        <div className="snap-start">
          <ExploreTopics
            selected={selected ?? DEFAULT_TOPICS}
            onChange={feed.saveTopics}
            loading={feed.loading}
            count={feed.articles.length}
          />
        </div>

        <div className="mx-auto mt-8 max-w-3xl">
          {feed.loading && <FeedSkeleton count={2} />}

          {feed.error && (
            <div className="rounded-[28px] bg-[#0f1b3e] p-7 text-center shadow-[var(--elev-lg)]">
              <p className="font-display text-lg font-bold text-[#fff6e3]">Oh no, we lost the trail</p>
              <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[var(--mist)]">{feed.error}</p>
              <button
                onClick={() => selected && feed.loadFeed(selected)}
                className="mt-5 rounded-full bg-[#ffc94d] px-6 py-3 text-sm font-extrabold text-[#0f1b3e] transition-transform active:scale-95"
              >
                Try again
              </button>
            </div>
          )}

          {!feed.loading && !feed.error && (!selected || selected.length === 0) && (
            <div className="rounded-[28px] border-2 border-dashed border-[#e3b53f]/70 bg-white/60 p-9 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#ffc94d]/25 text-[#a9760f]">
                <BookOpen className="h-7 w-7" strokeWidth={2} aria-hidden="true" />
              </span>
              <p className="font-display mt-4 text-xl font-bold text-[#0f1b3e]">Pick your topics to start</p>
              <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-[var(--ink-soft)]">
                Tap some topics above, then your feed fills with stories worth your time.
              </p>
            </div>
          )}

          {!feed.loading && !feed.error && selected && selected.length > 0 && feed.articles.length === 0 && (
            <div className="py-16 text-center text-[var(--ink-soft)]">
              <p className="text-lg font-bold text-[#0f1b3e]">No stories yet</p>
              <p className="mt-1 text-sm">Try a couple more topics — fresh reads are a tap away.</p>
            </div>
          )}

          {feed.articles.length > 0 && (
            <InfiniteFeed
              articles={visible}
              hasMore={feed.hasMore}
              exhausted={feed.exhausted}
              loadingMore={feed.loadingMore}
              loadMoreError={feed.loadMoreError}
              sentinelRef={feed.sentinelRef}
              onOpen={setReaderUrl}
              onLoadMore={() => void feed.loadMore()}
              onDismiss={(a) => {
                recordDismissed(a.id);
                setHiddenIds(loadSignals().dismissed);
              }}
              hiddenIds={hiddenIds}
              onUndoDismiss={(id) => {
                undismiss(id);
                setHiddenIds(loadSignals().dismissed);
              }}
              title="Today's Skim"
              subtitle="Ranked from what you read, save and skip."
              tags={selectedLabels}
            />
          )}
        </div>
      </section>

      <footer className="bg-[#fff6e3] px-4 pb-28 pt-2 text-center text-sm font-semibold text-[var(--ink-soft)] md:pb-10">
        Skim · Swipe. Read. Grow. · Thoughtful reads, kept on this device.
      </footer>

      {readerUrl && <Reader url={readerUrl} onClose={() => setReaderUrl(null)} />}
      <GoToTop />
    </div>
  );
}

function CompactHero({ onStart }: { onStart: () => void }) {
  const heroRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = heroRef.current;
        const scrollY = window.scrollY;
        const heroH = el?.offsetHeight || 360;
        const p = Math.min(1, Math.max(0, scrollY / (heroH * 0.85)));
        setProgress((prev) => (Math.abs(prev - p) < 0.005 ? prev : p));
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const hidden = progress >= 1;
  const translateY = -(progress * 90);
  const opacity = 1 - Math.min(1, progress * 1.2);

  return (
    <div ref={heroRef} className="skim-doodle relative overflow-hidden bg-[#0f1b3e]">
      <div
        aria-hidden={hidden}
        style={{
          opacity,
          transform: `translateY(${translateY}px)`,
          transformOrigin: "top center",
          pointerEvents: hidden ? "none" : "auto",
          visibility: hidden ? "hidden" : "visible",
          willChange: "transform, opacity",
        }}
        className="relative mx-auto flex w-full max-w-6xl flex-col items-center gap-8 px-4 pb-20 pt-10 sm:px-6 sm:pb-24 sm:pt-14 lg:grid lg:grid-cols-[1.15fr_0.85fr] lg:gap-10"
      >
        <div className="text-center lg:text-left">
          <h1 className="text-[44px] font-black leading-[1.02] tracking-[-0.03em] text-white sm:text-6xl lg:text-[76px]">
            Read something
            <br />
            that{" "}
            <span className="relative inline-block pb-1">
              sticks.
              <svg
                viewBox="0 0 220 16"
                preserveAspectRatio="none"
                className="absolute -bottom-0.5 left-0 h-3 w-full text-[#ffc94d]"
                aria-hidden="true"
              >
                <path
                  d="M6 11 Q110 2 214 10"
                  stroke="currentColor"
                  strokeWidth="8"
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
            </span>
          </h1>
          <p className="mx-auto mt-5 max-w-md text-base leading-relaxed text-[var(--mist)] sm:text-lg lg:mx-0">
            Thoughtful stories from Medium, picked around the topics you love. Skim fast, remember
            more.
          </p>
          <div className="mt-7 flex flex-col items-center gap-2.5 sm:flex-row sm:flex-wrap sm:gap-3 lg:justify-start">
            <button
              type="button"
              onClick={onStart}
              className="rounded-full bg-[#ffc94d] px-7 py-3.5 text-sm font-black text-[#0f1b3e] shadow-[0_16px_36px_-14px_rgba(0,0,0,0.7)] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]"
            >
              Start reading
            </button>
            <span className="text-center text-xs font-bold text-white/50 sm:text-left">
              No account · stays on this device
            </span>
          </div>
        </div>

        <figure className="m-0 flex justify-center lg:justify-end" aria-hidden="true">
          <img
            src="/hero-blob.png"
            alt=""
            width={720}
            height={720}
            className="w-40 select-none drop-shadow-[0_24px_44px_rgba(0,0,0,0.4)] sm:w-60 lg:w-full lg:max-w-[420px] lg:animate-floaty"
          />
        </figure>
      </div>

      <svg
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-12 w-full text-[#fff6e3] sm:h-20"
        aria-hidden="true"
      >
        <path
          fill="currentColor"
          d="M0,64 C120,32 240,32 360,56 C480,80 600,80 720,60 C840,40 960,32 1080,48 C1200,64 1320,48 1440,56 L1440,120 L0,120 Z"
        />
      </svg>
    </div>
  );
}
