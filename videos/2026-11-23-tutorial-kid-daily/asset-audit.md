# Child daily-use tutorial — asset audit and claims check (2026-11-23)

Spec: "Vantee Screen Time Coach — Parent & Child Tutorial Video Specification", Video 2.

## Sources
- Real 2x captures of Leo, fictional `product` demo family, one continuous run (same as the homepage product video,
  `tools/screen_demo/shots/product-intro.mjs`): Home (24 gems, 0/45 min) → "Read for 10 minutes" Check in (On my own, Great job!) →
  "Challenge completed! +1" → 25 gems → the top-right chip (aria "Plan my screen time") → planner intro → Plan my screen time:
  Entertainment Apps, 4:00 PM, 30 min = 6 gems, 45 min left to exchange → Add to plan → 4:00–4:30 on the plan.
- After 4:00 PM, `tools/screen_demo/shots/tutorial-kid.mjs`: Today's plan with "Read for 10 minutes" ✓, "Screen time: apps 4:00–4:30",
  "Fun time · 30 of 45 min", gems 19 (6 charged when the window started: "Starting will consume 6 gems").
- Gem trigger (spec note 2): this challenge's check-in credits the gem right away, no parent sign-off. VO keeps "complete and confirmed".

## Device screenshot
`studio/public/2026-11-23-tutorial-kid-daily/device/img6.png` (real iPad, user-supplied): Apple's shield with Vantee's texts, "App time is up —
When time is up, they lock again. Open Vantee to plan more time." It plays on "when your time is up". There is no footage of the app itself
running during the window, so "enjoy your approved apps" holds on the real Today's plan (the 4:00–4:30 app window, gems 19). No placeholders are left.

## Script changes vs the spec
1. "open Manage Screen Time" → "open Plan my screen time": kids have no Manage screen time; their entry is the top-right chip, labelled
   "Plan my screen time" (aria-label and dialog title).
2. "Then add it to My Plan." → "Then add it to your plan." (the button is "Add to plan"; the page is "Today's plan").
3. Closing CTA: none added; the end card is the spec's "Earn Gems. Enjoy Screen Time. / Follow your family's plan."
