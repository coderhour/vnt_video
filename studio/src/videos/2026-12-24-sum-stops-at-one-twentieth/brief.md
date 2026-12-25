# Build brief: 2026-12-24-sum-stops-at-one-twentieth
AMC 8-style, question `amc_practice_amc8_arithmetic_template:c1-047` (Level 4). Answer **19** (choice C, index 2). Variant answer **17**.
Nearest by wording `2026-12-14-doubling-days-googol` (NEAR, different maths: nothing to reuse). Look: the domino cancel in `2026-11-12-telescoping` (proof2).
Prompt (verbatim): "For which whole number \(n\) is \(\frac{1}{10 \times 11} + \frac{1}{11 \times 12} + \cdots + \frac{1}{n(n+1)} = \frac{1}{20}\)?"
Choices A-E: 10, 18, 19, 20, 21. The bank has no figure. Line numbers below are 1-based inside each scene.

## Must not be on screen early
- No split (1/10 - 1/11), no cancelling, no number of fractions before sol1-split L1.
- "n = 19", a tick on C, or a last bottom "19 x 20" before sol1-solve L5. "n + 1 = 20" from sol1-solve L3.
- Variant: 17, 18 or "17 x 18" before variant-answer; "n = 17" on its L4 only.
- No bar or number line drawn to scale before the pause: a chain of fraction cards of equal size only.

## Scenes
- intro: chain of cards 1/(10x11), 1/(11x12), 1/(12x13), "...", "?" sliding toward a sign "= 1/20". The last card is a question mark.
- question: full prompt card; L3 pulses the last term 1/(n(n+1)); L4 pulses "= 1/20"; L5 choice row.
- asked: L1 underline the pairs 10x11, 11x12, 12x13 as spoken. L2 the last card opens to "n x (n + 1)", n ringed green.
- try1: countdown 5 s, question still visible.
- sol1-split: L2 1/10 - 1/11 = 11/110 - 10/110; L3 = 1/110 = 1/(10x11), linked to the first card; L4 brackets "1 apart" under 10,11 and 11,12.
- sol1-cancel: each card turns into a domino (green plus piece, violet minus piece). L1 row 1/10 -1/11 +1/11 -1/12 +1/12 -1/13 ... +1/n -1/(n+1).
  L2 -1/11 and +1/11 snap together and fade, then the 1/12 pair. L3 the rest fades in a wave; two ends stay. L4 "sum = 1/10 - 1/(n+1)".
- sol1-solve: L1 2/20 - 1/(n+1) = 1/20; L2 "2/20 - ? = 1/20", ? fills with 1/20; L3 n + 1 = 20; L4 last bottom "n x (n+1)" with 20 dropping into the
  bigger slot; L5 19 drops into the smaller slot, tick on C, chime at the end of the line.
- sol2: table, columns "fractions | total": 1 | 1/110 (L2); 2 | 1/110 + 1/132 = 1/60 = 2/120 (L3); 3 | 3/130 (L4). L5 colour the tops green, the bottoms
  100 + 10 + 10 + 10 violet. L6 1/10 - 1/13 = 13/130 - 10/130 = 3/130. L7 row 10 | 1/10 - 1/20 = 20/200 - 10/200 = 10/200 = 1/20. L8 the rows climb as an arrow "bigger each time".
  L9 list 10, 11, ..., 19 numbered 1st, 2nd, ..., 10th.
- traps (red cards): A 10 = the number of fractions. B 18: total 9/190, less than 9/180 = 1/20 (show both). D 20 = n + 1, the bigger number in 19 x 20.
  E 21 = 20 + 1 instead of 20 - 1.
- variant: card 1/(6x7) + 1/(7x8) + ... + 1/(n(n+1)) = 1/9. try2: same card with the countdown.
- variant-answer: L1 1/6 - 1/(n+1) = 1/9; L2 3/18 - ? = 2/18; L3 ? = 1/18, n + 1 = 18; L4 n = 17 with a chime.
- recap: the domino row collapses once more to first - last; L3 "n or n + 1?" with n ringed; sign-off text "Keep exploring!".

## Thumb
Hook "Stop where?" (last word red). Figure: cards 1/(10x11) + 1/(11x12) + ... + [?] = 1/20. No split pieces, no 19, no 20 except inside 1/20.
