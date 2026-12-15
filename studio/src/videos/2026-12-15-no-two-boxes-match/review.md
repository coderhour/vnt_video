# Review: 2026-12-15-no-two-boxes-match (Opus, independent)

Verdict: **FIXES 0 MUST + 6 NICE**. The video is publishable as it is; the NICE items are polish.

Checked:
- **Math.** I solved it blind and got the same answer. Case 1 (one box is 0): 5+4+2+1 = 12 sets. Case 2 (all ≥ 1): 6 sets.
  18 × 4! = 432 (D). The staircase method agrees: 15 − 6 = 9, and 9 splits into at most 4 parts in 1+4+7+6 = 18 ways.
  Variant: 10 − 3 = 7, split 1+3+4 = 8 ways, × 3! = 48. `verify.py` passes.
  All trap stories are true as spoken: A = 18 (no orders); B = 6·24 = 144 (Fiona's one-per-box move); C = 12·24 = 288
  (said as "what you'd get if"); E = C(18,3) = 816.
- **Leaks.** Nothing leaks before the pause: no 12, 6, 18, 24 or "staircase", and no ✗ or ✓ on a choice. The answer 432
  first appears at sol1-boxes L5 and 48 at variant-answer L4. Neither pause card shows choices that would give the
  answer away. There is no measured figure, so off-scale doesn't apply.
- **Packaging.**
  - Intro is 7.1 s. The question card and choices are up at 7.1 s.
  - The trap-first hook names choice B's move (B is not next to D) and says no number. The name Fiona is unique in
    hooks.txt.
  - Title: 52 chars, ends "| AMC 10 Counting", no answer.
  - Chapters 0:00 / 0:59 / 2:47 / 3:46 / 4:24 / 5:10 match timeline.json, and each is ≥ 10 s. "(Level 5 of 5)" is
    present, pinned_comment is present, meta.json is valid, and the length is 5:32.
- **Thumb ("Can One Stay Empty?", 1280×720).** At phone size (0.25) the hook is 4 words at about 24 px and reads
  clearly. The figure shows boxes holding 0, 2, 5 and 8 balls: a valid placement that the video never singles out.
  The hook shares no key word with the title. It shows no answer and no choice. It points at the empty-box rule that
  the prompt already states, and at trap B, not at D. OK.
- **Near-twins.**
  - heavy-neighbor-boxes has no shared wording. It uses a circle of boxes and an inclusion–exclusion method, so no
    visuals are reused.
  - odd-gap-lottery shifts a number list ("subtract the place number"). This video draws the shift as ball columns and
    shaves a violet staircase, with different words.
  - four-consecutive-ways says "staircase of blocks", but for a different idea (consecutive sums). OK.

## Fixes

1. **NICE: sol1-empty L6, result row (Composition.tsx ~l.379).**
   - Problem: "= 12 sets" pops in at frame 277 of the line, so it is on screen only about 1.9 s before the scene cuts.
     It is also plain black, although the brief asks for "12 in a box, stays on". Start 3 and Start 4 also have no
     count chips, so the "+ 2" and "+ 1" don't have the same "where from" as the 5 sets and 4 sets.
   - Fix: raise `sol1-empty` `hold` from 0.5 to 1.2 (narration.json; no new TTS).
   - Fix: colour `12` with `GRN` (`rc`-style `\textcolor{#21c45d}{12}`) and draw a soft green Card around the row:
     x 40, y 705, w 560, h 100.
   - Fix: add `<Chip x={COLX[2] + 100} y={760} center start={wf(scene, 5, 'two')} color={AMB} soft>2 sets</Chip>`.
   - Fix: add `<Chip x={COLX[3] + 100} y={760} center start={five[6]} color={BLU} soft>1 set</Chip>`.

2. **NICE: recap L1, staircase (Composition.tsx ~l.663).**
   - Problem: the "3" column pops at "three" (frame 247) but `<Win to={L2}>` removes it at frame 263, so it is on
     screen about 0.5 s.
   - Fix: change to `<Win from={0} to={wf(scene, 1, 'multiply')}>`.
   - Check: the staircase spans y ≈ 524–700 and x 620–1220. It doesn't touch the "all different" and
     "repeats allowed" chips at y 380, and it is gone before the "× orders" chip appears at y 560.

3. **NICE: sol2-split L2, counters arrive before the pictures (Composition.tsx ~l.503–506).**
   - Problem: the "7" and "6" counters pop when the number is spoken, but the stack pictures start only after it
     (`s7 + 4 + k*7`). The last 4-part picture lands about 1.5 s after "six", so the kid can't check the count when
     it is said.
   - Fix (G3 pictures): `start={wf(scene, 1, 'three parts') + k * 4}`. That's 7 pictures in 28 frames, before
     "seven" at frame 34.
   - Fix (G4 pictures): `start={wf(scene, 1, 'four parts') + k * 3}`. That's 6 pictures in 18 frames, before "six"
     at frame 103.

4. **NICE: sol2-stairs L4, "at most four parts" has no reason given.**
   - Problem: a kid may ask why "at most". The reason is that the shaved columns can be empty: 0, 1, 2, 12 leaves
     0, 0, 0, 9.
   - Fix: reword L4 to "Some columns can be empty, so split nine into at most four parts." Then put the old tail as
     its own line: "Order doesn't matter."
   - Alternative: put it in the current line if TTS length allows, at 15 words or fewer.
   - Fix (screen): keep the bottom label "split 9 into at most 4 parts, order doesn't matter". Add, above it at y 720,
     a 48 px muted Label "columns can be empty", starting at the word "empty".

5. **NICE: KaTeX spacing in split rows.**
   - Problem: rows built with `EqSplit`, where each part starts with "+ n" or "\times n", lose the binary-operator
     space on the left. They read "5 +4 +2 +1", "1 +4 +7 +6", "0 +1 +2 +3", "4 ×3 ×2 ×1" and "1 +3 +4".
   - Fix: prefix each operator part with an empty group, e.g. T`{}+ 4`, T`{}\times 3`, so KaTeX spaces it as binary.
     Apply it in sol1-empty L6, sol1-boxes L3, sol2-stairs L2, sol2-split L3 and variant-answer L1–L3.

6. **NICE: caption digits (narration.json `captions`).**
   - Problem: the caption for sol1-empty L6 reads "…5 plus 4 plus 2 plus one: 12 sets." with a mixed "one".
     Similar spots: sol1-boxes L2 "then 2, then one", sol1-boxes L3 "times one", sol2-stairs L2 "zero, 1, 2".
   - Fix: add a `captions` override for sol1-empty L6: "5, 6, 7 is already 18, too big. So 5 + 4 + 2 + 1: 12 sets."
     The others are cosmetic; leave them unless the override mechanism makes them free.

## Fixed
1. done: sol1-empty hold 1.2, green 12 + green card, "2 sets" / "1 set" chips.
2. done: recap staircase Win now ends at 'multiply'.
3. done: sol2-split stack pictures start at 'three parts' / 'four parts' (k*4, k*3).
4. done: single L4 line "Some columns can be empty, so split nine into at most four parts. Order doesn't matter." (re-voiced, check + name_check ok, words.json rebuilt); screen label "columns can be empty" at y 500 (y 720 hit the baseline).
5. done: `{}` prefix on operator parts (sol1-empty, sol1-boxes, sol2-stairs, sol2-split, variant, trap rows).
6. done: caption override for sol1-empty L6.
Chapters in meta.json re-copied (3:47 / 4:26 / 5:11).
