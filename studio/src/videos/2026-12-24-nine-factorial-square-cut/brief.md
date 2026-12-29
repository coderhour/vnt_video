# 2026-12-24-nine-factorial-square-cut (amc_practice_amc8_number_theory_template:c1-266)
**Answer:** 70, choice C (index 2). **Variant** (11!/n a square): 77.
**Parent:** NEAR; layout ideas from 2026-11-16-square-divisors-9-factorial (sol1-primes: factor tiles split into prime balls). Sibling: 2026-12-24-eight-factorial-cube-cut (cube instead of square).

**Prompt (verbatim):** The number \(9!\) is \(1 \cdot 2 \cdot 3 \cdots 9\). What is the smallest positive integer \(n\) such that \(\frac{9!}{n}\) is a perfect square?
**Choices:** A \(14\), B \(35\), C \(70\), D \(105\), E \(210\)

Prime balls: 2 blue, 3 violet, 5 orange, 7 green, 11 grey. Use \dfrac. No geometric figure, so nothing has a scale.

## Scenes (scene:line, lines from 0)
- intro:0 "9!" ÷ "?" → a square icon.
- question: :0 "9!"; :1 tiles 1 to 9 joined by ×; :2 prompt card with 9!/n; :3 choice row; :4 name line.
- asked: :0 9 = 3 × 3, 400 = 20 × 20; :1 9!/n → "square", n → "smallest". try1: countdown 5.
- sol1-primes: tiles 1 to 9. :1 blue balls drop from 2, 4, 6, 8 (1, 2, 1, 3); :2 1 + 2 + 1 + 3 = 7; :3 violet from 3, 6, 9 (1, 1, 2), total 4; :4 one 5, one 7.
- sol1-even: as the 9! parent scene of the same name: :0 6 × 6 = (2 × 3) × (2 × 3); :1 counts 2 and 2; :2 two equal halves.
- sol1-cut: rows of balls set in pairs. :0 one 2 has no partner and slides out to the n tray; :1 3s are two pairs ✓; :2 5 and 7 slide out;
  :3 n = 2 × 5 × 7; :4 REVEAL 70, choice C, chime; :5 "every odd count loses at least one".
- sol2: tiles 1 to 9 again. :1 squares 1, 4, 9 turn green, 2 and 8 join: 16; :2 3 and 6 join: 18 = 9 × 2, the 2 pops out; :3 5 and 7 are left alone;
  :4 2 × 5 × 7 = 70 ✓; :5 4 × 9 × 16 × 9 = 72 × 72; :6 sign card "small factors".
- traps: one card per choice, showing what is left of 9!. :0 A 2⁶ × 3⁴ × 5; :1 B 2⁷ × 3⁴; :2 D 2⁷ × 3³; :3 E 2⁶ × 3³; :4 "odd count? take one out".
- variant: tiles 1 to 11, 11!/n. try2: countdown 5.
- variant-answer: :0 tile 10 gives a 2 and a 5, tile 11 a grey ball; :1 2⁸ × 3⁴ × 5² × 7 × 11; :2 the 5s pair up, 7 and 11 slide out; :3 7 × 11; :4 REVEAL 77.
- recap: :0 pairs of balls; :1 the balls without a partner leave; :2 sign-off.

## Traps
- A 14: forgets the 5.
- B 35: forgets the 2; seven 2s are left.
- D 105: forgets the 2 and takes out a 3; seven 2s and three 3s are left.
- E 210: takes out a 3 too many; three 3s are left.

## Not on screen early
- 70 before sol1-cut:4 (in :3 write 2 × 5 × 7). 72 × 72 before sol2:5. No prime counts before sol1-primes.
- 77 before variant-answer:4 (in :3 write 7 × 11).

## Thumb
Hook "What has to go?". Figure: tiles 1 to 9 scattered around an empty square frame with "?". No prime balls, 70, 72 or any choice.


## As built
- All scenes keyed to words.json (wf/sq helpers throw if a phrase is missing). Question card and choices are up from question frame ~30; asked and try1 show the prompt + choices.
- sol1-even: 6 × 6 = (2·3) × (2·3), balls regroup by prime, then back into two green halves. sol1-cut: pairs ringed (blue 2s, green 3s ✓), the odd 2, the 5 and the 7 slide into the n tray.
- sol2: pair cards 2 × 8 = 16 and 3 × 6 = 18 = 9 × 2, spares row 2, 5, 7. Traps cards use "left of 9!". Thumb hook "What has to go?".
