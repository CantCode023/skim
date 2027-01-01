"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Bookmark } from "lucide-react";
import Nav from "@/components/Nav";
import PageHeader from "@/components/PageHeader";
import InfiniteFeed from "@/components/Feed";
import Reader from "@/components/Reader";
import GoToTop from "@/components/GoToTop";
import SkimLogo from "@/components/SkimLogo";
import { loadBookmarks, type BookmarkEntry } from "@/lib/bookmarks";

export default function BookmarksPage() {
  const [entries, setEntries] = useState<BookmarkEntry[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [readerUrl, setReaderUrl] = useState<string | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setEntries(loadBookmarks());
    setHydrated(true);
  }, []);

  const articles = useMemo(() => entries.map((e) => e.article), [entries]);

  if (!hydrated) {
    return (
      <div className="flex h-dvh items-center justify-center bg-[#0f1b3e]">
        <SkimLogo compact />
      </div>
    );
  }

  return (
    <div className="skim-doodle flex min-h-dvh flex-col bg-[#0f1b3e]">
      <div className="sticky top-0 z-40 bg-[#0f1b3e]/95 backdrop-blur-sm">
        <Nav />
      </div>

      <PageHeader
        icon={
          <Bookmark className="h-6 w-6" strokeWidth={2.3} aria-hidden="true" />
        }
        title="Bookmarks"
        description="Your private shelf — saved on this device only. Tap a story to read it, or tap the bookmark again to remove it."
      >
        <span className="tnum inline-flex items-center rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-xs font-extrabold text-[var(--mist)]">
          {articles.length} saved {articles.length === 1 ? "story" : "stories"}
        </span>
      </PageHeader>

      <section className="relative flex-1 rounded-t-[32px] bg-[#fff6e3] px-4 pb-16 pt-10 sm:px-6">
        <div className="mx-auto max-w-3xl">
          {articles.length === 0 ? (
            <div className="px-1 py-10 sm:py-14">
              <div className="flex items-center gap-3">
                <Bookmark className="h-7 w-7 shrink-0 text-[#c08a1e]" strokeWidth={2.1} aria-hidden="true" />
                <h2 className="text-xl font-black tracking-tight text-[#0f1b3e] sm:text-2xl">
                  Nothing saved yet
                </h2>
              </div>
              <p className="mt-2.5 max-w-md text-sm leading-relaxed text-[var(--ink-soft)]">
                Tap the bookmark icon on any story to keep it here for later. No account, no sync —
                just this device.
              </p>
              <Link
                href="/"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#0f1b3e] px-6 py-3 text-sm font-extrabold text-[#ffc94d] shadow-[var(--elev-sm)] transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.98]"
              >
                Find stories to save
                <ArrowRight className="h-4 w-4" strokeWidth={2.6} aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <InfiniteFeed
              articles={articles}
              hasMore={false}
              exhausted
              loadingMore={false}
              loadMoreError={null}
              sentinelRef={sentinelRef}
              onOpen={setReaderUrl}
              onBookmarkChange={() => setEntries(loadBookmarks())}
              title="Your shelf"
              subtitle="Everything you saved, ready to re-read."
              tags={[]}
            />
          )}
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
            setEntries(loadBookmarks());
          }}
        />
      )}
      <GoToTop />
    </div>
  );
}
