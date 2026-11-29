# GHL build sheet: the client ladder

Build these in the Dalia Enterprises GHL account in this order. Each workflow says its trigger, its steps and the message copy, so the VA tags one thing and GHL does the rest. SOPs behind each one: `PLAYBOOK.md` section 3B.

Messages use GHL merge fields: `{{contact.first_name}}`, custom fields as `{{contact.score_now}}` etc. Swap `[links]` for the real ones. Product names on checkouts stay free of the words "credit" and "funding".

---

## 1. Custom fields (Settings → Custom Fields, folder "Client care")

| Field | Type | Used for |
|---|---|---|
| Package | Dropdown: Vault, DFY 497, DFY 997, Single round, Self-guided course, Sale 99 | Which ladder rung they're on |
| Round number | Number | Counts rounds |
| Round start date | Date | Starts the 30-day timer |
| Score start | Number | First middle score |
| Score now | Number | Updated at each check-in |
| Results this round | Large text | What got deleted or updated (VA fills in) |
| MFSN active | Dropdown: Yes, No | Work pauses when No |
| Free round used | Dropdown: Yes, No | One free round per client |
| Fundability grade | Dropdown: Green, Yellow, Red | From the HQ scorecard |
| Birthday | Date | Birthday workflow |
| Webinar date | Date/time | Reminder countdown |

## 2. Tags

- Products: `bought-vault`, `bought-dfy-497`, `bought-dfy-997`, `bought-single-round`, `bought-course`, `bought-sale-99`, `bought-bundle`
- Check-in outcomes (VA adds one): `checkin-next-round`, `checkin-thin-file`, `checkin-vault-ready`, `checkin-free-round`
- Status: `mfsn-off`, `round-active`, `past-client`, `graduated`, `nurture`, `vault-check`
- Events: `webinar-YYYY-MM-DD`, `abandoned-checkout`

## 3. Pipeline: "Client Care"

Add this as its own pipeline so the funding pipeline stays clean.

| # | Stage | Moved by |
|---|---|---|
| 1 | Onboarding | Purchase workflow |
| 2 | Round active | VA, when the round starts in DisputeFox |
| 3 | 30-day check-in due | W2 (automatic) |
| 4 | Next round offered | Check-in tag |
| 5 | Building (tradelines / builder) | `checkin-thin-file` |
| 6 | Free round | `checkin-free-round` |
| 7 | Paused (monitoring off) | `mfsn-off` |
| 8 | Vault-ready → funding | `checkin-vault-ready` (also creates an opportunity in the funding pipeline) |
| 9 | Graduated | Dalia |

## 4. Products and checkouts

| Product | Price | Order bump | One-click upsell after purchase | Downsell if they skip |
|---|---|---|---|---|
| Next round | $75 | Ultimate Funding Bundle $47 | Pick one: 2nd round at a lower price, the course at a buyer price, or the Vault at $27 first month | $17 Funding Blueprint |
| Self-guided course | $299 | Funding Bundle $47 | Done-for-you upgrade (price minus what they paid) | — |
| DFY $497 / $997 | as listed | Funding Bundle $47 | Vault at $27 first month | — |

Every checkout's success step: add the product tag, set `Package`, `Round number +1`, `Round start date = today`, move to Onboarding. The Commas $99 sale needs a Zapier connection (Commas "new sale" → GHL "add tag + update contact") or it won't start these workflows.

---

## 5. Workflows

### W1 · New purchase → onboarding
- **Trigger:** tag added: any `bought-*` tag (except `bought-bundle`)
- **Steps:** set fields (above) → move to Client Care / Onboarding → send the existing welcome + MyFreeScoreNow + DisputeFox onboarding → add `round-active` → go to W2.

### W2 · 30-day check-in timer
- **Trigger:** tag added `round-active` (also re-added at every new round)
- **Steps:** wait until `Round start date` + 30 days → move to "30-day check-in due" → create task for the VA: "30-day check-in: check MFSN, pull DisputeFox results, update Score now + Results this round, add ONE check-in tag" (due today) → internal SMS to the VA.
- **Goal / exit:** any `checkin-*` tag or `mfsn-off` added.

### W3 · Check-in: next round (good results)
- **Trigger:** tag added `checkin-next-round`
- **Steps:** remove `round-active` → move to "Next round offered" → send SMS + email → wait 2 days → if no `bought-single-round` since: reminder → wait 3 days → last reminder → if still none: add `nurture`.
- **SMS:**
  > Hey {{contact.first_name}}! Your 30-day update is in: {{contact.results_this_round}}. Your score is now {{contact.score_now}} (you started at {{contact.score_start}}). Let's keep the momentum going. Your next round is ready here: [next round link]
- **Reminder (day 2):** "Quick reminder, {{contact.first_name}}: your next round is ready whenever you are. [link]"
- **Last (day 5):** "Last reminder from me! Your file is moving, and I don't want you to lose momentum. Start round {{contact.round_number}} here: [link]"

### W4 · Check-in: thin file
- **Trigger:** tag added `checkin-thin-file`
- **Steps:** move to "Building" → SMS + email → VA task in 14 days: "Check if they added a tradeline or builder."
- **SMS:**
  > Great news, {{contact.first_name}}: your report is looking clean! Now we need to build. Lenders want to see more accounts with history before they approve big limits. Here are the two ways I build profiles: tradelines [boostwithdalia.com] and a credit builder account [Self link]. Want me to tell you which one fits your plan?

### W5 · Check-in: vault-ready
- **Trigger:** tag added `checkin-vault-ready`
- **Steps:** move to "Vault-ready" → create opportunity in the funding pipeline → internal notification to Dalia → SMS + email to the client → wait 2 days → if no booking: reminder.
- **SMS:**
  > {{contact.first_name}}, your profile is scoring green on my funding checklist! 🔐 That means it's time to talk funding. Take the 2-minute Funding Ready quiz and book your funding strategy call here: [daliaenterprises.com/funding-readiness-quiz]

### W6 · Check-in: free round
- **Trigger:** tag added `checkin-free-round`
- **Condition:** if `Free round used` = Yes → stop and notify Dalia to decide by hand.
- **Steps:** set `Free round used` = Yes → move to "Free round" → SMS → VA task "Start next round in DisputeFox today" → `Round number +1`, `Round start date` = today → add `round-active` (restarts W2).
- **SMS:**
  > Hey {{contact.first_name}}, I reviewed your file and this round didn't move the way I wanted. So your next round is on me, at no charge. We're starting it now, and you'll hear from me in 30 days. Keep your monitoring on so I can keep working your file.

### W7 · Monitoring off
- **Trigger:** tag added `mfsn-off` (VA adds it after the weekly MyFreeScoreNow check)
- **Steps:** set `MFSN active` = No → move to "Paused" → SMS day 0, 2, 5, 10.
- **Exit:** tag removed `mfsn-off` → set `MFSN active` = Yes → move back to "Round active".
- **Day 0:** "Hey {{contact.first_name}}, your credit monitoring was turned off, so I had to pause work on your file. Turn it back on here and I'll pick up right where we left off: [MFSN link]"
- **Day 2 / 5 / 10:** short reminders with the same link.

### W8 · Webinar countdown
- **Trigger:** form submitted: webinar prequalification form (name, phone, email, score range, personal or business funding)
- **Steps:** add `webinar-[date]` → confirmation email + SMS with the Zoom link → then "wait until `Webinar date`" minus 12h, 6h, 3h, 1h, 30m, 10m, 5m → "We're live" at start → "You're 10 minutes late" at +10 → "Last call" at +30 → after the class: replay email (+1 hour), follow-ups day 1, 2, 4 to anyone without a purchase tag.
- **Copy (short, one line each):**
  - 12h / 6h / 3h: "Tonight at [time]: [class title]. Your link: [zoom]"
  - 1h: "One hour! Grab a notebook and a copy of your credit report. [zoom]"
  - 30m / 10m / 5m: "Starting in [x] minutes. [zoom]"
  - Live: "We're LIVE. Come in now: [zoom]"
  - +10: "You're 10 minutes late, and we're just getting to the good part. [zoom]"
  - +30: "Last call. The offer I'm sharing tonight is only for people on this call. [zoom]"

### W9 · Abandoned checkout
- **Trigger:** order form step 1 submitted (contact captured) on any credit repair or course checkout
- **Steps:** wait 1 hour → if no purchase tag: add `abandoned-checkout`, send email + SMS → wait 23 hours → reminder → wait 48 hours → last reminder → add `nurture`.
- **1 hour:**
  > Hey {{contact.first_name}}, I saw you didn't finish checking out. No pressure. Here's my free guide [ebook link] to help you while you decide. When you're ready, your spot is here: [checkout link]

### W10 · Birthday
- **Trigger:** birthday reminder on the `Birthday` field (day of)
- **Steps:** SMS + email → if they're a past client: add the birthday price on a round; if they're a lead: free ebook.
- **SMS:** "Happy birthday, {{contact.first_name}}! 🎉 This is your year. My gift to you: [gift + link]"

### W11 · "Book a call" auto-reply
- **Trigger:** inbound message (IG DM / SMS) contains "book a call", "consultation", "consult" (or in ManyChat as a keyword reply)
- **Steps:** send the SOP 16 auto-reply (copy is in PLAYBOOK.md, SOP 16) → add tag `asked-for-call` → internal notification so you can see who's asking.

### W12 · Monthly reactivation
- **Trigger:** monthly, first Monday (or a smart list: tags `past-client` / `graduated` / `nurture` 60+ days, then bulk-add to this workflow)
- **Steps:** if/else by `Package` and tags → the matching message → wait 3 days → follow-up → wait 4 days → last → reply → move to New lead in the funding pipeline.
- **Finished credit repair (`graduated`):** "Hey {{contact.first_name}}! It's been a minute. Your credit work is done, so the next step is funding. Take my 2-minute Funding Ready quiz and see where you stand: [quiz link]"
- **Bought one round:** "Hey {{contact.first_name}}, want to pick up where we left off? Your next round is here: [link], or join the Vault, where credit repair is included: [Vault link]"
- **Bought the course:** "How's it going with your letters, {{contact.first_name}}? If you'd rather have my team handle it, here's the done-for-you option: [link]"
- **Funded:** "Ready for Round 2, {{contact.first_name}}? Let's review your profile: [booking link]. And remember, every friend you send who gets funded earns you [referral bonus]."
- **Never bought:** "Hey {{contact.first_name}}! Want a free re-score? Credit changes fast. [link]"

---

## 6. VA's weekly checklist (add to SOP 10)

- [ ] Monday: check MyFreeScoreNow for lapsed or reactivated members; add or remove `mfsn-off`
- [ ] Daily: work every "30-day check-in due" task; add exactly ONE check-in tag
- [ ] Friday report: check-ins done, rounds sold, free rounds given, vault-ready clients, monitoring lapses
