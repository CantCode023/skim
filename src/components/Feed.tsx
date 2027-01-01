"use client";

import { useEffect, useState } from "react";
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Clock,
  Share2,
  Sprout,
  X,
} from "lucide-react";
import type { Article } from "@/lib/medium";
import { toggleBookmark, isBookmarked } from "@/lib/bookmarks";
import { formatDate, initials, sourceNameFromUrl } from "@/lib/source";
import ShareModal from "./ShareModal";
import TopicCover, { tagLabel } from "./TopicCover";

function estReadMinutes(snippet: string, fallback = 5): number {
  const words = (snippet || "").split(/\s+/).filter(Boolean).length;
  return Math.max(3, Math.min(9, Math.round(words / 3) + 3 || fallback));
}

function IconButton({
  label,
  active = false,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  onClick: (e: React.MouseEvent) => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active}
      onClick={(e) => {
        e.stopPropagation();
        onClick(e);
      }}
      className={`flex h-10 w-10 items-center justify-center rounded-full border transition-colors duration-200 active:scale-90 ${
        active
          ? "border-[#ffc94d] bg-[#ffc94d] text-[#0f1b3e] shadow-[0_8px_20px_-8px_rgba(255,180,40,0.9)]"
          : "border-[var(--line-strong)] bg-white text-[#3a4470] hover:border-[#0f1b3e]/25 hover:bg-[#0f1b3e]/[0.05]"
      }`}
    >
      {children}
    </button>
  );
}

function FeedCard({
  article,
  onOpen,
  onBookmarkChange,
  onDismiss,
}: {
  article: Article;
  onOpen: () => void;
  onBookmarkChange?: () => void;
  onDismiss?: (article: Article) => void;
}) {
  const [bookmarked, setBookmarked] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setBookmarked(isBookmarked(article.id, article.link));
  }, [article.id, article.link]);

  const readDate = formatDate(article.pubDate);
  const readMin = estReadMinutes(article.snippet);
  const source = sourceNameFromUrl(article.link);
  const tag = tagLabel(article.tag);

  const flipBookmark = (e: React.MouseEvent) => {
    e.stopPropagation();
    const now = toggleBookmark(article);
    setBookmarked(now);
    onBookmarkChange?.();
  };

  const dismiss = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDismiss?.(article);
  };

  return (
    <>
      <article className="group relative flex flex-col overflow-hidden rounded-[26px] border border-[#0f1b3e]/[0.07] bg-[var(--paper)] shadow-[var(--elev-sm)] transition-shadow duration-300 hover:shadow-[var(--elev-md)]">
        {/* Whole-card tap target, sibling to content so no nested buttons */}
        <button
          type="button"
          onClick={onOpen}
          aria-label={`Read “${article.title}”`}
          className="card-stretch absolute inset-0 z-0 rounded-[26px]"
        />

        {/* Media */}
        <div className="pointer-events-none relative z-10 h-44 w-full overflow-hidden sm:h-56">
          {article.thumbnail && !imgError ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={article.thumbnail}
              alt=""
              loading="lazy"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
            />
          ) : (
            <TopicCover tag={article.tag} />
          )}
        </div>

        {/* Body */}
        <div className="pointer-events-none relative z-10 flex flex-1 flex-col p-5 sm:p-7">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0f1b3e]/[0.06] px-2.5 py-1 text-[11px] font-extrabold text-[#3a4470]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#0f1b3e]/50" aria-hidden="true" />
              {source}
            </span>
            <span className="inline-flex items-center rounded-full bg-[#ffc94d]/25 px-2.5 py-1 text-[11px] font-extrabold text-[#7c5a10]">
              {tag}
            </span>
            <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-bold text-[var(--ink-soft)]">
              <Clock className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden="true" />
              {readMin} min
            </span>
          </div>

          <h3 className="mt-3 text-[21px] font-black leading-[1.18] tracking-[-0.015em] text-[#0f1b3e] line-clamp-3 sm:text-[25px]">
            {article.title}
          </h3>

          <p className="mt-2 text-[14.5px] leading-[1.65] text-[var(--ink-soft)] line-clamp-3 sm:text-[15px]">
            {article.snippet}
          </p>

          <div className="mt-3.5 flex min-w-0 items-center gap-2 text-[12.5px] font-bold text-[var(--ink-soft)]">
            <span
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0f1b3e] text-[9px] font-black text-[#ffc94d]"
              aria-hidden="true"
            >
              {initials(article.author)}
            </span>
            <span className="truncate">{article.author || "Unknown author"}</span>
            {readDate && (
              <>
                <span className="text-[var(--ink-faint)]" aria-hidden="true">
                  ·
                </span>
                <span className="shrink-0">{readDate}</span>
              </>
            )}
          </div>

          <div className="mt-5 flex items-center justify-between gap-3 border-t border-[var(--line)] pt-4">
            <span
              aria-hidden="true"
              className="inline-flex items-center gap-2 rounded-full bg-[#0f1b3e] px-5 py-2.5 text-[13px] font-extrabold text-[#ffc94d] shadow-[0_12px_26px_-14px_rgba(15,27,62,0.8)]"
            >
              Read story
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                strokeWidth={2.6}
                aria-hidden="true"
              />
            </span>
            <div className="pointer-events-auto flex items-center gap-1.5">
              <IconButton
                label={bookmarked ? "Remove bookmark" : "Bookmark story"}
                active={bookmarked}
                onClick={flipBookmark}
              >
                {bookmarked ? (
                  <BookmarkCheck className="h-[18px] w-[18px] animate-pop" strokeWidth={2.2} />
                ) : (
                  <Bookmark className="h-[18px] w-[18px]" strokeWidth={2.2} />
                )}
              </IconButton>
              <IconButton label="Share story" onClick={() => setShowShare(true)}>
                <Share2 className="h-[18px] w-[18px]" strokeWidth={2.2} />
              </IconButton>
              {onDismiss && (
                <IconButton label="Not interested in this story" onClick={dismiss}>
                  <X className="h-[18px] w-[18px]" strokeWidth={2.2} />
                </IconButton>
              )}
            </div>
          </div>
        </div>
      </article>

      <ShareModal
        open={showShare}
        article={{
          title: article.title,
          link: article.link,
          snippet: article.snippet,
          thumbnail: article.thumbnail,
          author: article.author,
        }}
        onClose={() => setShowShare(false)}
      />
    </>
  );
}

export function FeedSkeleton({ count = 2 }: { count?: number }) {
  return (
    <div className="flex flex-col gap-6 sm:gap-8" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="overflow-hidden rounded-[26px] border border-[var(--line)] bg-[var(--paper)] shadow-[var(--elev-sm)]"
        >
          <div className="skeleton h-44 w-full sm:h-56" />
          <div className="space-y-3 p-5 sm:p-7">
            <div className="flex gap-2">
              <div className="skeleton h-6 w-20 rounded-full" />
              <div className="skeleton h-6 w-24 rounded-full" />
            </div>
            <div className="skeleton h-7 w-11/12 rounded-lg" />
            <div className="skeleton h-7 w-3/5 rounded-lg" />
            <div className="skeleton h-4 w-full rounded" />
            <div className="skeleton h-4 w-2/3 rounded" />
            <div className="flex items-center justify-between pt-3">
              <div className="skeleton h-11 w-32 rounded-full" />
              <div className="skeleton h-10 w-32 rounded-full" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function InfiniteFeed({
  articles,
  hasMore,
  exhausted,
  loadingMore,
  loadMoreError,
  sentinelRef,
  onOpen,
  onLoadMore,
  onDismiss,
  onBookmarkChange,
  hiddenIds,
  onUndoDismiss,
  title = "For You",
  subtitle,
  showHeader = true,
}: {
  articles: Article[];
  hasMore: boolean;
  exhausted?: boolean;
  loadingMore?: boolean;
  loadMoreError?: string | null;
  sentinelRef: React.RefObject<HTMLDivElement | null>;
  onOpen: (url: string) => void;
  onLoadMore?: () => void;
  onDismiss?: (article: Article) => void;
  onBookmarkChange?: () => void;
  hiddenIds?: string[];
  onUndoDismiss?: (id: string) => void;
  title?: string;
  subtitle?: string;
  showHeader?: boolean;
  tags?: string[];
}) {
  const visibleArticles = hiddenIds?.length
    ? articles.filter((a) => !hiddenIds.includes(a.id) && !hiddenIds.includes(a.link))
    : articles;

  return (
    <div className="w-full">
      {showHeader && (
        <div className="mb-6">
          <h2 className="text-[26px] font-black tracking-tight text-[#0f1b3e] sm:text-[30px]">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-1 text-sm font-semibold text-[var(--ink-soft)]">{subtitle}</p>
          )}
        </div>
      )}

      <div className="flex flex-col gap-6 sm:gap-8">
        {visibleArticles.map((a, i) => (
          <div
            key={a.id || a.link}
            className="animate-rise-soft"
            style={{ animationDelay: `${Math.min(i, 4) * 70}ms` }}
          >
            <FeedCard
              article={a}
              onOpen={() => onOpen(a.link)}
              onDismiss={onDismiss}
              onBookmarkChange={onBookmarkChange}
            />
          </div>
        ))}

        {hasMore && <div ref={sentinelRef} className="h-10" aria-hidden="true" />}

        {loadingMore && <FeedSkeleton count={1} />}

        {loadMoreError && !loadingMore && (
          <div className="flex flex-col items-center gap-2 rounded-3xl border border-[var(--line)] bg-white/70 px-6 py-6 text-center">
            <p className="text-sm font-bold text-[#0f1b3e]/75">Couldn&apos;t load more — {loadMoreError}</p>
            {onLoadMore && (
              <button
                onClick={onLoadMore}
                className="rounded-full bg-[#0f1b3e] px-5 py-2.5 text-sm font-extrabold text-[#ffc94d] transition-transform active:scale-95"
              >
                Try again
              </button>
            )}
          </div>
        )}

        {exhausted && !loadingMore && (
          <div className="flex flex-col items-center gap-3 rounded-[28px] border border-dashed border-[#e3b53f]/70 bg-white/70 px-6 py-10 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#ffc94d]/25 text-[#a9760f]">
              <Sprout className="h-7 w-7" strokeWidth={2} aria-hidden="true" />
            </span>
            <p className="text-xl font-black text-[#0f1b3e]">You&apos;re all caught up</p>
            <p className="max-w-sm text-sm leading-relaxed text-[var(--ink-soft)]">
              Medium returns the latest stories per topic. Toggle a few more topics above to keep
              the feed fresh — new pieces appear as they&apos;re published.
            </p>
            {hiddenIds && hiddenIds.length > 0 && onUndoDismiss && (
              <button
                onClick={() => hiddenIds.forEach((id) => onUndoDismiss(id))}
                className="mt-1 text-xs font-extrabold text-[#0f1b3e]/70 underline decoration-[#ffc94d] decoration-2 underline-offset-4 transition-colors hover:text-[#0f1b3e]"
              >
                Undo {hiddenIds.length} hidden {hiddenIds.length === 1 ? "story" : "stories"}
              </button>
            )}
          </div>
        )}

        {!hasMore && !exhausted && !loadingMore && articles.length > 0 && (
          <div className="flex items-center justify-center gap-3 py-3 text-[11px] font-black uppercase tracking-[0.22em] text-[#0f1b3e]/40">
            <span className="h-px w-10 bg-current opacity-30" aria-hidden="true" />
            <span>End of this shelf</span>
            <span className="h-px w-10 bg-current opacity-30" aria-hidden="true" />
          </div>
        )}
      </div>
    </div>
  );
}
