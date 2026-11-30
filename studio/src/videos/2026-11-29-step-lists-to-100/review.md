# Review: 2026-11-29-step-lists-to-100 (independent, SKILL §8)

Verdict: **FIXES 1 MUST + 6 NICE**. No math error.

## Checks passed
- **Math**: I solved it blind first: sum = length + step × (0+1+…+(length−1)) = 100 means (2, 98), (4, 16), (10, 2), so the answer is **3 (B)**.
  `verify.py` passes. Every row of the length table is right (as spoken and as shown), and so is the bound (1+…+13 = 91, +14 = 105).
  Solution 2 is right: the factors of 200 up to 13 are 2, 4, 5, 8, 10, and lengths 5 and 8 give 38/4 and 23/7. Variant: the factors of 240 up to 15 are 2, 3, 4, 5, 6, 8, 10, 12, 15,
  and only 2, 3, 8 and 15 give whole steps (118, 39, 4, 1), so the answer is **4**. That differs from the main answer. Every trap story is true as spoken: A drops (1, 99); C adds a list of
  100 ones with step 0; D keeps 2, 4, 5, 8, 10; E keeps the 9 factors from 2 to 50.
- **No leak**: the staircase before the pause has 6 bars (not a choice), labelled only "1", "+?" and "total = 100". "3 lists"
  and the ✓ on B first appear on "Three!", and the chime comes at the end of that line. The variant shows its lengths and steps only from L4 on, and "4 lists" only on "Four!".
- **Visual**: the 49 line-end stills have no overlaps or clipped rows, nothing below y ≈ 860, and every caption fits on 2 lines.
- **Packaging**: the intro is 237 f (7.9 s) and the video is 11481 f (6:23). The title is "Start at 1, Add to 100: How Many Lists? | AMC 8 Sequences"
  (57 chars, no answer) and is distinct from the near-twins (list-adds-its-place "1, 2, 4, 6, …: Sum of the First 100?", and both
  consecutive-sum videos, which use the old "AMC 8 Practice: …" titles). The thumb "Equal Steps Only?" shares no key word with the title and shows no answer.
  The hook is the person + question pattern, its wording is distinct from hooks.txt, and it makes no size claim and names no method.
  The description follows §7 and ends with "(Level 5 of 5)". All chapters are ≥ 10 s and their times match timeline.json (1:01, 3:14, 4:11, 5:04, 5:27, 6:02).
  The pinned comment is present. "mp4": "pending" is correct.

## Fixes

1. **MUST — question scene, QCard + ChoiceRow timing (frame-240 check).** Both use `fadeUp(f, 0, 8)` relative to the
   question scene (starts at frame 237), so at frame 240 they are only about half opaque and moving. They are fully up at
   **frame 245 (8.17 s)**, not 240. Rendered frame 240 is worse than late: the half-transparent card sits over the staircase, the "Iris" tag and the "total = 100"
   pill, all still tweening up toward the corner (`k = ease(f, 0, 26)`). Bars, "+?" tags, "Iris" and the card text show through one another, and the
   pill collides with the card's top-right edge. By frame 245 the opaque card hides the stair, which then reappears above the card at about frame 263. Fix: in `Question`, give the card and the row a 3-frame fade: `QCard` takes a `fade`
   prop (default 8) passed to `fadeUp(f, 0, fade)`, and the question scene passes `fade={3}`. Do the same for `ChoiceRow`
   (its `fadeUp(f, start, 8)` becomes `fadeUp(f, start, 3)` when called from `Question`). They are then fully up at frame 240.
   Also drop the stair/Iris/pill tween behind an opaque card: make the card opaque from its first frame (opacity 1, keep only
   the 24 px rise), or hide the stair, Iris and the intro pill (`opacity: 0`) for question frames 0–26 and fade the small stair and pill in at
   their final spot (930/290, s 0.45; pill 1560/205) over frames 20–30. Re-check frames 237, 240 and 250.

2. **NICE — sol1-test, "steps" column (kid test: where does 15 / 21 / 28 … come from?).** Only length 4 showed
   0+1+2+3 = 6. For later lengths the voice says "fifteen steps", "twenty-one", and so on, with no link to the length. Fix: under the
   header "steps" (both tables), add a small grey subheader `0+1+…` (48 px, `C.muted`, y = RY0 + 44, which is about 184), or on L4
   put a side note `0+1+2+3+4+5 = 15` at (60, 690) that shows with "fifteen" and fades out at L5. No narration change.

3. **NICE — trap E (story clarity).** "factors of two hundred from two to fifty" never says why it stops at 50. Optional
   narration (keep it as a "what you'd get if…" story): "Choice E: nine. That's what you'd get if you took every factor of two hundred from two to fifty,
   where first plus last is more than two, and never checked the step." If you'd rather not re-voice it, add the
   on-screen note `first + last > 2` next to "factors of 200" at (620, 290), 52 px, so the "where from" of the 50 cutoff is visible.

4. **NICE — variant-answer L3 (kid jump).** "Lengths four, five, six, ten and twelve are factors **too**" assumes the
   factor list of 240 up to 15, which is never shown or said. Fix (screen only): on L3, show first a muted row
   `factors of 240 up to 15: 2, 3, 4, 5, 6, 8, 10, 12, 15` at y ≈ 430 (52 px). It must use no green and no count, so it doesn't
   point to the 4 survivors before L4. Then strike 4/5/6/10/12 as now.

5. **NICE — struck grey dots are hard to read (variant-answer L3, trap E L7).** The −18° red bar runs through the middle
   of a grey 54 px digit ("6", "10" and "12" are barely legible in the stills). Fix: in `Dot`, draw the strike at
   `top: d * 0.78` (below the digit) or lower its opacity to 0.75. For the variant's grey dots, use `textColor="#fff"` on a darker
   grey `#7d869a`.

6. **NICE — trap D rows: KaTeX spacing.** The parts `\text{length } 5:` + `\text{step} = …` render as
   "length 5 :step". Use one part `\text{length 5:}\ ` and the next `\text{step} = 9\text{ and a half}` (the colon inside `\text`,
   then an explicit `\ ` space). Do the same for length 8.

7. **NICE — sol1-test L4 row "4".** The row "4 | 6 | 96" pops in on "gave", but the voice says only "four … sixteen" (6 and 96
   are recalled from Solution 1, not said here). That's acceptable as a recall. If it's touched, show 6 and 96 with the row number at
   `w(2,'four')` so they read as recalled rather than new.

## Fixed
1. MUST question card/choices: done (3-frame fade; stair, Iris and pill hidden for the first 20 frames, then fade in at their final spot).
2. steps column: done (side note "steps: 0+1+2+3+4+5 = 15" at the length-6 line).
3. trap E: done on screen ("first + last > 2"); narration not changed.
4. variant L3: done (muted "factors of 240 up to 15" row; dots and labels moved down to fit).
5. struck dots: done (strike lower, darker grey with white text).
6. KaTeX spacing: done.
7. L4 row recall: skipped (acceptable per review).
