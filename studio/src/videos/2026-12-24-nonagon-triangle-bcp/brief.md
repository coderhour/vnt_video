# Build brief: 2026-12-24-nonagon-triangle-bcp

AMC 8-style, Level 4, question `amc_practice_amc8_mixed_template:c1-650`. Answer **50** (choice C, index 2; the parent's was choice D). Variant answer **48**.
TWIN of `2026-11-18-pentagon-equilateral`: a 9-gon instead of the pentagon, and the triangle's tip is **P** (the parent's F; here F is a polygon corner).
`narration.json` and `verify.py` are the contract. Lines are 1-based within a scene. Frame 1920×1080, stage above y ≈ 860.

Prompt (verbatim): "\(ABCDEFGHI\) is a regular 9-sided polygon. Triangle \(ABP\) is equilateral, with \(P\) inside the polygon, as shown. What is the measure, in degrees, of angle \(BCP\)?"
Choices: A 40, B 45, C 50, D 55, E 80.

## Not on screen before its line
- 50 and ✓ on C: sol1-iso L5 (L4 shows `(180 − 80) ÷ 2 = ?`). 140: sol1-corner L4. 80: sol1-split L3 (as an angle). 48: variant-answer L4.
- Before the pause no angle numbers on the figure (the parent's intro shows 48° at B: drop it), only the "?" arc at C between CB and CP.
- The triangle-outside angle (recap L3) is never shown.

## Figure
Bank SVG, y down: A (96.7, 223.1), B (163.3, 223.1), C (214.4, 180.2), D (226, 114.6), E (192.7, 56.8), F (130, 34), G (67.3, 56.8),
H (34, 114.6), I (45.6, 180.2), P (130, 165.3). Scale ×3.3. Segments AP, BP, CP. It must stay regular; it has no lengths.
Colors as in the parent: triangle ABP green, triangle PBC violet, equal sides with double ticks, "?" arc at C.
Solution 2's circle: center B, radius AB = 66.6 units, passes through A, P, C; it dips to y = 290, so shrink the figure there.
Variant: regular 10-gon, AB at the bottom, same letters order, P above AB.

## Scenes
- intro: 9-gon draws on, triangle ABP drops in, CP draws, "?" at C. question: parent scene, new text and choice row. asked: parent scene with 9 ticks and P.
- try1 / try2: PauseCard. In every kept parent scene swap pentagon → 9-gon and F → P.
- sol1-corner: L2 six lines from A, 7 triangles counted; L3 `7 × 180 = 1260`; L4 `1260 ÷ 9 = 140`.
- sol1-split: L1 140° at B split by BP; L2 `60°` at ABP; L3 `140 − 60 = 80`; L4 arrow from B to the "?" at C.
- sol1-iso: L1 ticks BP, AB; L2 tick BC, `BP = BC`; L3 equal arcs at C and P in triangle PBC; L4 `180 − 80 = 100`, `100 ÷ 2 = ?`; L5 `50°` + ✓ C, chime.
- sol2-circle: L1 BA, BP, BC glow; L2 circle centered at B; L3 rule card; L4 short arc AP lit, C elsewhere on the circle; L5 60° at B, lines CA and CP, `30°` at ACP.
- sol2-add: L1 triangle ABC, 140° at B; L2 `180 − 140 = 40`, `40 ÷ 2 = 20`; L3 the two arcs at C: `20 + 30 = 50`; L4 tip card "same distance → circle".
- traps: a card per choice: L1 80° at B; L2 `80 ÷ 2 = 40` crossed out; L3 `180 − 80` highlighted; L4 dashed bisector at B, `70 | 70`;
  L5 `180 − 70 = 110`, `110 ÷ 2 = 55`; L6 right-angle square at B crossed out, `180 − 45 − 45 = 90`, real arc 80°.
- variant: 10-gon, triangle ABP, CP, "?". variant-answer: L1 `8 × 180 = 1440`, `1440 ÷ 10 = 144`; L2 `144 − 60 = 84`; L3 `180 − 84 = 96`, `96 ÷ 2 = ?`; L4 `48°`, chime.
- recap: parent cards; L3 triangle ABP flips below AB, no number, then SignOff "See you soon!".

## Traps
- 80 (E): angle PBC. 40 (A): half of 80 without subtracting from 180. 55 (D): BP taken as the bisector of corner B (70 each). 45 (B): needs a 90° angle at B.

## Thumb
Hook "Crack Corner C" (chip "AMC 8 Practice"). Figure: the 9-gon, green triangle ABP, CP, red "?" arc at C. No angle numbers (the parent's thumb shows 48° at B: don't reuse it).

## As built
Composition.tsx is written fresh for the 9-gon (twin of the pentagon video, not a copy). Changes from the plan: sol1-corner shows 6 diagonals + 7 coloured triangles (no 180° labels in them);
sol2-add colours the wedges at C (green 20°, amber 30°) and the working rows carry the numbers; traps strike the expression `80° ÷ 2` and chip A (never a true equation);
the 140° / 84° labels leave the figure before the "?" / answer labels arrive; recap flips ABP below AB with no number, card "What happens to angle C?"; Thumb figure scaled to fit (F label).
Layout: figure left (question/asked/try1 share FIG_Q), question card + chips at x=880; working rows at x=1150; sizes ≥ 48 everywhere.
Review changes: sol2-circle fades the polygon and zooms in on the circle (k 2.6 → 4.1); solution 1 / sol2-add figure k = 3.2 with B at (790, 765); traps k = 3; variant-answer k = 2.9, rows at x = 1090 with "10 − 2 = 8 triangles";
sol1-split shows 140° as a row, not on the figure; traps strike chip B instead of crossing out the right-angle mark; recap moves the letter B inside after the flip. verify.py checks every "NN°" figure label against the drawn angle.
