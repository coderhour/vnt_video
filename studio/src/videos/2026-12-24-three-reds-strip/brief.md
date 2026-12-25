# Builder brief: 2026-12-24-three-reds-strip

Question `amc_practice_amc10_counting_template:c2-050` (AMC 10, level 4): color a 1 × 8 strip red / white / blue, squares that share a
side differ, exactly 3 red. How many colorings? Choices A 20, B 160, C 176, D 320, E 640. Answer **176 (C)**.
`verify.py` asserts every number below by brute force (all colorings listed), including the sample colorings to draw.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4.
Hook pattern: **surprise** (true: reds 2-4-7 give 16 colorings, reds 1-4-7 give 8).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.
60 lines; `caption_digits: true` + a `captions` map are already in narration.json.
Replace the line `CHAPTERS` in `videos/<slug>/meta.json` with the chapter lines from tts.py.

Title (53 chars): "Slide One Red, Lose Half! | AMC 10 Counting Colorings". Thumb hook: **"Think It's 160?"**
Pairs considered: (1) the chosen one; (2) "3 Reds on a Strip: Not 160! | AMC 10 Counting Problem" + "Mind the Ends"; (3) "Red, White, Blue: 8 Squares | AMC 10 Coloring Problem" +
"How Many Ways?"; (4) "Exactly 3 Red Squares | AMC 10 Counting Problem" + "20 × 8?"; (5) "No Matching Neighbors! | AMC 10 Counting Colorings" + "Only 3 Red".
(1) beats runner-up (2): the title is a surprising action, and the thumb adds the trap without giving the method away.
Duplicate check: nearest are `2026-11-17-tiles-three-colors` (fixed end colors, step-by-step table) and `2026-12-21-elbow-room-chairs`
(gaps only). Neither has "limited color cuts the strip into 2-coloring blocks", so not a number swap.

## Figure (screen px, y down)
- Main strip: 8 squares of 150 px touching each other, x = 360…1560 (square k spans 360 + 150(k−1) … 360 + 150k), y = 180…330.
  Index numbers 1–8 (≥ 48 px, grey) under the squares at y ≈ 385 from `sol1-ends` on (not needed in the intro).
- Red `#ef4343`, blue `#3b82f6`, white `#ffffff` with a solid 4 px `#333` border on EVERY square, so white never looks like "uncolored".
  Uncolored = light grey `#e5e7eb` with "?" or blank. Letters R / W / B inside the squares (≥ 48 px, color-blind safe).
- Squares in the strip touch (they share sides). Never draw gaps between them in Solution 1 or in the question.
- Blocks = brackets / rounded outlines in purple `#7b61ff` with a "×2" chip above each (y ≈ 110).
- Red here is a color of the puzzle: trap marks need a red ✗ plus the word, on cards away from the strip.
- Keep the stage above y ≈ 860. Estimated length ~6:30 (842 words): keep holds as written, do not add any.
- Valid sample colorings (use exactly these): WRWRBWRB (reds 2-4-7), RWBRWBRW (1-4-7), WRBRWBRW (2-4-7), BRWRWBRB (2-4-7).
  Invalid sample for trap E: BRWWRBRW (whites touch at squares 3–4).

## Global rules
- Never show 176 as THE answer (green badge, choice C highlighted) before `sol1-total` line 1. Chime at the END of that line.
- The number 20 (placements) is not shown as a total in Solution 1; 160 / 320 / 640 / 20 appear only as choices and on trap cards (20 also in sol2-none).
- No running counter that passes through a choice value; add 64 + 96 + 16 as a static row.
- The hook shows no counts (no 16, no 8): only "half".
- "Block" outlines / ×2 chips not before `sol1-block`. Variant's 50 not before `variant-answer` line 3.
- Every completed coloring on screen must obey the rules (except trap E, clearly marked ✗).
- Spoken = shown: each number on a line is on screen during that line. KaTeX and labels ≥ 48 px.

## Scenes
**intro** ("The question", ≤ 8 s): strip from frame 0 with reds on 2, 4, 7, others light grey. Line 0: the red on square 2 steps to square 1 (one discrete
step, no tween stopping between squares); a pile of small coloring cards beside/below loses half (draw 16 small mini-strips, the real colorings for reds 2-4-7, and 8 fade; no number shown). Line 1: "3 reds" chip still
lit, big "Why?".

**question**: full question card on top, strip below, blank. Line 0: "1 × 8" bracket, three color swatches. Line 1: a touching same-color pair flashes ✗, then
"exactly 3 red" chip. Line 2: "How many?" Line 3 = name line. Lines 4–5: choice pills A–E pop on their spoken values.

**asked**: line 0: three mini pairs RR, WW, BB, each with ✗. Line 1: "exactly 3 red" chip glows; W and B chips show "any number".

**try1**: pause card, `<Countdown seconds={5}>`, question, strip and choices visible.

**sol1-block** ("Solution 1: Place the Reds First"): reds drop on 2, 4, 7. Line 0: blocks outlined: {1}, {3}, {5,6}, {8}. Line 1: zoom on a separate 4-square
demo block below (y ≈ 520), WW ✗ then alternating. Line 2: first square W → W B W B fills by itself; first square B → B W B W. Line 3: the two
colorings side by side, "2 colorings"; also a 1-square block: W or B, "2 colorings".

**sol1-ends**: three strips stacked, numbered 1–8. Line 0: squares 1 and 8 pulse ("the ends"). Line 1: reds 2-4-7, blocks {1}{3}{5,6}{8}, "4 blocks".
Line 2: red 2 slides to 1 → reds 1-4-7, blocks {2,3}{5,6}{8}, block {1} fades out: "3 blocks" and "half the colorings" (hook callback). Line 3: reds 1-4-8,
blocks {2,3}{5,6,7}: "2 blocks"; then chips "Case 1 / 2 / 3".

**sol1-case0**: line 0: squares 1 and 8 get "no red" marks; squares 2–7 highlighted. Line 1: four mini strips appear one by one: 2-4-6, 2-4-7, 2-5-7, 3-5-7.
Line 2: "4 placements", "4 blocks", ×2 on every block. Line 3: "2 × 2 × 2 × 2 = 16", "4 × 16 = 64" (keep the 64 on a running side list "Case 1: 64").

**sol1-case1**: line 0: red on square 1. Line 1: squares 2 and 8 struck out, 3–7 highlighted. Line 2: list grouped by first number: 3-5, 3-6, 3-7 / 4-6, 4-7 / 5-7.
Line 3: "6", then the strip flips left-right: "+ 6 = 12". Line 4: "2 × 2 × 2 = 8", "12 × 8 = 96" ("Case 2: 96").

**sol1-case2**: line 0: reds on 1 and 8, squares 2 and 7 struck out. Line 1: third red steps through 3, 4, 5, 6 with a counter to 4. Line 2: blocks ×2 ×2:
"2 × 2 = 4", "4 × 4 = 16" ("Case 3: 16").

**sol1-total**: line 0: the three case rows line up: "64 + 96 + 16". Line 1: "= 176", green badge, choice C highlighted, confetti ok, chime at END.

**sol2-idea** ("Solution 2: White and Blue First"): five squares of 130 px, spaced 90 px apart: x = 455 + 220i (i = 0…4), so 455…1465, y = 200…330. The space means "gap",
label it so. Line 0: W B B W B lands (no reds); "Whites and blues first". Line 1: six gap arrows below at x = 410, 630, 850, 1070, 1290, 1510 (4 inside, 2 ends), numbered 1–6. Line 2: a second
red tries the same gap, ✗ "RR". Line 3: the matching pair B B (squares 2, 3) → show W W example as spoken: recolor the row to B W W B W; gap 3 glows, a red locks in ("forced").

**sol2-none**: a table builds from here on, columns: matching pairs | rows | ways to add reds | total. Line 0: rows W B W B W and B W B W B, "0 pairs", "2 rows".
Line 1: three reds drop into gaps; small working `\dfrac{6 \times 5 \times 4}{3 \times 2 \times 1} = 20`; "2 × 20 = 40".
**sol2-one**: line 0: the matching pair steps through the 4 inside gaps; "4 × 2 = 8 rows". Line 1: one red locked, 5 gaps left; working `\dfrac{5 \times 4}{2} = 10`; "8 × 10 = 80".
**sol2-more**: line 0: 2 pairs among 4 inside gaps: six mini patterns; "6 × 2 = 12 rows". Line 1: two reds locked, 4 gaps left; "12 × 4 = 48". Line 2: 3 pairs: "4 × 2 = 8 rows", all
reds locked, "8 × 1 = 8"; then the 4-pair row W W W W W: "needs 4 reds" ✗ 0.
**sol2-total**: line 0: total column: "40 + 80 + 48 + 8 = 176" with green check. Line 1: tip card: "short list → Solution 1", "double-check → Solution 2".

**traps** ("Common traps"): four cards, each with its sum:
- B: "always 3 blocks" → "20 × 8 = 160"; strip with reds 2-4-7 shows 4 blocks.
- D: "always 4 blocks" → "20 × 16 = 320"; strip with reds 1-4-7 shows 3 blocks.
- A: "20 red placements" (4 + 12 + 4 = 20 small), other squares still grey with "?".
- E: "2 × 2 × 2 × 2 × 2 = 32", "20 × 32 = 640"; strip BRWWRBRW with squares 3–4 flashing ✗.

**variant** ("Your turn: a variant"): new strip, 6 squares of 150 px, x = 510…1410, y = 200…350, blank. Line 0: "1 × 6", "exactly 2 red". Line 1: rule chip "neighbors differ", "How many?".
**try2**: pause card, `<Countdown seconds={5}>`, variant visible.
**variant-answer**: line 0: reds 1-6, block {2–5}: "1 × 2 = 2". Line 1: mini strips 1-3, 1-4, 1-5, 2-6, 3-6, 4-6: "2 × 2 = 4", "6 × 4 = 24". Line 2: 2-4, 2-5, 3-5:
"2 × 2 × 2 = 8", "3 × 8 = 24". Line 3: "2 + 24 + 24 = 50", green badge, chime at END.

**recap** ("Recap"): line 0: reds drop on the 1 × 8 strip, blocks outlined. Line 1: ×2 chip on each block, then squares 1 and 8 pulse. Line 2: SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice"; hook "Think It's **160**?" (160 in `#ef4343`), 96 px. Figure: the 8-square strip as big as fits (two staggered copies are fine if one is too thin):
reds on 1, 4, 7, the other squares white with grey "?", thick borders, and a curved arrow showing a red sliding from square 2 to square 1.
No 176, no block brackets, no other choices, no captions.
