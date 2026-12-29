# 2026-12-24-four-question-quiz-points (amc_practice_amc8_counting_template:c1-605)
**Answer:** 44, choice C (index 2). **Variant** (3 questions, 8 points, still 1 to 4 each): 12.
**Nearest:** 2026-12-22-multiples-tag-along (unrelated, NEAR; only stock lines reused).

**Prompt (verbatim):** A quiz has \(4\) questions worth \(10\) points in total. Each question is worth a whole number of points from \(1\) to \(4\). In how many ways can the points be set?
**Choices:** A 20, B 40, C 44, D 68, E 84

Visual: a quiz sheet with four rows Q1–Q4, each with a points box; points = violet dots, dividers = green bars.

## Scenes (scene:line, lines from 0)
- intro:0 quiz sheet, four "?" boxes, "10 points".
- question: :0 card + choices + sheet from the scene's first frame; :1 mark "4 questions", "10 points in total"; :2 mark "from 1 to 4"; :3 mark the ask; :4 chips pulse.
- asked (card + choices stay): :0 two rows of boxes 4, 3, 2, 1 and 1, 2, 3, 4, "different"; :1 boxes 0 and 5 struck. try1:0 pause, countdown 5.
- sol1-list (table: number of 4s / pattern): :1 4 + 4 + 4 = 12 ✗; :2 two 4s → 4 4 1 1; :3 one 4 → 4 3 2 1 and 4 2 2 2; :4 no 4s: 3 3 3 3 = 12, "− 2";
  :5 3 3 3 1 and 3 3 2 2.
- sol1-orders (the five patterns relisted in spoken order, an "orders" column, working on the right): :1 4 × 3 ÷ 2 = 6; :2 Q1 + Q2 = Q2 + Q1; :3 6; :4 4 and 4; :5 4 × 3 × 2 × 1 = 24;
  :6 6 + 6 + 4 + 4 + 24 = ?; :7 REVEAL 44, C, chime.
- sol2: :0 one dot in each box, 6 left, "at most 3 more"; :1 a line of 6 dots and 3 bars, four shares; :2 9 spots, 9 × 8 × 7 = 504; :3 504 ÷ 6 = 84;
  :4 four dots locked onto one question, 2 left; :5 2 dots + 3 bars, 5 spots, 10 ways, 4 × 10 = 40; :6 "84 so far, 40 to remove", 4 + 4 = 8 > 6, 84 − 40 = 44 ✓; :7 when to use.
- traps: :0 E; :1 D 84 − 4 × 4 = 68; :2 B 44 − 4 = 40; :3 A 44 − 24 = 20.
- variant:0 sheet with three rows, 8 points; :1 1 to 4 each. try2:0 pause.
- variant-answer: :0 4 + 4 + 0 ✗; :1 4 3 1 and 4 2 2; :2 3 + 3 + 3 = 9, "− 1" → 3 3 2; :3 6, 3, 3, then 6 + 3 + 3 = ?; :4 REVEAL 12.
- recap:0 patterns, then orders; :1 share, then remove; :2 sign-off.

## Traps
- A 20: the pattern 4, 3, 2, 1 (24 orders) missed.
- B 40: a pattern with 4 orders missed (4, 2, 2, 2 or 3, 3, 3, 1).
- D 68: 4 cases per question removed instead of 10 (the two leftover points kept together): 84 − 16.
- E 84: the top limit of 4 forgotten (bank note).

## Not on screen early
- Any pattern list or count before sol1-list; 44 as answer before sol1-orders:7; 12 as the variant answer before variant-answer:4.

## Thumb
Chip "AMC 8 Practice", hook "Fill the Boxes!", a quiz sheet with four "?" boxes and "= 10". No filled boxes, no count.
