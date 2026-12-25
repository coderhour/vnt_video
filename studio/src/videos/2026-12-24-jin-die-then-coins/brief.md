# Build brief: 2026-12-24-jin-die-then-coins
AMC 8-style, Level 4 of 5, question `amc_practice_amc8_mixed_template:c1-537`. Answer **21/128 (D, index 3)**. Variant answer **15/64 (spinner 1 to 4 in place of the die)**.
Parent: 2026-11-19-ana-ben-die-race (NEAR: only the die is shared; nothing to adapt). The bank has no figure.
Title: Die First, Then Coins: All Heads? | AMC 8 Probability
Prompt (verbatim): "Jin rolls a fair six-sided die and then flips that many fair coins. For example, if he rolls a \(3\), he flips \(3\) coins. What is the probability that all the coins he flips land heads?"
Choices: A \(\frac{1}{64}\), B \(\frac{7}{64}\), C \(\frac{1}{8}\), D \(\frac{21}{128}\), E \(\frac{1}{6}\)

## Global rules
- `narration.json` and `verify.py` are the contract. Line numbers (L1...) are 1-based within each scene; `at()` is 0-indexed.
  Fractions are captioned as "1/3" through the `captions` map: if you reword a line, update its key.
- Shown == said: a number appears with the line that says it, not earlier. Numbers >= 48 px, KaTeX rows >= 56 px, `\dfrac`, one step per row.
- Prompt card and choice row (A-E, order above) on screen from question L1 and still there on try1. try1/try2: PauseCard + 5 s countdown.
- Chime at the END of each reveal line. Traps in red `#ef4343`, struck when explained; the right choice in green `#21c45d`.
## Must not be on screen early
- Before the pause: no 1/2, 1/4 ... list, no 63, no 384, no split into cases. 21/128 as a result first at sol1 L9.
- 15/16 and 15/64 only from variant-answer on; 15/64 first at L5. The variant card has no choices.
- No lengths in this problem. The shaded bar appears only after the pause.
## Look
Die: white with violet pips. Coins: gold circles, "H" green rim, "T" grey. KaTeX for all fractions.
## Scenes
- intro: frame 0 a die in mid-roll over an empty row of six coin outlines; two or three coins drop in, faces hidden ("?").
- question: die and coins at left, card right. L2 die rolls, coins follow; L3 die shows 3 and exactly 3 coins flip; L4 three H coins; L5 pulse the choices.
- asked: L1 two rows: die 1 with 1 coin, die 6 with 6 coins, all H. L2 all six die faces in a column, "all count".
- sol1: six rows (die face, that many H coins, chance). L1 tag `1/6` on each die face. L2 row 1 `1/2`. L3 row 2 `1/2 x 1/2 = 1/4`. L4 rows 3 to 6 fill: `1/8, 1/16, 1/32, 1/64`.
  L5 a long bar: shade half, then half of the rest, six pieces in the row colours. L6 the empty sliver `1/64` magnified, shaded part `63/64`.
  L7 `1/6 x 63/64`. L8 `63/384`, divide both by 3. L9 `21/128`, tick D.
- sol2: L1 die plus always six coins; coins past the die's number go under a cloth. L2 the cloth stays, tag "nobody looks". L3 doubling chain `2, 4, 8, 16, 32, 64`.
  L4 `6 x 64 = 384`. L5 roll 1: first coin H, five "free" coins, `32`. L6 roll 2: two H, `16`; then the rows `8, 4, 2, 1`. L7 `32 + 16 + 8 + 4 + 2 + 1 = 63`, `63/384 = 21/128`. L8 tip card.
- traps: L1 E, a die alone, coins missing, `1/6`. L2 A, only row 6 lit, `1/64`. L3 C, only row 3 lit, `1/8`.
  L4 `1/6 x 1/2 = 1/12`. L5 `1/6 x 1/4 = 1/24`. L6 `1/12 + 1/24 = 1/8` (small: `2/24 + 1/24 = 3/24`), "+ 4 more rolls", C struck. L7 number line with 7/64 left of 8/64 = 1/8, B struck.
- variant: spinner with four equal quarters marked 1 to 4, coin row, "all heads?".
- variant-answer: L1 `1/4` on each quarter. L2 `1/2, 1/4, 1/8, 1/16`. L3 bar with four steps, empty `1/16`, shaded `15/16`. L4 `1/4 x 15/16`. L5 `= 15/64`.
- recap: L1 card "first step decides? Split into cases"; L2 "chance of the case x chance in the case, then add"; L3 `<SignOff text="Good luck!" />`.
## Traps in one line each
A 1/64 six-coin case only; C 1/8 three-coin case only; E 1/6 no coins flipped (all bank notes); B 7/64 has no natural slip: shown to be smaller than the first two rolls' 1/8.
## Thumb
"Can Jin Do It?": violet die showing 3 beside a row of coins, the last one a "?". No fractions.
