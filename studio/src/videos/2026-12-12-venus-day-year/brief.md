# Builder brief: 2026-12-12-venus-day-year (fun-science short, short-only)

Question `science_fun_facts:f-010` (bank `banks/science_fun_facts.json`). Answer **Longer than a whole Venus year** (choice D, index 3).
Short-only entry: NO Composition.tsx / long video. Build `short/Short.tsx` only (export `SLUG`, `Short`, `ShortCover`). meta.json already written (`videos/2026-12-12-venus-day-year/meta.json`): don't change it.

## Global (all Fun Science shorts)
- Skill: `.claude/skills/science-short/SKILL.md` (delta on `.claude/skills/math-short/SKILL.md`). Model: `studio/src/videos/2026-12-02-octopus-hearts/` (brief.md, short/Short.tsx) and `studio/src/videos/2026-11-26-sharks-older-than-trees/short/Short.tsx`: copy their structure (FunChip, hook grid settle + clicks, PushIn, Think with CommentBubble + choicePulse, riser 31 frames before the answer word, chime + Confetti at end of the answer line, End = hook layout + "Send it to a friend!" bubble fading out over the last ~12 frames so the last frame equals frame 0, ShortCover).
- `short/narration.json` + `studio/public/<slug>/short/timeline.json` are the contract (voiced, checked). Don't change narration; if a line must change, report it, don't re-voice.
- Badge `Fun Science`, word captions, `MUSIC`. No CtaPill, no AMC chip. Flat SVG drawings of our own, Vantee palette (`lib/theme` C). Honesty labels where a picture isn't literal ("simplified drawing", "not to scale", "colours for teaching").
- **Answer leak:** nothing shows the answer before the reveal (chips equal size, bank order, no ✓, no highlight, no answer number on screen). The aha may build up to it, but the answer NAME / number appears on the reveal's answer word.
- Safe zone: stage y 200…1330, x 30…1050 above y≈900, x 60…920 below (right ~160 px and bottom are platform UI). Captions own y 1330…1500. Titles 80–110 px, chips/readouts ≥ 56 px.
- Something changes every 2–3 s in `aha`; whoosh on camera moves, clicks on steps (0.22–0.3), riser 0.3, chime 0.3.
- Numbers on screen = the brief's sourced numbers only. meta.json and short/script.md are already written: don't change them.

## Sources
- NASA Venus facts https://science.nasa.gov/venus/facts/ : "your “day” would be 243 Earth days long — longer even than a Venus year"; Venus orbits the Sun "which takes only 225 Earth days"; "the Sun would rise in the west and set in the east, because Venus spins backward compared to Earth."
- NSSDC Venus fact sheet: sidereal rotation −5832.6 h (≈243 d, minus = retrograde), orbit 224.701 d, length of day (sunrise to sunrise) 2802 h ≈ 117 d.
- TRAP: on Venus "one spin" (243 d) ≠ "sunrise to sunrise" (117 d). Never write "day" on screen for the 243 days: always "1 spin". The spin must be drawn relative to the fixed page (the stars), not relative to the Sun.

## Chips (bank order, 2×2): "Less than 1 Earth day" · "About 1 Earth week" · "About 1 Earth month" · "Longer than a Venus year" (two lines each fine, equal size). Headline (frame 0): "1 spin of Venus = ?" with a flat Venus drawing (pale yellow-cream with soft cloud bands).
## aha (top view, "not to scale")
- L0 "Earth spins around once a day, and circles the Sun once a year.": a small Earth demo: Earth on a circular orbit around a Sun, a marker (flag) on Earth spins once quickly ("1 spin = 1 day"), Earth goes around once ("1 trip = 1 year"). Quick, ~3 s.
- L1 "Venus spins slowly... Let's start the clock.": switch to Venus on a near-CIRCULAR orbit (Venus's orbit is almost a circle; never stretched) around the Sun; a flag/mountain marker on Venus. Clock chip "Earth days: 0" appears.
- L2 "One week. One month. It still hasn't turned...": clock runs to 7 ("1 week") then 30 ("1 month"); Venus moves along the orbit (7/225, 30/225 of a lap) and the flag turns only 7/243·360° ≈ 10°, 30/243·360° ≈ 44° CLOCKWISE (Venus spins backwards: orbit counter-clockwise, spin clockwise). A small "spin" progress ring beside it (fraction of a full turn).
- L3 "And look: Venus has already finished a whole trip around the Sun!": clock runs to 225; Venus completes the orbit (trail closes, label "1 trip = 225 days ✓"); flag at 225/243·360 ≈ 333°: spin ring at ~93%, not done. Hold here with the spin unfinished.
## reveal
- L0 "Longer than its year! One spin takes about two hundred forty-three Earth days.": on "Longer" (word 0) the D chip pops with green ✓ (riser starts 31 frames before the reveal line); clock continues 225 → 243 during the line, spin ring completes → "1 spin = 243 days" on "two hundred forty-three". Chime + confetti end of line.
- L1 "But one trip around the Sun takes only about two hundred twenty-five.": two horizontal bars from zero on one scale: "1 spin: 243 days" (purple) vs "1 trip around the Sun: 225 days" (orange), the spin bar longer.
## bonus "Venus spins backwards, so there the Sun rises in the west!": a Venus horizon (orange-brown ground, thick yellowish sky), compass labels "W" left and "E" right, the Sun rising on the W side with an arrow; small label "Sun rises in the west". (Don't show the 117-day number.)
## Cover: headline + Venus + the 4 chips; no answer.
