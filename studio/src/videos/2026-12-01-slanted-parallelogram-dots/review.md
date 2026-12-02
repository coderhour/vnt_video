# Review: 2026-12-01-slanted-parallelogram-dots

Verdict: **FIXES 3 MUST + 6 NICE** (math correct)

Checked:
- Math: re-solved blind (columns x = 1..7: 2, 3, 4, 3, 4, 3, 2 = 21; area 24, B = 8, Pick 24 − 4 + 1 = 21). verify.py passes.
  Variant (0,0), (4,2), (6,7), (2,5): area 42 − 26 = 16, B = 6, I = 14 ✓. All four trap stories are true as spoken
  (23 = 24 − 4/2 + 1 is worded "what you'd get if…").
- No leak before either pause: no dot grid, no counts, (3, 4) is shown as a neutral grey dot, no labelled lengths (coordinate
  figure drawn exactly). "= 21" only on sol1-right L5, "= 14" only on variant-answer L5.
- Captions all ≤ 2 lines. The "area = 24" chip (sol2-area L3) stays up about 2 s, so it's fine.
- Packaging: question card + choices up at 8.1 s, chapters 0:00 / 0:54 / 2:27 / 3:48 / 4:22 / 4:46 / 5:18 (all ≥ 10 s) match
  timeline.json, "(Level 5 of 5)" present, pinned_comment present, duration 5:40, title 59 chars without the answer, thumb
  shares no word with the title. Query test ("AMC 8 lattice points parallelogram", "Pick's theorem AMC 8"): the key words are in
  description line 3 ✓.
- Thumb corner labels at 38 px: on the 1280×720 thumb that is about 57 px at 1080p. At 0.25 scale they're small but legible,
  and they're secondary to the hook and the figure. OK as is (optional: 44 px).

## Fix list

1. **MUST, sol1-left L6 (kid jump).** "At x equals three, the edges are at three over two and eleven over two." The kid was only
   told the top edge rises five per two across (side (0,0)–(2,5)). At x = 3 the top edge is the long side (2,5)–(8,8), which
   rises one per two across. This is never said, so 11/2 comes from nowhere (a kid extending "five per two" gets 15/2).
   Split L6 into two lines (re-run tts.py for the scene):
   - L6a: "Past x equals two, the top edge is the long side. It rises one for every two across."
     On screen: a pink step marker from (2,5) to (4,5) to (4,6) on the top long side, with a soft TOP chip "2 across, 1 up" in empty
     space above that side (about x = 300, y = 250 in the new G1 coordinates of item 2). Fade it out at L6b.
   - L6b: "At x equals three, the edges are at three over two and eleven over two. Four dots." (the current L6 visuals move here).
2. **MUST, all G1 / GV scenes (x-axis tick labels under the captions).** With `oy = 830` the x tick labels sit at y ≈ 845–880,
   so every 2-line caption box covers them. They flicker in and out between 1-line and 2-line captions, and partly cut-off digits
   poke out. Move the figure up without changing its top:
   - `G1 = { u: 80, ox: 220, oy: 790 }` (top py(8) = 150 as now, so `ColName` y = 156 still fits; right edge x = 860; tick
     baseline 838).
   - `GV = { u: 90, ox: 220, oy: 795 }` (top py(7) = 165 as now; right edge 760).
   - The hard-coded chips at `y={752}` (lines 533 "2 across, 1 up", 707 "2 across, 1 up", 708 "3 steps", 784 "2 more") would then
     sit on the x axis. Move them to `x={500} y={700}`. Re-check line 534 (250,172), 709 (880,330) and 785 (380,190) against the new
     sides, then re-run stills (asked L2 ✗ chip, sol1-left L1 markers, sol2-edge, traps L5).
3. **MUST, traps L5 (Composition.tsx line 809).** `<Strike x={22} y={50} w={150} …/>` runs across the red "D 23" chip, so the
   letter reads as a garbled "Ↄ 23". Delete that Strike. The red card already marks D as wrong, and striking the true equation
   `24 − 2 + 1 = 23` would read as wrong arithmetic.
4. **NICE, sol2-edge L2 (where-from).** "The side from six, three to eight, eight is one single step, no dots between" gives no
   reason. Reword as two lines: "That's three steps. Six, three to eight, eight goes two across, five up." / "Two and five share
   no factor, so that's one single step, no dots between." Put a "2 across, 5 up" chip beside that side on the first of these lines.
5. **NICE, sol2-pick L1 (rule must be exactly true).** "for any shape with its corners on grid dots" also takes in curved or
   holed shapes. New line: "Now Pick's rule, for any straight-sided shape, with no holes, whose corners sit on grid dots."
   Card subtitle (line 738): "straight sides, corners on grid dots".
6. **NICE, sol2-area L2 (where-from for 9, 6, 5).** Only the totals are spoken. Split into: "Below the shape: half of six by
   three is a triangle of nine. A two by three rectangle is six." / "And half of two by five is five. That's twenty."
   The visuals stay as they are, with each red number popping on its phrase.
7. **NICE, variant-answer L4.** "Sixteen, minus three, plus one": the 3 (half of 6) isn't said. New line: "Sixteen, minus half
   of six, which is three, plus one. The inside dots come to…". Add the row `6 \div 2 = 3` above `16 - 3 + 1` (no "= 14").
8. **NICE, intro length.** The scene is 244 frames (8.13 s), just over the 8 s limit. Set the intro `hold` from 0.3 to 0
   (→ about 7.8 s).
9. **NICE, title/hook packaging.** The title is descriptive, not hook-first ("Slanted" is an adjective), and "How many … hide"
   echoes 2026-11-29-nine-corner-isosceles' hook and 2026-12-01-squares-35-dots' title "How Many Squares Hide in 35 Dots?".
   Option: title "How Many Grid Points in This Parallelogram? | AMC 8 Geometry" (60) with thumb hook "Edges Don't Count!"
   (no shared word, no answer). Hook line: "Ruth draws a slanted parallelogram from four corners. How many grid dots sit strictly
   inside?" Update the hooks.txt row to match.

## Fixed
1. done: sol1-left split into L6a (long side, pink 2-across-1-up step marker + chip) and L6b.
2. done: G1 {80,220,790}, GV {90,220,795}; chips moved to (500,700); checked on stills.
3. done: Strike on D 23 removed.
4. done: sol2-edge L2 split (2 across, 5 up chip) + "share no factor" line.
5. done: Pick's rule line reworded; subtitle "straight sides, corners on dots" (shortened to fit the card at 48 px).
6. done: sol2-area L2 split; pieces/numbers keyed to their phrases.
7. done: variant-answer L4 reworded, row 6 ÷ 2 = 3 added.
8. done: intro hold 0.
9. done: title "How Many Grid Points in This Parallelogram? | AMC 8 Geometry", thumb "Edges Don't Count!", intro line, hooks.txt row, meta title + chapters.
