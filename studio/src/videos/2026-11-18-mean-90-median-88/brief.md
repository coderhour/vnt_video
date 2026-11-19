# Build brief: 2026-11-18-mean-90-median-88

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-666` (difficulty 5). Answer **52, choice C**.
Variant answer **66** (never shown or said before `variant-answer` L4).
`narration.json` (50 lines) and `verify.py` are the contract. Don't change the maths or the meaning. Reword a line only for TTS,
and list every reworded line. `caption_digits` is on. Plural-number phrases ("six eighty-eights", "five hundreds", "four eighty-sixes") may mis-transcribe in
`--check`; a `captions` override (as in `2026-11-18-two-clocks-drift`) or a small TTS reword ("six scores of eighty-eight") is fine, listed in your report.
Line numbers below are 1-based within each scene. Coordinates are px on the 1920×1080 frame (y down). Keep the stage above y ≈ 860.
Hook pattern: **real-world setup** (a stack of twelve graded tests handed back; class average 90).

The bank has **no figure**. Choices (letters fixed): **A 28, B 40, C 52, D 64, E 76**.
Question card text: "Twelve students took a test. Each score is a whole number from 0 to 100. The mean score is 90 and the median is 88.
What is the lowest possible score of the student who scored lowest?"

## Core visual: the score row
Twelve score tiles in one row, sorted lowest → highest left to right, numbered 1st…12th under each tile (small grey ordinal, ≥ 36 px;
the score inside ≥ 52 px). Tile width ≈ 130, gap 14, row x ≈ 100–1820, y ≈ 360–500 unless a scene moves it. Tiles 6 and 7 get a
violet bracket labelled `median` (they are "the middle two"). Empty tiles show `?`.
Optional bar version: each tile can grow a bar whose height = score (0–100 scale), with a dashed line at 90 ("mean") in sol2.

## Colours (one meaning each, whole video, shapes AND KaTeX)
- **top five / 100s** = primary green `#0cc281`.
- **middle two (6th, 7th) / median 88** = violet `#7b61ff`.
- **2nd–5th** (capped by the 6th) = blue-grey `#64748b`.
- **lowest (1st)** = orange `#f59e0b` until the answer; then success `#21c45d` on the reveal.
- **mean 90 / total 1080** = dark text `#333333` chip.
- Traps = error `#ef4343` card border + ✗.

## Secrets
- Never show 52 (as the lowest), 1028, or a filled-in lowest tile before `sol1-low` L3. 500, 176, 352 appear on their own lines.
- Never show 66, 744 or 344 before `variant-answer`. Variant card shows only 9, 0–100, 90, 86.
- Every number the voice says is on screen on that line (listed per line below). Shown == said.

## Scenes

**intro** (chapter "The question"; 1 line, 12 words, ≤ 5 s; figure from frame 0)
- Frame 0: a fanned stack of twelve test papers (simple white cards with a red score circle each, scores hidden as `?`), a chip
  `class average: 90` above. On "How low could the lowest one be?" the bottom paper slides out with a big orange `?`. Shown: 12 (papers), 90.

**question** (no chapter; full card on screen by ~7 s)
- L1 papers shrink to a small icon top-left; question card on the right/centre (x 200–1720, ≥ 48 px). Mark-sweep `Twelve students`, `whole number from 0 to 100`. Shown: 12, 0, 100.
- L2 Mark-sweep `mean score is 90` (dark) and `median is 88` (violet). Shown: 90, 88.
- L3 Mark-sweep `lowest possible score`. 
- L4 choice row `(A) 28  (B) 40  (C) 52  (D) 64  (E) 76` (≥ 56 px), each chip lighting as it's read. Shown: 28, 40, 52, 64, 76.
- L5 name line; nothing new.

**asked** (no chapter)
- L1 row `12 \times 90 = 1080` → chip `total = 1080` that stays top-right for the rest of the solutions. Shown: 12, 90, 1080.
- L2 the score row appears (12 `?` tiles with ordinals 1st…12th); the violet `median` bracket over tiles 6–7, label
  `median = average of 6th and 7th`. Shown: 12, 6th, 7th.
- L3 goal card: "lowest as small as possible" with an orange ↓ on tile 1; note "total and median stay the same". Choice row stays visible (small).

**try1** pause card `<Countdown seconds={5}>`, question card + choice row visible.

**sol1** (chapter "Solution 1: fill from the top")
- L1 chip "make the others BIG"; arrows ↑ over tiles 2–12, orange ↓ over tile 1; note "leftover → lowest". No numbers besides the `1080` chip.
- L2 tiles 8–12 bracket `top five: 8th–12th`, then they fill with **100** one by one (green, left to right, a quick tick each). Shown: 8th, 12th, 100.
- L3 row `5 \times 100 = 500` under the top five. Shown: 5, 100, 500.

**sol1-middle** (no chapter)
- L1 row `2 \times 88 = 176` under tiles 6–7 (violet), `6th + 7th = 176`. Shown: 88, 2, 176.
- L2 two option chips side by side: `88 + 88` and `87 + 89` (both = 176). Shown: 88, 87, 89.
- L3 a dashed "ceiling" line from the top of tile 6 extending left over tiles 2–5 (blue-grey), label `2nd–5th ≤ 6th`. Shown: 6th, 4 (four tiles highlighted).
- L4 row `6th > 88 → 7th < 88` with a red ✗ "out of order" (tile 7 dips below tile 6 for a beat, no numbers in the tiles), then tiles 6
  and 7 both settle on **88** (violet). Shown: 88.
- L5 ghost comparison: tiles 6–7 as `87 | 89`, the ceiling drops one notch, tiles 2–5 each show `−1`, tile 1 shows `+4` (orange ↑) with label
  "lowest goes UP". Then fade back to 88 | 88. Shown: 87, 89, −1 (×4), +4.

**sol1-low** (no chapter)
- L1 tiles 2–5 fill with **88** (blue-grey); row `4 \times 88 = 352`. Shown: 2nd, 5th, 88, 4, 352.
- L2 row `500 + 176 + 352 = 1028`, each term pulsing its group's colour; label "the other eleven". Shown: 500, 176, 352, 1028.
- L3 row `1080 - 1028 = 52`; tile 1 fills with **52**, success green; choice C lights green (strong motion beat; chime at END of line). Shown: 1080, 1028, 52, C.
- L4 the full row `52 | 88 88 88 88 88 88 | 100 100 100 100 100` with a brace `six 88s` (tiles 2–7) and `five 100s`, median bracket shows
  `(88 + 88) ÷ 2 = 88` ✓, total chip `1080` ✓. Shown: 52, 88 (six), 100 (five), 1080.

**sol2** (chapter "Solution 2: balance at ninety")
- Key visual: the same 12 tiles as bars on a 0–100 scale (y up), dashed horizontal line at **90** labelled `mean = balance point`.
- L1 chip "balance at 90"; the dashed 90 line draws; text "ups and downs cancel". Shown: 90.
- L2 the five 100-bars show green `+10` above the line each; sum chip `5 \times 10 = 50` up. Shown: 10, 90, 5, 50.
- L3 the six 88-bars (2nd–7th) show violet/blue-grey `−2` each; chip `6 \times 2 = 12` down. Shown: 6, 2nd, 7th, 2, 12.
- L4 a seesaw/balance graphic: `50 − 12 = 38` up; the 1st bar must hang `−38` below the line. Shown: 50, 12, 38.
- L5 row `90 - 38 = 52`, green check. Shown: 90, 38, 52.
- L6 side note: "pick this when scores sit close to the mean: small numbers". No numbers.

**traps** (chapter "Common traps"; one red-bordered trap card per choice, ✗ icon, the choice letter on the card)
- L1 the five choices on a number line `28 — 40 — 52 — 64 — 76` with `+12` arcs between neighbours; under it a tile flipping `88 ⇄ 100`
  with `100 − 88 = 12` and "lowest moves by 12". Shown: 12, 88, 100.
- L2 card **A 28**: "used the median for the total": `12 \times 88 = 1056`. Shown: 28, 12, 88, 1056.
- L3 same card: `1056 − 1028 = 28` then a note "total = 12 × MEAN = 1080". Shown: 1028, 28.
- L4 card **B 40**: score row with tile 7 jumping to **100**; rows `6 \times 100 + 5 \times 88 = 1040`. Shown: 40, 7th, 100, 6, 5, 88, 1040.
- L5 same card: `1080 − 1040 = 40`, then median bracket over `88 | 100`, `(88 + 100) ÷ 2 = 94` with `≠ 88` in red.
  Shown: 1080, 1040, 40, 88, 100, 94.
- L6 card **D 64**: bracket (wrongly) over tiles 7–8; `4 \times 100 + 7 \times 88 = 1016`. Shown: 64, 7th, 8th, 4, 100, 7, 88, 1016.
- L7 same card: `1080 − 1016 = 64`, then a 12-tile row split `6 | 6` with the middle pair 6th, 7th circled green.
  Shown: 1080, 1016, 64, 6, 6th, 7th.
- L8 card **E 76**: tile 7 = **100**, tile 6 = `176 − 100 = 76`. Shown: 76, 100, 176.
- L9 same card: arrow to tile 6 labelled "a middle score", tile 1 labelled "lowest ≠ 6th". No new numbers.
- L10 habit card (green outline): "Make one score small → make the others as big as the rules allow." No numbers.

**variant** (chapter "Your turn: a variant")
- L1 card "Your turn!": `9 students`, `whole numbers 0–100`; a 9-tile `?` row. Shown: 9, 0, 100.
- L2 `mean = 90`, `median = 86`, "lowest possible score?". Shown: 90, 86. Do NOT bracket a tile (where the median sits is part of the answer).

**try2** pause card `<Countdown seconds={5}>`, variant card visible. No answer.

**variant-answer** (no chapter; 9-tile row with ordinals)
- L1 `9 \times 90 = 810`; violet bracket on tile 5 alone, `5th = 86` (tile 5 fills 86). Shown: 9, 90, 810, 86.
- L2 tiles 6–9 fill 100 (green); `4 \times 100 = 400`. Shown: 4, 100, 400.
- L3 tiles 2–4 fill 86 (blue-grey); brace over tiles 2–5 `4 \times 86 = 344`. Shown: 86, 4, 344.
- L4 `810 - 400 - 344 = 66`, tile 1 fills **66** in success green (chime at line end). Shown: 810, 400, 344, 66.
- L5 bars + dashed 90 line: `+10 × 4 = 40` up, `−4 × 4 = 16` down. Shown: 40, 16 (and the 4s / 10 as the working).
- L6 `40 - 16 = 24`, `90 - 24 = 66` ✓. Shown: 40, 16, 24, 90, 66.

**recap** (chapter "Recap")
- L1 card: "Make one score small → push all the others as high as allowed." (score row mini: arrows ↑ on 2–12, ↓ on 1).
- L2 three chips: `mean → total (12 × 90 = 1080)`, `median → caps the scores below the middle`, `100 → caps the rest`.
  (The voice gives no numbers here; the 12 × 90 chip may be dropped if it competes; if kept, it's a reminder, not new.)
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Go ace that next test!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame, 1280×720)
- Chip "AMC 8 Practice". Hook at 96 px: **"How low can it go?"**
- The twelve-tile score row (big): tiles 2–12 as `?`, the median bracket over 6–7 labelled `median 88`, a chip `mean 90`, and tile 1
  as a big orange `?` with a ↓ arrow. Never 52, no choice row, no captions.

## meta.json (step 7)
- **title**: `AMC 8 Practice: Mean and Median Test Scores — How Low Can It Go?` (65 chars)
- **description** (line 1, then 2–3 lines, then the chapter lines from `tts.py`):
  ```
  AMC 8 practice problem on mean and median: find the lowest possible test score, solved by maximizing the other scores and by balancing around the mean. (Level 5 of 5)
  Twelve students took a test with whole-number scores from 0 to 100. The mean is 90 and the median is 88. How low can the lowest score be?
  Vantee fills the scores in from the top, checks it with a balance-point trick, and explains every wrong choice.
  Then try the variant: nine students, so the median is a single score.
  ```
- **pinned_comment**: `Twelve students took a test, each scoring a whole number from 0 to 100. The mean is 90 and the median is 88. What is the lowest possible score of the lowest scorer? Comment your answer before you watch the solution!`
- `created`: 2026-11-18, `question_id`: `amc_practice_amc8_mock_test_template:c2-666`, `posts`: [].
