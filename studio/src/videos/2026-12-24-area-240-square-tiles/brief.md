# 2026-12-24-area-240-square-tiles (amc_practice_amc8_number_theory_template:c1-329)
**Answer:** 4, choice D (index 3): 2 by 120, 6 by 40, 8 by 30, 10 by 24.
**Variant** (area 324, largest tile side 3): 2 rectangles (3 by 108 and 12 by 27).
**Parent:** 2026-11-18-product-3600-gcf-30 (TWIN: greatest common factor 30 → 2, product 3600 → area 240, ordered pairs → rectangles, so NO flips are counted).

**Prompt (verbatim):** How many rectangles with whole-number sides and area \(240\) square cm can be covered exactly by square tiles of side \(2\) cm, but not by any larger square tiles with whole-number sides? An \(a\) by \(b\) rectangle and a \(b\) by \(a\) rectangle count as the same.
**Choices:** A \(1\), B \(2\), C \(3\), D \(4\), E \(6\)

Colours: tile / common factor green #0cc281, partners x and y violet #7b61ff, crossed out red #ef4343.
**Floors before the pause are generic and OFF-scale:** a rectangle about 640 × 480 px with "?" on both sides, tile edges only at two corners and faded, so nobody can count rows or columns.
Its shape, 4 to 3, is far from every whole-number floor of area 240 with even sides (60 : 1, 15 : 1, 20 : 3, 15 : 4, 12 : 5, 5 : 3). In Solution 1 the six rectangles are cards with numbers, not drawn to scale ("not to scale" tag).

## Scenes (scene:line, lines from 0)
- intro:0 NEW generic floor; small green tiles slide into one corner ✓, a bigger red tile sticks out over the edge ✗. No numbers.
- question (parent card): :0 name line, full card and choices; :1 mark "whole-number sides", "area 240 square cm"; :2 mark "side 2 cm", "not by any larger"; :3 mark "a by b = b by a", a card turns sideways;
  :4 choice chips pulse.
- asked: :0 generic floor, tile edges line up along both sides, "tile side goes into both sides"; :1 chips "2 goes into both ✓", "nothing bigger ✓". No "greatest common factor" yet.
- try1:0 parent pause, countdown 5.
- sol1-list (parent list, six cards): :0 chip "greatest common factor of the sides = 2"; :1 "both sides even", short sides 2, 4, 6, …; :2 stop sign at 16, 16 × 16 = 256 > 240; :3 cards 2 × 120, 4 × 60, 6 × 40;
  :4 cards 8 × 30, 10 × 24, 12 × 20; 14 greyed "240 ÷ 14 not whole". No count label.
- sol1-check (parent card checks): :0 2 × 120 ✓; :1 4 × 60, tag "4 fits both", strike the card; :2 6 × 40, 3 and 6 ✗ into 40, card ✓; :3 8 × 30, 4 and 8 ✗ into 30, ✓;
  :4 10 × 24, 5 and 10 ✗ into 24, ✓; :5 12 × 20, "4 fits both", strike; :6 the kept cards glow, no number; :7 REVEAL 4, badge D, chime.
- sol2-split (parent [30][x] blocks as [2][x] and [2][y]): :0 both sides; :1 2 × 2 × x × y = 240, 4 × x × y = 240, x × y = 60; :2 chip "x and y share no factor bigger than 1";
  :3 a 3 in both, 2 × 3 = 6, "side 6 tiles fit" ✗.
- sol2-pairs (chunks NEW): :0 60 = 2 × 2 × 3 × 5, the two 2s fuse into 4; :1 chunks 4, 3, 5 above two bins x and y; :2 2 × 2 × 2 = 8; :3 a card swaps x and y, "same rectangle", 8 ÷ 2 = 4;
  :4 1 × 60, 3 × 20, 4 × 15, 5 × 12, each linked to its card (2 × 120, 6 × 40, 8 × 30, 10 × 24); :5 pill "huge area".
- traps (parent red cards): :0 A, cards 2 × 120 ✓, 4 × 60 ✗ "stopped here", 6 × 40 ✓; :1 B, cards 6 × 40, 8 × 30, 10 × 24 all ✓, "already 3"; :2 C, 2 × 120 struck wrongly;
  :3 a long strip broken with "…", "1 row of 60 tiles"; strike removed; :4 E, all six cards, then 4 × 60 and 12 × 20 with "side 4 fits" ✗; :5 parent habit card with 4 × 60 as the example.
- variant (parent card): :0 area 324 square cm, largest tile side 3 cm; :1 "whole-number sides, sideways isn't new, how many?". try2:0 pause.
- variant-answer: :0 [3][x], [3][y], 9 × x × y = 324, x × y = 36; :1 splits 1 × 36, 2 × 18, 3 × 12, 4 × 9, 6 × 6; :2 strike 2 × 18, 3 × 12, 6 × 6 with the shared 2, 3, 6;
  :3 1 × 36 → 3 by 108, 4 × 9 → 12 by 27; :4 both cards glow; :5 REVEAL 2, chime.
- recap: :0 blocks [factor][partner] on both sides; :1 parent chip; :2 sign-off "Happy tiling!".

## Traps
- A 1: stops at the first failure (4 by 60) with one rectangle kept.
- B 2: no natural slip; three rectangles that pass already beat it.
- C 3: drops the thin 2 by 120.
- E 6: keeps all six rectangles with even sides.

## Not on screen early
- "Greatest common factor" before sol1-list:0; any side length or factor pair of 240 before sol1-list; a count of the kept cards or 4 as a count before sol1-check:7 (4 as a side is fine).
- 36 and any side of the 324 floors before variant-answer; the count 2 before variant-answer:5.

## Thumb
Hook "Which Floor Fits?"; chip "AMC 8 Practice"; the generic "?" by "?" floor, "area 240", one green tile "2 cm" ✓ and a bigger red tile ✗. Drop the parent's 60 × 60 card. No pair, no count.

## As built (where it differs from the plan above)
- question / asked / try1 share one layout: card and choices left, "?" floor right (8 x 6 drawn tiles, off-scale, asserted in `verify.py`). Ring at 76 % under the floor.
- sol1-list: a "short side" row (2, 4, 6 … 14 no, 16 stop) stays under the six cards. sol1-check: the row under the cards tests each bigger tile side; kept cards say "largest tile: 2", crossed ones "side 4 fits".
- sol2-pairs: no bins; each chunk 4, 3, 5 has "x or y" and a 2 under it, then 2 x 2 x 2 = 8. "8 / 2 = 4" stays up beside the four pairs.
- traps: one row per wrong choice, all four stay on screen (earlier rows fade to half) until the habit card.
- Captions use no-break spaces inside "12 x 20" / "8 by 30".
