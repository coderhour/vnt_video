# Build brief: 2026-11-18-buses-every-8

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c2-036` (difficulty 5). Answer **9, choice C**.
Variant answer **11** (never shown or said as the variant's tally/result before `variant-answer` L5; the Choice E `11` chip and the trap-E card are fine).
`narration.json` (50 lines) and `verify.py` are the contract. Don't change the maths or the meaning. Reword a line only for TTS,
and list every reworded line. `caption_digits` is on (captions show 8, 40, 32...). If a caption still has a lone number word, add a
`captions` override in `narration.json` like `2026-11-18-two-clocks-drift` does.
Line numbers below are 1-based within each scene. Coordinates are px on the 1920×1080 frame (y down). Keep the stage above y ≈ 860.
Hook pattern: **real-world setup** (Jo boards a bus in town A; oncoming buses flash past her window).

The bank has **no figure**. Choices (letters fixed): **A 5, B 7, C 9, D 10, E 11**.
Question card text: "Buses leave town A and town B every 8 minutes all day, at the same times in both towns. Every bus takes 40 minutes
to drive between the towns at a steady speed. Jo rides a bus from A to B. How many buses from B to A does she meet on the way?
Do not count a bus she meets while she or the bus is in a town."

## Colours (one meaning each, whole video, shapes AND KaTeX)
- **Jo's bus** (A → B) = violet `#7b61ff`, faces right.
- **B → A buses** = orange `#f59e0b`, face left. Each carries a small label chip of when it left B, relative to Jo's start
  ("left 8 min ago", or in the traps the signed time `−8`, `+8`).
- **town meeting (doesn't count)** = grey, with a small grey ✗ / "in town" tag. **counted road meeting** = primary green `#0cc281` flash + a
  numbered green dot on the road.
- Answer = success `#21c45d`. Traps = error `#ef4343` card border + ✗. Text `#333333`.

## Shared pieces
- `Road`: a horizontal road from **A at x = 200** to **B at x = 1720**, y = 430, 40 px thick grey band, town blocks (rounded squares
  with "A" / "B" at ≥ 64 px) at both ends. Position p (0 = A, 1 = B) → x = 200 + 1520·p. Fifth marks (when shown) at
  x = 504, 808, 1112, 1416, labelled `1/5`…`4/5` measured **from B** (i.e. 1/5 at x = 1416, 4/5 at x = 504).
- `Bus` (simple rounded rectangle + 2 wheels, ~110×56 px). Never draw the buses overlapping; at minute zero they sit exactly on fifth marks.
- `Clock chip` top-right (x ≈ 1600, y ≈ 110): "minute 0", "minute 4"… (≥ 56 px), whenever the scene is about time.
- Motion: buses only move in step jumps or along true positions (Jo's x = 200 + 1520·s/40, an orange bus leaving at t: x = 1720 − 1520·(s−t)/40).
  Never show a meeting count reaching 9 before `sol1-count` L6.
- Every spoken number is listed below as on-screen for its line. Shown == said.

## Scenes

**intro** (chapter "The question"; 1 line, 15 words, ≤ 6 s; figure from frame 0)
- Frame 0: the Road, Jo's violet bus at A with a "Jo" tag above it. On "Oncoming buses keep flashing past": three orange buses glide
  left along the road toward A (a pleasant loop, no numbers, no count).

**question** (no chapter; full question card on screen by ~7 s)
- L1 the road shrinks to a top strip (A x = 200, B x = 1720, y = 170, scale ~0.6, labels still ≥ 48 px); question card below
  (x 120–1800, y 280–760, ≥ 46 px). Mark-sweep `every 8 minutes`. Shown: 8.
- L2 Mark-sweep `40 minutes`. Shown: 40.
- L3 Mark-sweep `How many buses from B to A`.
- L4 Mark-sweep `Do not count a bus she meets while she or the bus is in a town` (grey).
- L5 choice row `(A) 5  (B) 7  (C) 9  (D) 10  (E) 11` (≥ 56 px) under the card, each chip lighting as it's read.
- L6 name line; nothing new.

**asked** (no chapter, 2 lines)
- L1 goal card (green outline): "count B → A buses Jo passes **on the road**". A green bracket spans the open road between the towns.
- L2 grey ✗ tags pop on the two town blocks: "in town = not counted". Choice row stays visible.

**try1** pause card `<Countdown seconds={5}>`, question card + choice row visible.

**sol1** (chapter "Solution 1: freeze the road"; full-size Road at y = 430)
- L1 chip "freeze the road". Clock chip `minute 0`. Jo's violet bus at A (x = 200). Snowflake/pause icon optional, small.
- L2 the fifth marks appear. Show row `8 = 40 ÷ 5` → `8 min = 1/5 of the road` (y ≈ 650). Shown: 8, 40, 1/5.
- L3 orange bus at 1/5 from B (x = 1416) with chip `left 8 min ago`; then one at 2/5 (x = 1112), `16 min ago`. Shown: 8, 1/5, 16, 2/5.
- L4 bus at 3/5 (x = 808) `24 min ago`; bus at 4/5 (x = 504) `32 min ago`. Shown: 24, 3/5, 32, 4/5.
- L5 bus at A (x = 200, just touching Jo's bus) `40 min ago`; it greys out with the "in town ✗" tag. Shown: 40.

**sol1-count** (no chapter; same road, a tally panel at bottom y ≈ 640–820)
- L1 the four buses at x = 504, 808, 1112, 1416 pulse; tally box `already on the road: 4`. Shown: 4.
- L2 a fifth orange bus appears at B (x = 1720) with chip `leaves now (minute 0)`; tally `+ 1 leaving now`, running total `5`. Shown: 0, 5.
- L3 below the road, a small "later" queue at B: four ghost buses with chips `minute 8`, `16`, `24`, `32` drop in one at a time;
  tally `+ 4 later`. Shown: 8, 16, 24, 32, 4.
- L4 mini inset (or the clock chip jumping 32 → 40): at `minute 32` the orange bus is at B and Jo at 4/5 (x = 1416); at `minute 40` Jo is at B
  and that bus is at 1/5 from B (x = 1416). Arrows show they swapped sides ⇒ green ✓ "crossed on the road". Shown: 32, 40.
- L5 a ghost bus `minute 40` at B, greyed, "in town ✗" next to Jo arriving at B. Shown: 40.
- L6 tally row `4 + 1 + 4 = 9` (KaTeX, ≥ 64 px), then the Answer badge `9 — Choice C` (chime at END of the line). Shown: 4, 1, 4, 9, C.

**sol2** (chapter "Solution 2: every four minutes"; Road at y = 360, timeline axis below at y ≈ 640)
- L1 chip "how often?".
- L2 clock `minute 0`: only the nearest on-road bus (x = 504, chip `left 32 min ago`) and Jo at A. Bracket between them: `8 min of driving`
  with row `40 − 32 = 8`. Shown: 0, 32, 8.
- L3 animate s = 0 → 4 (true positions): Jo moves to x = 352, the bus to x = 352. Two brackets `4 min` (violet) + `4 min` (orange),
  row `4 + 4 = 8`. Shown: 4, 4, 8.
- L4 green meeting dot at x = 352; clock `minute 4`. The next bus (left 24 min ago) is highlighted with a bracket `8 min behind`. Shown: 4, 8.
- L5 timeline axis 0 → 40 (x 200–1720), ticks every 4: 0, 4, 8, …, 40, each lighting in turn (fast). Shown: 0, 4, 8, 40.
- L6 ticks 0 and 40 turn grey with "in town ✗". Shown: 0, 40.
- L7 green ticks 4 … 36 count up 1–9 under them; row `36 ÷ 4 = 9`; small `9 again ✓`. Shown: 4, 8, 36, 4, 9.
- L8 tip card: "same speed toward each other: an 8-minute gap closes in 4 minutes". Shown: 8, 4.

**traps** (chapter "Common traps"; one red-bordered card per wrong choice, the choice chip on the card)
- L1 card **A 5**: row `40 ÷ 8 = 5`; mini road with only the 5 buses that leave B at minutes 0, 8, 16, 24, 32 (chips). Shown: 5, 40, 8.
- L2 the four buses already on the road (left 8, 16, 24, 32 min ago) appear in red outline, "missed!" tag; row `5 + 4 = 9`
  is NOT shown (just "missed 4"). Shown: 4.
- L3 card **D 10**: a number line of departure times from **−40** to **+40** (x 200–1720, ticks every 8: −40, −32, …, 32, 40), labels
  "40 min before" / "40 min after" at the ends. Shown: 40, 40.
- L4 bracket `80 min`, row `80 ÷ 8 = 10`; the 10 gaps between ticks flash in turn, label "gaps, not buses". Shown: 80, 8, 10.
- L5 card **E 11**: the 11 tick dots light up (count 1–11), both ends included. Shown: 10, 11.
- L6 the two end ticks (−40, +40) turn grey "in town ✗"; row `11 − 2 = 9`. Shown: 11, 2, 9.
- L7 card **B 7**: the −32 and +32 ticks also struck out (red ✗), leaving 7; strike the whole row so nothing false stays:
  `9 − 2 = 7` with ✗ beside it. Shown: 7, 32.
- L8 the −32 / +32 ticks restore to green with tags "meets at minute 4" / "meets at minute 36". Shown: 4, 36.
- L9 habit card: "Counting in a row? Check both ends." with both end ticks circled.

**variant** (chapter "Your turn: a variant")
- L1 new card: "same setup (same times in both towns), every **6** minutes, trip **36** minutes" (Road strip on top, same layout). Shown: 6, 36.
- L2 "Jo rides A → B. How many B → A buses does she meet on the road?" Shown: nothing new numeric.

**try2** pause card `<Countdown seconds={5}>`, variant card visible. No numbers beyond 6 and 36.

**variant-answer** (no chapter; Road with sixth marks at x = 200 + 1520·k/6: 453, 707, 960, 1213, 1467)
- L1 clock `minute 0`; orange buses at 1/6 … 5/6 from B (x = 1467, 1213, 960, 707, 453) with chips 6, 12, 18, 24, 30 (min ago);
  tally `on the road: 5`. Shown: 0, 6, 12, 18, 24, 30, 5.
- L2 bus at A (x = 200) `36 min ago`, grey "in town ✗". Shown: 36.
- L3 bus at B `leaves now`, plus a later queue `minute 6, 12, 18, 24, 30`; tally `+ 1 + 5`. Shown: 6, 12, 18, 24, 30 (the 1 and 5 on the tally).
- L4 ghost `minute 36` at B grey "in town ✗". Shown: 36.
- L5 row `5 + 1 + 5 = 11` → Answer badge `11` (chime at END of the line). Shown: 5, 1, 5, 11.
- L6 timeline 0 → 36 with ticks every 3; ticks 3 … 33 green, 0 and 36 grey; row `33 ÷ 3 = 11 ✓`. Shown: 6, 3, 33, 11.

**recap** (chapter "Recap")
- L1 card: "already on the road toward you + the ones that start while you ride" with a mini road icon (4 + 1 + 4 in small chips is fine).
- L2 "Check both ends: here, town meetings don't count." with the two grey town ✗ tags.
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Safe travels!" />`.

## Thumb (`Thumb` on `lib/Thumb.tsx` `ThumbFrame`)
- Chip "AMC 8 Practice". Hook at 96 px: **"How Many Buses?"** (or "How Many Does She Pass?").
- Figure: the Road big across the frame, A and B town blocks, Jo's violet bus leaving A, 3–4 orange buses heading toward her, a tag
  `every 8 min` and `40 min trip`. No count, no 9, no choice row, no captions.

## meta.json text (step 7)
- **title** (66 chars): `Buses Every 8 Minutes: How Many Does Jo Pass? | AMC 8 Rate Problem`
- **description**:
```
Buses leave two towns every 8 minutes, at the same times in both, and take 40 minutes to drive between them. How many oncoming buses does Jo pass on the road?
Free AMC 8 skill check: https://vantee.ai/math-coach

AMC 8 practice problem on rates and motion: counting oncoming buses by freezing the road, then by how fast the gap between buses closes, with a check at both ends (Level 5 of 5).
Picture every bus on the road the moment Jo leaves, then count the ones that start while she rides.
Then a faster way: see how often Jo passes a bus, and which meetings don't count.
Try the variant at the end: buses every 6 minutes on a 36-minute trip.

<chapter lines from tts.py>
```
- **pinned_comment**: `Buses leave towns A and B every 8 minutes, at the same times in both towns, and every trip takes 40 minutes. Jo rides from A to B. How many buses from B does she pass on the road (not in a town)? Comment your answer before you watch the solution!`
- `"created": "2026-11-18"`, `"question_id": "amc_practice_amc8_arithmetic_template:c2-036"`, `"posts": []`.
