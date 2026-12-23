# Review: 2026-12-21-box-from-two-counts

Verdict: **FIXES 1 MUST + 2 NICE**. Math is correct.

## Checked, OK
- **Math**: re-solved blind. Inside block a·b·c = 12 and 4(a+b+c) = 36, so the sum is 9. Of the 7 triples that add to 9, only 1, 2, 6
  multiplies to 12. The box is 3 × 4 × 8 = 96 (E). Sol 2: the blocks of 12 are 1×1×12, 1×2×6, 1×3×4, 2×2×3, with edge tests 56/36/32/28.
  Face middles 2(2+6+12) = 40, and 8 + 36 + 40 + 12 = 96. Traps: 1×3×4 gives 3×5×6 = 90 with 32 edge cubes; 96 − 12 = 84; the 12-blocks give
  totals 126/96/90/80, so 60 and 72 are impossible. Variant: the sum is 11, the blocks of 16 are complete, 1×2×8 gives 3×4×10 = 120.
  `verify.py` says OK. Every rule and trap line is true as spoken.
- **Pre-pause box**: it is `PLAIN` = 5 wide : 4 deep : 3 high, solid (`grid={false}`), with no unit lines and no labels, in intro, question,
  asked, try1, variant, try2 and the Thumb. "Cut into unit cubes" is 3 loose cubes drawn apart from the box. Its proportions are nowhere near
  the answer's 3 : 4 : 8, and nothing on it is labelled to use as a ruler. Only after the pause is a gridded box drawn: the generic 5×4×6
  first, then 3×4×8 in sol1-box.
- **Shown vs spoken**: every number fades in on its spoken word (`wf`/`sw` read words.json). Some end-of-line stills seemed to lag, but
  that was only the 0.93 sample frame landing before the last word. No number shows before it is spoken. No 96, ✓ or inside size shows before
  sol1-box. 120 and 3×4×10 do not show before variant-answer.
- **Results ≥ 2 s**: the shortest is the sol2 ✓/✗ verdicts at 2.5 s. The others are 2.7–3.2 s: "= 12" (sol1-inside, 2.9 s), "= 9" (2.8 s),
  "= 96" (3.2 s), "→ 80" (2.9 s), the variant "sum 8" (4.5 s) and "= 120" (3.3 s).
- **Packaging**: the intro is 6.3 s. The question card and choices are up by 6.5 s. The hook makes no size claim and names no method.
  The hook and the name Yvonne are unique in hooks.txt. The title is 57 chars. The thumb hook "How Big Was It?" shares no key word with the
  title, reads at phone size and shows no answer. The chapters match the timeline (1:03, 2:58, 3:50, 4:29, 4:50, 5:26) and each is ≥ 10 s.
  The video runs 5:46. The description ends "(Level 5 of 5)", and pinned_comment is present. Captions are ≤ 2 lines, and the stage stays
  above y ≈ 860.
- **Near-twin** (2026-11-16-painted-box-36): there is no unfolded net, and the visuals are different (rods, lists of triples). The only shared
  phrase is the standard "peel one layer off", which is fine.

## Fixes
1. **MUST: intro, a stray shape where the box splits (frames ≈ 75–188, the hook).** Both halves are clipped at the fixed line x = `BX`
   but shifted ±34 px inside the clip. So no gap opens, and each half shows a 34 px sliver of the other half. The box reads as a
   notched, doubled shape: see frame 110, where the top face is stepped and there is an extra front face. Fix in `Intro`: move each
   clip edge with its half:
   - left: `clipPath: polygon(0px 0px, ${BX - q * 34}px 0px, ${BX - q * 34}px 1080px, 0px 1080px)`
   - right: `clipPath: polygon(${BX + q * 34}px 0px, 1920px 0px, 1920px 1080px, ${BX + q * 34}px 1080px)`

   This opens a clean 68 px gap with a straight cut face on each half.
2. **NICE: intro frame 0 is empty.** The box fades in with `ease(f, 0, 8)`, so the opening frame is blank. SKILL §3 wants the figure on
   screen from frame 0. In `Intro`, change the `PlainBox` opacity to `ghost` (drop `* ease(f, 0, 8)`) on both halves.
3. **NICE: sol1-edges L2, the "same length" label overlaps the top of the purple block.** It sits at y = 340 and the block's top is at
   y ≈ 360, so the "s" sits on the purple. Move the `Label` to `y={260}`. Nothing else is there during L2, because the "12 edges" chip
   only starts in L3.

## Fixed
1. MUST intro split clip: done (clip edges move with each half; clean 68 px gap verified on frames 110/140 and the line sheet).
2. NICE intro frame 0: done (box on screen from frame 0).
3. NICE sol1-edges L2 "same length" label: done (y=260, clear of the purple block).
