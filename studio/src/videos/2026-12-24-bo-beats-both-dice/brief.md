# Build brief: 2026-12-24-bo-beats-both-dice

Question `amc_practice_amc8_mock_test_template:c2-930` (difficulty 4). Answer **55/216**, choice B (index 1). Variant answer **7/32**.
Parent: TWIN of 2026-11-19-die-vs-larger-of-two (same maths; roles: parent Ann → Bo here, parent Ben → Ann here).

Prompt (verbatim): Ann rolls two fair six-sided dice, and Bo rolls one. What is the probability that Bo's number is greater than both of Ann's numbers?
Choices: A \(\frac{1}{6}\), B \(\frac{55}{216}\), C \(\frac{1}{3}\), D \(\frac{5}{12}\), E \(\frac{91}{216}\).

## Global rules
- `narration.json` + `verify.py` are the contract. Line numbers are 1-based per scene (`at()` is 0-indexed). 1920x1080, stage above y = 860.
- Badge "AMC 8-style · Level 4". Numbers >= 48 px, `\dfrac` always, one equation per row, rows end before x = 1880.
- Question card + choice row (A-E) up from question L1 and still visible in try1. Pause cards: `<Countdown seconds={5}>`.
- Success #21c45d for the answer, #ef4343 for traps, primary #0cc281, secondary #7b61ff. Chime at the END of each reveal line.
- No lengths or areas are asked, so there is no off-scale figure: dice are plain pip faces. try2 shows only the variant question.
## Reuse
Reuse the parent's Composition.tsx scene by scene. Swap every label: the lone green die is **Bo**, the two purple dice are **Ann**. Remove every "keeps the larger" bracket and caption: here he must beat both. Choice order is new: A 1/6, B 55/216, C 1/3, D 5/12, E 91/216.
## Not on screen before
- 55 before sol1-total L1; 55/216 (tick on B) before sol1-total L4. 14 and 7/32 not before variant-answer L2, L5.
## Scenes
- intro: parent intro without the bracket: one green die vs two purple, "?" between.
- question: new card + choices. L2 highlight "Ann · two dice", "Bo · one die". L3 highlight "both".
- asked (1 line): two green-vs-purple comparisons both need ">", an equal pair 4 vs 4 gets a cross "tie".
- sol1-key: L1 Bo's die steps 1-6. L2 empty grid (axes "Ann's 1st die", "Ann's 2nd die"), "6 × 6 = 36", one square = one pair. The parent's rule card (its L2) is dropped.
- sol1-grids: same as the parent (L1 rows/columns 1-3, L2 3 × 3 = 9, L3 0 and 1, L4 4 and 16, L5 25), Bo's label.
- sol1-total: L1 "0 + 1 + 4 + 9 + 16 + 25 = 55". L2 six grids. L3 "6 × 36 = 216". L4 reveal 55/216, choice B. The parent's "one time in four" chip is dropped.
- sol2-three / sol2-distinct / sol2-match: as the parent; crown over Bo's die; "120 ÷ 3 = 40" on sol2-distinct L2.
- traps: A L1 `1/6` one lone die showing 6, L2 Ann's dice faded. C L3 `1/3` three equal crowns, L4 dice 5, 5, 2 tie on top, no crown. D L5-L6 = the parent's B card (0+1+2+3+4+5 = 15, `15/36`). E L7-L8 = the parent's C card (1+4+9+16+25+36 = 91).
- variant: one green, two purple FOUR-sided dice (triangles with numerals 1-4).
- variant-answer: L1 Bo 1, 2, 3, 4 over "numbers below" 0, 1, 2, 3. L2 four 4x4 grids with top-left squares 0, 1, 4, 9, "0 + 1 + 4 + 9 = 14". L3 "4 × 16 = 64". L4 `14/64`, ÷ 2. L5 7/32.
- recap: the parent's two cards, L3 `<SignOff text="One die against two!">`.
## Thumb
Hook "Bo vs Two" (Two in red). Green die 4, purple dice 2 and 5, no bracket, no fraction.
