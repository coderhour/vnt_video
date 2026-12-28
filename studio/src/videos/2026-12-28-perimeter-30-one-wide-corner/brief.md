# Build brief: 2026-12-28-perimeter-30-one-wide-corner

Question `amc_practice_amc10_mixed_template:c4-082` (AMC 10, level 4). Answer **9** (choice B, index 1). Variant (perimeter 24) answer **5**.
Badge "AMC 10-style · Level 4". `narration.json` (54 lines) and `verify.py` are the contract: don't change maths or meaning
(reword only for TTS, and list every reworded line). `caption_digits` is on. L1 = first line of a scene here (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860. The bank has no figure.

Prompt (verbatim on the question card): "How many triangles with whole-number side lengths and perimeter \(30\) have an obtuse angle?
(Congruent triangles count once.)"
Choices (in this order): A 8, B 9, C 10, D 12, E 19.

**Parent (TWIN): `2026-12-21-perimeter-thirty-obtuse`** (same maths, AMC 8 level 5). Reuse its Composition scenes.
What differs, so check for leftovers:
- Prompt wording ("obtuse angle", "Congruent triangles count once"), badge/chip AMC 10, Level 4.
- Choice row: 8, 9, 10, 12, 19 (parent 6, 7, 9, 10, 19). The green chip is **B** (parent C).
- Traps: five lines, four cards: E 19, C 10, D 12, A 8. The parent's 7 and 6 cards are gone.
- Variant: perimeter **24**, ten answer lines, answer 5 (parent: 20, answer 3).
- Sign-off and Thumb.
Unchanged: intro, asked, try1, sol1-test to sol1-twelve, sol2-picture, sol2-products, try2, recap L1.
For the unchanged scenes copy the parent Composition as it is: it holds the fixes listed at the end of its `review.md`, and wins over the text below.

Signature visuals: the **squares-on-sides** test and the **16×16 area square** (Solution 2). Character: **Dolores**, whose 19 is choice E.

## Global rules
- Full question card AND the choice row on screen by ~8 s (the question scene starts at ~5 s; show card + choice row from
  question L1, highlights later).
- Never show 9 as a count, "6 + 3", a ✓ on the 9 chip (B), any obtuse-triangle list, or the number of triangles per longest side
  before sol1-total L2. "6 obtuse" first appears at sol1-fourteen L4; "3 more" at sol1-thirteen L4.
- Never show the variant's answer 5, its pairs (3,10 / 4,9 / 5,8 / 6,7 with 11; 7,7 with 10) or "> 24" before variant-answer; `5` as a count only on its last line. The variant and try2
  cards show only the variant question (no choices).
- Pre-pause scenes (intro, question, asked, try1): NO triangle with labelled side lengths, no squares of numbers, no "15", "10–14",
  no list. Figures there are generic, see intro.
- Shown == said: numbers listed per line are the full set of NEW numbers for that line. Every spoken result stays on screen ≥ 2 s.
- Never write chained equations: `4 + 196 = 200` then a separate `200 > 196`, not `4 + 196 = 200 > 196`.
- Fractions (none expected): `\dfrac`, never `\tfrac`. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880.
- Colors: obtuse/pass = success `#21c45d`; not obtuse/fail = error red `#ef4343`; the right triangle 5-12-13 = amber (a tie,
  neither pass nor fail-as-wrong; label "= 90°, not > 90°"). Trap cards error red.
- Answer reveals (sol1-total L2, variant-answer L10): chime at the END of the line.
- Triangles drawn AFTER the pause are drawn to scale from their side lengths (law of cosines), longest side horizontal at the
  bottom, the angle opposite it at the top with its arc colored (green if > 90°, amber if = 90°, grey otherwise).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: a notebook card "Dolores" with a big handwritten **19** and a 4×5 grid of 19 small IDENTICAL grey triangle outlines
(all the same generic acute shape, no side labels, so the grid says nothing about which are obtuse). On "no angle over ninety
degrees": a small angle icon to the right, a corner wider than a square corner with arc and "> 90°" label, and a red "?" next
to the 19. Numbers on screen: 19, 90.

### question, 4 lines
Notebook shrinks to the top-left (scale 0.5). Full prompt card + choice row (A 8, B 9, C 10, D 12, E 19) appear on L1.
- L2: highlight "whole-number side lengths" and "perimeter 30". Numbers: 10 (in "AMC 10-style" pill only), 30.
- L3: highlight "obtuse angle" and "(Congruent triangles count once.)". No new numbers.
- L4: choice chips pulse one by one as said: 8, 9, 10, 12, 19.

### asked, 2 lines
- L1: a page-corner icon (square corner with the small square mark) and next to it a wider corner whose arc is green, label
  "obtuse: > 90°". Numbers: 90.
- L2: two checklist rows: "✓ perimeter 30, whole-number sides" and "✓ one obtuse corner". Numbers: 30.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`; prompt card + choice row visible.

### sol1-test (chapter "Solution 1: list and test"), 4 lines
Figure: a triangle with a square tile drawn outward on each side (squares-on-sides), short-side squares teal `#0cc281`,
long-side square violet `#7b61ff`. No numbers (general rule).
- L1: a right triangle (proportions 3:4:5, unlabelled), square mark at the right angle; caption row `short² + short² = long²`.
- L2: the top corner opens wider (animate the apex down so the angle grows past 90°, the long side and its square grow);
  row `long² > short² + short²` grows in. Numbers: none.
- L3: green rule card "Obtuse ⇔ longest² > the other two squares added". (state it exactly: strictly greater.)
- L4: highlight the longest side and the angle opposite it; note "the widest corner is always across from the longest side".

### sol1-range, 2 lines
- L1: rows `short + short > longest`, `longest + (more than longest) = 30`, then `longest < 15` (green). Numbers: 15 (and 30
  already on screen from the card; may show).
- L2: row `9 + 9 + 9 = 27` (tag "27 < 30, too short"), then a range strip with five slots `10 11 12 13 14` labelled
  "longest side". Numbers: 9, 27, 10 (14 may appear as the slot strip's last slot; it was implied by < 15).

### sol1-fourteen, 4 lines
Left: the range strip (small) with 14 highlighted. Right: a table "longest 14, others add to 16", one row per pair as said.
- L1: header, `16`, and `14² = 196`. Numbers: 14, 16, 196.
- L2: row `2, 14, 14`: `2² + 14² = 4 + 196`, next row `4 + 196 = 200`, red tag `200 > 196: not obtuse`. Draw 2-14-14 to scale
  (low and flat, apex at the far left just under 90°, grey arc, tag "not obtuse"). Numbers: 2, 14, 4, 196, 200.
- L3: row `3, 13, 14`: `9 + 169 = 178`, green tag `178 < 196: obtuse`; triangle to scale with a green arc. Numbers: 3, 13, 9, 169, 178.
- L4: four green rows drop in as two unlabelled bars each (short bars growing closer in length, no numbers), then a fifth
  row labelled `8, 8`; a note "closer pair → smaller total"; then a badge `6 obtuse`. Numbers: 8, 6 (4/12 … 7/9 are not
  said, so they are not written).

### sol1-thirteen, 4 lines
Same table style, "longest 13, others add to 17".
- L1: header, 17, `13² = 169`. Numbers: 13, 17, 169.
- L2: row `4, 13, 13`: `16 + 169` then tag "more than 169: not obtuse" (red). Numbers: 4, 16, 169.
- L3: row `5, 12, 13`: `25 + 144 = 169` amber, the triangle drawn with a square corner mark. Numbers: 5, 12, 25, 144, 169.
- L4: amber tag "= 90°, not > 90°"; rows `6, 11` `7, 10` `8, 9` green; badge `3 more`. Numbers: 90, 6, 11, 7, 10, 8, 9, 3.

### sol1-twelve, 2 lines
- L1: row `9, 9, 12`: `9² + 9² = 162`. Numbers: 12, 9, 162.
- L2: `12² = 144`, tag `162 > 144: not obtuse` (red); slots 12, 11, 10 on the range strip greyed with "✗ none". Numbers: 144, 11, 10.

### sol1-total, 2 lines
- L1: range strip: slot 14 shows `6`, slot 13 shows `3`, others `0`; row `6 + 3` (no "=" yet). Numbers: 6, 14, 3, 13.
- L2: `= 9` appended, the 9 chip (choice B) turns green ✓. Chime at line end. Numbers: 9.

### sol2-picture (chapter "Solution 2: the product shortcut"), 4 lines
Signature figure: a 16×16 square (≈ 560 px), split by one vertical and one horizontal line at 3 from the top-left:
top-left 3×3 teal square, bottom-right 13×13 teal square, two 3×13 violet rectangles. The 3 and 13 are drawing sizes only: never label them in this scene.
- L1: two short sides laid end to end as one bar labelled "short" + "short" = 16 (no 3 / 13 labels anywhere in this scene:
  they are not said until sol2-products). Numbers: 14, 16.
- L2: the bar sweeps into the 16×16 square; it splits into two teal squares + two violet rectangles. Labels: "side square",
  "side square", "rectangle" ×2. Numbers: 16.
- L3: rows `16² = 256` and `side squares < 196` (green). Numbers: 256, 196.
- L4: rows `256 − 196 = 60`, `2 rectangles > 60`, `1 rectangle > 30`; "short × short > 30" card. Numbers: 60, 30.

### sol2-products, 5 lines
A product table: "longest 14: short × short > 30" etc.
- L1: `2 × 14 = 28` red ✗, `3 × 13 = 39` green ✓, then a rising arrow "products grow →". Numbers: 2, 14, 28, 3, 13, 39.
- L2: rows `17² = 289` and `289 − 169 = 120` (two rows), then `> 60`. Numbers: 13, 17, 169, 120, 60. (289 shown with
  "seventeen squared": allowed, it is that number; keep it.)
- L3: `5 × 12 = 60` amber "= right angle", then `6 × 11 > 60` green ✓ (no 66: it isn't said). Numbers: 5, 12, 60, 6, 11.
- L4: `longest 12: product > 90`, `9 × 9 = 81` red. Numbers: 12, 90, 9, 81.
- L5: "When to use it" pill: "big sides, messy squares → compare products instead". No numbers.

### traps (chapter "Common traps"), 5 lines
One red trap card per wrong choice, headed by its value; voiced card full opacity, the rest dimmed.
- L1 (E, 19): Dolores' notebook returns with the 19 grid; the icons redraw to their true shapes (sorted by longest side), the 9
  obtuse ones get green arcs, the other 10 grey. Text "every triangle, obtuse or not". Numbers: 19, 30.
- L2 (C, 10): the 5-12-13 triangle with square corner mark, amber, `9 + 1 = 10` (with a struck "+1" tag "= 90°"). Numbers: 10, 5, 12, 13.
- L3 (D, 12): range strip with slots 14 and 13 outlined red, text "kept, never tested". Numbers: 12, 14, 13.
- L4 (D, 12): two rows of true-shape icons, 7 under "longest 14" and 5 under "longest 13"; row `7 + 5 = 12`. The three that aren't
  obtuse turn grey/amber: 2-14-14, 4-13-13 (apex under 90°) and 5-12-13 (exactly 90°, amber). Numbers: 7, 14, 5, 13, 3, 12.
- L5 (A, 8): the 8-8-14 triangle to scale, green arc at the apex (about 122°, don't print it), tag "left out!", then
  "equal sides are allowed". `9 − 1 = 8`. Numbers: 8, 14.

### variant (chapter "Your turn: perimeter twenty-four"), 1 line
Card: "Whole-number sides, perimeter 24. How many have an obtuse angle?" No choices, no hints. Numbers: 24.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Perimeter twenty-four: the answer"), 10 lines
Left: slots `8 9 10 11` ("longest side"). Right: a product table; clear or shrink the 11 block to the left before L5.
- L1: rows `longest < 12`, `7 + 7 + 7 = 21` (tag "too short"), then the slots. Numbers: 12, 7, 21, 8 to 11.
- L2: rows `13² − 121 = 48` and `product > 24` (half of 48; show `48 ÷ 2`). Numbers: 11, 13, 121, 48, 24.
- L3: `2 × 11 = 22` red ✗, `3 × 10` green ✓, arrow "products grow →". Numbers: 2, 11, 22, 3, 10.
- L4: `4 × 9`, `5 × 8`, `6 × 7` green ✓, then badge `4 so far` under slot 11. Numbers: 4, 9, 5, 8, 6, 7.
- L5: rows `14² − 100 = 96` and `product > 48` (`96 ÷ 2`). Numbers: 10, 14, 100, 96, 48.
- L6: `6 × 8 = 48` amber "= 90°, not > 90°"; a note "smaller product: not obtuse" (don't list 4 × 10 or 5 × 9: not said). Numbers: 6, 8, 48.
- L7: `7 × 7 = 49` green ✓, triangle 7-7-10 to scale (apex just over 90°, green arc); badge `1 more` under slot 10. Numbers: 7, 49.
- L8: `longest 9: product > 72`, `7 × 8 = 56` red; slots 9 and 8 greyed "✗". Numbers: 9, 72, 7, 8, 56.
- L9: `4 + 1 = ?`. No total yet.
- L10: big green badge `5`. Chime at line end.

### recap (chapter "Recap"), 2 lines
- L1: card with the squares-on-sides figure: "longest² > the other two squares added → obtuse"; small note "equal → exactly 90°".
  No numbers.
- L2 (spoken: "Now go try the variant again without me!"):
  `<SignOff start={at(scene, 1, 0.1)} text="Now go try the variant again without me!" />`.

## Figure coordinates (checked: side lengths in units, longest side from (0,0) to (c,0), apex above)
Apex x = (c² + a² − b²) / 2c for left side a, right side b; height = √(a² − x²).
2-14-14: (0.14, 1.99) · 3-13-14: (1.29, 2.71) · 8-8-14: (7, 3.87) · 4-13-13: (0.62, 3.95) · 5-12-13: (1.92, 4.62) · 7-7-10: (5, 4.90)

## Traps in one line each
A 8: leaves out 8, 8, 14 · C 10: adds the right triangle 5, 12, 13 · D 12: all 7 + 5 with longest side 14 or 13 · E 19: every triangle.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook at 96 px: **"Wider Than 90°?"** with "90°?" in red. Figure: three unlabelled triangles side by side, one
tall and skinny, one near-square corner, one wide, each with a grey arc at the apex and no verdict. Never a count, side lengths or a choice row.
Title: "Sides Add to 30. How Many Are Obtuse? | AMC 10 Triangles" (shares no key word with the hook).
