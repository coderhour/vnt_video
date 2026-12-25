# 2026-12-24-eve-right-behind-ana (amc_practice_amc8_mock_test_template:c2-794)
**Answer:** 15, choice C (index 2). **Variant** (Lia, Max, Noa, Oz, Pam; Max right behind Lia; Lia and Noa ahead of Oz): 8.

**Prompt (verbatim):** Six kids, Ana, Ben, Cal, Dan, Eve and Fay, line up in a row. Ana is somewhere ahead of Ben, and Ben is somewhere ahead of Cal. Dan is somewhere ahead of Cal. Eve is right behind Ana. How many orders are possible?
**Choices:** A 10, B 12, C 15, D 20, E 30

**Parent:** 2026-11-18-six-kids-not-next (NEAR: only its glued block is useful; this block does NOT flip).

## Stage (no lengths anywhere, so no off-scale figure is needed)
- Row of grey rounded spots 180 x 180, 24 px apart, centred, top y 420; left edge x = 258 + 204i (7 spots), 360 + 204i (6), 462 + 204i (5), 564 + 204i (4).
  "First" / left is the LEFT end; the FRONT of the line, marked by a "front" flag; "ahead" = further left, "behind" = further right.
- Named kids are coloured name tokens: Ana and Eve green #0cc281, Ben violet #7b61ff, Cal orange, Dan blue, Fay slate. The rest are slate. Never a bare letter A to E as a token (those are answer letters).
- Equation rows KaTeX, 56 px or more, one idea per row. Bad = red #ef4343 ring and cross. Correct = green #21c45d. Variant accents purple.
- Block = Ana then Eve (Ana on the left) in one outline, 384 wide, moves as one. Gaps = dashed carets between and beside pieces. Clue chips: "Ana ... Ben", "Ben ... Cal", "Dan ... Cal", "Ana Eve" (touching).

## Not on screen before
- 15 or a lit C: sol1-fay:3 (the unlit choice row is fine). The block outline: sol1-glue:0. "Cal last of the four": sol1-glue:2. 8: variant-answer:3.
- intro and question must not show a line that already fits every clue: tokens stand in a loose group.

## Scenes (scene:line, lines from 0)
- intro:0 six tokens in a loose group, four blank clue cards, one empty row.
- question:0 names light in turn; :1 chips 1 and 2; :2 chips 3 and 4; :3 choices light in order; :4 name line, nothing new.
- asked:0 two tokens with a gap that opens and closes; :1 Ana and Eve touching, tick, a token between, cross; :2 Fay with a "no clue" tag. try1:0 pause card.
- sol1-glue:0 block closes; :1 Fay steps aside, four pieces; :2 arrows block to Ben, Ben to Cal, Dan to Cal; Cal slides to the back.
- sol1-dan:0 row block, Ben, Cal with Dan above; :1 Dan drops in the 3 places in turn, each saved as a small row: Dan block Ben Cal / block Dan Ben Cal / block Ben Dan Cal; :2 "3 orders".
- sol1-fay:0 five gap carets on the first row; :1 no caret between Ana and Eve, Fay visits all five; :2 row 3 x 5; :3 reveal "15 orders", badge C.
- sol2:0 block kept, other clue chips greyed; :1 five pieces; :2 = 120; :3 four equal bars "last: block / Ben / Cal / Dan"; :4 Cal's bar kept, 120 / 4 = 30; :5 block and Ben swap, tick turns to cross; :6 swap back, 30 / 2 = 15, tick; :7 tip card.
- traps:0 B card, Cal pinned at the very back; :1 gap behind Cal crossed, 3 x 4 = 12, then Fay steps behind Cal, tick; :2 D card, Dan behind Cal; :3 4 x 5 = 20, cross on Dan; :4 A card, one of the three small rows missing, 2 x 5 = 10; :5 E card, block flips to Eve Ana, cross, 2 x 15 = 30.
- variant:0 five new tokens, chip "Lia Max" touching; :1 chips "Lia ... Oz", "Noa ... Oz", Pam "no clue". try2:0 pause card.
- variant-answer:0 block Lia Max, Pam aside; :1 rows block Noa Oz / Noa block Oz, "2 orders"; :2 four carets, 2 x 4; :3 reveal "8 orders".
- recap:0 block closes; :1 Fay drops in at the end; :2 SignOff "Keep exploring!".

## Traps
- A 10: missed one of Dan's three places, 2 x 5.
- B 12: Cal forced last in the whole line, 3 x 4.
- D 20: Dan's clue dropped, 4 x 5.
- E 30: block allowed to flip, 15 x 2.

**Thumb:** chip "AMC 8 Practice", hook "Who's behind Ana?" ("Ana" red), Ana at the front of an empty dashed line, the other five in a loose group with a question mark. No block outline, no numbers.
