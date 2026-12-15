# Build brief: 2026-12-14-fold-a-onto-m

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-968` (difficulty 5). Answer **204** (fourth
choice, index 3). Variant (square side 24, M = midpoint of CD, fold A onto M, area of the folded shape) answer **366**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: keep visuals different.** Paper-folding videos already exist: `2026-12-14-corner-on-pencil-dot` (same batch:
fold C onto a point of AB, perimeter, cream origami sheet + quarter circle), `2026-11-15-folded-square-corner`,
`2026-12-01-diagonal-fold-overlap` (overlap area), `2026-11-17-fold-rectangle-a-to-c`, `2026-12-01-corners-meet-crease`.
Ours is a different problem (AREA of the folded shape = part that stayed + the overhang). Look: a light **blue-grey sheet**
(`#e8eef6`, stroke `#333`), the moved flap in pale purple (`#7b61ff` at ~25 % fill, solid purple stroke), the overhang
triangle in **amber** (`#f5a524` fill ~55 %) as the star visual. No cream paper, no circles, no quarter-circle.

Bank prompt (verbatim on the question card): "Square \(ABCD\) has side \(18\), and \(M\) is on side \(CD\) with \(DM = 6\).
The square is folded so that corner \(A\) lands on \(M\), as shown. What is the area of the folded shape?"
Choices (in this order): 180, 192, 198, 204, 216.

Hook pattern: **surprise claim** (assigned), with the assigned name **Flint**: "Flint folds his paper square once, and one
corner pokes out past its own edge!" (true and checkable: corner B lands at K = (20.4, 7.2), past side BC). It shows only
what the bank figure itself shows ("as shown": the flap sticks out past BC); no size claim, no method, no choice ruled out.

## LETTER COLLISION
Points are A, B, C, D, M, P, Q, R, K, and choices are normally lettered A–E. The narration NEVER says "choice A/B…".
Show the choice row as five value chips **without letters**. The reveal highlights the **204** chip by value.

## TTS notes
- "Call B Q y": y is said "why". If `--check` hears "B Q why" as "barbecue"/"BQY", reword minimally
  ("Call the length B Q y") and list it. Same risk for "A P", "P D M", "M C R", "R K", "K Q": spelled letters.
- No line starts with a bare letter. Keep the hyphen out of the sign-off.

## Global rules
- Never show 204, a ✓ on the 204 chip, the overhang "6", R, K, "3-4-5" or any amber triangle label before sol1-overhang.
  204 appears only on sol1-answer L2. The amber triangle may be drawn (unlabelled) from sol1-area L4 on.
- The pre-pause scenes (intro, question, asked, try1) show NO P, Q, R, K labels, no lengths except 18 and 6, no right-angle
  marks, no crease lengths, no areas.
- **The figure before the first pause is drawn OFF-scale on purpose.** Drawn exactly, the figure measures to 204 by
  construction. Pre-pause, draw M at DM = 4 units (of 18) while the label still says 6: with side 18 as the ruler the
  folded shape then measures 196.9 (nearest choice 198, a trap); with the 6 as the ruler it measures ≈ 443 (checked in
  verify.py). At sol1-crease L1 ("Welcome back!") morph the figure over ~0.6 s to the exact coordinates and keep exact
  from then on.
- Never show the variant's answer 366, its 15 / 3 / 216 / 360 / 16 / 20 / 4 before variant-answer. The variant and try2
  cards show only the variant question (no choices) and **no fold drawn**: the 24-square, M at the middle of CD, a curved
  arrow from A to M. Nothing measurable.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. `\dfrac` for fractions
  (never `\tfrac`). Never chain equations into a false one (`10 + 4 = 14 / 2 = 7` is forbidden): one equation per row.
- Answer reveals (sol1-answer L2, variant-answer L6): chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct answer uses success `#21c45d`.

## Figure coordinates (math y up → screen: x = 220 + 30·x, y = 800 − 30·y; 30 px per unit)
Exact (sol1 onwards): A (220,800) · B (760,800) · C (760,260) · D (220,260) · M (400,260) · P (220,500) ·
Q (760,680) · K (832,584) (= landed B) · R (760,530) (flap edge MK crosses BC).
Pre-pause (DM drawn 4): M (340,260) · P (220,517) · Q (760,637) · K (829,489) · R (760,456).
Shapes: the part that stayed = quad P D C Q (blue-grey). The flap (folded ABQP) = quad P M K Q drawn on top in pale purple;
crease PQ dashed. Overhang = triangle Q R K (amber), right angle at K. Labels at 48 px, outside the square where possible.
Pre-pause the original square outline (with A and B) stays faint (dotted grey) under the flap so the question's A and B
read; the side label "18" under AB, "6" above DM. Right panel (x 900–1860) for the question card / equation rows.
These exact coordinates don't mislead: PQ is not parallel to anything, MK is not perpendicular to BC.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the pre-pause figure, big, already folded (flap in purple). On "pokes out past its own edge" pulse the bit of
flap past side BC (a soft outline glow on the flap, NOT the amber fill, no label). "Flint" name chip top-left of the
figure. Numbers on screen: 18, 6 (figure labels only).

### question, 4 lines
**From L1 the full prompt card AND the five choice chips are on screen** (by ~5–8 s), right panel.
- L1: highlight "side 18" and "DM = 6" in the card; on the figure, side 18 and the 6 pulse. Numbers: 18, 6.
- L2: animate the fold once: the bottom quad A B Q P (pre-pause coords) lifts and flips over the dashed crease onto
  P M K Q (~1 s), A travelling to M. Highlight "corner A lands on M".
- L3: highlight "area of the folded shape"; the chips pulse one by one as each value is said: 180, 192, 198, 204, 216.
- L4 ("Hi, I'm Vantee."): nothing new.

### asked, 1 line
Camera-style "view from above": the whole folded outline (stayed part + flap, union) gets one bold dark outline and a
light grey fill, with a small eye icon above it and the tag "area seen from above = ?". No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the question card + chips still visible, calm.

### sol1-crease (chapter "Solution 1: equal distances"), 7 lines
- L1: morph to exact coords (~0.6 s). Then a dot slides along the crease, with two equal green dashes from the dot to A
  (faint, original spot) and to M, both ticked as equal. Numbers: none.
- L2: label P on AD. Mark AP = x (on the faint original AD bottom part) and PM = x (segment drawn), PD = 18 − x.
  Rows: `AP = PM = x`, `PD = 18 − x`. Numbers: 18.
- L3: shade triangle P D M (light teal), right-angle mark at D, DM = 6. Row `x² = (18 − x)² + 6²`. Numbers: 18, 6.
- L4: row with the x² on EACH side struck (one `\cancel` per x²): `\cancel{x^2} = 324 - 36x + \cancel{x^2} + 36`
  (the expansion of (18 − x)², written out so no step is skipped), then `36x = 360`, then `AP = 10` (label 10 on AP).
  Numbers: 36, 360, 10 (324 is part of the expansion row).
- L5: label Q on BC, BQ = y. Draw QA (faint) and QM. Row `QA² = 18² + y²`. Numbers: 18.
- L6: right-triangle hint: from M a vertical drop is not needed; show MC = 12 on the top edge (`18 − 6 = 12` small) and the
  segment along BC from Q to C = 18 − y. Row `QM² = 12² + (18 − y)²`. Numbers: 12, 18.
- L7: row `36y = 144`, then `BQ = 4` (label 4 on BQ). Numbers: 36, 144, 4.

### sol1-area, 4 lines
- L1: un-fold view: show the original trapezoid A B Q P (faint purple, in place at the bottom) with sides AP = 10,
  BQ = 4, AB = 18. Numbers: 10, 4, 18.
- L2: row `\dfrac{10 + 4}{2} × 18 = 126`. Numbers: 10, 4, 2, 18, 126.
- L3: the trapezoid fades out leaving the stayed part P D C Q (blue-grey); rows `18 × 18 = 324`, `324 − 126 = 198`;
  tag "stayed: 198". Numbers: 324, 126, 198.
- L4: fold the flap back up (same flip as before, exact coords). The part of the flap inside the square flashes "already
  covered"; then the triangle past BC fills amber (no label yet) and K is labelled. Numbers: none.

### sol1-overhang, 6 lines
Zoom the figure ~1.3× around the top-right (or keep and draw bigger insets on the right panel).
- L1: triangle P D M (teal) with labels PD = 8, DM = 6, PM = 10. Right-angle mark at M between MP and MK (flap corner,
  purple). Numbers: 6, 8, 10.
- L2: label R where MK crosses BC. Along the top edge D–M–C, show the three angles at M: angle DMP (teal arc), the
  90° mark, angle CMR (orange arc), with a "straight line = 180" cue; tag "teal + orange = 90". Numbers: 90.
- L3: triangle M C R in orange; a copy of P D M slides/scales over to it to show "same angles" (the teal arc of
  angle DPM matches the orange arc at M). Tag "same shape". Numbers: none.
- L4: label MC = 12 next to PD = 8; a scale chip `× 1\dfrac{1}{2}` ("one and a half times"; no decimal on screen);
  then CR = 9 (matches DM = 6) and MR = 15 (matches PM = 10) appear on the figure, with rows `6 × 1\dfrac{1}{2} = 9`
  and `10 × 1\dfrac{1}{2} = 15`. Numbers: 12, 8, 9, 15 (and the scale chip).
- L5: MK highlighted = the old AB: label "18"; row `18 − 15 = 3`, label RK = 3. Numbers: 18, 15, 3.
- L6: KQ = 4 ("old BQ"); right-angle mark at K; the amber triangle Q R K gets legs 3 and 4; row
  `\dfrac{3 × 4}{2} = 6`, amber tag "overhang: 6". Numbers: 4, 3, 2, 6.

### sol1-answer, 2 lines
- L1: rows `198 + 6 = ?` with "stayed" and "overhang" tags under 198 and 6. Numbers: 198, 6.
- L2: `= 204`; the 204 chip turns green with a ✓ (the strong motion beat); chime at line end. Numbers: 204.

### sol2 (chapter "Solution 2: grid steps"), 7 lines
Redraw the exact square on a light 1-unit grid (faint lines; A at the bottom-left origin). Flap hidden at first.
- L1: step arrow from A to M: "6 right" then "18 up" (green). Numbers: 6, 18.
- L2: midpoint dot on AM at (3, 9): label "3 right, 9 up"; a right-angle mark where the crease will cross. Numbers: 3, 9.
- L3: small step diagram: "1 right, 3 up" arrow rotates a quarter turn into "3 right, 1 down". Numbers: 3 (and the
  words one / three; show 1 and 3 as numbers).
- L4: from the midpoint, the crease grows left in one step "3 left, up 1" to P (label height 10), then right in
  staircase steps "15 right, down 5" to Q (label height 4). Numbers: 3, 1, 10, 15, 5, 4.
- L5: stayed trapezoid P D C Q filled blue-grey with PD = 8 and CQ = 14 labelled; row
  `\dfrac{8 + 14}{2} × 18 = 198` (one row, no chaining). Numbers: 8, 14, 2, 18, 198.
- L6: flap flips up; amber overhang reappears with its "6"; row `198 + 6 = 204` (green). Numbers: 198, 6 (204 may show now,
  it's after the reveal).
- L7: "When to use it" pill: "points on a grid → steps beat squaring". No numbers.

### traps (chapter "Common traps"), 4 lines
One red trap card per wrong choice, headed by its value; voiced card full opacity, others dimmed.
- L1 (198): figure with only the blue-grey stayed part; amber overhang shown with a red "forgot me" tag. Row `324 − 126 = 198`.
  Numbers: 198.
- L2 (192): row `198 − 6 = 192` with the minus in red (vs green `198 + 6`). Numbers: 192 (198 and 6 already shown).
- L3 (180): a bar: stayed part = 198, the 180 bar shorter, tag "smaller than what never moved". Numbers: 180.
- L4 (216): row `216 − 198 = 18` → "needs 18 hanging over", vs the amber triangle "6". Numbers: 216, 18, 6.
(All checked in verify.py.)

### variant (chapter "Your turn: a variant"), 2 lines
Square side 24 (scale 22.5 px/unit, same frame position: A (220,800), C (760,260)), M at the middle of CD (490,260),
label 24 and "M = middle". A curved arrow A → M. **No crease, no flap, no P/Q.** L2: card "Area of the folded shape?".
Numbers: 24.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Variant: the answer"), 6 lines
Exact variant coords (22.5 px/unit): A (220,800) · B (760,800) · C (760,260) · D (220,260) · M (490,260) · P (220,462) ·
Q (760,732) · K (814,692) · R (760,620).
- L1: crease drawn; AP = 15, BQ = 3; small rows `15² = 9² + 12²` and `24² + 3² = 12² + 21²` as the "same equations" check.
  Numbers: 15, 3 (the check rows may stay small, ≥ 48 px).
- L2: row `\dfrac{15 + 3}{2} × 24 = 216`. Numbers: 15, 3, 2, 24, 216.
- L3: rows `24 × 24 = 576`, `576 − 216 = 360`. Numbers: 576, 216, 360.
- L4: triangle PDM teal with 9, 12, 15; triangle MCR orange with 12, 16, 20; `24 − 20 = 4` → RK = 4. Numbers: 9, 12, 15, 16, 20, 4.
- L5: amber overhang legs 4 and 3: `\dfrac{4 × 3}{2} = 6`; row `360 + 6 = ?`. Numbers: 4, 3, 2, 6, 360.
- L6: `= 366` green badge, chime at line end. Numbers: 366.

### recap (chapter "Recap"), 2 lines
- L1: card: the exact figure small with blue-grey "stayed" + amber "hangs over" and the text
  "Folded area = the part that stayed + only the part hanging over". No numbers.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Keep creasing!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Corner Pokes Out!"**. Figure: the pre-pause (off-scale) folded square, big, flap
purple, the bit past BC glowing (no amber label, no numbers except 18 and 6). Never 204, no choice row.

## Title / thumb pairs (picked #1)
1. `Fold an 18×18 Square Once: New Area? | AMC 8 Geometry` + "Corner Pokes Out!" (picked: has "fold", "square",
   "area" for search and a number from the problem; thumb shares no word)
2. `Corner A Lands on M: What's the Area? | AMC 8 Geometry` + "Folded Once"
3. `Folded Square Area: A Corner Sticks Out | AMC 8 Geometry` + "Find It!"
4. `One Fold, One Corner Outside | AMC 8 Geometry` + "Area Now?" (weaker for search: no "area" / "square")
5. `Fold A Onto M. How Much Paper Shows? | AMC 8 Geometry` + "18 × 18, Folded"
#1 beat #2: the searcher's words ("fold", "square", "area") are all in it, plus the concrete 18×18.
Query test: "AMC 8 folding problem area", "folded square area problem", "paper fold area AMC 8": fold / square / area in title.
