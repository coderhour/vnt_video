# Build brief: 2026-12-24-triangle-meets-mirror-twin

Answer **12** (index 2, choice C). Variant ((0, 0), (8, 0), (0, 8) over x = 3) answer **21**.
NEAR; nearest `2026-12-14-tilted-square-overlap` (box and cut on a grid too): only stock lines reused. New here: the overlap of a shape with its own mirror image is symmetric.

Question `amc_practice_amc8_geometry_template:c1-998` (level 4). `narration.json` and `verify.py` are the contract.
Bank prompt (verbatim): "The triangle with corners \((0,0)\), \((6,0)\) and \((0,6)\) is reflected across the dashed line \(x=2\). What is the area of the region that is inside both the triangle and its image?"
Choices in order: \(8\), \(10\), \(12\), \(14\), \(18\).

## Global rules
- 1920×1080, stage above y ≈ 860. px coordinates, y down. Lines (L1, L2…) are 1-based within each scene (`at()` is 0-indexed).
- question: full prompt card and the five choice chips on screen by ~8 s; each chip pulses as it is said.
- Pause scenes (hold 5): `<PauseCard>` / `<Countdown seconds={5}>`, question (or variant card) still visible, calm.
- Show only the numbers a line says. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, `\dfrac`. Traps red `#ef4343`, right `#21c45d`, primary `#0cc281`, secondary `#7b61ff`.
- Answer reveals: chime at the end of the line; the one strong motion beat.

## Figure
The bank's figure is a true grid (0 to 7), the triangle and the dashed line x = 2. It is part of the question, so keep it to scale before the pause, exactly as given: **no image, no shading, no extra dots, no area numbers**.
Our grid: x from −3 to 7, y from 0 to 7, 1 unit = 88 px, (0, 0) at (420, 790) px, so x 156–1036, y 174–790. Before the pause show only x ≥ 0. Right panel x 1120–1860 for rows.
Triangle outline green; image outline violet; overlap filled light yellow with a dark outline; mirror line dashed.

## Not on screen before
- The image triangle: sol1-flip L1 (corners one by one), full outline L5. Any shading of the overlap: sol1-shape L3. 12: sol1-cut L4.
- Variant: no image triangle before variant-answer L1; 21 only on L6.

## Scenes
- intro: the bank figure; the triangle lifts a little along the dashed line, like a page about to turn, and settles back. No landing spot is shown.
- question: L2 corners pulse with their labels; L3 the dashed line pulses, "x = 2"; L4 prompt text underlined; L5 five chips.
- asked: L1 "triangle" and "image" legend swatches. L2 a small generic icon of two blobs overlapping (circles, not triangles).
- sol1-flip: grid extends to x = −3. L1 equal ticks both sides of the mirror. L2 (0, 0) → (4, 0), "2 | 2". L3 (0, 6) → (4, 6). L4 (6, 0) → (−2, 0), "4 | 4". L5 the violet outline draws.
- sol1-shape: L1 vertical guides at x = 0 and x = 4, brace "4 wide". L2 dot slides on the green slant, "2 + 4 = 6", stops at (2, 4). L3 both slants cross there; the overlap fills, small arrows down both ways from (2, 4). L4 dots at (4, 2), "4 + 2 = 6", and at (0, 2).
- sol1-cut: L1 dashed box (0, 0) to (4, 4), "4 × 4 = 16". L2 the two corner triangles turn red, legs 2 and 2, "2 × 2 ÷ 2 = 2" on each. L3 "16 − 2 − 2". L4 **12**, chip C ✓.
- sol2: L1 the left half folds onto the right half and back. L2 right half only, sides 4 and 2, width 2. L3 "(4 + 2) ÷ 2 = 3", "3 × 2 = 6". L4 "2 × 6 = 12".
- traps: L1 whole triangle red, "6 × 6 ÷ 2 = 18". L2 its parts outside the image hatched. L3 one red corner still attached, "16 − 2 = 14". L4 triangle split at x = 2; the right piece shows legs 4 and 4, "8"; then "18 − 8 = 10" on the left piece. L5 right piece lit, L6 left piece lit. L7 the true overlap, "6 | 6".
- variant: grid 0 to 9 with the triangle and the dashed line x = 3 only, card with the question. No choices.
- variant-answer: 1 unit = 72 px, x −3 to 9. L1 (0, 0) → (6, 0), image draws, "6 wide". L2 "3 + 5 = 8", dot (3, 5). L3 "6 × 5 = 30". L4 "6 + 2 = 8", legs 3 and 3. L5 the two red triangles join into a 3 × 3 square, "30 − 9". L6 **21**.
- recap: L1 slants crossing on the mirror; L2 two mini icons "box − corners" and "half × 2"; L3 `<SignOff start={at('recap', 2, 0.1)} text="Happy folding!" />`.

## Traps in one line
18 = the whole triangle; 14 = one corner cut off instead of two; 8 = only the triangle's piece right of the line; 10 = only its piece left of the line.

## Thumb
Hook "What's Shared?" (red "Shared"). Figure: the green triangle with the dashed line and a faint violet ghost mid-flip, with "?" on it; no grid numbers, no shading of the overlap, no areas.
