# Builder brief: 2026-11-15-folded-square-corner

Question `amc_practice_amc8_geometry_template:c1-958` (difficulty 5). Answer **B = 6**. Variant answer **12**.
`narration.json` + `verify.py` are the contract (`python3 verify.py` runs clean). Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 59 lines total.

Choices (letters fixed): A 5, B 6, C 7, D 8, E 10.

## The figure (base = the bank's SVG, redrawn with our helpers)
Maths coordinates, **y up**, A = origin, 1 unit = one grid step (bank SVG: 20 px per unit, SVG y = −20·y).
- Square: A (0,0) bottom-left, B (10,0) bottom-right, C (10,10) top-right, D (0,10) top-left. Bottom label "10".
- M (5,10) = midpoint of CD (top edge). Crease AM dashed (slope 2: "1 across, 2 up").
- D′ (8,6). Folded flap = triangle A D′ M (solid segments A–D′ and D′–M, as in the bank SVG). Tint the flap light purple `#7b61ff` @ ~15%.
- Original corner triangle A D M (before the fold): faint dashed outline / ghost where useful.
- Fold animation (intro + sol1 L0): triangle A D M flips over the crease A M onto A D′ M (reflection; D travels along the segment
  D→D′, which is perpendicular to AM and crosses it at its midpoint (4,8)). Animate as a reflection (scaleX flip about the AM axis),
  never as D sliding along an arc that leaves the paper.
- Labels: A, B, C, D, M, D′ (`D'` on screen = spoken "D prime"), all ≥ 48 px. Right-angle mark at D′ from sol2 L1 on.
- Grid: a faint 1-unit grid inside the square appears at sol1 L3 (A at the corner). **No tick numbers on the y-axis and no height
  readout before sol1b L5** (where the voice says "six up"); the 6 must not be readable from the screen earlier.
- Check: nothing else in this figure is accidentally special. (8,6) is not on the diagonal AC; keep the diagonal hidden except in traps.
- Keep the stage above y ≈ 860 (captions). Figure on the left ~ 640 px square; equation rows / cards on the right panel (x 1000–1880).

## intro — chapter "The question" (2 lines). Figure on screen from frame 0.
- L0: a plain paper-white square (light shadow, like a sheet), crease line drawn from bottom-left corner to the top-edge midpoint
  (self-drawing dash). The fold happens: the top-left corner flap flips down onto the sheet.
- L1: the landed corner pulses; a dashed vertical "height ?" bracket from the corner down to the bottom edge with a "?" chip. No number.

## question (6 lines). Full prompt card + A–E choice chips go up together at L0 (the full question must be on screen by ~8 s).
- L0: "AMC 8-style" chip + the full prompt text (bank wording) + Choices row A–E: 5, 6, 7, 8, 10 (KaTeX, ≥ 48 px), all at once.
  Figure stays on the left. L1–L4 only highlight what's already there:
- L1: labels A B C D pulse, "10" on the bottom side, M on the top edge with two equal tick marks on DM and MC (midpoint).
- L2: the crease AM highlighted, D and D′ labelled. L3: Mark-sweep "How far is D′ from side AB?". L4: choice chips pulse in turn.
- L5 ("Hi, I'm Vantee."): nothing new, everything stays.

## asked (2 lines)
- L0: D′ glows; side AB (bottom edge) glows green with tag "side AB = bottom".
- L1: dashed vertical from D′ straight down to AB, chip "height = ?". Goal row on the right: "Find: distance from D′ to AB".

## try1 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, figure + choices still visible.

## sol1 — chapter "Solution 1: two distances" (4 lines)
- L0: replay the fold slowly (ghost of triangle ADM flipping). Tag "folding keeps lengths".
- L1: AD (left side) highlighted "10", then the same colour on AD′ "10". Row: `AD' = AD = 10`.
- L2: DM highlighted "5", then D′M "5". Row: `MD' = MD = 5`.
- L3: faint grid appears; A marked (0,0); M gets "5 across, 10 up" (small arrows along the bottom/left, or chip `M = (5, 10)`).

## sol1b (9 lines). Key visual: two circles and two candidate points.
- L0: circle centre A radius 10 (quarter arc inside the square, from B (10,0) to D (0,10)), green; circle centre M radius 5
  (lower half inside the square, from D (0,10) through (5,5) to C (10,10)), purple. Draw each self-drawing on its own phrase.
- L1: the two crossing points pulse: D (0,10) and D′ (8,6). D gets tag "D itself"; D′ a "?" (still no coordinates).
- L2: card "6–8–10 right triangle" (`6^2 + 8^2 = 10^2`).
- L3: candidate 1 at (6,8): step arrows from A "6 across, 8 up" (green); then from M: "1 across, 2 down" (purple step arrows).
- L4: row `1^2 + 2^2 = 5`, distance `\sqrt5 \ne 5`, candidate 1 gets a red ✗ (it is ON the green circle, OFF the purple one).
- L5: candidate 2 at (8,6): "8 across, 6 up" from A (green). (First moment the 6 is shown.)
- L6: from M: "3 across, 4 down" (purple), row `3^2 + 4^2 = 25 = 5^2` ✓, the point lands exactly on D′.
- L7: tag on D′ "the only other crossing". Keep D's "D itself" tag.
- L8: height bracket D′→AB labelled "6"; Answer chip **B = 6** (strong motion beat), chime at END of line.

## sol2 — chapter "Solution 2: similar triangles" (5 lines). Figure without the circles/grid; rows on the right.
- L0: tag "works for any numbers". L1: right-angle mark at D (ghost) and at D′ on angle A D′ M, label "90°".
- L2: horizontal line through D′ at height y = 6 from the left side to D′: P (0,6) on AD. Label P.
- L3: vertical from M (5,10) straight down to R (5,6) on that line. Label R. (R lies between P and D′: P (0,6), R (5,6), D′ (8,6).)
- L4: fill triangle A P D′ (green tint; right angle at P) and triangle D′ R M (purple tint; right angle at R). Right-angle marks at P and R.

## sol2b (5 lines)
- L0: at D′ the horizontal ray D′P splits the 90° corner into a lower angle (A D′ P, orange arc) and a top angle (P D′ M, purple
  arc); row "lower + top = 90°".
- L1: in triangle A P D′: right angle at P; row "angle A + lower = 90°".
- L2: the angle at A gets a purple arc (same colour as "top"); row "angle A = top".
- L3: copy of the small triangle D′RM lifts off, turns a quarter turn CLOCKWISE and grows ×2 onto A P D′ (D′→A, R→P, M→D′;
  verify.py checks this map). Tag "same shape".
- L4: hypotenuses labelled "10" (A D′) and "5" (D′ M); row "10 ÷ 5 = 2 → doubled".

## sol2c (6 lines). Equation rows, one idea per row.
- L0: small triangle legs: D′R = `x` (across), RM = `y` (up). Big triangle: PD′ = `2y` (across), AP = `2x` (up). Colour x and y
  consistently (e.g. x orange, y purple) on the figure and in the rows. NOTE: x, y here are leg lengths, not coordinates.
- L1: row along the flat line P→D′: `2y = 5 + x` (PR = 5, bracket it; RD′ = x). Height row along the left side + top:
  `2x + y = 10` (AP + RM = full height 10; show the two brackets stacked on the left: AP then the y-length up to the top).
- L2: row `y = 10 - 2x`, arrow into the first row.
- L3: rows `2(10 - 2x) = 5 + x`, `20 - 4x = 5 + x`, `5x = 15`, `x = 3` (also `y = 4`).
- L4: row `\text{height} = 2x = 6`; Answer chip B = 6 again (smaller beat), chime at END of line.
- L5: tip card "right angle → look for similar triangles".

## traps — chapter "Common traps" (7 lines). Red `#ef4343` ✗ cards (static header "Common traps"), figure on the left showing the length in question.
- L0: card A **5**: D′M highlighted red, "real length, slanted".
- L1: card E **10**: AD′ highlighted red, "slanted".
- L2: card D **8**: horizontal dashed from D′ to side AD (left side) labelled 8, "distance to AD, not AB".
- L3: the twin point (6,8) reappears (ghost) with height bracket 8, tag "√5 from M".
- L4: card C **7**: diagonal from A drawn faint, ONLY from A to just past (7.07, 7.07) (not full length: circle M passes through
  (5,5) on the diagonal and through C, which would look like special crossings). A point on it 10 from A.
- L5: that point at (7.07, 7.07): on screen `10/\sqrt2 \approx 7.07` (voice says "about seven").
- L6: its distance to M is not 5: draw the purple circle round M again, the point is OFF it, red ✗. (D′ itself is clearly off the diagonal.)

## variant — chapter "Your turn: a variant" (3 lines)
- Variant figure: square side **15**, A (0,0), D (0,15), C (15,15), M (5,15) (**DM = 5**, NOT the midpoint: no midpoint ticks;
  label "5" on DM), crease AM dashed, D′ at (9,12) drawn but shown only as a "?" dot. Labels "15" on the bottom.
- L0: square + "15". L1: M with DM = 5, "NOT the midpoint" tag. L2: prompt card "How far is D′ from AB?".
## try2 (pause, hold 5): PauseCard seconds=5, variant figure visible. Never show 12 or (9,12) before variant-sol L4.
## variant-sol (5 lines)
- L0: rows `AD' = 15`, `MD' = 5`, `M = (5, 15)`.
- L1: card "9–12–15"; candidate (12,9): from M "7 across, 6 down", ✗ "too far" (`7^2+6^2 = 85`).
- L2: candidate (9,12): from M "4 across, 3 down" = 5 ✓ (`4^2 + 3^2 = 25`).
- L3: small triangle legs 4 (across) and 3 (up) → big ×3: `3 × 4 = 12` up, `3 × 3 = 9` across.
- L4: height bracket "12", Answer chip "12", chime at END.

## recap — chapter "Recap" (3 lines)
- L0: row "a fold = a mirror: lengths & angles stay" with the flap flipping once more. L1: row "moved corner: distances to both ends of
  the fold" (the two circles, small). L2: `<SignOff start={at(scene, 2, 0.1)} text="Try the fold yourself!" />`.

## Watch out (TTS)
- "D prime" must be heard as "D prime" (not "deep rime"/"the prime"); if it slips, reword minimally ("point D prime") and report it.
- "A P D prime", "D prime R M", "A B C D": letter strings; check each letter is spoken.
- "x across and y up", "two y", "two x": check "two y" isn't heard as "too, why". Reword to "two times y" if it slips.
- "root five" must not become "route five". "about seven" stays a whole number in voice (7.07 only on screen).

## Thumb (`Thumb` export, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"Where does it land?"**. Figure big: the square with dashed crease AM, the folded flap tinted,
a curved arrow from the old corner D to D′, and a "?" height bracket from D′ to AB. Labels A, M, D′ and "10". Never 6, no choices.

## Packaging (meta.json, written by you)
- title (64 chars): `AMC 8 Practice: Folding a Square Corner — How High Does It Land?`
- description:
  ```
  AMC 8 practice problem on folding a square, solved with coordinates, the Pythagorean theorem and similar triangles (Level 5 of 5).
  Fold a square along a line from a corner to the middle of the top edge. Where does the corner land?
  We find it two ways: two circles and a 6-8-10 triangle, then two similar right triangles.
  Then try a variant on your own!

  CHAPTERS
  ```
  (replace CHAPTERS with the tts.py chapter list)
- pinned_comment: `Square ABCD has side 10, and M is the midpoint of side CD. The square is folded along AM, so corner D lands at D' inside the square. How far is D' from side AB? (A) 5 (B) 6 (C) 7 (D) 8 (E) 10. Comment your answer before you watch the solution!`
- created `2026-11-15`, question_id `amc_practice_amc8_geometry_template:c1-958`, posts []. No status.
