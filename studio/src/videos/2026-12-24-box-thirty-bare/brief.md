# 2026-12-24-box-thirty-bare (amc_practice_amc8_mixed_template:c1-918)
**Answer:** 62, choice C (index 2). Box 4 × 5 × 7, hidden block 2 × 3 × 5. **Variant** (42 bare, 48 two-face): 82 (box 4 × 5 × 9, block 2 × 3 × 7).

**Prompt (verbatim):** A box of unit cubes, with every edge at least \(3\) cubes long, is painted on all six faces and taken apart. Exactly \(30\) cubes have no paint, and exactly \(40\) cubes have paint on exactly two faces. How many cubes have paint on exactly one face?
**Choices:** A 40, B 52, C 62, D 68, E 74

**Parent:** 2026-11-16-painted-box-36 (TWIN). Reuse its isometric box, peel animation, net, face tiles and trap cards. All sizes and counts change;
the box has three different sides, so the net has three PAIRS of faces (parent: 2 squares + 4 rectangles).
**Colours (as parent):** paint and one-face cubes green #0cc281, hidden block violet #7b61ff, edge (two-face) cubes amber #f5a524, corners darker
amber, traps red, bare cubes light grey.
**Figure before the pause:** smooth painted box, no cube grid, no side lengths, width : depth : height = 6 : 5.6 : 5 (nothing like 4 : 5 : 7 in
any order, asserted in verify.py), a `?` on each side.

## Scenes (scene:line, lines from 0)
- intro:0 frame 0: smooth green box, badge "30 bare" with a few loose grey cubes, one cube with a single green face and "how many?".
- question:0 name line; :1 question card, "at least 3" marked; :2 paint sweeps over the box, then it loosens; :3 badges "0 faces: 30",
  "2 faces: 40"; :4 badge "1 face: ?"; choice row A–E is up from question:1, each chip pulses at :5.
- asked:0 parent asked line 2: three cube icons, 1, 2, 3 painted faces; the "1" icon ringed. try1:0 pause card + Countdown 5.
- find:0 two clue cards, 30 and 40; :1 peel as parent find line 1, violet block inside (smooth, no grid, sides a, b, c);
  :2 a × b × c = 30; :3 the box's 12 edges light amber, the 8 corners stay dark; :4 one edge: corners struck off, the rest matches side a of the
  block below it; :5 the box's 4 edges parallel to a pulse, then b, then c: 4 × (a + b + c) = 40; :6 40 ÷ 4 = 10, a + b + c = 10.
- list:0 smooth violet block with sides a, b, c, then at "list" the table "a, b, c | × = 30 | sum"; :1 1, 1, 30 → 32 and 1, 2, 15 → 18; :2 1, 3, 10 → 14 and 1, 5, 6 → 12, red; :3 2, 3, 5 → 10, green;
  :4 block becomes a real 2 × 3 × 5 cube grid, box around it 4 × 5 × 7.
- sol1:0 net: two each of 4 × 5, 4 × 7, 5 × 7; :1 border cells grey, middle cells green on one face; :2 middles 2 × 3, 2 × 5, 3 × 5;
  :3 6, 10, 15 with "× 2" badges; :4 6 + 10 + 15 = 31; :5 2 × 31 = 62, reveal 62, C, chime.
- sol2:0 grid box; :1 4 × 5 × 7 = 140; :2 140 − 30 = 110, block fades; :3 110 − 40 = 70, amber edges fade; :4 70 − 8 = 62, corners fade, only
  green middles left; :5 chip "all other groups known".
- traps:0 card A; :1 six face middles in pairs: 6 6, 10 10, 15 15; :2 card B: 6 + 6 + 10 + 15 + 15 = 52, one 10 missing;
  :3 card D: 6 + 6 + 6 + 10 + 10 + 15 + 15 = 68, extra 6 red; :4 card E: four 6s + 10 + 10 + 15 + 15 = 74, two extra 6s red; :5 three pairs, each ticked.
- variant:0 the smooth box again (same off-scale box, `?` sides); :1 badges 42, 48, "1 face: ?". try2:0 pause card + Countdown 5.
- variant-answer:0 a × b × c = 42, then 48 ÷ 4 = 12 = a + b + c; :1 2, 3, 7 → 12 green, 1, 6, 7 → 14 red; :2 middles 6, 14, 21;
  :3 6 + 14 + 21 = 41, "× 2"; :4 reveal 82, chime.
- recap:0–1 parent recap lines 0–1 (peel, trim); :2 SignOff "Bye for now!"

## Traps
- A 40 (bank note): the given two-face count.
- B 52: one 2 × 5 middle left out (five faces).
- D 68: a third 2 × 3 middle (seven faces).
- E 74: four 2 × 3 middles (eight faces).

## Not on screen before
- Block 2, 3, 5 as the match: before list:3 (the failing triples show from list:1). Any cube grid or side length: before list:4. Clue formula 4 × (a + b + c): before find:5.
- 4 × 5 × 7: before list:4. 31 before sol1:4. 62 as a result (also 2 × 31): before sol1:5.
- 2, 3, 7 before variant-answer:1; 41 before :3; 82 (and 2 × 41) before :4.

## Thumb
Chip "AMC 8 Practice", hook "Only one face?" ("face?" red). Figure: the smooth green box with one corner lifted off and loose cubes. No side
lengths, no hidden block, no choices, no 62.
