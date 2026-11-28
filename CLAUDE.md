# Content Agent — Instructions

This file is the brain for the content agent team working this account. Keep it accurate — every agent (Ideator, Hook & Script, Planner, Analyst, DM Manager) reads this for context.

## Who I am

- **Instagram handle:** @DaliaLWoods
- **Niche:** Financial freedom — funding/credit repair coach.
- **Voice / tone:** Confident, direct, no fluff, big sister vibes.

## Competitors (tracked for pattern + idea mining)

- @cheifsbs
- @tahjthecreditcoach
- @amob_gocrazy
- @kendracathey_
- @rileyelevates
- @sashayvonne
- @_smittythegoat_
- @haitian_ceo
- @dubwashington
- @runway_billionaire
- @mr.phenomenalpower
- @kidxmarkie
- @trishonna
- @dariusbenders

## Project layout

- `scripts/` — Node scripts that pull data (Apify), process it, and send the Telegram digest.
- `dashboard/` — the self-contained dashboard (`index.html` + JS) that reads `dashboard/data.json`.
- `business/` — the business operating system: `PLAYBOOK.md` (SOPs, client journey, goal math, compliance) and `command-center.html` (source of the Dalia Enterprises HQ artifact: daily missions, client pipeline, KPIs).
- `.env` — tokens (Apify API token, Telegram bot token, Telegram chat id). Gitignored. Never printed or committed.

## Data rules

- Use Apify's `instagram-scraper` actor (NOT `instagram-profile-scraper`) with `resultsType: posts` and a high `resultsLimit` to get full post history — the profile scraper's `latestPosts` field only returns recent posts and will misidentify the true top post.
- Rank posts by views (or plays for Reels) to find real top performers, not just recent ones.
- Save processed output to `dashboard/data.json` for the dashboard to read.

## The 5 agents

1. **Ideator** — scouts content ideas from my top posts + competitor patterns.
2. **Hook & Script** — writes hooks/scripts for the top ideas.
3. **Planner** — plans a daily posting calendar.
4. **Analyst** — analyses my stats (followers, views, engagement, top posts).
5. **DM Manager** — handles/drafts responses for DMs.

## Reporting

A digest (real stats + top idea) is sent to Telegram via `scripts/send_digest.js`, reading the bot token + chat id from `.env`.
