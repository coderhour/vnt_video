# 2026-12-24-lcm-three-times-gcf-18 (amc_practice_amc8_number_theory_template:c1-409)
**Answer:** 60, choice D (index 3); n = 6 or 54.
**Variant** (20, least common multiple = 4 × greatest common factor): 85 (n = 5 or 80).
**Parent:** 2026-12-14-lcm-six-times-gcf (TWIN: same rule, 30 → 18, 6 × → 3 ×, and the SUM is asked, not the count). Solution 2 is new (split blocks, not prime by prime).

**Prompt (verbatim):** The least common multiple of \(18\) and a positive integer \(n\) is \(3\) times their greatest common factor. What is the sum of all possible values of \(n\)?
**Choices:** A \(6\), B \(24\), C \(54\), D \(60\), E \(72\)

Colours: G violet #7b61ff, n green #0cc281, x and y amber. Fractions with \dfrac, one equation per row.
Off-scale rule: N/A (no measured figure). Number blocks before the pause: none with a value for n, only "?".

## Scenes (scene:line, lines from 0)
- intro:0 parent condition card without Lior's bubble: tiles `18` and green `?`, below `LCM = 3 × GCF`. No candidate values.
- question (parent layout): :0 name line, full prompt card and choice row appear; :1 mark 18 and n; :2 mark "least common multiple" and "3 times their greatest common factor";
  :3 mark "sum of all possible values"; :4 choice chips pulse A 6, B 24, C 54, D 60, E 72.
- asked (parent): :0 GCF row, :1 LCM row, :2 test row n = 9: GCF 9, LCM 18, 18 = 2 × 9, red "not 3 ×".
- try1:0 parent pause, countdown 5.
- sol1-rule (parent): :0 G = GCF(n, 18); :1 six factor chips 1, 2, 3, 6, 9, 18; :2 rule card GCF × LCM = n × 18, words first;
  :3 check rows 6 × 36 = 216 (GCF × LCM) and 12 × 18 = 216 (the two numbers).
- sol1-solve (parent): :0 LCM = 3 × G, G × 3 × G = n × 18; :1 3/18 = 1/6, n = (G × G)/6; :2 tag "G × G is a multiple of 6 = 2 × 3";
  :3 tag "2 and 3 are prime → G is a multiple of 6"; :4 chips 6 and 18 glow, 1, 2, 3, 9 fade.
- sol1-check (parent table, two rows only): :0 G 6, 36/6 = 6, GCF 6, LCM 18 = 3 × 6 ✓; :1 G 18, 324/6 = 54, GCF 18, LCM 54 = 3 × 18 ✓.
- sol1-reveal: :0 green chips 6 and 54, then `6 + 54 =`; :1 REVEAL 60, badge D, chime.
- sol2 (NEW: tiles [G][x] and [G][y]; also see the Blocks scene of 2026-11-19-lcm-gcf-squared): :0 18 = G × x, n = G × y; :1 chip "x and y share no factor bigger than 1";
  :2 LCM = G × x × y; :3 G × x × y = 3 × G, strike one G each side, boxed x × y = 3; :4 splits 1 × 3 and 3 × 1;
  :5 row x = 1, G = 18, y = 3, n = 18 × 3 = 54; :6 row x = 3, G = 18/3 = 6, y = 1, n = 6 × 1 = 6; :7 6 + 54 = 60 ✓; :8 parent's closing pill, "small number, few splits".
- traps (parent cards): :0 A 6, chips 6 and 54 with 54 greyed "left out"; :1 B 18 + 6 = 24, 18 tagged "given"; :2 C 54, 6 greyed "left out";
  :3 E 18 + 54 = 72, both tagged "LCM", beside it the n column 6 and 54.
- variant (parent card): :0 20 and n, LCM = 4 × GCF; :1 "sum of all n?". try2:0 pause.
- variant-answer (sol2 table): :0 20 = G × x, n = G × y, x × y = 4; :1 1 × 4, 2 × 2, 4 × 1; :2 2 × 2 struck, "share a 2";
  :3 x = 1, G = 20, y = 4, n = 80, LCM 80 = 4 × 20 ✓; :4 x = 4, G = 5, y = 1, n = 5, LCM 20 = 4 × 5 ✓; :5 the two n values glow, then 5 + 80 = ; :6 REVEAL 85, chime.
- recap: :0 tiles [GCF][partner] twice, "partner × partner from the clue"; :1 "list the splits, keep those sharing no factor bigger than 1"; :2 sign-off "Bye for now!", tile 18 flips to "your age".

## As built (differences)
- question: tiles sit under the choice row; the "?" tile turns to n when n is spoken. try1 shows question, choices and tiles.
- sol1-solve adds the step (G × 3 × G)/18 = n; the prime tags are four chips. sol1-check shows 6 × 6 = 36 and 18 × 18 = 324 under each fraction.
- sol1-reveal: 60 in the round badge, D turns green in the choice row.
- sol2: two views, blocks (lines 0-3), then a table of the two splits (lines 4-7).
- variant-answer: second row shows G = 5 with 20 ÷ 4 under it. recap:2: the 18 tile turns into "your age", then the sign-off at "Bye".

## Traps
- A 6: only the smaller n. C 54: only the bigger n.
- B 24: 18 + 6, adds the given number instead of 54.
- E 72: 18 + 54, the sum of the two LCMs.

## Not on screen early
- G, the product rule and any factor list before sol1-rule; 6 and 54 as values of n before sol1-check; `6 + 54` before sol1-reveal:0; 60 (outside the choices) and D before sol1-reveal:1.
- 80 and 5 as values of n before variant-answer:3 and :4; 85 before variant-answer:6.

## Thumb
Hook "Who's Next to 18?"; chip "AMC 8 Practice"; tiles `18` and a green `?`, below "LCM = 3 × GCF". Drop the parent's Lior hook. No 6, 54 or 60, no choice row.
