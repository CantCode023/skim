"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bookmark,
  Clock,
  Eye,
  Flame,
  Globe,
  Lock,
  PenLine,
  Sparkles,
  Star,
  Trash2,
} from "lucide-react";
import { loadReflections, setVisibility, deleteReflection, type Reflection } from "@/lib/reflections";
import { loadBookmarks } from "@/lib/bookmarks";
import { loadSignals } from "@/lib/personalize";
import { loadStreak } from "@/lib/streaks";
import Nav from "@/components/Nav";
import PageHeader from "@/components/PageHeader";
import Reader from "@/components/Reader";
import InfiniteFeed from "@/components/Feed";
import GoToTop from "@/components/GoToTop";
import SkimLogo from "@/components/SkimLogo";

export default function ProfilePage() {
  const [reflections, setReflections] = useState<Reflection[]>([]);
  const [bookmarks, setBookmarks] = useState(() => loadBookmarks());
  const [signals, setSignals] = useState(() => loadSignals());
  const [streakInfo, setStreakInfo] = useState(() => loadStreak());
  const [hydrated, setHydrated] = useState(false);
  const [readerUrl, setReaderUrl] = useState<string | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setReflections(loadReflections());
    setBookmarks(loadBookmarks());
    setSignals(loadSignals());
    setStreakInfo(loadStreak());
    setHydrated(true);
    window.scrollTo(0, 0);
  }, []);

  const stats = useMemo(() => {
    const read = signals.viewed.length;
    const quizzed = reflections.length;
    const scores = reflections.map((r) => r.score).filter((s): s is number => typeof s === "number");
    const avg = scores.length ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10 : null;
    const authors = new Set(signals.authors).size;
    const topics = new Set(bookmarks.map((b) => b.article.tag)).size;
    return { read, quizzed, avg, authors, topics, bookmarked: bookmarks.length };
  }, [signals, reflections, bookmarks]);

  const flipVis = (id: string) => {
    const cur = reflections.find((r) => r.articleId === id);
    if (!cur) return;
    setVisibility(id, cur.visibility === "private" ? "public" : "private");
    setReflections(loadReflections());
  };

  const remove = (id: string) => {
    deleteReflection(id);
    setReflections(loadReflections());
  };

  if (!hydrated) {
    return (
      <div className="flex h-dvh items-center justify-center bg-[#0f1b3e]">
        <SkimLogo compact />
      </div>
    );
  }

  const statCells = [
    { label: "Articles read", value: String(stats.read), Icon: Eye },
    { label: "Quizzes", value: String(stats.quizzed), Icon: Sparkles },
    { label: "Avg score", value: stats.avg !== null ? `${stats.avg}/3` : "—", Icon: Star },
    { label: "Bookmarks", value: String(stats.bookmarked), Icon: Bookmark },
    { label: "Day streak", value: String(streakInfo.current), Icon: Flame },
    { label: "Longest streak", value: String(streakInfo.longest), Icon: Flame },
  ];

  return (
    <div className="skim-doodle flex min-h-dvh flex-col bg-[#0f1b3e]">
      <div className="sticky top-0 z-40 bg-[#0f1b3e]/95 backdrop-blur-sm">
        <Nav />
      </div>

      <PageHeader
        icon={<Sparkles className="h-6 w-6" strokeWidth={2.2} aria-hidden="true" />}
        title="Profile"
        description="Everything you saved, read, and concluded — kept on this device, private by default."
      >
        <div className="inline-flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#ffc94d] text-[#0f1b3e]">
            <Flame className="h-5 w-5" strokeWidth={2.3} aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-black text-white">
              {streakInfo.current === 0
                ? "Start your streak"
                : `${streakInfo.current} day${streakInfo.current === 1 ? "" : "s"} in a row`}
            </p>
            <p className="text-xs font-semibold text-[var(--mist)]">
              {streakInfo.current === 0
                ? "Open a story to light the flame"
                : streakInfo.current >= 3
                ? "Keep it going — momentum is a superpower"
                : streakInfo.current === 1
                ? "Nice start. Come back tomorrow."
                : "Two days! One more to make it a habit."}
            </p>
          </div>
        </div>
      </PageHeader>

      <section className="relative flex-1 rounded-t-[32px] bg-[#fff6e3] px-4 pb-16 pt-9 sm:px-6 sm:pt-11">
        <div className="mx-auto max-w-3xl">
          {/* Stats — borderless editorial grid with a single top hairline */}
          <div className="border-t border-[var(--line)] pt-8">
            <div className="grid grid-cols-3 gap-x-4 gap-y-8">
              {statCells.map(({ label, value, Icon }) => (
                <div key={label} className="flex flex-col gap-1.5">
                  <Icon className="h-5 w-5 text-[#c08a1e]" strokeWidth={2.2} aria-hidden="true" />
                  <p className="tnum mt-1 text-2xl font-black leading-none tracking-tight text-[#0f1b3e] sm:text-[32px]">
                    {value}
                  </p>
                  <p className="text-[9.5px] font-extrabold uppercase leading-tight tracking-[0.12em] text-[var(--ink-soft)] sm:text-[11px]">
                    {label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Reflections */}
          <div className="mt-12 flex items-end justify-between gap-4">
            <h2 className="text-2xl font-black tracking-tight text-[#0f1b3e] sm:text-[28px]">
              Your conclusions
            </h2>
            <span className="tnum text-xs font-extrabold uppercase tracking-wider text-[var(--ink-soft)]">
              {reflections.length} saved
            </span>
          </div>

          {reflections.length === 0 ? (
            <div className="mt-6 px-1 py-8">
              <div className="flex items-center gap-3">
                <PenLine className="h-7 w-7 shrink-0 text-[#c08a1e]" strokeWidth={2.1} aria-hidden="true" />
                <h3 className="text-xl font-black tracking-tight text-[#0f1b3e]">
                  No conclusions yet
                </h3>
              </div>
              <p className="mt-2.5 max-w-md text-sm leading-relaxed text-[var(--ink-soft)]">
                Finish a story, tap <strong>Test yourself</strong>, and write your takeaway. It
                lives here — only on this device.
              </p>
            </div>
          ) : (
            <div className="mt-6 flex flex-col gap-4">
              {reflections.map((r) => (
                <article
                  key={r.articleId}
                  className="animate-rise-soft rounded-[24px] border border-[var(--line)] bg-white p-5 shadow-[var(--elev-xs)] sm:p-6"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="line-clamp-2 text-base font-extrabold leading-snug text-[#0f1b3e]">
                        {r.articleTitle}
                      </h3>
                      <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-bold text-[var(--ink-soft)]">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
                          {new Date(r.createdAt).toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                        {typeof r.score === "number" && <span>· Quiz {r.score}/3</span>}
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-wider ${
                            r.visibility === "public"
                              ? "bg-[#0f1b3e] text-[#ffc94d]"
                              : "bg-[#0f1b3e]/[0.07] text-[#545f86]"
                          }`}
                        >
                          {r.visibility === "public" ? (
                            <Globe className="h-3 w-3" strokeWidth={2.4} aria-hidden="true" />
                          ) : (
                            <Lock className="h-3 w-3" strokeWidth={2.4} aria-hidden="true" />
                          )}
                          {r.visibility === "public" ? "Public" : "Private"}
                        </span>
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <button
                        type="button"
                        onClick={() => flipVis(r.articleId)}
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--line-strong)] bg-white text-[#0f1b3e] transition-colors hover:border-[#0f1b3e]/30 hover:bg-[#ffc94d]/20"
                        title={r.visibility === "private" ? "Make public" : "Make private"}
                        aria-label={r.visibility === "private" ? "Make conclusion public" : "Make conclusion private"}
                        aria-pressed={r.visibility === "public"}
                      >
                        {r.visibility === "private" ? (
                          <Lock className="h-4 w-4" strokeWidth={2.2} />
                        ) : (
                          <Globe className="h-4 w-4" strokeWidth={2.2} />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(r.articleId)}
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--line-strong)] bg-white text-red-600 transition-colors hover:border-red-200 hover:bg-red-50"
                        title="Delete conclusion"
                        aria-label="Delete conclusion"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={2.2} />
                      </button>
                    </div>
                  </div>

                  <p className="mt-3 whitespace-pre-wrap text-[15px] leading-[1.7] text-[#333c5e]">
                    {r.text}
                  </p>

                  <div className="mt-4">
                    <button
                      type="button"
                      onClick={() => setReaderUrl(r.articleUrl)}
                      className="inline-flex items-center gap-2 rounded-full bg-[#0f1b3e] px-5 py-2.5 text-xs font-extrabold text-[#ffc94d] transition-transform active:scale-95"
                    >
                      Re-read story →
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Bookmarks */}
          <div className="mb-6 mt-12 flex items-end justify-between gap-4">
            <h2 className="text-2xl font-black tracking-tight text-[#0f1b3e] sm:text-[28px]">
              Bookmarks
            </h2>
            <span className="tnum text-xs font-extrabold uppercase tracking-wider text-[var(--ink-soft)]">
              {bookmarks.length} saved
            </span>
          </div>

          {bookmarks.length === 0 ? (
            <p className="rounded-[24px] border border-dashed border-[#e3b53f]/60 bg-white/50 px-6 py-10 text-center text-sm font-semibold leading-relaxed text-[var(--ink-soft)]">
              Nothing saved yet. Tap the bookmark icon on any story to keep it here.
            </p>
          ) : (
            <InfiniteFeed
              articles={bookmarks.map((b) => b.article)}
              hasMore={false}
              exhausted
              loadingMore={false}
              loadMoreError={null}
              sentinelRef={sentinelRef}
              onOpen={setReaderUrl}
              onBookmarkChange={() => {
                setBookmarks(loadBookmarks());
                setSignals(loadSignals());
              }}
              showHeader={false}
              title="Your shelf"
              tags={[]}
            />
          )}

          <p className="mt-10 flex items-start gap-2 text-xs font-semibold leading-relaxed text-[var(--ink-soft)]">
            <Eye className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            Private means only visible on this device. Public is ready for a future profile-sharing
            layer.
          </p>
        </div>
      </section>

      <footer className="bg-[#fff6e3] px-4 pb-28 pt-2 text-center text-sm font-semibold text-[var(--ink-soft)] md:pb-10">
        Skim · Swipe. Read. Grow. · Kept on this device.
      </footer>

      {readerUrl && (
        <Reader
          url={readerUrl}
          onClose={() => {
            setReaderUrl(null);
            setBookmarks(loadBookmarks());
            setSignals(loadSignals());
            setReflections(loadReflections());
            setStreakInfo(loadStreak());
          }}
        />
      )}
      <GoToTop />
    </div>
  );
}
