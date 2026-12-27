# Vantee Day "Put screens away on time" short: claims check (2026-12-26)

App captures: real Day host of local dev, vnt b886f47cd, iPhone size (430x932 @3x), fictional family Sarah + Leo, made by
`tools/screen_demo/shots/day-screens-away.{exs,mjs}` + `day-screens-away-ask.exs`. Animated stills (scroll, highlight, tap marks), not recordings.

| Claim | Shown with |
|---|---|
| Time Coach; pick "Put screens away on time" | Parent picker "What should Vantee solve first?" + its setup page (`p-picked`, `p-setup`) |
| An hour a day, 30 min at a time, screens off by 9 | "Set Screen Time Limits": 60 / 30 / 09:00 PM (`p-limits`) |
| Your kid plans game time | Planner: Fun time, "Game time", 30 min → My Day (`k-fun`, `k-plan`) |
| Heads-up 5 minutes before | Setup page: "A wind-down heads-up five minutes before screen time ends." |
| They ask, you decide | Family dashboard: "Leo asked for 5 min of app time", Not now / Approve (`a-ask`) |

**Re-created, not captured:** the phone notification banner. Its title and text are the push's own ("Screen time" / "5 minutes of screen time left.",
vnt `push_notification_job.ex`); the web build can't show a push. Leo's request was sent through the app's own request function, not by tapping in the iPad app.
**Not claimed:** apps closing or being blocked, price, trial, results. The App Store badge is left out: a US App Store search on 2026-12-26 found
only Vantee Learn, so the video points to vantee.ai/vantee-day (live).

Caveats:
- "Game time" (`k-plan`) is a fun-time item in the plan, not an Entertainment Apps window: the app still counts 0 min planned against the daily limit.
  So the video shows the plan, not the limit or the heads-up acting on that item.
- Two demo families: the parent setup shots come from one, the kid and "asked for 5 min" shots from another whose rules were seeded
  (30 min a sitting, 5 more minutes with a parent). The capture scripts were not re-run end to end on one fresh family.
- The voice check passes "Vantee Day", but a transcriber once heard "Vantiday": listen to that line before publishing.
