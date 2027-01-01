# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary users are mindful readers who want to replace doomscrolling with short, meaningful reading in daily or break moments. They browse out of curiosity/habit (not as power users) and want reading to feel calm and worthwhile.

## Product Purpose

Skim ("Swipe. Read. Grow.") is a calm, swipeable web reader that surfaces articles (currently Medium-sourced; multi-source feed planned) and turns browsing into a light read-and-reflect habit. Success means users regularly open/read articles and retain something from them (via quiz/reflection/streak signals), not just scroll endlessly.

## Positioning

Unlike a generic news/feed app, Skim pairs a low-friction reading feed with lightweight learning loops (quiz, written reflection/takeaway, streak/bookmarks) so a quick read can stick, without accounts or a heavy productivity setup.

## Operating Context

Used on personal devices in short sessions (breaks, commute, wind-down). Content is pulled from online article sources and read in-app; reading/progress signals are kept locally on the device. No sign-in flow.

## Capabilities and Constraints

- Browse a topic-based article feed; open and read articles; bookmark; take a quiz; save a reflection/takeaway; see simple reading/streak stats (per current code).
- Local-first, no account: bookmarks, reflections, signals, and streak data are stored on-device (localStorage). No backend user profile/sync in the current product.
- Keep friction low (no login required to start). Keep the "Skim" name and "Swipe. Read. Grow." tone.
- Existing stack: Next.js (App Router) web app. External integrations present in code: Gemini (quiz generation, key-configured) and NewsAPI key present locally (multi-source feed not yet wired). Avoid adding paid services / keep to free/low-cost tier (confirmed preference).
- Open decisions (not yet decided/implemented): multi-source feed (NewsAPI + curated RSS) and public profile/sharing layer (profile notes "public" as future; `/api/me` not implemented).

## Brand Commitments

- Name: **Skim**. Tagline/voice cues in product: "Swipe. Read. Grow." / "Read something that sticks."
- Tone: friendly, calm, encouraging (not hustle-y or guilt-driven). Existing visual identity is navy + warm yellow/cream with a mascot/illustrative feel (incumbent UI).

## Evidence on Hand

- Working codebase in this repo (routes: home feed, welcome/landing, bookmarks, profile; APIs: feed/article/quiz). README is the default Next.js template (no product brief).
- No real testimonials, pricing, benchmarks, or research artifacts provided. Do not fabricate.

## Product Principles

- **Calm over compulsive** — reading should feel unhurried and finite, not an infinite doomscroll.
- **Low friction** — start reading with no account and minimal setup.
- **Retention over volume** — a small takeaway (quiz/reflection/streak) matters more than consuming more.
- **Honest and lightweight** — keep claims, data collection, and complexity minimal; local-first by default.

## Accessibility & Inclusion

No explicit accessibility standard or specific user-need requirements were provided. Keep the UI readable and usable on mobile/desktop (web) and avoid relying on color alone for meaning.
