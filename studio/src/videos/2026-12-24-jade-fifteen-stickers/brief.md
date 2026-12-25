# 2026-12-24-jade-fifteen-stickers (amc_practice_amc8_counting_template:c1-162)
**Answer:** 50, choice C (index 2). **Variant** (25 stickers of each digit): 103.
**Parent:** 2026-11-29-printer-runs-out (TWIN: printer, 100 of each digit). Every "×100", 162, 163, 118, "printer" and "bin" label is replaced.

**Prompt (verbatim):** Jade has \(15\) stickers of each digit \(0\) through \(9\). She numbers the pages of a scrapbook in order, starting at \(1\). What is the last page she can fully number?
**Choices:** A 41, B 49, C 50, D 51, E 59

Visuals: the parent's Printer becomes a sticker sheet with ten equal stacks 0–9 tagged "×15" plus an open scrapbook; PageTile = a scrapbook page corner;
Gauge "1s used" has max 15 (variant: 25). No lengths, so no off-scale figure; before the pause all ten stacks are full and equal, none singled out.
Badge "AMC 8-style · Level 4".

## Scenes (scene:line, lines from 0)
- intro:0 sticker sheet, ten full stacks, blank page tile with "?".
- question (parent Question): :0 card + choices; :1 mark "15 stickers of each digit"; :2 mark "in order, starting at 1" and "last page"; :3 chips pulse.
- asked (parent Asked): :0 tile 22 takes two 2s; :1 a tile with one digit missing, struck. try1:0 pause, countdown 5.
- sol1-count (parent Which + Under100 grid): :0 tiles 10–19, leading 1s green; :1 gauge 0/15; :2 pages 1, 10, 11 → 1, 2, 4;
  :3 pages 12–19, +8 → 12; :4 pages 21, 31, 41 → 13, 14, 15 (gauge full).
- sol1-stop (parent Finish): :0 empty 1-stack, unlabelled next tiles sliding by (no page numbers yet); :1 the other stacks still hold stickers, none emptier than the 1-stack ("1 comes first in every place");
  :2 tile 51, its 1 flashes red; :3 lead-in; :4 REVEAL 50, C, chime.
- sol2 (new: table, rows = digits 0–9, columns units / tens / total, header "pages 1–49"): :1 4, 14, 24, 34, 44 → 5; :2 rows 1, 2, 3 → 5;
  :3 tens 10 each for 1–4 (10–19, 20–29, …); :4 5 + 10 = 15 on rows 1–4, "used up"; :5 row 0 → 4, rows 5–9 → 5; :6 tile 50 ✓, tile 51 ✗; :7 when to use.
- traps (parent cards): :0 A; :1 B; :2 D; :3 E.
- variant:0 stacks "×25"; :1 question. try2:0 pause.
- variant-answer (parent VarAnswer): :0 units 10 + tens 10; :1 20 used, 5 left; :2 page 100 → 21, 101 → 23, next tile UNLABELLED → 24;
  :3 next step unlabelled → 25, gauge full; :4 REVEAL 103; :5 other digits ≤ 21.
- recap:0 digit that runs out first; :1 stop just before the page that needs one more; :2 sign-off.

## Traps
- A 41: the page that uses the last 1; pages 42–50 have no 1.
- B 49: the page that uses the last 4 (1s, 2s, 3s, 4s all gone); page 50 needs only 5 and 0.
- D 51: the first page she cannot finish.
- E 59: no natural slip; pages 1–59 need sixteen 1s.

## Not on screen early
- 50 marked as answer before sol1-stop:4; "1 runs out" before sol1-count:0; 103 before variant-answer:4 (no labels for 102/103 on the steps).

## Thumb
Chip "AMC 8 Practice", hook "Running Out!", scrapbook page with "?" and equal sticker stacks "×15". No page number, no stack singled out.
