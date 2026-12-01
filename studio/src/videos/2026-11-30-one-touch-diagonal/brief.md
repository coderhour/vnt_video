# Builder brief: 2026-11-30-one-touch-diagonal

Question `amc_practice_amc10_counting_template:c1-314`. Answer **56 (choice C)**. Variant (6x6): **168**. 58 lines.
Hook pattern: which is bigger / guess first (never-touch 28 vs touch-once 56; paid off in variant-answer lines 6-7).
Sign-off: "Keep exploring!" (`SignOff text="Keep exploring!"` on recap line 3).
Thumb hook: **"How Many Routes?"** (title says "Grid Paths Touching y = x Exactly Once", so no shared key word).

## Coordinates (maths plane, y up; map to screen with y flipped)
- Main grid: lattice 0..5 x 0..5, unit 110-120 px, left panel (e.g. origin screen (170, 800), (5,5) at (770, 200)); right panel for rows/choices.
- Diagonal y = x: dashed purple `#7b61ff` from (0,0) to (5,5). Interior diagonal points (1,1)..(4,4) are small hollow purple dots; endpoints (0,0) and (5,5) are labelled dots (not "touches").
- Path drawing: thick stroke stepping dot to dot (never a smooth tween through off-lattice points). Touch point = gold/primary filled dot with a pulse.
- Example path GOOD (asked line 2), touches only (2,2) and switches sides: R R U U | U U R U R R
  points (1,0)(2,0)(2,1)(2,2)(2,3)(2,4)(3,4)(3,5)(4,5)(5,5). Green `#21c45d`.
- Example path BAD (asked line 3), touches (1,1) and (3,3): R U R R U U U U R R
  points (1,0)(1,1)(2,1)(3,1)(3,2)(3,3)(3,4)(3,5)(4,5)(5,5). Red `#ef4343`, both touch dots ringed, "2 touches ✗".

## Scenes
- **intro** (frame 0): the 5x5 grid with dashed diagonal already on screen. Line 1: two small paths flash: the never-touching path R×5 then U×5 along the bottom and right edges (grey-blue, labelled "never") and the GOOD example path labelled "once". Two pills "Never touch" vs "Touch once" with a "?" between. Line 2: "Guess now!" pill. Do NOT show 28 or 56.
- **question**: question card on the right (prompt text, KaTeX for (0,0), (5,5), y = x), grid on left. Line 4: choices row A 28, B 40, C 56, D 84, E 112 (KaTeX ≥ 48 px). Line 5 name line, no visual change.
- **asked**: line 1: step counter chips "5 × R, 5 × U". Line 2: draw GOOD path step by step, ring (2,2), label "1 touch ✓". Line 3: draw BAD path, ring (1,1) and (3,3), "2 touches ✗".
- **try1**: pause card, `<Countdown seconds={5}>`, question still visible.
- **sol1-cut**: line 1: GOOD path again; scissors/cut mark at (2,2); the two pieces separate slightly in colour (piece 1 teal, piece 2 purple). Line 2: highlight the 4 candidate touch points (1,1)..(4,4) one by one. Line 3: emphasise each piece runs line → line with no diagonal dots in between. Line 4: header "No-touch pieces" with size slots 1, 2, 3, 4 (empty counts).
- **sol1-pieces**: small mini-grids (size m x m with own dashed diagonal) in a row on the right:
  - L1: a piece trying to cross: show it must pass a diagonal lattice point (red dot) -> "below or above".
  - L2 size 1: RU (below), UR (above) -> slot "2".
  - L3 size 2: RRUU (below) and UURR (above) -> "2". (Optional faint red RURU with a touch at (1,1).)
  - L4: arrows "first step →, last step ↑" on a below piece.
  - L5 size 3 below: RRRUUU and RRURUU (draw both).
  - L6: their mirrors (reflect across diagonal: UUURRR, UURURR) -> "4".
  - L7 size 4 below, the 5 pieces: RRRRUUUU, RRRURUUU, RRRUURUU, RRURRUUU, RRURURUU (step by step, one after another in small grids; ×5 counter).
  - L8: mirrors fade in as ghosts -> "10". Final slot row: size 1: 2, size 2: 2, size 3: 4, size 4: 10.
- **sol1-sum**: big grid with the touch point moving dot-to-dot; rows on the right:
  - L1: "any first × any second" tag.
  - L2-3: touch (1,1): size-1 box from (0,0)-(1,1) + size-4 box (1,1)-(5,5) shaded; row "2 × 10 = 20".
  - L4: (2,2): boxes 2 and 3; "2 × 4 = 8". L5: (3,3): "4 × 2 = 8". L6: (4,4): "10 × 2 = 20".
  - L7: "20 + 8 + 8 + 20 = 56", answer badge C 56 with chime at END of the line.
- **sol2-table**: grid cells strictly below the diagonal only (points with y < x, x ≤ 4); diagonal points greyed "off limits".
  - L2: write 1 at (1,0) (arrow from (0,0): first step right).
  - L3: rule card "left + below", diagonal points X'd.
  - L4: row y=0: (1,0)..(4,0) = 1,1,1,1; row y=1: (2,1)=1, (3,1)=2, (4,1)=3.
  - L5: row y=2: (3,2)=2, (4,2)=2+3=5; row y=3: (4,3)=5 (copies below).
  - L6: highlight (1,0),(2,1),(3,2),(4,3) = 1, 1, 2, 5.
  - L7: arrow up from (4,3) to (4,4): "size 4 below = 5".
- **sol2-flip**: L1: a two-piece path, each piece flips across the diagonal independently: 4 small versions (below-below, below-above, above-below, above-above). L2: row "1·5 + 1·2 + 2·1 + 5·1". L3: "= 14", then "4 × 14 = 56" (chime at end). L4: tag "too big to list? use the table".
- **traps**: four red trap cards, each with its sum:
  - A 28 = 14 × 2 ("flipped only one piece")
  - B 40 = 20 + 20 (only touch points (1,1) and (4,4); the two 8s greyed out)
  - D 84 = 42 below + 42 above ("stays on one side, any number of touches"); show 42 + 42 = 84
  - E 112 = 56 × 2 ("doubled one extra time")
- **variant**: 6x6 grid with dashed diagonal, card "(0,0) → (6,6), exactly one touch". No answer.
- **try2**: pause card, `<Countdown seconds={5}>`.
- **variant-answer**:
  - L1: the table from sol2 plus a new column x=5: (5,0)=1, (5,1)=4, (5,2)=9, (5,3)=14, (5,4)=14 (highlight (5,4)).
  - L2: "size 5: 14 below, 28 in all"; size row now 2, 2, 4, 10, 28.
  - L3-4: rows "(1,1): 2 × 28 = 56", "(2,2): 2 × 10 = 20", "(3,3): 4 × 4 = 16", "(4,4): 10 × 2 = 20", "(5,5): 28 × 2 = 56".
  - L5: "56 + 20 + 16 + 20 + 56 = 168" (chime at end).
  - L6-7 (hook payoff): back to the 5x5 grid: a never-touching path (e.g. R×5 then U×5) labelled "never: 28", the GOOD path labelled "once: 56"; "once wins, 2 : 1".
- **recap**: key idea card "Cut at the touch point → count each piece → multiply → add over touch points". L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Thumb (`Thumb` export, ThumbFrame)
Chip "AMC 10 Practice"; hook **"How Many Routes?"** (96 px); figure: big 5x5 lattice, dashed purple diagonal, the GOOD path in green with a glowing gold dot at the single touch (2,2), start/end dots at (0,0)/(5,5). No numbers, no answer.

## Checks
- `python3 verify.py` asserts everything above (answer 56, pieces 2/2/4/10/28, table values, trap sums, variant 168, never-touch 28).
- Never show 56 or 168 (or a choice value) before its reveal line.
