"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bookmark, Home, User } from "lucide-react";

const TABS = [
  { href: "/", label: "Home", Icon: Home },
  { href: "/bookmarks", label: "Bookmarks", Icon: Bookmark },
  { href: "/profile", label: "Profile", Icon: User },
] as const;

export default function BottomNav() {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");

  return (
    <nav
      aria-label="Primary"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 md:hidden"
    >
      <div className="mx-auto max-w-md px-3 pb-[max(0.7rem,env(safe-area-inset-bottom))]">
        <div className="pointer-events-auto flex items-stretch gap-1 rounded-[24px] border border-white/10 bg-[#0f1b3e]/92 p-1.5 shadow-[0_18px_50px_-12px_rgba(4,8,26,0.8)] backdrop-blur-xl">
          {TABS.map(({ href, label, Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-1 flex-col items-center justify-center gap-0.5 rounded-[18px] px-2 py-2 text-[11px] font-extrabold transition-colors duration-200 ${
                  active ? "bg-[#ffc94d] text-[#0f1b3e]" : "text-[#aeb9de] hover:text-white"
                }`}
              >
                <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 2} aria-hidden="true" />
                {label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
