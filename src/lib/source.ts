// Source / author / date presentation helpers.
// Kept pure so cards, reader and share modal all label sources consistently.

export function sourceNameFromUrl(url?: string | null): string {
  if (!url) return "Web";
  try {
    const host = new URL(url).hostname.replace(/^www\./, "");
    if (/(^|\.)medium\.com$/.test(host) || host === "freedium-mirror.cfd") return "Medium";
    const base = host.split(".")[0] || host;
    return base.charAt(0).toUpperCase() + base.slice(1);
  } catch {
    return "Web";
  }
}

export function initials(name?: string | null): string {
  if (!name || !name.trim()) return "S";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/** RSS feeds sometimes omit pubDate. The old code fell back to "now", which
 *  rendered every undated story as today — treat missing/invalid dates as unknown. */
export function formatDate(value?: string | null): string | null {
  if (!value) return null;
  const t = Date.parse(value);
  if (Number.isNaN(t)) return null;
  return new Date(value).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
