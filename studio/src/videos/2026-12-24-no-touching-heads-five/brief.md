# 2026-12-24-no-touching-heads-five (amc_practice_amc8_mixed_template:c1-526)
**Answer:** 13/32, choice D (index 3). **Variant** (6 flips, never three heads in a row): 11/16.
**Parent:** 2026-11-18-coin-no-two-heads (7 flips, 17/64) (TWIN). Siblings: 2026-12-24-five-flips-heads-apart (same question), 2026-12-24-kai-six-flips, 2026-12-24-six-flips-heads-apart (6 flips).

**Prompt (verbatim):** A fair coin is flipped \(5\) times. What is the probability that two heads never come up in a row?
**Choices:** A \(\frac{5}{16}\), B \(\frac{11}{32}\), C \(\frac{3}{8}\), D \(\frac{13}{32}\), E \(\frac{1}{2}\)

Use the parent's coins (`coin.tsx`, `parts.tsx`) and scenes with the changes below. Nothing is drawn to scale.

## Scenes (scene:line, lines from 0)
- intro:0 five coins in a row, two H coins try to touch and spring apart; not the parent's carnival booth; no count.
- question (parent): 5 coins; :0 "5 times"; :1 "two heads never in a row" and this question's choices; :2 name line.
- asked (parent): :0 2⁵ = 32; :1 an HH pair marked red. try1:0 pause, countdown 5.
- sol1-small (parent): :0 1 flip: H, T → 2; :1 2 flips, HH crossed → 3; :2 3 flips, HHH, HHT, THH crossed → 5.
- sol1-ends (parent, same lines): :0 2, 3, 5; :1 "… T"; :2 "… T H"; :3 HTT, THT, TTT, then HTH, TTH; :4 3 + 2 = 5.
- sol1-build (parent table, stops at 5 flips): :0 3 + 5 = 8, then 5 + 8 with "?"; :1 13; :2 "13 good lists" beside "32 lists", NOT yet written as a fraction; :3 REVEAL choice D, chime.
- sol2 (parent gaps picture, 5 flips): :0 columns by heads; :1 tails with gap marks; :2 TTTTT → 1, 4 tails with 5 gaps → 5;
  :3 3 tails with 4 gaps, 4 × 3 ÷ 2 = 6; :4 _T_T_ all filled, HTHTH → 1; :5 4 heads, 1 tail, 2 gaps ✗, HHHHH ✗; :6 1 + 5 + 6 + 1 = 13 ✓.
- traps (one card per choice; the parent's trap cards don't apply): :0–:1 C, TTTTT missing from the list, then added;
  :2 E, 8 × 2 = 16; :3 the three lists HTTH, THTH, TTTH + another H crossed, 16 − 3 = 13; :4–:5 B, HTTTH and HTHTH greyed (13 − 2 = 11), then HTTTH checked;
  :6 A, 10/32, HHTTT and HTHTT both "2 heads".
- variant: :0 six coins; :1 "never HHH". try2:0 pause.
- variant-answer (parent's variant table, one more column): :0 endings T, TH, THH; :1 three arrows; :2 2, 4, 7; :3 13, 24; :4 7 + 13 + 24 = 44;
  :5 2⁶ = 64, 44/64, ÷ 4; :6 REVEAL 11/16.
- recap (parent, same lines).

## Traps
- A 5/16: exactly two heads, touching or not (10 of 32).
- B 11/32: heads at both ends also banned (two good lists lost).
- C 3/8: the all-tails list forgotten (bank note).
- E 1/2: the 8 four-flip lists doubled; 3 of them end in heads.

## Not on screen early
- 2, 3, 5 before sol1-small; 13 before sol1-build:1; 13/32 (as a fraction or marked right) before sol1-build:3.
- 24 before variant-answer:3; 44 before :4; 11/16 before :6. The variant table's own 13 must not get the answer highlight.

## Thumb
Hook "Keep Them Apart!", two H coins pushed apart by a spring, chip "AMC 8 Practice". Not the parent's figure, no list, no count.

## Built (differences)
- Scenes follow the plan; all reveals keyed to words.json (wt/sq helpers throw on a missing phrase). Intro: spring pushes two H coins apart. Trap C shows the 13 lists with TTTTT added; trap A shows 10/32 = 5/16. Variant answer shows 2^6 = 64 and 44/64 = 44÷4 / 64÷4 = 11/16 (Badge, not Answer). Caption for "two to the fifth" overridden to "2 to the 5th".
- Review changes: `asked` has the choices left and the coins right; trap E keeps 8 × 2 = 16 on screen beside 16 − 3 = 13; trap A shows where 10 comes from (5 × 4 ÷ 2 = 10); the variant chain (44) stays until "forty-four over sixty-four".
