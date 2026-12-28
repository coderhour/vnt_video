# Build brief: 2026-12-28-obtuse-count-perimeter-thirty

Question `amc_practice_amc10_geometry_template:c5-086` (AMC 10, level 4). Answer **B = 9** (index 1). Variant (perimeter 24) answer **5**.
Parent: `2026-12-21-perimeter-thirty-obtuse` (same maths; start from its Composition.tsx).
`narration.json` and `verify.py` are the contract: don't change maths or meaning. `caption_digits` is on. Lines are 0-indexed
(L0 = first line of a scene). 1920x1080, y down, stage above y ~ 860, maths >= 48 px, KaTeX rows end before x ~ 1880.
Badge "AMC 10-style · Level 4". Both pauses `Countdown seconds={5}` with the question card visible. The bank has no figure.

Prompt (verbatim): "How many non-congruent triangles with whole-number side lengths and perimeter \(30\) are obtuse?"
Choices, in this order: A \(8\), B \(9\), C \(10\), D \(12\), E \(19\).

## What differs from the parent (check for leftovers)
- Prompt says "non-congruent" and "obtuse". Choices are 8, 9, 10, 12, 19 (parent: 6, 7, 9, 10, 19). The green tick goes on **B**, not C.
- `asked` has a new line L1 (non-congruent).
- `sol1-fourteen` has 5 lines: L3 (8 and 8 → 128) is new, the "6 obtuse" badge moves to L4.
- `sol2-picture` L0 reworded. `traps`: C is 10, D is 12 (two lines), A is 8; the parent's 6 and 7 cards are gone.
- Variant is perimeter 24, not 20: all of `variant` and `variant-answer` is new. `recap` has a new L1 and a new sign-off.

## Not on screen too early
- Up to and including try1: no labelled side lengths on a triangle, no squares of numbers, no 15, no list, no hint which of the 19 icons are obtuse.
- "6 obtuse" not before sol1-fourteen L4; "3 more" not before sol1-thirteen L3; `6 + 3` not before sol1-total L0;
  9 as a count, or a tick on B, only at sol1-total L1.
- Variant cards: only the variant question, no choices. The badge "4" not before variant-answer L3, `4 + 1` not before L7, 5 as the count not before L8.
  (`5 × 8` on L3 is a side pair: fine.)
- Chime at the END of the reveal lines (sol1-total L1, variant-answer L8).
- Never chain relations: `4 + 196 = 200`, then a separate `200 > 196`.

## Colours
Obtuse / pass green `#21c45d`; not obtuse / fail and trap cards red `#ef4343`; the ties 5-12-13 and 6-8-10 amber ("= 90°, not > 90°").

## Triangles to scale (after the first pause)
Longest side on the x axis from (0, 0) to (c, 0), units = side length (flip y for the screen, about 45 px per unit); shown shape: apex (x, y), apex angle:

| sides | apex | angle | arc |
|---|---|---|---|
| 2, 14, 14 | (0.14, 1.99) | 85.9° | grey |
| 3, 13, 14 | (1.29, 2.71) | 103.3° | green |
| 8, 8, 14 | (7.00, 3.87) | 122.1° | green |
| 4, 13, 13 | (0.62, 3.95) | 81.2° | grey |
| 5, 12, 13 | (1.92, 4.62) | 90° | amber, square mark |

All are flat and wide in this pose. Don't write the decimal angles on screen. 85.9° is close to 90°, so 2-14-14 needs its tag "not obtuse".
Every triangle drawn with labelled sides after the pause uses the law of cosines, never a sketch.

## Scenes
- **intro** (0:00): notebook card "Dolores", big handwritten **19**, a 4×5 grid holding 19 identical grey triangle outlines (last cell empty).
  On "ninety degrees": a small corner with arc and `> 90°`, a red "?" by the 19.
- **question**: notebook shrinks; prompt card + choice row on screen from L1. L1 highlights "whole-number side lengths" and "perimeter 30".
  L2 highlights "non-congruent" and "obtuse". L3 chips pulse as read: 8, 9, 10, 12, 19.
- **asked**: L0 a page corner (square mark) beside a wider corner, green arc, "obtuse: > 90°". L1 two identical unlabelled triangles, one turned over,
  slide on top of each other; tag "same three sides → count once". L2 two checklist rows: "perimeter 30, whole-number sides", "one obtuse corner".
- **try1**: PauseCard, prompt card and choices visible.
- **sol1-test**: triangle with a square tile outward on each side (short sides teal `#0cc281`, long side violet `#7b61ff`), no numbers.
  L0 right triangle, `short² + short² = long²`. L1 the corner opens past 90°, the long side and its square grow, `long² > short² + short²`.
  L2 green rule card "obtuse: longest² > the other two squares added". L3 highlight the longest side and the angle facing it.
- **sol1-range**: L0 `short + short > longest`, then `longest < 15`. L1 `9 + 9 + 9 = 27` tag "less than 30", then the strip `10 11 12 13 14` "longest side".
- **sol1-fourteen**: strip with 14 lit; table "longest 14, others add to 16".
  L0 `14 + 16 = 30`, `14² = 196`. L1 row 2, 14: `4 + 196 = 200`, tag `200 > 196: not obtuse` (red), triangle to scale.
  L2 row 3, 13: `9 + 169 = 178`, tag `178 < 196: obtuse` (green), triangle to scale. L3 row 8, 8: `64 + 64 = 128`, tag `128 < 196` (green), triangle to scale.
  L4 four green rows fill the gap between 3, 13 and 8, 8, drawn as pairs of unlabelled bars getting closer in length; arrow "closer pair → smaller total"; badge `6 obtuse`.
- **sol1-thirteen**: table "longest 13, others add to 17". L0 `13 + 17 = 30`, `13² = 169`. L1 row 4, 13: `16 + 169`, tag "more than 169: not obtuse" (red).
  L2 row 5, 12: `25 + 144 = 169` (amber), triangle with square mark. L3 tag "= 90°, not > 90°"; rows `6, 11` `7, 10` `8, 9` green; badge `3 more`.
- **sol1-twelve**: L0 row 9, 9: `81 + 81 = 162`. L1 `12² = 144`, tag `162 > 144: not obtuse`; strip slots 12, 11, 10 greyed "none".
- **sol1-total**: L0 slot 14 shows 6, slot 13 shows 3, `6 + 3`. L1 `= 9`, choice B turns green with a tick.
- **sol2-picture**: 16×16 square (~560 px) cut by one vertical and one horizontal line, 3 units from the top-left: teal squares top-left and bottom-right,
  two violet rectangles. Don't label 3 or 13 in this scene (not said yet). L0 two short sides end to end = 16. L1 the bar sweeps into the square; tags
  "side square" ×2, "rectangle" ×2. L2 `16² = 256`, `side squares < 196`. L3 `256 − 196 = 60`, `2 rectangles > 60`, card `short × short > 30`.
- **sol2-products**: L0 `2 × 14 = 28` red, `3 × 13 = 39` green, arrow "closer pair → bigger product". L1 `17² = 289`, `289 − 169 = 120`, `product > 60`.
  L2 `5 × 12 = 60` amber "right angle", `6 × 11 = 66` green. L3 `longest 12: product > 90`, `9 × 9 = 81` red.
  L4 pill "big sides, messy squares: compare products".
- **traps**: one red card per wrong choice, voiced card full opacity, the rest dimmed.
  L0 E 19: the 19 icons redraw to their true shapes, 9 with green arcs, 10 grey. L1 C 10: triangle 5-12-13 with square mark, `9 + 1`, the 1 struck.
  L2 D 12: slot 14 shows 7. L3 slot 13 shows 5, `7 + 5 = 12`, stamp "not tested". L4 A 8: triangle 8, 8, 14 blinking "missed", `9 − 1 = 8`.
- **variant**: card "How many non-congruent triangles with whole-number side lengths and perimeter 24 are obtuse?" **try2**: PauseCard over it.
- **variant-answer**: L0 `longest < 12`, `8 + 8 + 8 = 24`, strip `8 9 10 11`. L1 slot 11: `13² = 169`, `169 − 121 = 48`, `product > 24`.
  L2 `2 × 11 = 22` red, `3 × 10 = 30` green. L3 `4 × 9`, `5 × 8`, `6 × 7` green ticks; badge 4.
  L4 slot 10: `14² = 196`, `196 − 100 = 96`, `product > 48`. L5 `6 × 8 = 48` amber "right angle", `7 × 7 = 49` green; badge 1.
  (4 × 10 and 5 × 9 are smaller still, 40 and 45: don't list them, keep the arrow "farther apart → smaller".)
  L6 slot 9: `product > 72`, `7 × 8 = 56` red; slot 8 greyed "none". L7 `4 + 1`. L8 `= 5`, big green badge.
- **recap**: L0 squares-on-sides figure, "longest² > the other two squares added → obtuse". L1 amber note "equal → right angle, don't count".
  L2 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Traps in one line each
A 8: missed the one with two equal sides, 8, 8, 14 · C 10: counted the right triangle 5, 12, 13 · D 12: all 7 with longest side 14 plus all 5 with longest side 13 · E 19: every triangle.

## Thumb
Chip "AMC 10 Practice", hook **"Spot the Wide Ones"** ("Ones" red; no word shared with the title). Figure: a big unlabelled 8-8-14 shape with a green arc
at the wide corner, a few grey triangle icons behind it. No 9, no 19, no side lengths, no choice row.

## As built (deviations)
- asked L1: two identical grey triangles (one mirrored) slide together; tag "same three sides → count once". Checklist is L2.
- sol1-fourteen: three table rows (2-14-14, 3-13-14, 8-8-14), each row = label + squares line, then sum line + tag chip on one line; triangles to scale for all three; pair bars after.
- traps: cards E, C, D (strip slots 13/14 with 5 and 7, `7 + 5 = 12`, "not tested"), A (8-8-14 blinking "missed!", `9 - 1 = 8`).
- variant-answer: top band `longest < 12`, `8+8+8=24` and a strip 8-11 with counts (4, 1, 0, 0); three columns for longest 11 / 10 / 9; L7 columns fade, ? and `4 + 1`; L8 `= 5` + badge 5.
- L1 of variant-answer reworded: "So the product must top twenty-four!" (TTS misheard "Beat").
- Review: all six pairs labelled in sol1-fourteen; sol2-picture opens with a "Faster test: compare products" pill; sol2-products shows `18² − 144 = 180`; variant card shown whole;
  variant-answer shows `15² − 81 = 144` and "8, 8, 8: all 60°"; five caption overrides in narration.json.
