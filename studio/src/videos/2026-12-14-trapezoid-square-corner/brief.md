# Build brief: 2026-12-14-trapezoid-square-corner

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-363` (difficulty 5). Answer **39** (choice C,
index 2). Variant (AB = 2, DC = 8, AD = 8, right angle at P) answer **20**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin (same key idea, different problem): `2026-11-16-right-angle-on-side`** (rectangle, right angle at P on a side,
DP + PC). Keep visuals different: no rectangle, no "big square of side DP + PC", no Pythagoras panel. Here the visuals are
shaded corner triangles, the matching-shape flip and the halfway line. Same-day neighbour `2026-12-14-trapezoid-diagonal-corner`
is another trapezoid: use a different accent layout (figure LEFT, equations RIGHT here).

Bank prompt (verbatim on the question card): "In trapezoid \(ABCD\) (not drawn to scale), \(AB\) is parallel to \(DC\),
angles \(A\) and \(D\) are right angles, \(AB = 4\), \(DC = 9\) and \(AD = 12\). Point \(P\) is on \(AD\) so that angle
\(BPC\) is a right angle. What is the area of triangle \(BPC\)?"
Choices (in this order): 27, 36, 39, 42, 78.

Hook pattern: **guess first / which is bigger** ("Hester slices this trapezoid into three triangles. Guess: middle one, or
both corners together?"). It's a question only: no size claim, no ruled-out choice, no method named. The answer (a tie,
39 = 12 + 27) comes at sol1-area L6.

## LETTER COLLISION
Vertices are A, B, C, D and the choices would be lettered A–E. The narration NEVER says "choice A/B/C…".
- Choice row: five value chips **without letters** (27, 36, 39, 42, 78). No A–E labels anywhere.
- The reveal (sol1-area L5) highlights the **39** chip by value.

## Global rules
- Never show 39, a ✓ on the 39 chip, "AP = 6", "P is the midpoint", 12 + 27 or the corner areas 12 / 27 before sol1.
  The pre-pause scenes (intro, question, asked, try1) show only the off-scale figure, 4, 9, 12, the prompt and choices.
- "x = 6" / "6 and 6" first appears at sol1-solve L3; corner areas 12 / 27 at sol1-area L1 / L2; 78 at L3; **39 only at L5**.
  The lead-in L4 shows `78 − 12 − 27 =` with an empty box, no result.
- Never show the variant answer 20, "4 and 4", "10 per piece" before variant-answer; the variant/try2 cards show only the
  variant question (no choices exist for it).
- Shown == said: the numbers listed per line are the new numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` for fractions (never `\tfrac`).
  One equation per row, never chained (`78 − 12 − 27 = 39` is one row; `4 + 9 = 13` and `13/2 × 12 = 78` are two rows).
- Answer reveals (sol1-area L5, variant-answer L5): chime at the END of the line.
- Colors: corner triangles teal `#0cc281` (fill 22 %), middle triangle BPC purple `#7b61ff` (fill 22 %), right-angle
  marks dark; trap cards red `#ef4343`; correct 39 / 20 green `#21c45d`.
- Right-angle squares at A, D and P (the one at P in purple, it is the key fact) in every figure.

## Figures (two versions — important)
**F1, OFF-SCALE (intro → sol1-solve L4).** P deliberately NOT at the midpoint (0.36 of the way down), and the middle
triangle visually SMALLER than the two corners together. The right angle at P is still exact. verify.py checks that every
ruler (AB, DC, AD, AB+DC, the 78 area) puts BPC nearest 36, never 39. Use exactly these proportions
(= 144 : 324 : 450 : 162, scaled 4/3):
- A (240, 150), B (432, 150), D (240, 750), C (672, 750), P (240, 366).
- Labels: "4" above AB, "9" below DC, "12" left of AD (put the 12 label beside the WHOLE side A→D with a bracket, not beside AP).
- Small grey tag "not to scale" under the figure.
**F2, TO SCALE (from sol1-solve L5 to the end of the traps).** Unit 50 px:
- A (240, 150), B (440, 150), D (240, 750), C (690, 750), P (240, 450), M = midpoint of BC = (565, 450).
- Switch F1 → F2 by a cross-fade (≈ 12 frames), NOT a tween (a tween passes through states with no right angle at P).
**Variant figures:** pre-pause off-scale VF1: A (0,0) B (80,0) D (0,360) C (325,360) P (0,100) (offset to (300,240)), labels
2 / 8 / 8 (every ruler measures BPC at 13–17, never 20; checked in verify.py); after the pause VF2 to scale: A (0,0) B (100,0) D (0,400) C (400,400) P (0,200), M (250,200), same offset.
Equations go in a right panel x ≈ 900–1860.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: F1 big, center-left. The two corner triangles PAB and CDP shaded teal, the middle BPC purple. On "middle one" the
purple triangle pulses; on "both corners together" the two teal ones pulse together. A "Guess first!" pill top right.
Show a small "3 triangles" tag (the voice says three). No other numbers, no side labels yet.

### question, 6 lines
F1 stays left (labels 4, 9, 12 fade in on L2). The intro runs ~7 s, so at the START of L1 (~7–8 s) the full prompt card
appears on the right AND the whole choice-chip row (27, 36, 39, 42, 78, no letters) under it: question + choices on screen
by ~8 s. Later lines only highlight parts of the card; on L5 each chip pulses as it is spoken.
- L1: highlight "right angles at A and D"; right-angle marks at A and D pop. Numbers: 8 (in "AMC 8").
- L2: AB "4", DC "9", AD "12" labels appear as said; highlight "parallel". Numbers: 4, 9, 12.
- L3: P dot appears on AD, PB and PC draw, purple right-angle mark at P. No numbers.
- L4: triangle BPC fills purple (corners unshaded now). No numbers.
- L5: chips 27, 36, 39, 42, 78 slide in one by one as said (no letters).
- L6: "Hi, I'm Vantee." — no change.

### asked, 2 lines
- L1: the "not to scale" tag pulses; a small ruler icon crossed out. A "What we know" panel: `AB = 4`, `DC = 9`, `AD = 12`,
  `∠BPC = 90°`. Numbers: 3 (spoken "three sides": show "3 sides" as a panel header), 4, 9, 12 already shown.
- L2: panel row "Goal: area of △BPC". The corner triangles re-shade teal lightly (Hester's question), purple middle.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, F1 + prompt card + chips visible, calm.

### sol1-angles (chapter "Solution 1: matching triangles"), 4 lines
F1 left, equation panel right.
- L1: label AP as `x` and PD as `12 − x` beside the segments (brackets). Numbers: 12.
- L2: zoom into P: three angle arcs at P along the line AD (∠APB teal arc, ∠BPC purple square, ∠DPC amber arc); row
  `∠APB + 90° + ∠DPC = 180°`, then row `∠APB + ∠DPC = 90°`. Numbers: 3, 90, 180.
- L3: in the top triangle PAB, arcs at B and P; row `∠ABP + ∠APB = 90°` (corner A square). Numbers: 90.
- L4: the arc at B and the arc ∠DPC get the same amber color (equal), row `∠ABP = ∠DPC`. Then the aha beat: a copy of
  triangle PAB lifts off, rotates and scales onto triangle CDP (A→D, B→P, P→C) so they visibly match ("same shape").
  Make the copy semi-transparent and remove it afterwards.

### sol1-solve, 5 lines
- L1: row `\dfrac{AB}{PD} = \dfrac{AP}{DC}` (color AB/PD amber-matched pairs), then row `AP × PD = 4 × 9`. Numbers: 4, 9.
- L2: row `x(12 − x) = 36`. Numbers: 12, 36.
- L3: a small guess table: `5 × 7 = 35`, `4 × 8 = 32`, `6 × 6 = 36` ✓ (green), each as said. Numbers: 5, 7, 35, 4, 8, 32, 6, 36.
- L4: note "add to 12 → product at most 36 → only 6 and 6". No bar strip. Numbers: 12, 36, 6.
- L5: CROSS-FADE F1 → F2: P now at the middle of AD; labels `AP = 6`, `PD = 6` with equal tick marks. Row "P is the
  midpoint of AD". No new numbers beyond 6 (shown on L3).

### sol1-area, 6 lines
F2 left.
- L1: triangle PAB shades teal; row `\dfrac{1}{2} × 4 × 6 = 12`, "12" written inside it. Numbers: 4, 6, 12.
- L2: triangle CDP shades teal; row `\dfrac{1}{2} × 6 × 9 = 27`, "27" inside it. Numbers: 6, 9, 27.
- L3: whole trapezoid outline glows; rows `4 + 9 = 13` and `\dfrac{13}{2} × 12 = 78`. Numbers: 4, 9, 13, 12, 78.
- L4: row `78 − 12 − 27 =` and an empty answer box. Corners fade out of the trapezoid (lift away). Numbers: 78, 12, 27.
- L5: box fills **39**, "39" inside the purple triangle, the 39 chip turns green with ✓ (strong beat; chime at line end).
- L6: Hester's question: a balance/scale icon or two pills: `12 + 27 = 39` (corners) vs `39` (middle) → "TIE!" badge.
  Numbers: 12, 27, 39.

### sol2 (chapter "Solution 2: the halfway line"), 7 lines
F2, clean (no shading).
- L1: P's equal tick marks pulse. No numbers.
- L2: M appears at the middle of BC (tick marks on BM, MC); a faint horizontal guide at y = 450 shows P and M at the same
  height ("halfway down"); then dashed line PM draws, horizontal (small parallel arrows on AB, PM, DC). No numbers.
- L3: across-arrows: AB's end at 4, DC's end at 9, M's x halfway between them; row `PM = \dfrac{4 + 9}{2}` then row
  `PM = \dfrac{13}{2}`. Numbers: 4, 9, 2, 13.
- L4: triangle BPC splits: top piece BPM (purple) and bottom piece MPC (lighter purple); vertical height arrows from B down to
  line PM ("6") and from C up to PM ("6"). Numbers: 2, 6.
- L5: under each piece the row `\dfrac{1}{2} × \dfrac{13}{2} × 6` (no per-piece result: the voice doesn't say 39/2), then
  one row `two pieces: 39`. Numbers: 2, 13, 6, 39.
- L6: "When to use it" pill: "P at the midpoint of a side". No new numbers.
- L7: the pill grows: "… of a side joining the two bases → △ = half the trapezoid" (text + the picture, no numbers).

### traps (chapter "Common traps"), 4 lines
One red card per wrong value; the spoken card full opacity, others dimmed. F2 small on the left for pointing.
- L1 (27): triangle CDP flashes teal; card `27 = △CDP` "wrong triangle". Numbers: 27.
- L2 (36): card `4 × 9 = 36` "finds P, not an area" (the row is true, so no strike; strike only the arrow "→ area").
  Numbers: 36, 4, 9.
- L3 (42): card `78 − 36 = 42` with the tag "36 isn't the corners"; on "the two corners" the two corner triangles of the
  small F2 shade teal. No other numbers. Numbers: 42, 36, 78, 2.
- L4 (78): whole trapezoid glows; card "78 = the whole trapezoid". Numbers: 78.

### variant (chapter "Your turn: a new trapezoid"), 2 lines
VF1 (off-scale) left, the variant card right.
- L1: labels 2 (AB), 8 (DC), 8 (AD) appear as said, right-angle marks at A and D. Numbers: 2, 8, 8.
- L2: P, PB, PC, purple right-angle mark at P; "Area of △BPC = ?". No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card + VF1. Countdown 5.

### variant-answer (chapter "The new trapezoid: the answer"), 6 lines
- L1: rows `AP × PD = 2 × 8`, then `2 × 8 = 16`, then `AP + PD = 8` (two rows, never chained). Numbers: 2, 8, 16, 8.
- L2: cross-fade VF1 → VF2; `4 × 4 = 16` ✓, P at the midpoint, `AP = 4`, `PD = 4`. Numbers: 4.
- L3: dashed PM, row `PM = \dfrac{2 + 8}{2}` then `PM = 5`; height arrows 4 and 4. Numbers: 2, 8, 2, 5, 4.
- L4: row `\dfrac{1}{2} × 5 × 4 = 10` per piece, then `10 + 10 =` with an empty box. Numbers: 5, 4, 10, 2.
- L5: box fills **20**, green badge (chime at line end).
- L6: row `5 × 8 = 40` (trapezoid), then `40 ÷ 2 = 20` and a small "tie again" badge. Numbers: 5, 8, 40.

### recap (chapter "Recap"), 3 lines
- L1: card "A right angle sitting on a side → two corner triangles with the same shape", with a mini F2 showing the two teal
  triangles. Numbers: 2 (no digits needed).
- L2: card "Matching sides → a product → the point". Text only.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy sketching!" />` (full spoken line: "Draw a trapezoid of your own and
  hunt for the square corner. Happy sketching!").

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Middle or Corners?"** (shares no word with the title). Figure: F1 (off-scale) big,
corners teal, middle purple with a "?" inside, purple right-angle square at P, labels 4 / 9 / 12. Never 39, no choice row,
no "tie".

## Titles (5 title + thumb pairs)
1. "Trapezoid Cut in 3 Triangles: Which Wins? | AMC 8 Geometry" + "Middle or Corners?" ← **picked**
2. "Right Angle at P: Middle Triangle's Area? | AMC 8 Geometry" + "Square Corner Trap"
3. "Square Corner Inside a Trapezoid: Area? | AMC 8 Geometry" + "Which Is Bigger?"
4. "4, 9, 12 Trapezoid: Area of Triangle BPC? | AMC 8 Geometry" + "Middle or Corners?"
5. "Hester's Trapezoid: Middle vs. Corners | AMC 8 Geometry" + "Guess Before Solving!"
Why 1 beat 2: it carries the guess-first hook and the search words "trapezoid" + "triangles"; 2 names the right angle (half
the method) and lacks "trapezoid". Query test: "AMC 8 trapezoid area problem", "area of triangle inside trapezoid",
"right angle similar triangles AMC 8" → trapezoid / triangle / AMC 8 in the title, "similar triangles" + "right angle" in
description line 3.
