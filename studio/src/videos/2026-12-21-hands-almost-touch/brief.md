# Build brief: 2026-12-21-hands-almost-touch

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-179` (difficulty 5). Answer **7** (choice D,
index 3). Variant (same 720 readings, angle **less than 4°**) answer **15**.
`narration.json` (49 lines, with a `captions` override map for clock times and elevenths) and `verify.py` are the
contract: don't change maths or meaning (reword only for TTS, and list every reworded line; if you reword a line that has
a `captions` entry, update its key too). `caption_digits` is on. Line numbers below are 1-based within each scene
(`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins (keep visuals different):** `2026-12-14-hands-wider-seventy` (minutes with angle > 70°, used a live angle
graph) and `2026-11-29-clock-camera-snaps` (exact 90° at whole minutes, used tick counting on the dial). Do NOT use a
camera / snapshot motif, a tick-counting dial, or an angle-vs-time graph. This video's visuals: a clock with a "meeting"
spark, a number line of one minute cut into elevenths (the window), and a row of 11 leftover chips.

Bank prompt (verbatim on the question card): "A clock is read at the start of each minute from 12:00 to 11:59. At how
many of these times is the smaller angle between the hour hand and minute hand less than \(2^\circ\)?"
Choices (in this order): A 3, B 4, C 6, D 7, E 11.

Hook pattern: **real-world setup** (one story line with Calvin, then the question). It names no method, makes no size
claim, rules out no choice.

## Clock style (all scenes)
- MINUTE hand green `#0cc281` (long, 0.82 R), HOUR hand violet `#7b61ff` (short, 0.55 R, thicker). Say "minute hand
  green, hour hand violet" consistently; never swap.
- Dial: white face, 12 numbers (≥ 48 px), light grey outline. No minute ticks (near-twin used ticks), just 12 small hour dots.
- Hands are drawn from exact angles: minute = 6m°, hour = 30h + m/2° (from 12, clockwise). Never tween a hand through a
  time the narration doesn't name; when the clock changes time, cut or fade, don't sweep through hit times.

## Global rules
- Never show 7 or a ✓ on the 7 chip before sol1-all L5 ("Seven!"); never colour the keep set 0,1,2,3,8,9,10 before L4.
  The leftover chips appear in sol1-all L2, uncoloured; they get green/red only on L3–L4.
- Pre-pause scenes (intro, question, asked, try1): the clock shows **10:08** (hands 104° apart: no hint of a meeting).
  No two hands together, no "meet", no "11 times", no 5½, no elevenths anywhere before the pause.
- Never show the variant answer 15, "8/11", "4 more", or the far-side rule before variant-answer. The variant and try2
  cards show only the variant question (no choices), and the leftover chips / window line are OFF screen then.
- Shown == said: numbers listed per line are the full set of new numbers; nothing else new appears.
- Every spoken result stays on screen ≥ 2 s. Numbers ≥ 48 px; KaTeX rows ≥ 56 px; longest row ends before x ≈ 1880.
  Fractions as `\dfrac{4}{11}` (never `\tfrac`) or as a mixed number `65\dfrac{5}{11}`. No chained false equations.
- Answer reveals (sol1-all L5, variant-answer L6): chime at the END of the line.
- Trap cards use error red `#ef4343`; correct counts use success `#21c45d`.
- Clock times on screen always as `h:mm` (5:27, 3:16, 2:11, 9:49, 12:00).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: clock at 10:08, big, center-left (center (560, 430), R 300). A small kitchen touch (a mug icon or a little
shelf line under the clock), and a name tag "Calvin" with a tiny "checks every minute" note to the right. A soft
pulse on the clock at the line's start. No numbers besides the dial.

### question, 4 lines
Clock shrinks to the left (center (330, 400), R 200). Full prompt card on the right (x 640–1860) appears on L1
("Hi, I'm Vantee.") so the full question is up by ~6–8 s, and the choice row (A 3, B 4, C 6, D 7, E 11) under it by L2
at the latest (by ~8 s); on L4 each chip pulses as it is said.
- L2: highlight "start of each minute" and "12:00 to 11:59". Numbers: 12:00, 11:59.
- L3: highlight "smaller angle" and "less than 2°". Numbers: 2.

### asked, 2 lines
Right panel "What we know":
- L1: row `12 × 60 = 720 readings`. Numbers: 12, 60, 720.
- L2: no sketch of near-touching hands (it would pre-teach meetings). Just text rows: "less than 2° → hands almost on top of each other" and a red-outlined chip
  "exactly 2° ✗". Numbers: 2.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice row still visible, calm.

### sol1-speeds (chapter "Solution 1: find the meetings"), 3 lines
Clock back center-left (center (480, 430), R 280), right panel for rows.
- L1: speed chips: green "minute hand: 6° per minute", violet "hour hand: ½° per minute". Numbers: 6, ½.
- L2: row `6 − ½ = 5½` → "the minute hand gains 5½° each minute". Numbers: 6, ½, 5½.
- L3: the clock jumps (fade, not sweep) to 12:00: both hands together on the 12 with a gold spark "meeting".
  No numbers.

### sol1-meet, 3 lines
- L1: on the clock, a green arc sweeps a full circle from the hour hand round to it again (the lap), label "360°".
  Numbers: 360.
- L2: row `360 ÷ 5½ = 65\dfrac{5}{11}` minutes, tag "a little over an hour". Numbers: 360, 5½, 65 5/11.
- L3: a horizontal hour strip (12 boxes labelled 12, 1, 2 … 11, y ≈ 700) with a gold spark dropping into each box 12…10
  one by one; the 11 box stays empty, tag "next meeting = 12:00 again". Counter "11 meetings". Numbers: 11.

### sol1-window, 2 lines
The "window" visual (keep it simple, near-twin had a graph): a number line for ONE minute around a meeting, marked in
elevenths (11 small ticks per minute), meeting = gold dot in the middle.
- L1: rows `5½° per minute`, `2 ÷ 5½ = \dfrac{4}{11}` minute. Numbers: 5½, 2, 4/11.
- L2: shade the green window strictly between −4/11 and +4/11 around the gold dot (open circles at the ends: closer
  than, not equal); label both ends "4/11". Numbers: 4/11.

### sol1-test, 5 lines
Left: clock; right: rows; bottom: the window number line.
- L1: clock at 5:00 (hour hand on 5, minute hand on 12), violet arc 150° between them, label "150°". Numbers: 5, 150.
- L2: row `150 ÷ 5½ = 27\dfrac{3}{11}` minutes; gold "meeting" dot at 5:27 3/11 on the minute line between 27 and 28.
  Numbers: 5½, 27 3/11.
- L3: clock shows 5:27 (hands nearly together); on the minute line, the reading 27 sits 3/11 left of the gold dot,
  inside the green window → green ✓ "5:27 counts". Numbers: 5:27, 3/11.
  (Optional small label on the clock: none. Don't show the 1½° angle: it isn't spoken.)
- L4: clock at 3:00, arc 90°; row `90 ÷ 5½ = 16\dfrac{4}{11}` minutes. Numbers: 3, 90, 16 4/11.
- L5: the reading 16 sits exactly on the window's edge (4/11 away) → red chip "3:16: exactly 2° ✗ (not less than 2)".
  Numbers: 3:16, 4/11, 2.

### sol1-all, 5 lines
A row of 11 chips under hour labels 12, 1, 2 … 10 (y ≈ 560), each chip = the leftover in elevenths past the whole minute.
- L1: label "leftover = the elevenths part" pointing at the 3/11 of 27 3/11 (kept from sol1-test), then a "+5" hop arrow
  with tag "+5 each hour, rolling over past 11" on the first two chips only (0 → 5). Numbers: 5, 11.
- L2: fill all chips in order as spoken: 0, 5, 10, 4, 9, 3, 8, 2, 7, 1, 6 (show as plain numbers "0" … "10", with a header
  "leftover (elevenths)"). Numbers: those eleven.
- L3: a mini scale 0…11 above the row: 0–3 shaded green with "close to the minute before", 8–10 shaded green with
  "close to the minute after", 4–7 red. Numbers: 0, 3, 8, 10.
- L4: chips 0, 1, 2, 3, 8, 9, 10 turn green, the others red-dim. Numbers: 0, 1, 2, 3, 8, 9, 10.
- L5: a big green "7" over the 7 green chips; the D 7 chip in the choice row (bring it back small at the top) turns
  green with ✓. Strong motion beat; chime at line end. Do NOT show the list of seven clock times (not spoken).

### sol2 (chapter "Solution 2: double the angle"), 8 lines
Equation rows (left/center), a table on the right. Write `60h`, `11m` on screen (the voice says "sixty times h").
- L1: labels "h = hour (12 o'clock → 0)", "m = minutes". Numbers: 12, 0.
- L2: rows `angle = 30h − 5½m` then `doubled: 60h − 11m` (two separate rows, no chained equation). Numbers: 30, 5½, 60, 11.
- L3: rows `60h − 11m < 4`, and "11m = a multiple of 11". Numbers: 4, 11.
- L4: row "60h within 3 of a multiple of 11". Numbers: 60, 3, 11.
- L5: table row `2 | 120 | 121 = 11 × 11 | gap 1`. Numbers: 2, 120, 1, 121, 11.
- L6: table fills for h = 0…10 the GAP column only (0, 5, 1, 4, 2, 3, 3, 2, 4, 1, 5), plus the hour column. Don't show
  the 60h and nearest-multiple columns for the other rows (not spoken). Numbers: 0, 10 and the gaps.
- L7: a greyed row "h = 11 → m = 60 = next 12 o'clock" (struck, grey not red). Numbers: 11, 60, 12.
- L8: gaps under 4 turn green (7 of them), label "same 7 times"; pill "Pick it: whole numbers, no fractions".
  Numbers: 7, 4.

### traps (chapter "Common traps"), 4 lines
One red trap card per wrong choice, headed by its value; voiced card full opacity, others dimmed.
- L1 (11): 11 gold sparks, 4 of them (hours 1, 3, 8, 10) crossed: "too far from a whole minute". Numbers: 11, 4.
- L2 (4): row `11 − 7 = 4` labelled "the misses". Numbers: 4. (7 is already revealed.)
- L3 (6): row `7 − 1 = 6`, the 12:00 chip struck then restored green "0°: counts". Numbers: 6, 12:00.
- L4 (3): chips 12:00, 2:11, 9:49 with tag "under 1°"; the "< 2°" rule underlined. Numbers: 3, 1, 12:00, 2:11, 9:49.

### variant (chapter "Your turn: under four degrees"), 2 lines
Clock at 10:08 again + card: "Same clock, read each minute 12:00 to 11:59 (720 readings). How many times is the smaller
angle less than 4°?" No choices, no leftover chips, no window line.
- L1: Numbers 720. L2: Numbers 4.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Under four degrees: the answer"), 6 lines
- L1: row `4 ÷ 5½ = \dfrac{8}{11}` minute; on the minute line, the window now ±8/11 wider than half a minute (show the
  ½ mark). Numbers: 4, 8/11.
- L2: nearest minute ≤ 5/11 away → all 11 leftover chips get one green tick; counter "11". Numbers: 5/11, 11.
- L3: window line: a meeting with leftover 4 — the far minute (7/11 away) also inside; label "far minute < 8/11". Numbers: 8/11.
- L4: chips 4, 5, 6, 7 get a second green tick; "+4". Numbers: 4, 5, 6, 7.
- L5: row `11 + 4 =` (no result yet). Numbers: 11, 4.
- L6: `= 15` and a green badge "15 readings"; chime at line end. Numbers: 15.

### recap (chapter "Recap"), 2 lines
- L1: card "A tiny angle only happens near a meeting → check just the nearest whole minutes." (text, no numbers).
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Wave at the hands!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Under 2 Degrees?"**. Figure: the clock at 10:08 (green minute, violet hour hand),
with a small "720 readings" tag. Never 7, no choice row, no hands-together clock, no "meet".

## Title + thumb-hook candidates
1. "Hands Almost Touching: How Many Times? | AMC 8 Clock Angles" (59) + "Under 2 Degrees?" ← picked
2. "Clock Hands Under 2°: How Many Times? | AMC 8 Clock Angles" (58) + "720 Readings"
3. "720 Clock Readings, Under 2°: How Many? | AMC 8 Clock Angles" (60) + "Almost Touching?"
4. "When Are Clock Hands Within 2°? | AMC 8 Clock Angles" (52) + "Read It Every Minute"
5. "Calvin's Clock, Hands Under 2°: How Often? | AMC 8 Clock Angles" (63, too long) + "Every Single Minute"
Picked 1 over 2: 2 repeats the shape of the near-twin's title "Clock Hands Past 70°: For How Long?", and
"almost touching" is the picture a kid gets in a 40-char feed view.
