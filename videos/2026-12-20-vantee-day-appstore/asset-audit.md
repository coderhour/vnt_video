# Vantee Day App Store preview: claims check (2026-12-20)

Captures: real Day host (`day.localhost:4008`, local dev, vnt HEAD 4a5b11dbf), fictional family Sarah + Leo (`dayaspad1` iPad,
`dayasphone1` iPhone), made by `tools/screen_demo/shots/day-appstore.{exs,mjs}` after `seed.exs`. The family's time zone is
Australia/Sydney so the dev server showed a Monday at ~2 PM (captured on Sunday evening, US time); the screens read "Monday, December 21, 2026".
These are animated stills (camera moves, highlights, tap marks), not screen recordings.

| Claim (on screen) | Shown with |
|---|---|
| Personal Time Coach | My Day's "VANTEE · TIME COACH" card |
| Vantee suggests a plan, you confirm | Plan with Vantee → Step 4 Confirm "Everything fits" → Save plan |
| Know what to do next | Focus timer + steps, I'm done, "+1 gem", coach "1 done, 4 to go" |
| Routines | Parent Routines page (preset routines + Soccer practice / Feed the dog added by day-appstore.exs) |
| Tasks first, screen time later | Parent "Must-dos before fun: Apps open after your child finishes today's must-do items"; the kid's Relax dialog offers Entertainment Apps only after the must-dos (before: Other activity / Vantee YouTube only, seen in the capture run, not in the video) |
| Schedule screen time | Add to your plan → Entertainment Apps, 45 min (the weekday limit) → "45 min planned" |
| Optional, for families | Screen time controls are set up by a parent (presets "Homework before screens", "Put screens away on time") |
| On iPhone and iPad | type |

Not shown: the apps actually opening or closing on a device (Screen Time shield), and the choice of which entertainment apps
(that is picked on the device with Apple's picker, no web capture). No price, no trial, never "unlock".

Notes for the product (seen while capturing):
- Plan with Vantee again put Homework ("Do first") after Feed the dog, Read and Soccer (4:30 PM, its reminder time), not first.
- "Other activity" in the Relax dialog lands in "Still to fit in" unless a free slot is picked first, and its minutes reset to 15.
- A Relax item made with "Other activity" doesn't count toward "My screen time … min planned"; Entertainment Apps does.
