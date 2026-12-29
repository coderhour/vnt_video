# 2026-12-24-jade-fifteen-stickers (amc_practice_amc8_counting_template:c1-162)
**Answer:** 50, choice C (index 2). **Variant** (25 stickers of each digit): 103.
**Parent:** 2026-11-29-printer-runs-out (TWIN: printer, 100 of each digit). Every "×100", 162, 163, 118, "printer" and "bin" label is replaced.

**Prompt (verbatim):** Jade has \(15\) stickers of each digit \(0\) through \(9\). She numbers the pages of a scrapbook in order, starting at \(1\). What is the last page she can fully number?
**Choices:** A 41, B 49, C 50, D 51, E 59

Visuals: the parent's Printer becomes ten equal sticker stacks 0–9 tagged "×15" plus an open scrapbook; PageTile = a scrapbook page number;
Gauge "1s used" has max 15 (variant: 25). No lengths, so no off-scale figure; before the pause all ten stacks are full and equal, none singled out.
Badge "AMC 8-style · Level 4".

## Scenes as built (scene:line, lines from 0)
`Stacks` = ten stacks, one slab per sticker, levels computed from the pages numbered so far (`used(p)`). `__` tile = page number not said yet.
- intro:0 open scrapbook with "?" pages over ten full stacks.
- question: card, choices, stacks from the first frame; :1/:2 marks, "×15" tags; :3 chips pulse.
- asked: card, choices, stacks; right side :0 tile 22 "uses two 2s"; :1 tile "2_" struck. try1:0 same card + countdown.
- sol1-count: :0 tiles 10–19, leading 1s lit, full stacks; :1 gauge 0/15; :2 pages 1, 10, 11 → 1+1+2 = 4; :3 pages 12–19, 4 + 8 = 12;
  :4 tiles 2_ … 9_, only the last slot can be a 1; 21, 31, 41 → 13, 14, 15.
- sol1-stop: :0 stacks after page 41 (1 empty), blank next pages; :1 units 1, 2, 3 / tens 10–19, 20–29: the 1 comes first; :2 tile 51 red;
  :3 blank "last full page" beside 51; :4 REVEAL 50, C, chime.
- sol2: table with COLUMNS = digits 0–9, rows units / tens / total (pages 1–49), working row under it: :0 "Stop at 49: the 40s are complete"; :1 4 … 44; :2 the same for 1, 2, 3;
  :3 10–19 … 40–49; :4 5 + 10 = 15, used up; :5 0 (10, 20, 30, 40) and 5–9 (like 5, 15, … 45); :6 50 ✓, 51 ✗; :7 when to use.
- traps: one full-width picture per trap under the choice row; chip outline and picture switch together, ✗ on the chip. A, B, D, E.
- variant / try2: stacks "×25" + chips (question), countdown.
- variant-answer: :0 units 10, tens 10; :1 20 used, "×5" left, tile 1__; :2 100 → 21, 101 → 23, unlabelled → 24; :3 unlabelled → 25;
  :4 REVEAL 103 (the two blank tiles become 102, 103); :5 other digits at most 21.
- recap: :0 stacks after page 41; :1 pages 50, 51 and the stacks after page 50; :2 sign-off.

## Traps
- A 41: the page that uses the last 1; pages 42–50 have no 1.
- B 49: the page that uses the last 4 (1s, 2s, 3s, 4s all gone); page 50 needs only 5 and 0.
- D 51: the first page she cannot finish.
- E 59: no natural slip; pages 1–59 need sixteen 1s.

## Not on screen early
- 50 marked as answer before sol1-stop:4; "1 runs out" before sol1-count:0; 103 before variant-answer:4 (no labels for 102/103 on the steps).

## Thumb
Chip "AMC 8 Practice", hook "Running Out!", scrapbook page with "?" and equal sticker stacks "×15", the page beside them (it covers no tag). No page number, no stack singled out.
