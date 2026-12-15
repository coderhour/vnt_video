# Build brief: 2026-12-14-hands-wider-seventy

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-165` (difficulty 5). Answer **40** (fourth
choice, D, index 3). Variant (same hour, angle more than 92°) answer **32**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins (same topic, different problem): `2026-12-14-hands-55-twice`** (this batch: time between two 55° moments,
gain = 2θ; it used a pale-violet "gap wedge" and a "race track" strip), `2026-12-01-hands-race-to-twelve` (same hour
12–1, closer to the 12), `2026-11-29-clock-right-angles`. Keep the visuals different: here the two key visuals are
the **"narrow cone"** on the clock (sol1) and the **tent graph** of angle vs. minutes (sol2). No gap wedge, no race
track strip. Space publishing apart from these.

Bank prompt (verbatim on the question card): "Between 12:00 and 1:00, for how many minutes in all is the smaller angle
between the hands of a clock more than \(70^\circ\)?"
Choices (in this order): A 20, B 30, C 36, D 40, E 48.

Hook pattern: **real-world setup** (one story line with Ewan, then the question). The intro line makes no size claim,
names no method and rules out no choice.

## Clock colours (hard rule)
MINUTE hand green `#0cc281` (long, thinner), HOUR hand violet `#7b61ff` (short, thicker). 12 hour marks + 60 minute ticks,
numerals 1–12 at ≥ 48 px. Clock radius ~280 px. When hands animate, both move **together** from the same minute value m
(minute hand 6m°, hour hand 0.5m°, clockwise from 12); never move one alone.

**Narrow cone** (sol1 + traps): a translucent red (`#ef4343`, ~15% fill, dashed red edges) 140° sector centred on the
HOUR hand (70° each side), riding with the hour hand. The minute hand outside the cone = angle wider than 70°: when it is
outside, the minute hand glows a little; inside, it is plain. The cone never appears before the pause.

## Global rules
- **Never show 40** as a result (the D 40 choice chip is exempt), a ✓ on the 40 chip, "220", "290", "580", "52 8/11",
  or any clock time past 12 8/11 before sol1-second L1. 40 first appears as a result on sol1-total L2 (reveal).
- Pre-pause scenes (intro, question, asked, try1) show the clock at **12:00 only** (both hands on the 12) plus an
  abstract "> 70°" badge. A clock animated through the hour, or showing ~12:13 / ~12:53, would let a kid read the answer
  off the minute ticks. No tent graph, no cone, no time readout before the pause.
- Clocks have no lengths, so there is no off-scale ruler issue; the only leak risk is the clock time (above). In sol2 the
  graph IS to scale (after the pause, it's the explanation).
- The clock readout shows times as `12:mm` in whole minutes only, except the exact crossing labels
  `12\dfrac{8}{11}` min and `52\dfrac{8}{11}` min. Never show a "time spent wide" counter before sol1-total L2.
- Never show 32, "88", "176", "352" or the variant's crossing times before variant-answer. The variant and try2 cards
  show only the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Fractions with `\dfrac` (never `\tfrac`);
  mixed numbers as `12\dfrac{8}{11}`, `5\dfrac{1}{2}`. One `=` step per row, never chained (no `5½t = 70 → 11t = 140 = …`).
- Answer reveals (sol1-total L2, variant-answer L5): chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct answer success `#21c45d`.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the clock at 12:00, big, left-centre (both hands up on the 12). A small story tag "Ewan's lunch clock" above it.
To the right, a strip "12:00 → 1:00" and an abstract badge "angle > 70° ?" (no wedge drawn on the clock). The line says no
number, so keep the strip and badge small/secondary; they preview the question card.

### question, 4 lines — full question card + choice row on screen by ~8 s
- L1 ("Hi, I'm Vantee."): clock shrinks to the left (radius ~220, centre ≈ (330, 420)); the full prompt card appears on the
  right at once (verbatim bank prompt) AND the choice row under it (chips A 20, B 30, C 36, D 40, E 48), all by ~8 s.
- L2: highlight "Between 12:00 and 1:00" (said "from noon until one o'clock"). Numbers: 1.
- L3: highlight "minutes in all" and "smaller angle … more than 70°". Numbers: 70.
- L4: chips pulse one by one as read. Numbers: 20, 30, 36, 40, 48.

### asked, 2 lines
Clock stays at 12:00. Right panel "What we know".
- L1: row "smaller angle = the gap between the hands, the short way around". Don't move the clock's hands for a demo
  (that adds unsaid times); show a small inset (two rays from a dot, not a clock) with the short-way arc in green and the
  long-way arc dashed grey. No numbers.
- L2: row "add up every minute when the gap > 70°" with a small "+ + +" timeline glyph (no times). Numbers: 70.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips still visible, calm.

### sol1-speeds (chapter "Solution 1: find both crossings"), 4 lines
Clock left (12:00), equation rows right.
- L1: green arc sweep on the minute hand, row "minute hand: 6° per minute". Numbers: 6.
- L2: violet row "hour hand: 30° per hour", then `= \dfrac{1}{2}°` per minute (said "half a degree"). Numbers: 30, 1/2.
- L3: row `6 − \dfrac{1}{2} = 5\dfrac{1}{2}`, pill "minute hand pulls ahead 5½° each minute". Numbers: 6, 1/2, 5½.
- L4: both hands pulse on the 12; row "after t minutes: gap = 5½ t degrees". Numbers: 12, 5½.

### sol1-first, 3 lines
- L1: the narrow cone fades in around the hour hand. Hands animate together from 12:00 to 12:12 (readout 12:00 → 12:12),
  the minute hand still inside the cone. Row `5\dfrac{1}{2}t = 70`. Numbers: 70, 5½.
- L2: row `11t = 140` (the "double both sides" step shown as ×2 arrows). Numbers: 11, 140.
- L3: row `t = \dfrac{140}{11}`, then row `t = 12\dfrac{8}{11}` min; the hands creep to that exact moment: minute hand
  exactly on the cone's edge (label "70°"). Pin a green flag on a small time strip under the clock: "12 8/11".
  Numbers: 140/11, 12 8/11.

### sol1-second, 5 lines
- L1: hands animate on (readout 12:13 … 12:32), minute hand outside the cone, glowing. They reach opposite positions at
  ~12:32.7: show a straight-line "180°" label across the dial. Numbers: 180.
- L2: the minute hand moves past; the short-way arc now flips to the other side (green arc on the left, the long gap
  dashed grey). Row `smaller angle = 360 − gap`. Numbers: 360.
- L3: row `360 − 70 = 290`. Numbers: 360, 70, 290.
- L4: row `5\dfrac{1}{2}t = 290`, then `11t = 580`, then `t = 52\dfrac{8}{11}` min (three rows, one `=` each). Hands
  move to that exact moment: minute hand on the cone's other edge. Second flag on the time strip: "52 8/11".
  Numbers: 11, 580, 52 8/11.
- L5: the time strip extends to its end "1:00" (60); a small check "52 8/11 < 60 ✓". Both flags pulse. Numbers: 1.

### sol1-total, 2 lines
- L1: the time strip segment between the two flags highlights green; row `52\dfrac{8}{11} − 12\dfrac{8}{11}`, the two
  `8/11` fade/cancel. Do NOT show the result. Numbers: 52 8/11, 12 8/11, 8/11.
- L2: result `= 40` minutes in big green; the D 40 chip turns green with ✓ (the strong motion beat). Chime at line end.
  Numbers: 40.

### sol2 (chapter "Solution 2: graph the angle"), 8 lines
Clock exits; a full-width graph: x-axis "minutes after 12:00" 0 → 60 (ticks every 10), y-axis "smaller angle (°)" 0 → 180
(ticks 30, 60, 90, 120, 150, 180). To scale (after the pause). Plot area about x 260–1700, y 160–760.
- L1: axes draw in. Numbers: none new (axis tick labels are fine as scale furniture; keep them small, grey).
- L2: the line rises from (0, 0) to the peak (32 8/11, 180) with a "slope 5½° / min" tag. Numbers: 5½, 180.
- L3: the line falls at the same slope to (60, 30); a dot labelled "30° at 1:00". Numbers: 30, 1.
- L4: a dashed red horizontal line at 70; the part of the tent above it fills green (the "wide" stretch). Numbers: 70.
- L5: on the rising side, a vertical bracket from 70 to 180 labelled "110°". Numbers: 70, 180, 110.
- L6: the mirror bracket on the falling side "110°", then row `110 + 110 = 220`. Numbers: 110, 220.
- L7: rows `220 ÷ 5\dfrac{1}{2}`, `= 440 ÷ 11`, `= 40` (green). Numbers: 220, 5½, 440, 11, 40.
- L8: pill "When to use it: an angle must stay above or below a level → graph it". No numbers.

### traps (chapter "Common traps"), 8 lines
One red trap card per choice group, the voiced one full opacity, others dimmed. Use the tent graph (small, left) and the
clock with the narrow cone (small, right) as needed.
- L1 (A 20): on the tent, highlight ONLY the rising 70→180 part. Card "A 20: only the climb". Numbers: 20.
- L2: row `110 ÷ 5\dfrac{1}{2} = 20`, then the falling part lights up green with "+ the way down". Numbers: 110, 5½, 20.
- L3 (B 30, C 36): card "B 30, C 36: too short". Numbers: 30, 36.
- L4 ("thirteen minutes past twelve"): clock at 12:13: minute hand just outside the cone; label "71½°". Numbers: 12:13, 71½.
- L5 ("fifty-two past"): clock at 12:52: label "74°"; on the tent, the 12:13→12:52 stretch marked "39 min" (both ends above the 70 line).
  Numbers: 12:52, 74, 39.
- L6 (E 48): card "E 48: too long". Numbers: 48.
- L7 ("twelve past twelve … fifty-three past"): clock at 12:12 (label "66°", minute hand inside the cone) and at 12:53 ("68½°", inside the cone). Numbers: 12:12,
  66, 12:53, 68½.
- L8: on the tent, a bracket 12→53 labelled "fits inside 41 min" and an arrow at the tent's falling side
  "shrinks again past 180°". Don't show 40 here as a comparison. Numbers: 41, 180.

### variant (chapter "Your turn: ninety-two degrees"), 1 line
Clean card: clock at 12:00 + "Between 12:00 and 1:00: minutes with smaller angle > 92°?" No choices, no graph, no cone.
Numbers: 12, 1, 92.

### try2 (pause, hold 5)
`<Countdown seconds={5}>`, the variant card visible.

### variant-answer (chapter "Ninety-two degrees: the answer"), 5 lines
Tent graph again (fresh, same axes), dashed line at 92.
- L1: bracket on the rising side 92→180 "88°". Numbers: 92, 180, 88.
- L2: mirror bracket on the falling side "88°", row `88 + 88 = 176`. Numbers: 88, 176.
- L3: rows `176 ÷ 5\dfrac{1}{2}`, `= 352 ÷ 11`. Numbers: 176, 5½, 352, 11.
- L4: lead-in, no result shown. Numbers: 92.
- L5: `= 32` minutes in green, chime at line end. Numbers: 32.

### recap (chapter "Recap"), 3 lines
- L1: pill "minute hand gains 5½° per minute on the hour hand". Numbers: 5½.
- L2: the tent icon with both brackets: "count the climb up to 180° and the slide back down". Numbers: 180.
- L3: `<SignOff start={at('recap', 2, 0.1)} text="Next time lunch starts at noon, peek at the clock and watch the gap open. Enjoy your lunch!" />`

## Thumbnail (`Thumb`, lib/Thumb.tsx ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"Wide Open Minutes?"**. Figure: the clock big on the right at 12:20 (angle 110°, minute hand on the 4, hour hand just past the 12) with a "> 70°" badge on the
gap; no cone, no graph, no times, no answer, no choice row.

## Title options (title + thumb hook)
1. Noon to 1: Angle Over 70° for How Long? | AMC 8 Clock Angles — "Wide Open Minutes?" (dropped: too close to
   2026-12-01-hands-race-to-twelve "Noon to 1 PM: Minute Hand Closer to 12?")
2. Clock Hands Past 70°: For How Long? | AMC 8 Clock Angles — "Wide Open Minutes?" ← picked
3. When Do Clock Hands Spread Past 70°? | AMC 8 Clock Angles — "Count the Minutes"
4. 12:00 to 1:00, Wider Than 70°: Minutes? | AMC 8 Clock Angles — "How Long Wide?"
5. Think It's 20 Minutes? Clock Angle Over 70° | AMC 8 — "Up AND Down"
Pick 2: it carries the problem's number (70°) and the search words "clock hands", the thumb hook shares none of its
words, and it doesn't echo the older noon-to-1 clock video's title; 5 (trap-first) reads clunky and loses "Clock Angles" search words.
