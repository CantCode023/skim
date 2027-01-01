import type { ReactNode } from "react";

/**
 * Compact interior-page masthead. Sits on the navy doodle background; the
 * cream content sheet below overlaps it with rounded top corners.
 * No eyebrow/kicker — the title leads directly.
 */
export default function PageHeader({
  title,
  description,
  icon,
  aside,
  children,
}: {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  aside?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="mx-auto w-full max-w-6xl px-4 pb-12 pt-3 sm:px-6 sm:pb-14">
      <div className="flex flex-wrap items-start justify-between gap-5">
        <div className="min-w-0 max-w-2xl">
          <div className="flex items-center gap-3.5">
            {icon && (
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#ffc94d] text-[#0f1b3e] shadow-[0_14px_30px_-12px_rgba(0,0,0,0.6)]">
                {icon}
              </span>
            )}
            <h1 className="text-[40px] font-black leading-[1.02] tracking-tight text-[#fff6e3] sm:text-[56px]">
              {title}
            </h1>
          </div>
          {description && (
            <p className="mt-3.5 max-w-xl text-[15px] leading-relaxed text-[var(--mist)] sm:text-base">
              {description}
            </p>
          )}
          {children && <div className="mt-5">{children}</div>}
        </div>
        {aside && <div className="shrink-0">{aside}</div>}
      </div>
    </header>
  );
}
