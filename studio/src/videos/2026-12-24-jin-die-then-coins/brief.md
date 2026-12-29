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
## Scenes (as built)
Figures written for this video (no parent source fits); only the text blocks follow 2026-12-24-spinner-four-paints. Neighbouring parts cross-fade (`Win`).
- intro: the die finishes a roll on 3 over six empty coin outlines; three "?" coins drop in; "All heads?".
- question: die and coins at left, card and choices right. L2 die rolls 5, five coins; L3 die rolls 3, three "?" coins; L4 they turn to H; L5 choices pulse.
- asked: card + choices stay. L1 die 1 with 1 coin, die 6 with 6 coins, turning to H. L2 all six faces, "every roll counts".
- sol1: L1-L4 six COLUMNS (die + 1/6, its coins in pairs, chance; fraction rows are too tall for six rows), working row below. L5 coloured sum + bar;
  L6 last 1/32 of the bar magnified (half shaded, half empty = 1/64), `1 - 1/64 = 63/64`. L7-L9 one row: `1/6 x 63/64 = 63/384 = (63÷3)/(384÷3) = 21/128`, tick D.
- sol2: L1-L2 die 2, six coins, a cloth over the last four. L3 doubling chain. L4 `6 rolls x 64 ways = 384`. L5-L7 six rows (H = must be heads, half gold/half grey = free),
  counts 32 ... 1, brace, `63 good`, `63/384 = 21/128`. L8 tip, 28 frames into the line ('= 21/128' stays up 2 s).
- traps: choice row on top all through, chips struck as explained. L1 empty coin outlines; L2 / L3 only column 6 / 3 lit, then all; L4-L6 the first two rolls add to 1/8;
  the number line (64ths, to scale) and the red outline on B come in together, 60 frames after "bigger", so "answer > 1/8" stays up 2 s.
  Each trap's picture and chip switch together 12 frames after the next line starts (last note up 2 s).
- variant, try2: spinner (lands on 2), four coin outlines. variant-answer: four columns as in sol1, bar, `1/4 x 15/16 = 15/64`.
- recap: "?" die splits into six cases; chance in the case x chance of the case, then add; `<SignOff text="Good luck!" />` from "often" in L3.
Timing: variant L1 numbers use fixed frames 152, 169, 182, 200 (read from the waveform; words.json bunches "three and four"); sol2 L3's 64 is 7 frames after the words.json cue (it sits on "then").

## Traps in one line each
A 1/64 six-coin case only; C 1/8 three-coin case only; E 1/6 no coins flipped (all bank notes); B 7/64 has no natural slip: shown to be smaller than the first two rolls' 1/8.
## Thumb
"Can Jin Do It?": violet die showing 3 beside a row of coins, the last one a "?". No fractions.
