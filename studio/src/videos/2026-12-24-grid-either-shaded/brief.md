# Build brief: 2026-12-24-grid-either-shaded

Question `amc_practice_amc8_counting_template:c1-513`. Answer **56** (choice C, index 2). Variant (3 by 3 grid): **21**.
Parent: `2026-12-24-touch-a-shaded-square` (same scenes, same answer 56). Changes: the shaded diagonal falls instead of rising, choices A
and B, one line of sol1-one, the traps for A and B, and the variant. Every parent coordinate with a row is flipped top to bottom.
Prompt (verbatim): "In the \(4 \times 4\) grid shown, two squares are shaded. How many rectangles of any size contain at least one shaded square? (Squares count as rectangles.)"
Choices: A 16, B 44, C 56, D 72, E 100. Line numbers are 1-based inside a scene. `narration.json` and `verify.py` are the contract.

## Figure
- Cells (col, row), col 0 left, row 0 bottom. Shaded: LEFT (1, 2) and RIGHT (2, 1): a falling diagonal through the center point.
- Grid lines numbered 0–4 from the left / from the bottom (never print these numbers). Rectangle = (left, right, bottom, top) lines.
- A grid has no labelled lengths, so nothing acts as a ruler; every cell is an equal square. Parent grids `GM` (solutions), `GQ` (question).
- Shaded squares stay grey `#d9d9d9`. Here holding one is GOOD: no red outline on them; rectangles that count are green, others grey/red.
- Counting many copies: ONE rectangle steps from line to line (`Stepper`) with faint ghosts and a ×n counter, never a mesh.

## Must not be on screen early
- Before sol1-one: only 4, 4, 2, 1 and the choices; no line highlights, no counts. The asked examples carry no counter.
- `36` on sol1-one L5; `16` on sol1-overlap L4; `72` and `72 − 16 =` on L6; `56`, the green chip C and the chime on L7 only.
- Variant and try2: only the 3 by 3 grid and the question. `21` on the last line of variant-answer only.

## Scenes (parent scene → what changes)
- **intro**: grid with the two shaded squares, no question card yet. The two shaded squares pulse, then a
  dashed rectangle (0,1,0,2) that holds neither. Chip "at least one?".
- **question** (5 lines): parent Question; the new prompt and chips A–E. L2 highlights "4 … 4 grid" and pulses the shared corner point.
  L3 "contain at least one shaded square", L4 the bracketed sentence, L5 pulses the five chips.
- **asked** (2 lines): L1 examples as the parent: one square (3,4,3,4), a 2×3 block (0,2,0,3), the whole grid. L2 pill "one or both".
- **try1**: as the parent.
- **sol1-one** (6 lines; replaces the parent's total + corner scenes; use its `Hi` line highlights and `Stepper`):
  L1 the left shaded square gets a violet ring. L2 its four edges glow, arrows point outward. L3 left lines 0, 1 and right lines 2, 3, 4 glow:
  "left 2", "right 3". L4 top lines 3, 4 and bottom lines 0, 1, 2:
  "top 2", "bottom 3". L5 row `2 × 3 × 2 × 3 = 36`; Stepper ×36.
  L6 the grid makes a half-turn and the ring lands on the right shaded square; second `36`.
- **sol1-overlap** (7 lines): L1 `36 + 36 ?`, "BOTH". L2 the two middle columns glow; left lines 0, 1 and right lines 3, 4.
  L3 the two middle rows glow; bottom lines 0, 1 and top lines 3, 4. L4 `2 × 2 × 2 × 2 = 16`, Stepper ×16.
  L5 two lists "left: 36", "right: 36", the shared 16 in both, one copy hops out. L6 `36 + 36 = 72`, then `72 − 16 =`. L7 `56`, ✓ chip C.
- **sol2** (10 lines; parent's `Table` with new rows): columns | columns covered | side pairs | top/bottom | total |.
  L1 header. L2 five vertical lines, `5 × 4 ÷ 2 = 10` ("same pair, 2 orders"). L3 brackets on column 1 alone, then column 4 alone: "2 pairs → 0".
  L4 brackets (1,2) and (0,2): "2nd, not 3rd: 2 pairs". L5 the 2 top and 3 bottom lines glow, "6 ways", `2 × 6 = 12`. L6 brackets (2,3), (2,4): `12`.
  L7 brackets (0,3), (0,4), (1,3), (1,4): "4 pairs". L8 top row and bottom row in red ("miss"), `10 − 2 = 8`, `4 × 8 = 32`. L9 `12 + 12 + 32 = 56`. L10 "when to use it" pill.
- **traps** (5 lines), one card per choice:
  - L1 A 16: `16`, "both only"; a rectangle (1,2,2,3) on just the left square, green "counts too!", strike.
  - L2 D 72: `36 + 36 = 72`, "16 counted twice".
  - L3 E 100: `10 × 10 = 100`; the corner square (0,1,0,1) in red, "misses both".
  - L4–L5 B 44 (after E, which explains the 100; order differs from the parent): L4 a rectangle (0,1,0,2) in red, "misses both";
    L5 `100 − 56 = 44`, "the ones we don't want", strike.
- **variant** (3 lines), **try2**: 3 by 3 grid (cell 160), shaded (1, 1) the center and (0, 0) the bottom-left corner.
- **variant-answer**: (5 lines) L1 center: two lines glow on each side, `2 × 2 × 2 × 2 = 16`. L2 corner: left line 0 and bottom line 0 fixed,
  right and top lines 1, 2, 3, `3 × 3 = 9`. L3 right and top lines 2, 3, `2 × 2 = 4`. L4 `16 + 9 = 25`, `25 − 4 =`. L5 `21`, chime.
- **recap** (3 lines): L1 two overlapping circles "this", "that" with "+". L2 the overlap lens turns green, "− overlap, once".
  L3 `<SignOff text="Have fun!" />`.

## Thumb
Hook **"At Least One!"**. Figure: the 4×4 grid with the two grey squares, falling diagonal, and one dashed, unfilled rectangle (0,1,0,2)
that holds neither. No block over both squares (the overlap), no counts.

## Title + thumb pair
"4×4 Grid, 2 Gray Squares: Count Rectangles | AMC 8 Counting" + "At Least One!": grid and task in the title, the condition in the thumb.
