"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Bookmark, BookmarkCheck, ExternalLink, Sparkles } from "lucide-react";
import SkimLogo from "./SkimLogo";
import QuizModal from "./QuizModal";
import { articleCache } from "@/lib/article-cache";
import { recordViewed } from "@/lib/personalize";
import { bumpStreak } from "@/lib/streaks";
import { toggleBookmark, isBookmarked } from "@/lib/bookmarks";
import { anyDialogOpen, useScrollLock } from "@/lib/use-dialog";
import { initials, sourceNameFromUrl } from "@/lib/source";
import type { Article } from "@/lib/medium";

function Avatar({ src, name }: { src?: string | null; name?: string | null }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <span
      className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#0f1b3e] text-sm font-black text-[#ffc94d] ring-2 ring-[#ffc94d]/60"
      aria-hidden="true"
    >
      <span>{initials(name)}</span>
      {src && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          onLoad={() => setLoaded(true)}
          onError={() => setLoaded(false)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
    </span>
  );
}

export default function Reader({ url, onClose }: { url: string; onClose: () => void }) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [showQuiz, setShowQuiz] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);

  useScrollLock(true);

  useEffect(() => {
    setBookmarked(isBookmarked(url, url));
  }, [url]);

  const backRef = useRef<HTMLButtonElement | null>(null);

  // Full-screen reader focus management: move focus in, trap Tab, let Escape
  // close only when the nested quiz dialog is closed, restore focus on exit.
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const focusTimer = window.setTimeout(() => backRef.current?.focus(), 60);
    const FOCUSABLE =
      'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !anyDialogOpen()) {
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key === "Tab" && !anyDialogOpen() && scrollRef.current) {
        const items = Array.from(
          scrollRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)
        ).filter((el) => el.offsetParent !== null);
        if (items.length === 0) return;
        const first = items[0];
        const last = items[items.length - 1];
        const active = document.activeElement as HTMLElement | null;
        if (e.shiftKey && (active === first || !scrollRef.current.contains(active))) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, [onClose]);

  const flipBookmark = () => {
    const cached: any = articleCache.get(url);
    const isFullArticle = cached && typeof cached.link === "string" && typeof cached.id === "string";
    const article: Article = isFullArticle
      ? cached
      : {
          id: url,
          title: data?.title || cached?.title || "Saved story",
          link: url,
          author: data?.author || cached?.author || "Medium",
          pubDate: (() => {
            const t = Date.parse(data?.date || "") || Date.parse(cached?.date || "");
            return isNaN(t) ? null : new Date(t).toISOString();
          })(),
          thumbnail: null,
          snippet: data?.subtitle || cached?.subtitle || "",
          categories: [],
          tag: "saved",
        };
    const now = toggleBookmark(article);
    setBookmarked(now);
  };

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setErr(null);
    setData(null);
    const cached = articleCache.get(url);
    const fetcher = cached
      ? Promise.resolve(cached)
      : fetch(`/api/article?url=${encodeURIComponent(url)}`)
          .then(async (r) => {
            const text = await r.text().catch(() => "");
            if (!r.ok) {
              try {
                const d = JSON.parse(text);
                throw new Error(d.error || `Server error (${r.status})`);
              } catch (e: any) {
                if (e.message && !e.message.startsWith("Server error") && !e.message.startsWith("Unexpected")) throw e;
                throw new Error("Medium is busy right now. Tap Try again in a few seconds.");
              }
            }
            if (!text.trim()) throw new Error("Medium is busy right now. Tap Try again in a few seconds.");
            return JSON.parse(text);
          })
          .then((d) => {
            articleCache.set(url, d);
            return d;
          });
    fetcher
      .then((d) => {
        if (cancelled) return;
        if (d.error) setErr(d.error);
        else {
          setData(d);
          try {
            recordViewed(url, d.author || undefined);
            bumpStreak();
          } catch {}
        }
      })
      .catch((e) => {
        if (!cancelled) setErr(String(e));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [url]);

  const onScroll = () => {
    const el = scrollRef.current;
    const bar = progressRef.current;
    if (!el || !bar) return;
    const max = el.scrollHeight - el.clientHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, el.scrollTop / max)) : 0;
    bar.style.transform = `scaleX(${p})`;
  };

  const source = sourceNameFromUrl(url);

  return (
    <div
      ref={scrollRef}
      onScroll={onScroll}
      className="skim-doodle skim-scroll fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-[#0f1b3e]"
      role="dialog"
      aria-modal="true"
      aria-label="Article reader"
    >
      <div
        className="sticky top-0 z-20 border-b border-white/10 bg-[#0f1b3e]/85 backdrop-blur-md"
        style={{ paddingTop: "env(safe-area-inset-top)" }}
      >
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <button
            ref={backRef}
            type="button"
            onClick={onClose}
            className="flex items-center gap-2 rounded-full bg-[#ffc94d] px-4 py-2 text-sm font-black text-[#0f1b3e] transition-transform active:scale-95"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={2.6} aria-hidden="true" />
            Back
          </button>
          <SkimLogo compact />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={flipBookmark}
              aria-label={bookmarked ? "Remove bookmark" : "Bookmark story"}
              aria-pressed={bookmarked}
              className={`flex h-10 w-10 items-center justify-center rounded-full border transition-colors ${
                bookmarked
                  ? "animate-pop border-[#ffc94d] bg-[#ffc94d] text-[#0f1b3e]"
                  : "border-white/20 bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              {bookmarked ? (
                <BookmarkCheck className="h-[18px] w-[18px]" strokeWidth={2.2} />
              ) : (
                <Bookmark className="h-[18px] w-[18px]" strokeWidth={2.2} />
              )}
            </button>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-10 items-center gap-1.5 rounded-full border border-white/20 px-3.5 text-xs font-extrabold text-[#fff6e3]/85 transition-colors hover:bg-white/10"
            >
              Original
              <ExternalLink className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden="true" />
            </a>
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-[3px] bg-white/10" aria-hidden="true">
          <div ref={progressRef} className="reader-progress h-full w-full bg-[#ffc94d]" style={{ transform: "scaleX(0)" }} />
        </div>
      </div>

      <div
        className="relative mx-auto max-w-3xl px-3 py-6 sm:px-6 sm:py-9"
        style={{ paddingBottom: "max(2.25rem, env(safe-area-inset-bottom))" }}
      >
        <div className="animate-slideup overflow-hidden rounded-[28px] bg-[#fff6e3] px-5 py-7 shadow-[var(--elev-lg)] sm:px-10 sm:py-10">
          {loading && (
            <div className="py-20 text-center text-[#2b3352]">
              <div className="animate-pulse text-3xl">✦</div>
              <p className="mt-2 font-bold">Opening your read…</p>
            </div>
          )}
          {err && (
            <div className="py-20 text-center text-[#0f1b3e]">
              <p className="font-display text-lg font-bold">That page drifted away</p>
              <p className="mx-auto mt-1 max-w-md text-sm leading-relaxed text-[var(--ink-soft)]">{err}</p>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-5 rounded-full bg-[#0f1b3e] px-6 py-3 text-sm font-extrabold text-[#ffc94d] transition-transform active:scale-95"
              >
                Try again
              </button>
            </div>
          )}
          {data && (
            <>
              <div className="mb-5 flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0f1b3e] text-sm font-black text-white">
                  {source.charAt(0)}
                </span>
                <div className="leading-tight">
                  <p className="text-sm font-extrabold text-[#0f1b3e]">{source}</p>
                  {data.freediumUrl && (
                    <p className="text-[11px] font-bold text-[var(--ink-soft)]">via Freedium mirror</p>
                  )}
                </div>
              </div>

              <h1 className="text-[28px] font-black leading-[1.14] tracking-[-0.02em] text-[#0f1b3e] sm:text-[40px]">
                {data.title}
              </h1>
              {data.subtitle && (
                <p className="mt-3 text-lg leading-relaxed text-[#3a4470]">{data.subtitle}</p>
              )}

              <div className="mt-5 flex items-center gap-3 border-y border-[var(--line)] py-4">
                <Avatar src={data.authorAvatar} name={data.author} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-extrabold text-[#0f1b3e]">
                    {data.author || "Medium author"}
                  </p>
                  <p className="truncate text-xs font-semibold text-[var(--ink-soft)]">
                    {[data.date, data.readTime].filter(Boolean).join(" · ")}
                  </p>
                </div>
              </div>

              <article
                className="skim-prose prose prose-zinc mt-6 max-w-none prose-headings:font-display prose-img:rounded-2xl"
                dangerouslySetInnerHTML={{ __html: data.bodyHtml }}
              />

              <div className="mt-10 rounded-[24px] bg-[#ffc94d] p-5 text-center shadow-[var(--elev-sm)] sm:p-6">
                <p className="text-lg font-black text-[#0f1b3e]">Think you got it?</p>
                <p className="mx-auto mt-0.5 max-w-sm text-sm font-semibold text-[#5b470f]">
                  Three quick questions plus your own takeaway. A fresh quiz every time.
                </p>
                <button
                  type="button"
                  onClick={() => setShowQuiz(true)}
                  className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#0f1b3e] px-6 py-3 text-sm font-extrabold text-[#ffc94d] transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.98]"
                >
                  <Sparkles className="h-4 w-4" strokeWidth={2.3} aria-hidden="true" />
                  Test yourself
                </button>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="group mt-5 flex w-full items-center justify-between gap-3 rounded-[20px] bg-[#0f1b3e] p-5 text-left transition-transform duration-150 active:scale-[0.99]"
              >
                <span>
                  <span className="block text-sm font-black text-[#fff6e3]">Finished this one?</span>
                  <span className="mt-0.5 block text-xs font-semibold text-white/65">
                    Back to your feed for the next story.
                  </span>
                </span>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#ffc94d] text-[#0f1b3e] transition-transform group-hover:-translate-x-0.5">
                  <ArrowLeft className="h-5 w-5" strokeWidth={2.4} aria-hidden="true" />
                </span>
              </button>
            </>
          )}
        </div>
      </div>

      <QuizModal
        open={showQuiz && !!data}
        articleUrl={url}
        articleTitle={data?.title || ""}
        bodyHtml={data?.bodyHtml}
        onClose={() => setShowQuiz(false)}
      />
    </div>
  );
}
