# Build brief: 2026-11-29-grid-midpoint-odds

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-576` (difficulty 5). Answer **1/5** (second
choice, index 1, "Choice B"). Variant (3×3 grid, x and y each 0, 1 or 2) answer **2/9**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, with a `captions` map (fractions as `1/5`, points as `(0, 0)`).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Two different points are chosen at random from the \(16\) points \((x,y)\)
where \(x\) and \(y\) are each \(0\), \(1\), \(2\) or \(3\). What is the probability that the midpoint of the segment
joining them also has whole-number coordinates?"
Choices (in this order, lettered A–E): 1/8, 1/5, 1/4, 3/10, 1/3 (render with `\dfrac`).

Hook pattern: **person + question** ("Lucas taps two dots on this grid. Does their halfway point land on a dot?", 14 words).
No size claim, no method named, no choice ruled out.

**No bank figure.** The figure is a plain 4×4 dot grid (draw it yourself). It has no lengths, areas or rulers, so there is
no off-scale concern; the only leak risk is colour (see global rules).

## The grid (shared figure)
Dots at math (x, y), x, y ∈ {0,1,2,3}. Main layout (left half): screen `X = 240 + 170·x`, `Y = 760 − 170·y` (so y grows
UP on screen, like a coordinate plane), dot radius 16, neutral grey `#555` before colouring. Axis tick labels 0–3 under the
bottom row and left of the left column (Nunito, 40 px, grey), small "x" / "y" axis letters. Same grid, scaled ~0.7, can sit
top-left in later scenes.
Colour by kind (x parity, y parity) once sol1-colors starts — never before:
- even-even = green `#0cc281` (dots (0,0), (0,2), (2,0), (2,2)) — narration calls it "green";
- even-odd (x even, y odd) = purple `#7b61ff`; odd-even = amber `#f59e0b`; odd-odd = blue `#3b82f6`.
Never use red `#ef4343` for a dot colour (red = traps). Legend chip per colour: "x even, y even" etc.
Variant grid: 3×3, `X = 300 + 200·x`, `Y = 700 − 200·y`, same colour rules.

## Global rules
- **Pre-pause (intro, question, asked, try1): grey dots only.** No colours, no "even"/"odd", no parity groups, no "3 partners".
- Full question card AND the A–E choice row on screen by ~8 s (by question L2 at the latest).
- Never show 1/5 as the answer, a ✓ on choice B, or "3/15" before sol1-fix L5; the green ✓ on B comes on sol1-fix L6.
  "3 good dots out of 15" first appears on sol1-fix L3.
- Never show the variant's 2/9, "8 good pairs" or 8/36 before variant-answer L5/L6; 2/9 only on variant-answer L7. The
  variant and try2 cards show only the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. `\dfrac` for every fraction.
- Answer reveals (sol1-fix L6, variant-answer L7): own line, chime at the END of the line, the one strong motion beat.
- Trap cards use error red `#ef4343`; correct results success `#21c45d`.
- Points written `(0, 0)`; never animate a tap sliding between dots (step dot to dot: highlight ring jumps).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the 4×4 grid big, centre-left. A hand/tap ripple on dot (0,0), then on dot (3,1); a dashed segment joins them, and a
small hollow marker at its midpoint (1.5, 0.5) with a "?" bubble (it falls between dots — neutral, not spoken, don't
point that out). On "land on a dot?" the "?" pulses. Numbers on screen: tick labels 0–3 only.

### question, 5 lines
Grid shrinks to the left (scale ~0.7); the prompt card appears on the right on L1 ("Hi, I'm Vantee."), and the A–E choice
row slides in under it right away (by ~8 s; it's read on L5).
- L2: highlight "16 points" and "0, 1, 2 or 3" in the prompt; the tick labels on the grid flash. Numbers: 16, 0, 1, 2, 3.
- L3: highlight "Two different points … at random".
- L4: highlight "midpoint … whole-number coordinates".
- L5: each choice chip pulses as it's read: 1/8, 1/5, 1/4, 3/10, 1/3.

### asked, 2 lines
Panel "What we know" beside the grid.
- L1: row `midpoint x = (x₁ + x₂) ÷ 2`, then `same for y` (no numbers worked out).
- L2: row "whole-number coordinates = lands on one of the 16 dots". On the grid, show the halfway marker of the intro
  segment once more, hollow (between dots). Numbers: 16.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row still visible, grid grey.

### sol1-parity (chapter "Solution 1: fix the first tap"), 5 lines
Grid small top-left (still grey). Rows on the right.
- L1: row `(x₁ + x₂) ÷ 2 is whole ⇔ x₁ + x₂ is even`. No numbers.
- L2: three rows: `even + even = even` (green tick), `odd + odd = even` (green tick), `odd + even = odd` (red cross).
- L3: row `1 + 3 = 4`, `4 ÷ 2 = 2` with a green "whole!" tag. Numbers: 1, 3, 4, 2.
- L4: row `1 + 2 = 3`, `3 ÷ 2` with a red "not whole" tag (do NOT write 1.5 or 1½). Numbers: 1, 2, 3.
- L5: pill "x-values: same kind (both even or both odd)", then "y-values: same kind" appears under it.

### sol1-colors, 3 lines
- L1: the grid grows back (scale 1, left); dots recolour one by one (row by row, quick) into the four colours.
- L2: legend with four chips "x even, y even" / "x even, y odd" / "x odd, y even" / "x odd, y odd", each with a "4 dots"
  count, appearing in the order spoken. Numbers: 4 (as the count of colours and per colour).
- L3: the aha pill "midpoint on a dot ⇔ same colour". Quick demo: segment (0,0)–(2,2) with a filled midpoint ON dot (1,1)
  (green tick), then segment (0,0)–(1,2) whose midpoint is hollow between dots (red cross). Not spoken: no extra numbers on
  screen (show only the segments and markers, no coordinates).

### sol1-fix, 6 lines
- L1: tap ripple + ring on (0,0); label `(0, 0)` and a green chip. Numbers: 0.
- L2: all other 15 dots get a faint outline; counter "15 left". Numbers: 15.
- L3: the three green partners light up one at a time as spoken: (2,0), (0,2), (2,2), each with a dashed segment from (0,0)
  and its midpoint landing on a dot. Row `3 good out of 15`. Numbers: 2, 0, 3, 15.
- L4: the ring jumps (dot to dot, no glide) to two other first taps, e.g. (1,2) (amber: partners (3,2), (1,0), (3,0)) and
  (3,3) (blue: partners (1,1), (1,3), (3,1)), each showing its 3 partners briefly. Row "every colour: 4 dots → always 3
  partners". Numbers: 4, 3.
- L5: row `\dfrac{3}{15}`, then `÷ 3` on top and bottom. Numbers: 3, 15.
- L6: `= \dfrac{1}{5}`; choice B turns green with a ✓ (strong beat, chime at end). Numbers: 1/5.

### sol2 (chapter "Solution 2: count every pair"), 5 lines
- L1: row `16 choices × 15 choices`. Numbers: 16, 15.
- L2: `16 × 15 = 240`, then `240 ÷ 2 = 120 pairs` with a small note: two dot icons joined by ↔ ("same pair
  both ways"). Numbers: 16, 15, 240, 120.
- L3: the green group (0,0), (0,2), (2,0), (2,2): draw its 4 sides (one after another) then its 2 diagonals; counter
  `4 + 2 = 6 pairs`. Numbers: 4, 6, 2.
- L4: the other three colour groups get the same 6 segments quickly; row `4 × 6 = 24`, then `\dfrac{24}{120} = \dfrac{1}{5}`
  (green). Numbers: 4, 6, 24, 120, 1/5.
- L5: "When to use it" pill: "colour groups of different sizes". No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice (headed by its value as a fraction); the voiced card full opacity, others dimmed.
- L1–L2 (1/4): the tap ring on (0,0) and a second ring landing on the SAME dot (0,0) (red "same dot!" tag). Row
  `4 of 16 dots are green` (the 4 green dots incl. (0,0) itself glow) → `\dfrac{4}{16} = \dfrac{1}{4}`; then a strike on
  the `\dfrac{4}{16}` row and a green note "points must be different → 3 of 15". Numbers L1: 1/4. L2: 4, 16, 1/4.
- L3–L5 (1/3): L3 a row "only x checked, two different x-values". L4: the six pairs of {0,1,2,3} listed as chips
  `0,1  0,2  0,3  1,2  1,3  2,3` (6), with `0,2` and `1,3` turning green; row `\dfrac{2}{6} = \dfrac{1}{3}`. Numbers: 6, 0,
  3, 2, 1, 1/3. L5: two notes: "y must work too" and an example pair sharing x — highlight dots (1,0) and (1,2) in one
  column (no coordinates spoken, so show the rings only, no labels); then strike the `\dfrac{2}{6} = \dfrac{1}{3}` row.
- L6–L7 (1/8, 3/10): L6 row "every dot: same number of partners, out of 15" (as a fraction `\dfrac{?}{15}`). Numbers: 1/8,
  3/10, 15. L7: rows `\dfrac{1}{8} × 15` with red "not whole" (don't print 1.875) and `\dfrac{3}{10} × 15 = 4\tfrac{1}{2}`
  with red "half a partner?". Numbers: 1/8, 15, 3/10, 4½.
(Checked in verify.py: with the same dot allowed, P = 1/4 exactly; x-only pairs 2/6; every dot has exactly 3 partners.)

### variant (chapter "Your turn: a 3-by-3 grid"), 2 lines
The 3×3 grey grid big, centre; card text "x and y are each 0, 1 or 2 → 9 points" (L1, numbers 0, 1, 2, 9), then
"Pick two different points. Chance the midpoint has whole-number coordinates?" (L2). No colours, no choices.

### try2 (pause, hold 5)
PauseCard over the variant card + grey 3×3 grid. Countdown 5.

### variant-answer (chapter "3-by-3 grid: the answer"), 7 lines
- L1: the four corners turn green; legend "x even, y even: 4 dots". Numbers: 4.
- L2: (0,1), (2,1) purple and (1,0), (1,2) amber ("2 dots" each); the centre (1,1) blue ("1 dot"). Numbers: 2, 1.
- L3: pill "different sizes → count pairs (like Solution 2)". Numbers: 2 (the "Solution 2" label only).
- L4: green group: 4 sides + 2 diagonals drawn, "6 pairs"; purple pair and amber pair each one segment, "1 pair" each;
  centre gets a grey "no partner" tag. Numbers: 4, 6, 2, 1.
- L5: `6 + 1 + 1 = 8 good pairs`; then `9 × 8 ÷ 2 = 36 pairs`. Numbers: 6, 1, 8, 9, 36.
- L6: `\dfrac{8}{36}`, then `÷ 4` top and bottom. Numbers: 8, 36, 4.
- L7: `= \dfrac{2}{9}` and a green "2/9" badge, chime at line end. Numbers: 2/9.

### recap (chapter "Recap"), 3 lines
- L1: card "Midpoint whole ⇔ x matches x and y matches y, in odd or even" with the 4-colour 4×4 grid small beside it.
  No numbers.
- L2: card "4 groups → count pairs inside each group → ÷ all the pairs". Numbers: 4.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy dot hopping!" />`
  (full sign-off line: "Draw a dot grid, color it four ways, and test a few taps. Happy dot hopping!").

## TTS notes
- "zero, zero" / "two, zero" are points; if `--check` drops a word in "Two, zero. Zero, two. And two, two.", reword
  minimally ("the dot two, zero …") and list it.
- "x-values" must be heard as "ex values"; "x matches x and y matches y" — if TTS stumbles, reword to "the x's match and
  the y's match" and list it.

## Titles (5 title + thumb-hook pairs)
1. `16 Grid Points: Is the Midpoint Whole? | AMC 8 Probability` (58) — thumb **"Lands on a Dot?"** ← picked
2. `Does the Midpoint Land on a Dot? | AMC 8 Probability` (52) — thumb "Pick Any Two?"
3. `Halfway Between 2 Dots: Another Dot? | AMC 8 Probability` (56) — thumb "Whole Midpoint?"
4. `Pick 2 Grid Points: Whole Midpoint Odds? | AMC 8 Probability` (60) — thumb "Halfway On a Dot?"
5. `Random Pair, 4×4 Grid: Midpoint a Dot? | AMC 8 Probability` (58) — thumb "What Are the Odds?" (used in this batch)
Pick 1 over 2: it carries the problem's number ("16 Grid Points") and both search words ("midpoint", "probability");
the thumb's "Lands on a Dot?" restates the promise in kid words without repeating any title word.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Lands on a Dot?"**. Figure: the 4×4 grid big, GREY dots (no parity colours — they
are the method), two tapped dots (0,0) and (3,1) with rings, a dashed segment and a hollow "?" marker at its midpoint.
Never 1/5, no choice row, no colours by kind.
