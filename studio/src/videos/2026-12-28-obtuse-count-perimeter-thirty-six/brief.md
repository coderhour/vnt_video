# Build brief: 2026-12-28-obtuse-count-perimeter-thirty-six

Question `amc_practice_amc10_mock_test_template:c4-048` (level 4). Answer **C = 14** (index 2). Variant (perimeter 24) answer **5**.
Parent (TWIN): `2026-12-21-perimeter-thirty-obtuse` (perimeter 30, answer 9, variant 20). `narration.json` and `verify.py` are the contract.
Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, rows end before x ~ 1880. Badge "AMC 10-style · Level 4".
Both pauses `<Countdown seconds={5}>` with the question card visible; chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "Triangles with integer side lengths and perimeter \(36\) are called different if their sets of side lengths are different. How many different obtuse triangles have integer side lengths and perimeter \(36\)?"
Choices: A \(12\), B \(13\), C \(14\), D \(15\), E \(27\).

## What differs from the parent
- Same look and scene order: notebook, squares on sides, range strip, tables, area square. Every number changes.
- THREE longest sides give obtuse triangles (17, 16, 15), not two; the right triangle 9-12-15 is in the LAST group. New scenes `sol1-fifteen`, `sol1-fourteen`; no `sol1-thirteen` / `sol1-twelve`.
- Traps: A = the acute ones (new), B = stopped after 16 (the parent's "stopped early" was its choice A), D = right triangle, E = all. The parent's "all with longest side fourteen" story does not exist here.
- Notebook name is **Tobias**, not Dolores. AMC 10, not AMC 8. The recap ends on the tie rule.
- Parent leftovers to delete: 19 and a 4x5 icon grid, 30, slots 10-14, the 16x16 square, 5-12-13, 9 on the answer badge.

## Not on screen too early
- 14 as a count, a tick on C, `7 + 6 + 1`: not before sol1-total (L0 shows `7 + 6 + 1 = ?`; `= 14` and green C on L1). 14 may appear earlier only as a choice, as a "longest side" slot, or in `14² = 196`; always label it "longest 14".
- Group counts: "7 obtuse" at sol1-seventeen L3, "6 more" at sol1-sixteen L3, "1 more" at sol1-fifteen L3.
- Before the pause: no labelled side lengths, no squares, no range, no list. The icons are identical, so they can't be sorted by eye.
- Variant: 5, its pairs, "> 24" and "> 48" only in variant-answer, as said. The variant and try2 cards show no choices.

## Colors and drawing
Obtuse / pass `#21c45d`; fail `#ef4343`; the right triangle amber (a tie: "= 90°, not > 90°"). Short-side squares teal `#0cc281`, long-side square violet `#7b61ff`.
Never chain comparisons: `9 + 256 = 265`, then a separate `265 < 289`.
Triangles after the pause are to scale: longest side c horizontal from (0, 0) to (c, 0), apex above it (y up), arc at the apex. Apexes (checked in verify.py):
2-17-17 (0.12, 2.00) 86.6° · 3-16-17 (1.24, 2.73) 104.5° · 4-16-16 (0.50, 3.97) 82.8° · 5-15-16 (1.75, 4.68) 92.3° · 9-12-15 (5.40, 7.20) 90° · 10-11-15 (6.80, 7.33) 91.0° · 9-10-17 (7.94, 4.24) 126.9°.
5-15-16 and 10-11-15 look like right triangles: always tag them "just over 90°", never a square corner mark. Only 9-12-15 gets the square mark.

## Scenes
- **intro**: notebook "Tobias" with a big **27** and 27 identical small grey triangle outlines (3 rows of 9, no labels). On "no angle over ninety degrees": a corner wider than a square corner, "> 90°", and a red "?" by the 27.
- **question**: notebook shrinks to the top-left; full prompt card and choice row up from L0. L1 marks "integer side lengths" and "perimeter 36". L2 marks "obtuse" and "different". L3 chips pulse as read.
- **asked**: L0 page corner next to a wider green corner, "obtuse: > 90°". L1 two checklist rows: "perimeter 36, whole-number sides", "one obtuse corner".
- **try1**: pause card, question and choices visible.
- **sol1-test** (as parent, no numbers): L0 unlabelled 3:4:5-shaped triangle with a square on each side, `short² + short² = long²`. L1 the corner opens, the long side and its square grow. L2 card "Obtuse: longest² > the other two squares added". L3 longest side and the angle facing it light up.
- **sol1-range**: L0 `short + short > longest`, `longest < 18`. L1 `11 + 11 + 11 = 33` (tag "33 < 36, too short"), then a strip of six slots `12 13 14 15 16 17` labelled "longest side".
- **sol1-seventeen**: strip small, slot 17 lit; table "longest 17, others add to 19". L0 `17² = 289`. L1 row `2, 17`: `4 + 289 = 293`, red `293 > 289`; draw 2-17-17. L2 row `3, 16`: `9 + 256 = 265`, green `265 < 289`; draw 3-16-17.
  L3 a short-side strip `3 4 5 6 7 8 9` fills green left to right, last row labelled `9, 10`, note "closer pair, smaller total", badge "7 obtuse".
- **sol1-sixteen**: table "longest 16, others add to 20". L0 `16² = 256`. L1 row `4, 16`: `16 + 256`, red "more than 256". L2 row `5, 15`: `25 + 225 = 250`, green `250 < 256`; draw 5-15-16. L3 short-side strip `5 6 7 8 9 10`, last row `10, 10`, badge "6 more".
- **sol1-fifteen**: table "longest 15, others add to 21". L0 `15² = 225`. L1 row `9, 12`: `81 + 144 = 225` amber; draw 9-12-15 with the square mark. L2 tag "= 90°, not > 90°"; an arrow "further apart, bigger total" with three unlabelled red bars above the row (they are 6-15, 7-14, 8-13).
  L3 row `10, 11`: total `221`, then green `221 < 225`; draw 10-11-15; badge "1 more".
- **sol1-fourteen**: L0 row `11, 11`: total `242`. L1 `14² = 196`, red `242 > 196`; slots 14, 13, 12 grey out with a cross.
- **sol1-total**: L0 slots 17, 16, 15 carry 7, 6, 1, the rest 0; `7 + 6 + 1 = ?`. L1 `= 14`, C turns green.
- **sol2-picture**: L0 two short sides end to end as one bar, 19 long. L1 the bar sweeps out a 19x19 square (~570 px, 30 px per unit). Cut at 3 units: 3x3 (90 px) and 16x16 (480 px) teal squares on the diagonal, two 3x16 violet rectangles. Labels "side square" x2, "rectangle" x2; no 3 or 16 written here.
  L2 `19² = 361`, `side squares < 289`. L3 `361 - 289 = 72`, `2 rectangles > 72`, `short x short > 36`.
- **sol2-products**: table "short x short must beat". L0 longest 17, bar 36: `2 x 17 = 34` red, `3 x 16 = 48` green, arrow "closer pair, bigger product". L1 `20² - 256 = 144`, bar 72. L2 `4 x 16 = 64` red, `5 x 15 = 75` green.
  L3 `21² - 225 = 216`. L4 bar 108 (show `216 ÷ 2 = 108`): `9 x 12 = 108` amber "tie: right angle", `10 x 11` green tick. L5 longest 14, bar 144: `11 x 11 = 121` red. L6 13 and 12 crossed; `7 + 6 + 1 = 14`. L7 pill "big sides, messy squares: compare products".
- **traps**: one red card per line, voiced card bright, the rest dim. L0 27: the 27 icons redraw to true shapes: 14 green, 1 amber, 12 grey. L1 15: 9-12-15 with its square mark, `14 + 1 = 15`. L2 13: `7 + 6 = 13`, slot 15 blinks "skipped". L3 12: the 12 grey icons, "all angles under 90°".
- **variant**: card "Whole-number sides, perimeter 24. How many have an angle over 90°?" **try2**: pause card over it.
- **variant-answer**: L0 `longest < 12`, `7 + 7 + 7 = 21` "too short", slots `8 9 10 11`. L1 `13² - 121 = 48`, bar 24. L2 `2 x 11 = 22` red, `3 x 10 = 30` green. L3 `4 x 9`, `5 x 8`, `6 x 7` green ticks, badge 4. L4 `14² - 100 = 96`, bar 48.
  L5 `6 x 8 = 48` amber tie, `7 x 7 = 49` green, badge "1 more". L6 longest 9, bar 72: `7 x 8 = 56` red; slot 8 crossed. L7 `4 + 1`, then `= 5` big and green on the word "five".
- **recap**: L0 squares-on-sides figure, "longest² > the other two squares added: obtuse". L1 "equal: exactly 90°" next to it, then `<SignOff text="Happy solving!" />` from the words "Happy solving" (about 0.75 into the line).

## Traps in one line each
A 12: the acute triangles (27 - 14 - 1) · B 13: 7 + 6, stopped after longest side 16 · D 15: 14 plus the right triangle 9-12-15 · E 27: every triangle with perimeter 36.

## Thumb
Chip "AMC 10 Practice", hook **"Wider Than 90°?"** ("90°?" red). Figure: one big unlabelled 9-10-17 triangle with an arc at the wide corner, a few grey triangle outlines behind it. No side lengths, no count, no choices.

## Title
Picked "Perimeter 36: Find Every Obtuse Triangle | AMC 10 Geometry" (58 characters): the search words come first and it gives no count.
Runner-up "27 Triangles. How Many Are Obtuse? | AMC 10 Geometry" rules out trap E.

## As built (Composition.tsx)
- Table scenes use a shared left strip (12 to 17, 90 px slots) and rows at x 720 / 1000; rows fade 40 frames into line 3, which shows a green short-side strip (3-9, 5-10), the last pair as bars, the note and the badge. sol1-fifteen: red unlabelled bars under "further apart, bigger total"; "1 more" chip at x 1000.
- sol2-products: phase A (17 and 16, to line 3), phase B (15 and 14, line 3 on) fades at the "when to use it" line.
- Trap B card shows slots 15-17 only (7 and 6 counted, 15 boxed red "skipped!"). Recap: the figure opens to 90 on "ties" and the "equal: exactly 90" label shows until the sign-off.
- Reworded for the voice check: "pass too" -> "pass as well" (sixteen L3); variant L1 ends "So each product must be more than twenty-four."
- Review: narration shortened to fit 7:00 (asked L1, test L3, fifteen L2, total L0, products L4 and L6, traps D/B/A, variant L0); the variant card now asks "How many triangles are obtuse?"; longest 14 and variant longest 9 show where 144 and 72 come from; the recap panel turns to "=" on "ties".
