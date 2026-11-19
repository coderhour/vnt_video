# Build brief: 2026-11-15-gaining-losing-clocks

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c1-584` (difficulty 5). Answer **144 days, choice A**.
`narration.json` (58 lines) and `verify.py` are the contract. Don't change the maths or the meaning. Reword a line only for TTS, and list every reworded line.
`caption_digits` is on, and the clock-time lines have caption overrides in `narration.json` `captions` (`4:48`, `12:02`, …). Keep them.
Line numbers below are 1-based within each scene. Coordinates are px on the 1920×1080 frame (y down). Keep the stage above y ≈ 860 (captions).
Hook pattern: **surprise** ("Two clocks can both be hours off, and still show exactly the same time." That's true: on day 144 one is
4 h 48 min fast, the other 7 h 12 min slow, and both read 4:48 at true noon).

The bank has **no figure**. Choices (letters fixed): A 144, B 240, C 288, D 360, E 720.
Question text for the card: "Two clocks with ordinary 12-hour faces are both set to the correct time. One gains 2 minutes each day,
and the other loses 3 minutes each day. After how many days will the two clocks next show exactly the same time?"

## Colours (one meaning each, the whole video, shapes AND KaTeX)
- **fast clock** (gains 2 min/day) = secondary violet `#7b61ff`: rim, hands, its `+2 min/day` tag, its row in the table, its marker on the dial.
- **slow clock** (loses 3 min/day) = orange `#f59e0b`: same for `−3 min/day`.
- **gap** = primary green `#0cc281` (the gap column, the arc between the markers, `5 min/day`).
- the answer = success `#21c45d`. Traps = error `#ef4343`. Text `#333333`.

## Shared component: `ClockFace`
A 12-hour analog face. Props: `cx, cy, r, minutes` (the minutes since 12:00 that it shows, any number, taken mod 720), `color`, optional `label`.
Hour hand angle = (minutes mod 720) / 720 · 360°, minute hand = (minutes mod 60) / 60 · 360°, clockwise from 12, screen tip =
(cx + L·sin θ, cy − L·cos θ). 12 tick marks, numerals 12/3/6/9 at ≥ 48 px (or all 12 if r ≥ 220). Optional digital readout chip
under it (`4:48`, ≥ 56 px), drawn with the face's colour.
Never animate a face through a reading that matches the other face before the reveal. When you "fast-forward days", step the
readings day by day (discrete jumps per day, see below), not a smooth sweep that could pass through the matching time.

## Scenes

**intro** (chapter "The question"; 18 words, ≤ 8 s; figure from frame 0)
- Frame 0: two big faces side by side, fast (violet) at (560, 430) and slow (orange) at (1360, 430), r = 260, tags `+2 min/day` and `−3 min/day`
  above each. Both show 4:48 (minutes = 288). A big `=` between them pulses on L1 at "same time". On "hours off", put
  `4 h 48 min fast` under the violet face and `7 h 12 min slow` under the orange face (their colours, 48 px).
  This is the surprise fact itself, not the answer: show no day count, and no "144" or "day" number anywhere.
- L2 "When does that happen?": a `day ?` chip (green outline) between the faces.

**question** (no chapter)
- At the START of the scene (L1), the faces shrink to the left column (centres (300, 330) and (300, 650), r = 130, both reset to 12:00, the
  correct time) and the question card appears on the right (x 600–1840, ≥ 48 px). Full question on screen by ~8 s.
- L2 Mark sweep `gains 2 minutes` (violet) and `loses 3 minutes` (orange). L3 Mark sweep `next show exactly the same time`.
- L4–L5 choice row `(A) 144  (B) 240  (C) 288  (D) 360  (E) 720` (≥ 56 px) under the card, each chip lighting as it's read.
- L6 name line, nothing new.

**asked** (no chapter)
- L1 the small faces tick forward three days, one jump per day (fast: 12:02, 12:04, 12:06; slow: 11:57, 11:54, 11:51), with a `day 1/2/3`
  counter. Arrows: violet ↻ "fast", orange ↺ "slow".
- L2 goal card: "First day both faces show the same time" (green outline). Choice row stays visible.

**try1** pause card `<Countdown seconds={5}>`, question card + choice row still visible.

**sol1** (chapter "Solution 1: watch the gap grow")
- L1 title chip "make a table". Table on the left half (x 120–1000), columns `day` | `fast clock` (violet) | `slow clock` (orange) | `gap` (green), ≥ 52 px.
- L2 row `1 | +2 min | −3 min |` (gap cell empty). Small faces on the right (x ≈ 1450) show 12:02 and 11:57.
- L3 gap cell fills `2 + 3 = 5 min`. Draw the gap as a green arc on one shared mini dial (x ≈ 1450, y ≈ 450, r = 200) from the
  orange marker (−3) to the violet marker (+2) through 12.
- L4 row `2 | +4 min | −6 min | 10 min`.
- L5 a green `+5 min every day` badge beside the gap column (the key step: one strong motion beat here).
- L6 rows `10 | +20 | −30 | 50 min` and `100 | +200 | −300 | 500 min` (a `⋮` row between 2 and 10). The arc grows on the mini dial
  with each row (500 min ≈ 250° of the dial, still short of a full turn).

**sol1-cycle** (no chapter)
- L1 a question chip on the gap column: `gap = ?` → match.
- L2–L3 two faces both showing 3:00, labelled `3:00 PM` and `3:00 AM` (12 hours later): identical hands. A 12-hour arrow between them.
- L4 row `match ⟺ gap = 12 hours`.
- L5 row `12 \times 60 = 720 \text{ min}`.
- L6 on the mini dial: the green arc at 500 min, the two markers in different places, a small red "no match" tag. Then the arc reaches a
  full turn and the markers meet at one spot.
- L7 row `720 \div 5 = 144` → Answer chip `144 days ✓  (A)` (success green, chime at the END of the line). Choice A lights green.

**sol2** (chapter "Solution 2: meet on the dial")
- One big dial, centre (700, 450), r = 330. Only markers on the rim, no hands: a violet dot (fast reading) and an orange dot (slow reading),
  both starting at 12. A "true time: noon" chip top-right (x ≈ 1500).
- L2 the chip "every day at true noon".
- L3 violet dot steps clockwise: 12:02, 12:04 (readout chips `12:02`, `12:04` in violet, x ≈ 1500, y ≈ 400).
- L4 orange dot steps counter-clockwise: 11:57, 11:54 (`11:57`, `11:54` in orange, y ≈ 520).
- L5 tiny walking-figure icons on the two dots, opposite arrows.
- L6 a violet arc from 12 clockwise to the violet dot and an orange arc from 12 counter-clockwise to the orange dot: what each has
  "walked". They meet when the two arcs together cover the whole rim. Row `\text{together} = 720 \text{ min (one full turn)}`.
- L7 row `5 \text{ min/day} \to 720 \div 5 = 144 \text{ days}` (no chime; the answer is already out). Step the dots by whole-day jumps in a
  fast-forward (a `day` counter); they meet at the 4:48 position (288 min clockwise from 12) at day 144.

**sol2-check** (no chapter)
- Two faces again, violet at (500, 420), orange at (1100, 420), r = 220, both showing 12:00 at first; right column x 1400–1860 for rows.
- L1–L2 row `2 \times 144 = 288 \text{ min}` (violet). L3 `288 \text{ min} = 4 \text{ h } 48 \text{ min}`; the violet face's hands turn
  forward to 4:48, readout `4:48`.
- L4 row `3 \times 144 = 432 \text{ min}` (orange). L5 `432 \text{ min} = 7 \text{ h } 12 \text{ min}`, then `12{:}00 - 7 \text{ h } 12 = 4{:}48`;
  the orange face's hands turn BACK (counter-clockwise) from 12:00 to 4:48, readout `4:48`.
- L6 big `=` between the faces, both readouts glow green. Small check: `4 h 48 + 7 h 12 = 12 h` under them.
- L7 a chip "see the match on a real clock".

**traps** (chapter "Common traps")
- Trap cards in red, one at a time, each with its working row (≥ 52 px). Keep the choice row at the top of the stage.
- L2 card B: `720 \div 3 = 240` with an orange-only clock icon, "slow clock alone".
- L3 two small faces on day 240: orange shows 12:00 (right again, small ✓), violet shows 8:00 (`+8 h`); red `≠`.
- L4 card D: `720 \div 2 = 360`, violet-only clock icon, "fast clock alone".
- L5 card C: `1440 \div 5 = 288`, label "24-hour gap".
- L6 the two 3:00 faces from sol1-cycle (12 h gap = no gap on the face) and a timeline mark at day 144 before 288.
- L7 card E: `3 - 2 = 1 \text{ min/day}`, `720 \div 1 = 720`.
- L8 opposite arrows (violet ↻, orange ↺) and the row `2 + 3 = 5` with SUM highlighted.
- L9 habit card: "Which way does each drift? Opposite → add. Same → subtract."

**variant** (chapter "Your turn: a variant")
- Two faces both at 12:00, tags `+7 min/day` (violet) and `+3 min/day` (a second violet shade or teal `#14b8a6`; NOT orange, both
  gain). Both arrows ↻. Card text: "Both set right. One gains 7 minutes a day, the other gains 3. When do they next match?"

**try2** pause card `<Countdown seconds={5}>`, the variant card still visible.

**variant-answer** (no chapter)
- L1 rows `\text{same direction} \to 7 - 3`. L2 `= 4 \text{ min/day}`, `\text{need } 720 \text{ min}`.
- L3 `720 \div 4 = 180` → Answer chip `180 days ✓` (chime at the end of the line).
- L4 the faces: `+21 h` and `+9 h`, both read `9:00` (hour hand on 9, minute hand on 12), `=` between them.

**recap** (chapter "Recap")
- L1 card: `opposite ways → add the rates` (`2 + 3 = 5`). L2 `same way → subtract` (`7 − 3 = 4`). L3 `match when gap = 12 h = 720 min`.
- L4 `<SignOff start={at(scene, 3, 0.1)} text="Keep those clocks ticking!" />`.

## Thumb (`Thumb` export, `lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice". Hook at 96 px: **"Both wrong. Same time?"** ("wrong" in red). Two big faces, violet `+2 min/day` and
orange `−3 min/day`, both showing 4:48, an `=` between them. No day count, no 144, no choice row.

## meta.json text
- **title** (66 chars): `AMC 8 Practice: Gaining and Losing Clocks — Both Wrong, Same Time?`
- **description** line 1: `AMC 8 practice problem on a clock that gains time and a clock that loses time, solved with the gap rate and a 12-hour cycle. (Level 5 of 5)`
  Then: `One clock gains 2 minutes a day, the other loses 3. When do they next show the same time?` /
  `Vantee builds a table of the gap, then watches the two clocks meet on one dial, checks the exact readings, and explains every wrong choice.` /
  `Then try the variant: two clocks that both gain.`
  Then a blank line and the chapter lines from `tts.py`.
- **pinned_comment**: `Two 12-hour clocks start at the correct time. One gains 2 minutes a day, the other loses 3. After how many days do they next show exactly the same time? Comment your answer before you watch the solution!`
