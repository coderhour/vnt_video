# Brief: 2026-12-24-circle-through-square-8

Question `amc_practice_amc8_mixed_template:c1-825`. Answer **25π, choice C (index 2)**, radius 5. Variant answer **100π** (radius 10).
Parent `2026-11-15-circle-through-rectangle` (TWIN; it asks for the radius, this one asks for the AREA). Lines are 0-based within each scene.

Prompt (verbatim): "Square \(ABCD\) has side length \(8\). A circle passes through \(A\) and \(B\) and touches side \(CD\) at exactly one
point, as shown. What is the area of the circle?"
Choices A-E: 16π, 20π, 25π, 32π, 64π.

## Figures (A bottom left, B bottom right, C top right, D top left; one label "8" on side BC, as in the bank)
- **Before the pause (intro, question, asked, try1, Thumb): OFF-scale.** The "square" is drawn 12 wide : 10 tall, with a true circle through
  A, B touching CD (radius 6.8, centre (6, 3.2) in those units). This is exactly the parent's `Main` figure (480 x 400 px, A at (250, 680),
  radius 272 px): keep it, change the labels. Reading a side as 8 gives r = 5.44 or 4.53, nearest 32π or 20π, never 25π (asserted).
  Small pill "Not to scale".
- **From sol1-center 0: true figure.** Square 0-8, centre O (4, 3), radius 5, T (4, 8), M (4, 0); the circle crosses AD and BC again at
  height 6 and dips to y = -2. Suggested 55 px per unit, A at (270, 650). Change over with a short morph; pill goes away.
- Variant before its pause: rectangle drawn 12 wide : 14 tall (r = 58/7), "Not to scale", labels "12" and "18".
  From variant-sol 0 true: A (0,0), B (12,0), C (12,18), D (0,18), centre (6, 8), radius 10, touches at (6, 18), crosses the sides at height 16,
  bottom y = -2.

## Not on screen too early
- 25π not before sol1-solve 7 (except as a neutral choice chip). No "5" for the radius before sol1-solve 5; centre height only as "8 - r" until line 8 shows "3".
- 100π not before variant-sol 4; 10 not before variant-sol 3; 8 as centre height was the parent's number and appears here only in the variant (end check).

## Scenes
- intro 0: NEW hook, no "15?" chip. A and B pulse on "two corners", T on "kisses one side", "area = ?" on "How big".
- question 0-4: card up by 8 s; highlight the phrases; 4 pulses the five chips.
- asked 0-1: same (A, B green, then T). 2: NEW, row "area = π × r²", chip "r = ?".
- try1 0: same pause card, this prompt and these choices.
- sol1-center 0-6: same scene. 15 -> 4 (half of 8), 25 - r -> 8 - r, 30 -> 8.
- sol1-solve 0-1: same, legs 4 and 8 - r. 2: r² = 4² + (8 - r)². 3: 4² = 16; (8 - r)² = 64 - 16r + r² (show 8r + 8r = 16r).
  4: strike both r²; 16r = 16 + 64 = 80. 5: r = 80 / 16 = 5. 6: NEW, area = π × 5², don't write 25 yet. 7: REVEAL 25π, chip C, chime. 8: 3² + 4² = 9 + 16 = 25 = 5².
- sol2: parent's table with one more column "area -> r". 0 same. 1: 16π -> 4, 25π -> 5; centre slides r below CD (step, don't tween).
  2: row 16π | 4 | centre 4 up | A almost 6 away, cross. 3: row 25π | 5 | centre 3 up | A 5 away, check, 3-4-5 triangle. 4: "when?" card.
- Parent's sol3 (crossing chords) is dropped.
- traps 0-6: one card per wrong choice, on the TRUE figure, see below. 6 same habit card.
- variant 0-1, try2 0: NEW rectangle, see Figures. No choices.
- variant-sol: 0: bracket 6, split r / 18 - r. 1: r² = 6² + (18 - r)², then 36 + 324 - 36r + r²; r² strikes out.
  2: 36r = 36 + 324 = 360. 3: r = 10, "area = π × 10²". 4: REVEAL 100π; end check 6² + 8² = 10² on screen.
- recap 0-3: same three rows and SignOff "Look straight down!".

## Traps
- A 16π (lines 0-1): radius 4 = half the side, only the sideways distance from A to the middle line.
- E 64π (2): radius 8 = the side; centre lands on AB at M, 4 from A, not 8.
- D 32π (3-4): centre at the middle of the square (4, 4), r² = 4² + 4² = 32; goes through all four corners, pokes past CD.
- B 20π (5): centre 2 above AB (4, 2), r² = 4² + 2² = 20; its top stops short of CD (draw the gap, no number).
The bank has notes for A and E only; the D and B stories are ours.

## Thumb
Hook "How Big?", the off-scale figure with label 8. No radius, no centre, no 25π.
