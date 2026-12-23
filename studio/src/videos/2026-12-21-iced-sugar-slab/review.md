# Review: 2026-12-21-iced-sugar-slab (independent, Opus)

**Verdict: FIXES 1 MUST + 6 NICE.** The math is correct. verify.py passes: only 2 × 6 × 7 → 84, and the variant 2 × 5 × 9 → 90.
I solved it blind and got the same box. Every trap story is true as spoken (2×4×9 → 28/36, 2×4×12 → 40/48, 3×4×8 → 40/36,
2×5×7 → 30/32, 2×7×8 → 60/44).

Passed:
- **Answer leaks:** none before the pause (no 84, no grid, no top view, no ✓).
- **Off-scale slab:** the drawn edges measure about 494 × 295 px, with a thickness of 106 px for 2 cubes (53 px per cube). That
  reads as 9.3 × 5.6, so about 104 cubes, nearest 96 or 112, never 84. The footprint ratio 1.67 is nearest 70's 7:5, not 7:6.
- **Packaging:** intro 6.2 s, question card and choices at 6.2 s, total length 5:04. Title is 60 chars. Chapters are all ≥ 10 s and
  match the timeline (1:00 / 2:25 / 3:03 / 3:52 / 4:44). The description ends with "(Level 5 of 5)", the pinned comment is present
  and meta.json is valid.
- **Hook and thumb:** the hook and the name "Ginger" are unique in hooks.txt. The thumb "One Face or Two?" reads at phone size and
  shows no answer.
- **Result timing:** every spoken result stays on screen ≥ 2 s. Checked from words.json: 84 badge 2.2 s, 90 badge 2.4 s,
  "ours: 2 tall ✗" 2.1 s, "too few" 3.2 s, 44 readout 2.2 s, 20 5.5 s. The "= 9" and "= 10" rows land just before their line ends
  and carry over into the next line or scene.
- **Shown before spoken:** no number appears before it is said. EqSplit, Dims and Label are keyed to the words.
- **Near-twin box-from-two-counts:** its visuals are not copied. That video uses a 3D peel, edge rods and triples. This one uses a
  top view, a side strip and pairs. Its 3 × 4 × 8 box shows up here only as the "3 tall" trap, which is mathematically required.

## Fixes

1. **MUST: sol1-pairs L5 (reveal frame), choice row touches the chapter chip.** `<ChoiceRow x={480} y={110} …>`: the "A 70" chip
   (top 110, x 480–620) sits directly under the "Solution 1: look from the top" chapter pill (bottom ≈ 112, right edge ≈ 618).
   They overlap at the edge on the answer frame.
   Fix: `y={140}` (the row then spans about 140–215, still above the `6 × 7 = 42` row at y 225). Re-check the still.

2. **NICE: traps L5 caption breaks inside the product.** It renders as "…3 cubes tall: 3 / × 4 × 8. But ours is only 2 tall."
   Fix: in the `captions` map value, join the product with no-break spaces (`3 × 4 × 8`) so it wraps as one
   unit. Do the same for `2 × 5 × 9` in variant-answer L3 and `2 × 4 × 12` in traps L3.

3. **NICE: variant slab proportions hint at the variant box.** VarSlab reuses the 600 × 400 × 120 slab. Its long edge measures
   about 9.3 cubes against the 2-cube thickness, which comes close to the variant's real 9 (box 2 × 5 × 9).
   Fix: give VarSlab its own off-scale shape, e.g. `A={520} B={440} H={150}`. That measures about 6 × 4.3, so roughly 52 cubes,
   far from 90 and from 5 × 9. Use it in both the variant scene and try2.

4. **NICE: wording close to the twin.** sol1-pairs L3 "Put the ring back: add two to each side." is nearly box-from-two-counts'
   "Put the paint layer back: add two to every side."
   Fix: "The inside rectangle is four by five. Wrap the ring around it: each side grows by two."
   Update the `captions` key: "The inside rectangle is 4 × 5. Wrap the ring around it: each side grows by 2."
   This needs one TTS re-roll.

5. **NICE: sol1-walls L1, the wall glow uses amber.** `glowFront` is drawn in `AMBR` (#f5a623), but amber means "3-face corner
   cubes" in this video's colour code.
   Fix: stroke and fill the glow with ICEC (`rgba(12,194,129,0.25)`, stroke `#0cc281`) or with a neutral navy.

6. **NICE: variant-answer L3, the "3 and 7" step is shown only as grid labels.** The labels go 7 → 9 and 3 → 5 within the same
   line. At the line end the frame shows a fading "7" on top and "5" on the left, which mixes an inside side with a box side.
   Fix: add a right-panel row under "add to 10, multiply to 21", e.g. `Label x={x0} y={505}` → second row at y 560 reading
   "→ 3 × 7 = 21", start `w(2,'three')`. Move the `2 × 5 × 9` EqSplit to y 630 and the VBar to y 740 (bottom 840, under 860).

7. **NICE: traps L1, why 72 rather than another sum-9 box.** "Seventy-two is what you'd get if you trusted only the two-face
   clue" doesn't say why 2 × 4 × 9 in particular. The two-face clue alone also allows 60, 80 and 84. A kid may wonder.
   Optional fix for L2's caption: keep the line, and add a small muted tag "one box with 36 two-face cubes" under the 2 × 4 × 9
   label, start `ws(1,'box')`. No re-voice needed.

## Fixed
1. done: sol1-pairs ChoiceRow y=140.
2. done: no-break spaces in the three product captions.
3. done: VarSlab A=520 B=440 H=150.
4. done: sol1-pairs L3 re-voiced ("Wrap the ring around it: each side grows by two"); words.json redone; chapters 2:26 / 3:53 updated in meta.
5. done: wall glow now ICEC green.
6. done: "→ 3 × 7 = 21" row added, EqSplit y=630, VBar y=740.
7. done: muted tag "one box with 36 two-face cubes" at top left of traps L2.
- variant-answer: stale cue `w(2, 'two', 1)` (line 2 has only one spoken "two", so the "2" in 2 x 5 x 9 appeared at line end) re-keyed to `w(2, 'two')`. Checked every wd cue in the whole Composition with a temporary throw in the fallback: no other stale cues; throw removed.
