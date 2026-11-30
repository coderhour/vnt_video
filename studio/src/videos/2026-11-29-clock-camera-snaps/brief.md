# Build brief: 2026-11-29-clock-camera-snaps

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-677` (difficulty 5). Answer **2** (second choice,
index 1: 3:00 and 9:00). Variant (hands exactly opposite, whole minutes, noon to before midnight) answer **1** (6:00).
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on; lines with "o'clock", "4:20", fractions and the 36-past line have caption
overrides in `captions` (keep them). Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "How many times from 12:00 noon up to (but not including) 12:00 midnight are
the hands of a clock at exactly a right angle at a time with a whole number of minutes and zero seconds?"
Choices (in this order): A 0, B 2, C 4, D 22, E 44. (Letters A–E are fine on the chips here: no letter collision.)

Hook pattern: **real-world setup + question** ("This camera snaps the clock every minute. How many shots catch a perfect
right angle?"). No size claim, no method, rules out no choice.

Near-relatives already made (different questions, different routes): `2026-10-30-clock-whole-angles` (c1-674, whole-number
angles 1:00–1:59, used the 30 − 5½m formula) and `2026-11-29-clock-right-angles` (c1-164, count right angles 3:00–9:00,
"square corner", catch-up pairing). This video deliberately uses **ticks** (sol 1) and **steady gaps with elevenths**
(sol 2); don't borrow their "square corner" wording or the 30 − 5½m formula on screen.

## The clock (shared figure, `Clock` component)
- Accurate analog clock: centre (cx, cy), radius R. 60 tick marks (every 5th longer and bolder = the hour numbers 1–12).
- Hand angles, clockwise from 12 (SVG: x = cx + r·sin θ, y = cy − r·cos θ): minute hand θ = 6·m°, hour hand
  θ = 30·h + m/2 degrees (m may be fractional). Minute hand long (0.85R, `#333`), hour hand short (0.55R, primary `#0cc281`).
- Big version: cx 960, cy 470, R 330. Side version (with a panel on the right): cx 560, cy 470, R 300.
- Tick highlight: a tick turns into a filled dot (secondary `#7b61ff`) when "the hand sits on a tick".
- When the hands move between whole minutes, **step minute by minute** (the camera only snaps whole minutes); only sol2's
  "steady beat" may sweep smoothly (it's about all instants).
- No off-scale issue: there are no lengths. But the hands must always be drawn at their TRUE angles for the time shown.

## Global rules
- Never show a right angle at **3:00 or 9:00**, a ✓ on chip B (2), or the words "3:00 / 9:00" before sol1-count L2.
  Before the pause (intro, question, asked, try1), no clock shows a right angle at all.
- Never show "22" before traps L1, "360/11" or any gap/beat before sol2 L4. "15 ticks" first appears in sol1-ticks L2.
- Never show the variant's answer (1, 6:00, hands in a straight line at 6) before variant-answer L3; the variant and try2
  cards show only the variant question (no clock at 6:00: show the clock at 12:00 with a "180°?" badge).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Fractions with `\dfrac`.
- Answer reveals (sol1-count L4 "Two!", variant-answer L4 "Just once, at six o'clock!"): their own lines; chime at the END
  of the line; the strong motion beat lands on them.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: big clock at 12:00, a small camera icon top-right of the clock. The clock steps 12:00 → 12:01 → 12:02 … (one
step every ~0.25 s, so it reaches only about 12:20 by the end), and on each step the camera does a white shutter flash
(subtle, 3 frames) and a "shots" counter under the clock counts 1, 2, 3, … On "perfect right angle" a dashed 90° corner
outline with "90°?" appears beside the clock (not on the hands). Numbers: none spoken; the counter and the readout
digital time "12:0x" are the only digits (they are the setup, not quantities to solve).
No choices yet: they come in on question L1.

### question, 4 lines
- L1 ("Hi, I'm Vantee."): clock shrinks to the side version (stopped at 12:00); the full prompt card (right half) AND the
  choice-chip row (A 0, B 2, C 4, D 22, E 44) appear now, so both are on screen by ~7–8 s.
- L2: highlight "from 12:00 noon up to (but not including) 12:00 midnight". Numbers: 12.
- L3: highlight "exactly a right angle" and "whole number of minutes and zero seconds".
- L4: chips pulse one by one as read: 0, 2, 4, 22, 44.

### asked, 2 lines
Right panel "What we know".
- L1: row "Right angle = 90° apart, a quarter turn". Reuse the intro's dashed 90° corner icon BESIDE the clock (never a wedge from 12 to 3
  on the dial; hands stay at 12:00). Numbers: 90.
- L2: clock steps to 4:20. Two readouts: `4:20:00` with green ✓ and `4:20:30` with red ✗ (seconds digits highlighted).
  Numbers: 4:20, 30.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips still visible, calm.

### sol1-ticks (chapter "Solution 1: count the ticks"), 4 lines
Big clock, hands hidden at first.
- L1: the 60 ticks light up around the dial in a quick sweep; a label "60 ticks"; one tick zoomed with "6°" (row
  `360° ÷ 60 = 6°` is NOT said: show only "1 tick = 6°"). Numbers: 60, 6.
- L2: row `90 ÷ 6 = 15`; an arc of 15 ticks (from 12 to 3, any start) glows, label "15 ticks". Numbers: 90, 6, 15.
- L3: minute hand appears at a sample whole minute, 12:20 style (minute hand on tick 20); its tick becomes a purple dot.
  (Hour hand hidden.) No new numbers.
- L4: a 15-tick arc from the minute hand's dot lands on another tick (purple dot, label "hour hand here?"). Then the
  caption idea as a pill: "Hour hand must sit ON a tick". Numbers: 15.

### sol1-hour, 2 lines
Zoom on the dial between the 4 and the 5 (5 ticks). Minute hand hidden.
- L1: the hour hand creeps from the 4 to the 5 while a small minute readout runs 0 → 60; the 5 ticks between them flash as
  it passes each. Rows `60 min → 5 ticks`, `60 ÷ 5 = 12` → "1 tick every 12 minutes". Numbers: 60, 5, 12.
- L2: five chips in a row: `:00  :12  :24  :36  :48` (each appears as said), each with the hour hand drawn sitting on a tick
  (k = 0, 1, 2, 3, 4 ticks past the 4). Numbers: 0, 12, 24, 36, 48.

### sol1-offset, 5 lines
Side clock left (hour h = 4 for the examples; the narration says "its number", so label the hour hand's tick as
"+k past a number", never as "4:12"). Table on the right: columns "minutes | hour hand | minute hand".
- L1: on the dial, the numbers 12 → 3 bracket with "5 ticks" between neighbours, and "15 ticks = 3 numbers". Numbers: 5,
  15, 3.
- L2: pill "Both hands: SAME number of ticks past a number". No new numbers.
- L3: clock at 4:12: hour hand at tick 21 (badge "+1"), minute hand at tick 12 (badge "+2 past the 2"). Table row
  `12 | +1 | +2` with a red ≠. Numbers: 12, 1, 2.
- L4: rows appear as said, clock steps to each time: 4:24 (hour tick 22 "+2", minute tick 24 "+4"), 4:36 (hour tick 23
  "+3", minute tick 36 "+1"), 4:48 (hour tick 24 "+4", minute tick 48 "+3"). Rows `24 | +2 | +4`, `36 | +3 | +1`,
  `48 | +4 | +3`, each with red ≠. Numbers: 24, 2, 4, 36, 3, 1, 48.
- L5: the four ≠ rows shake; the `:00` row is left: minute hand swings to the 12 (step), pill "only o'clock times".
  Numbers: 12.

### sol1-count, 4 lines
Big clock.
- L1: minute hand on the 12; the hour hand hops number to number (12, 1, 2, …), landing on each, no right angle drawn yet.
  Numbers: 12.
- L2: from the 12, a 3-number arc clockwise lands on 3 and a 3-number arc counter-clockwise lands on 9. Two mini clocks:
  3:00 and 9:00, each with a right-angle marker (first time a right angle is shown). Numbers: 3, 9.
- L3: a noon-to-midnight strip (12 … 12) with 3:00 and 9:00 marked once each. No new numbers.
- L4 "Two!": chip B (2) turns green with ✓, big "2" pop (strong motion beat), chime at line end. Numbers: 2.

### sol2 (chapter "Solution 2: time the gaps"), 9 lines
Side clock left; right: equation rows, and later a timeline strip (y ≈ 760, x 160→1760 = 12:00 noon → 12:00 midnight,
720 min; x = 160 + 1600·t/720).
- L1: both hands rotate smoothly; rows `minute hand: 6° per min`, `hour hand: ½° per min`. Numbers: 6, ½.
- L2: row "minute hand gains 11° every 2 min". Numbers: 11, 2.
- L3: on the clock: one right angle (minute hand a quarter turn behind), then a sweep to the next (a quarter turn ahead):
  arc label "+180° = half a turn". Numbers: 180.
- L4: row `180° ÷ 11° × 2 min = \dfrac{360}{11} min = 32\tfrac{8}{11} min` (build in steps; the "180 ÷ 11 × 2" part may
  be small/grey since only 360/11 and 32 8/11 are said). Numbers: 360, 11, 32, 8/11.
- L5: timeline appears; 3:00 marked (x = 560). Gap marks step right one by one (each 32 8/11 min); under each, a counter of
  elevenths: `8/11`, `16/11`, `24/11`, … Numbers: 3, 8, 16, 24.
- L6: the counter keeps stepping to the 11th gap: `88/11 = 8` turns green, whole! Numbers: 11, 88, 8.
- L7: row `11 gaps = 6 hours`; the 11th mark lands exactly on 9:00 (t = 540 → x = 1360), green dot.
  Then an arrow "+6 hours →" runs off the right end (past midnight). Numbers: 11, 6, 3, 9.
- L8: arrow from 3:00 going left, 11 gaps, runs off the left end at "9 AM" (before noon). Green "only 2" tag. Numbers: 3,
  11, 9, 2.
- L9: "When to use it" pill: "Moments at a steady beat, but the beat is messy → find when the leftovers come out whole".
  No numbers.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong value (headed by its chip letter + value), the voiced card full opacity, others dimmed.
- L1–L2 (D 22): card "every right angle, whole minute or not". L2: the timeline fills with all 22 marks (12 marks from
  3:00 through 9:00 = 11 gaps, 5 before 3:00, 5 after 9:00), counter "11 + 11 = 22"; only 3:00 and 9:00 green, the rest grey with seconds shown fuzzy.
  Numbers L1: 22. L2: 22, 11, 6, 2.
- L3 (E 44): card "a whole day: 22 × 2 = 44", then a note "still needs whole minutes". Numbers: 44, 22.
- L4 (C 4): card "whole day: 3:00 and 9:00, twice = 4", then a "stop at midnight" bar cutting off the morning pair
  (3 AM, 9 AM struck). Strike only the trap row "= 4", never a true fact. Numbers: 4, 3, 9.
- L5–L6 (A 0): card "no right angle on the dot?"; L6: mini clock 3:00 with a right-angle marker and readout `3:00:00`,
  green ✓; the "0" trap row struck. Numbers L5: 0. L6: 3, 0 (zero seconds).

### variant (chapter "Your turn: opposite hands"), 2 lines
Clock at 12:00 (big), with a "noon → midnight, whole minutes" pill (L1). L2: a small "one straight line, 180°?" icon
BESIDE the clock (never the hands at 6:00 or any straight-line position), and a "How many?" badge. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Opposite hands: the answer"), 4 lines
- L1: rows `180° ÷ 6° = 30 ticks`, `30 ticks = 6 numbers`. (Only 180, 30, 6 are said; keep "÷ 6°" small/grey.) Numbers: 180,
  30, 6.
- L2: pill "both hands on ticks, same ticks past a number → o'clock only" (reuse the sol1 pill style). No new numbers.
- L3: minute hand on 12; a 6-number arc either way lands on the 6 (both arcs meet there). Numbers: 6, 12.
- L4 "Just once, at six o'clock!": clock at 6:00, hands in one straight line, green; big "1" badge (strong motion beat),
  chime at line end. Numbers: 1 (as "once"), 6.

### recap (chapter "Recap"), 3 lines
- L1: card "Find WHEN it happens. Then check which times are whole minutes." No numbers.
- L2: card "Both hands on ticks → only 3:00 and 9:00", with the two mini clocks. Numbers: 3, 9.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Have a fun afternoon!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Snap Every Minute!"**. Figure: the clock, big, at 12:00 with the camera icon and
a shutter flash, and a dashed "90°?" corner beside it (not on the hands). Never 2, never 3:00/9:00, no choice row.

## Title + thumb pairs (picked #1)
1. `90° on the Dot: How Many Times? | AMC 8 Clock Angles` (52) + "Snap Every Minute!"
2. `Right Angle on a Whole Minute? | AMC 8 Clock Angles` (51) + "Zero Seconds Only"
3. `Snap Every Minute: How Many 90°s? | AMC 8 Clock Angles` (54) + "Right on the Dot?"
4. `90° on the Dot, Noon to Midnight? | AMC 8 Clock Angles` (54) + "Catch the Corner?"
5. `Clock Hands at 90°, 0 Seconds: How Often? | AMC 8 Clock Angles` (62, too long) + "Snap! Right Angle?"
#1 beat #3: "on the dot" carries the whole-minute twist in 3 words, and its thumb pairs with the intro's camera image
without sharing a word; #3 spends the title on the camera and hides the twist.

## meta.json
Written: `videos/2026-11-29-clock-camera-snaps/meta.json` (title, description without chapters: add the tts.py chapter lines
after the kid lines, then "Sound effects: Freesound (CC0)." if SFX are used).
