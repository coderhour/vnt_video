# Build brief: 2026-12-01-nine-dot-segments

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-556` (difficulty 5). Answer **28** (Choice B,
index 1). Variant (3 rows of 4 points, 12 points) answer **49**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (3 caption overrides in `captions`). Line numbers below are 1-based within
each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "The figure shows 9 points in a 3 by 3 square grid. How many segments joining
two of the points pass through none of the other points?"
Choices (in this order, lettered A–E): 20, 28, 30, 32, 36.

Hook pattern: **trap-first** on 36 (Choice E, the naive "every pair" count; not adjacent to 28). The bank's
`choice_notes` lead trap is 30 (adjacent to 28), so the hook deliberately names 36, not 30. Character: Sana.

**Figure / scale:** the figure is only 9 equally spaced dots in a square grid; there are no lengths, labels or areas, so
there is nothing to draw off-scale. Keep the grid exactly square and equally spaced (that IS the problem). Redraw from the
coordinates below; dots r ≈ 14 px, colour `#333333`.

## Global rules
- **Before the pause (intro, question, asked, try1) show ONLY the 9 dots.** No segments, no red lines, no 8, no "36 − 8",
  no 12 / 20 / 28 anywhere except the choice row. The one exception: the intro's "36" chip (the hook says it).
  The asked scene may show exactly ONE example clear segment (a short side) and ONE example blocked segment (a full row)
  — see below; no other segments.
- Never show 28, a ✓ on the 28 chip, "36 − 8 =" with a result, or "8 bad" before sol1-bad L5 / sol1-answer L2.
  Specifically: "8 bad segments" first appears at sol1-bad L5; 28 first appears at sol1-answer L2.
- **Never pop all 36 segments in at once (a mesh).** Draw segments by group, one at a time or in a short stagger, with a counter.
- Never show the variant's answer 49, "17", or "66" before variant-answer. The variant and try2 cards show only the
  variant grid and question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One equation per row, never chained
  (`9 × 8 = 72` then a separate row `72 ÷ 2 = 36`). Use `\dfrac` if any fraction (none needed).
- Colours: clear (good) segments success `#21c45d`; bad / blocked segments error `#ef4343` with the blocking middle point
  ringed in red; groups in Solution 2: shape 1 primary `#0cc281`, shape 2 secondary `#7b61ff`, shape 3 amber `#f59e0b`.
- Answer reveals (sol1-answer L2, variant-answer L6): chime at the END of the line; strong motion beat.

## Coordinates
- Big grid (intro/question/asked/try1): dots at x ∈ {720, 960, 1200}, y ∈ {200, 440, 680} (spacing 240) in intro;
  in question/asked shift left to x ∈ {360, 560, 760}, y ∈ {260, 460, 660} (spacing 200) with the prompt card on the right
  (x 900–1860).
- Solution grid (sol1, sol2, traps): x ∈ {300, 500, 700}, y ∈ {240, 440, 640}; equation/list panel at x 900–1860.
- Variant grid (3 rows of 4): x ∈ {260, 440, 620, 800}, y ∈ {260, 440, 620} (spacing 180, square).
- Name points by (column, row), 0-indexed from the top left, e.g. top-left (0,0), center (1,1).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the big 3×3 dot grid, center. Small label "Sana" with a pencil icon at upper right; on "counts thirty-six" a
chip "36" pops beside her (no segments drawn). On "That's the trap!" the chip gets a red ring + tag "trap?" (wobble).
Numbers: 9, 36.

### question, 4 lines
Grid slides left (question coordinates). Full prompt card appears on the right on L1 ("Hi, I'm Vantee.") so the whole
question is on screen by ~5–8 s.
- L2: highlight "9 points in a 3 by 3 square grid". Numbers: 9, 3, 3.
- L3: highlight "pass through none of the other points".
- L4: the five choice chips (A 20, B 28, C 30, D 32, E 36) slide in one per value as said. **Choice row on screen by ~8 s.**

### asked, 2 lines
- L1: draw ONE green segment (0,0)–(1,0) (short top side) with a ✓. Numbers: 2.
- L2: draw ONE red segment (0,2)–(2,2) (bottom row, end to end) with the middle point (1,2) ringed red and an ✗; the green
  one stays. Numbers: 2. Remove both at the end of the scene.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`: grid + prompt card + choice chips visible, calm. No segments.

### sol1-all (chapter "Solution 1: all pairs, minus the bad ones"), 4 lines
- L1: panel title "All pairs − bad ones". No numbers.
- L2: from the top-left point, fan out its 8 segments (grey, stagger 0.1 s each) with counter "8"; then a "×9" counter as
  the fan ghost-steps to each of the other 8 points (one point at a time, ghost fans fade). Row `9 × 8 = 72`.
  Numbers: 9, 8, 72.
- L3: one segment (0,0)–(1,1) flashes twice with arrows from both ends ("counted from each end"). Row `72 ÷ 2 = 36`.
  Numbers: 72, 36.
- L4: chip "Sana's 36 = every pair" (the intro chip returns). Question tag "which run over a third point?". Numbers: 36.

### sol1-bad, 5 lines
Clean grid (no fan). Counter "bad: 0" in the panel, increments per segment as drawn.
- L1: icon row "end · middle · end" (three dots in a line). Numbers: 3.
- L2: draw red row segments (0,0)–(2,0), (0,1)–(2,1), (0,2)–(2,2), each with its middle point ringed, counter 1→3; then
  the three columns (x = 0, 1, 2), counter 4→6. Numbers: 3, 3, 3.
- L3: the two corner-to-corner diagonals through (1,1), counter 7→8 — but only show "2" next to a "diagonals" label
  here; the counter number 8 appears only at L5 (keep the running counter hidden on L3, or show it as "rows 3 · columns 3 ·
  diagonals 2"). Numbers: 2.
- L4: one grey slant (0,0)–(1,2) with a tag "only 2 points on this line"; fades. Numbers: 2.
- L5: row `3 + 3 + 2 = 8` and the "8 bad" label. Numbers: 3, 3, 2, 8.

### sol1-answer, 2 lines
- L1: row `36 − 8 =` with an empty box (no result yet). Numbers: 36, 8.
- L2: box fills `28`; the 28 chip (Choice B) turns green with ✓; the 8 red segments fade, leaving the 28 clear ones
  implied (do NOT draw 28 segments at once). Chime at line end. Numbers: 28.

### sol2 (chapter "Solution 2: sort by shape"), 9 lines
Clean grid left; a three-column tally on the right: "Shape 1 | Shape 2 | Shape 3".
- L1: tally headers appear. No numbers.
- L2: draw the 12 short sides in green-teal (`#0cc281`), row by row then column by column (stagger), counter to 12.
  Numbers: 2, 2, 12 (show "2 per row", "2 per column", then 12).
- L3: the 4 small squares tint briefly, then their 8 short diagonals (purple) stagger in, two per square; row `4 × 2 = 8`.
  Numbers: 4, 2, 8.
- L4: show one amber slant (0,0)–(1,2) with step arrows "1 across, 2 down", then (0,0)–(2,1) "2 across, 1 down".
  Numbers: 1, 2, 2, 1.
- L5: outline the 4 skinny 1×2 boxes one at a time (two tall: columns 0–1 and 1–2 spanning all rows; two wide: rows 0–1
  and 1–2 spanning all columns), each gaining its 2 amber diagonals; row `4 × 2 = 8`. Numbers: 1, 2, 4, 2, 8.
- L6: zoom on one slant: its path passes between dots (a small gap marker); ✓. No new numbers.
- L7: two faint red example segments, a full row (0,0)–(2,0) and a long diagonal, each with a ringed middle point; tags
  "2 steps straight", "2 steps diagonal". Numbers: 2, 2.
- L8: row `12 + 8 + 8 = 28` (the 28 is already revealed). Numbers: 12, 8, 8, 28.
- L9: "When to use it" pill: "small grid: shapes easy to list and check". No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its letter + value; voiced card full opacity, others dimmed. Grid at left
redraws per card.
- L1 (E 36): chip "every pair = 36" and the 8 red bad segments flashing as "counted anyway". Numbers: 36.
- L2 (C 30): the 6 row/column bad segments in red; row `36 − 6 = 30`. Numbers: 30, 36, 6.
- L3: the 2 long diagonals pulse red through the ringed center, tag "forgotten". Numbers: 2.
- L4 (D 32): the 4 bad segments through the center (middle row, middle column, both diagonals) red; row `36 − 4 = 32`.
  Numbers: 32, 4, 36.
- L5: the 4 outer edges (top/bottom rows, left/right columns) pulse red, each side's middle point ringed. Numbers: 4.
- L6 (A 20): only the touching-neighbour segments drawn (12 short sides + 8 short diagonals). Tag "only neighbours".
  Numbers: 20.
- L7: rows `12 + 8 = 20`; then the 8 amber long slants appear dashed with tag "missed: 8". Numbers: 12, 8, 20, 8.
(All trap arithmetic checked in verify.py.)

### variant (chapter "Your turn: three rows of four"), 2 lines
Variant grid (4 columns × 3 rows) big, center. L1: "3 rows of 4 = 12 points" label. Numbers: 3, 4, 12.
L2: the question text "How many segments pass through none of the other points?" No segments, no choices.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Three rows of four: the answer"), 6 lines
Variant grid left (variant coordinates), rows on the right.
- L1: one row `\dfrac{12 × 11}{2} = 66` (132 is not said, so never show it). Numbers: 12, 11, 2, 66.
- L2: top row: draw red 1st–3rd, 2nd–4th, 1st–4th (each with the skipped dots ringed), labels "1→3", "2→4", "1→4".
  Numbers: 3 (and the ordinals).
- L3: the other two rows get their 3 each → row `3 × 3 = 9`; then the 4 columns each get one red end-to-end segment →
  "4 more". Numbers: 3, 3, 9, 3, 4.
- L4: the 4 three-point diagonals: (0,0)–(2,2), (1,0)–(3,2), (3,0)–(1,2), (2,0)–(0,2). "2 each way = 4". Numbers: 2, 3, 4.
- L5: rows `9 + 4 + 4 = 17` then `66 − 17 =` with an empty box. Numbers: 9, 4, 4, 17, 66, 17.
- L6: box fills `49` (strong beat, chime at line end). Numbers: 49.

### recap (chapter "Recap"), 3 lines
- L1: card "Count every pair, then subtract the segments with a point in the middle." (key idea, big).
- L2: sub-card "Find them: 3 or more points in one straight line." Numbers: 3.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Enjoy the puzzle!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 8 Practice"; hook "Think It's 36?" (96 px, "36" in red); figure = the 3×3 dot grid, big, with ONE red segment
across the top row (middle dot ringed) and ONE green short diagonal. No answer, no choices, no caption.

## Title + thumb-hook candidates
1. "3×3 Grid: Which Segments Stay Clear? | AMC 8 Counting" + "Think It's 36?" ← **picked**
2. "Think It's 36? Segments on 9 Grid Points | AMC 8 Counting" + "Through a Dot?"
3. "Join 9 Grid Points: How Many Clear Segments? | AMC 8 Counting" + "Not Every Pair!"
4. "9 Points, No Dot in the Middle: How Many? | AMC 8 Counting" + "Sana Says 36"
5. "Segments in a 3×3 Grid: Not Every Pair! | AMC 8 Counting" + "Blocked or Clear?"
Pick 1 over 2: "3×3 grid" + "segments" are the search words a parent types, and the trap number lives on the thumb, so
title and thumb promise the same puzzle with no shared words.
