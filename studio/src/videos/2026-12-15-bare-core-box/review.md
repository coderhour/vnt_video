# Review: 2026-12-15-bare-core-box (Opus reviewer)

Math re-solved blind: x = a − 2, y = b − 2, x²y = 2x² + 4xy → (x − 4)(y − 2) = 8 → boxes 7·7·12 = 588, 8·8·8 = 512,
10·10·6 = 600, 14·14·5 = 980 (D). Negative cases are all impossible. Variant: (x − 2)(y − 1) = 2 → 5³ = 125 or 6·6·4 = 144 (check: core 32, one-face 64).
Trap E: 14·14·6 gives bare 576 and one-face 480, as spoken. verify.py passes. Packaging is fine: card + choices at frame 236 (7.9 s),
title 56 chars, thumb hook shares no word with the title, chapters match timeline.json (all ≥ 10 s), "(Level 5 of 5)" is there,
pinned_comment is there, 5:45. No answer leak found: 980, 14 × 14 × 5 and 144 all stay hidden until their reveal lines, and the 5 × 5 × 3 sample box isn't
answer-shaped. Voice "unpainted" vs screen "bare" reads clearly: fine.

## Fixes

1. **MUST: sol1-solve L3, the jump to positive divisors.** "x minus four must divide eight. So x is five, six, eight or
   twelve" isn't exactly true as said: −1, −2, −4 and −8 divide 8 too, and they are only ruled out later, in sol2. New line:
   "y is positive, so x minus four is positive too, and must divide eight. So x is five, six, eight or twelve."
   On screen, change the tag to `y > 0 → (x − 4) > 0, divides 8` (same chip, same place). Re-time the 1/2/4/8 and 5/6/8/12 chips
   to the new words.

2. **MUST: sol2 L4, "why negative one?"** "Then y minus two is negative one" doesn't say why −1 is the only option. New line:
   "Both brackets negative? y is at least one, so y minus two is negative one. Then x is negative four. Can't work!"
   On screen, add a small row `y \ge 1` (green y, size 64) above `y − 2 = −1` in the "both negative?" panel (y ≈ 170 in
   panel coordinates; shift the two existing rows down 70 px).

3. **NICE: sol1-faces L3, the one-face total never appears as one expression.** At L3 the `2x²` row disappears and only `4xy`
   shows, so `2x² + 4xy` first appears in sol1-equation. Keep `top + bottom 2x²` on screen through L3 (drop `end={L3}`),
   put `4 sides 4xy` under it at y ≈ 470, and add a `Res` chip `\text{one-face} = 2x^2 + 4xy` under the `bare = x²y` result at
   the end of L3 (as brief.md asks).

4. **NICE: sol1-check L2, where does "four times thirty-six" come from?** Under `2 \times 144 + 4 \times 36` add two muted
   48 px labels: "top & bottom: 12 × 12" under the 2 × 144 part and "4 sides: 12 × 3" under the 4 × 36 part. Move `= 432` and the
   "= the bare count" chip down 60 px.

5. **NICE: near-twin wording.** sol1-core L2 "Peel one layer off every face, and each length drops by two" paraphrases
   2026-11-16-painted-box-36 ("Peel one layer off every side, and each length gets two cubes shorter"). Reword:
   "Strip off the painted skin, one cube thick, and each length loses two." The sugar-cube sign-off also echoes that video's
   "Grab some sugar cubes…". Use: "Next time you see a stack of dice, picture the unpainted ones hiding inside. Have a great one!"
   (and update this slug's row in hooks.txt, which still has the old "bare ones" sign-off).

6. **NICE: KaTeX spacing.** Rows built from parts have uneven gaps: `2x^2 +4xy` (sol1-equation L1, variant-answer L1),
   `2\times 144 +4\times 36`, `12 \times12 \times3 = 432` (sol1-check), `\text{bare} : …` / `\text{one-face} : 480` (traps L4),
   `6 \times 6 \times 4 =?`. Render each as a single tex string with normal `+`, `\times` and `\text{bare}:` spacing.

7. **NICE: traps L2, the order.** "Choice E is 1176" is said first, but `= 1176` only fades in at the very end of the line (still at
   about 30 % opacity at frame 7835). Show the row as `1176 = 14 \times 14 \times 6`: 1176 lands on its word, and the product
   builds on "fourteen by fourteen by six".

8. **NICE: variant-answer L3, the negative case is skipped.** Not spoken: why not x − 2 = −1? (Then y − 1 = −2, so y = −1.) Optional
   on-screen tag next to the two rows: `y \ge 1 \Rightarrow y - 1 \ge 0` (muted, 48 px). No narration change needed.

## Fixed
1. done: sol1-solve split into "y is positive, so x minus four is positive too, and must divide eight." + "So x is five, six, eight or twelve."; tag `y > 0 → (x − 4) > 0, divides 8`; chips re-keyed.
2. done: sol2 L4 split in two ("Both brackets negative? y is at least one, so y minus two is negative one." / "Then x is negative four. Can't work!"); `y ≥ 1` row added, rows shifted down.
3. done: sol1-faces keeps 2x² on screen, "4 sides 4xy" under it at y 490/545, one-face chip `2x² + 4xy` under the bare chip at end of L3.
4. done: sol1-check labels "top & bottom: 12 × 12" and "4 sides: 12 × 3"; = 432 and chip moved down.
5. done: sol1-core L2 and recap sign-off reworded (dice); hooks.txt row appended.
6. done: EqSplit now tight (gap 0) with `{}` spacing in every part-built row (incl. sol2 bracket row, variant arrows).
7. done: traps L2 row is `1176 = 14 × 14 × 6`, 1176 on its word.
8. skipped: optional tag (not added; negative case still unspoken, acceptable).
