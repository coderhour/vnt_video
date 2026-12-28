# Build brief: 2026-12-28-twenty-fractions-near-half

Question `amc_practice_amc10_algebra_template:c2-024` (level 4). Answer **C = 210/421** (index 2). Variant (sum of 2k/(k⁴+k²+1), k = 1..10) answer **110/111**.
Parent: `2026-12-01-twelve-fraction-dominoes` (sum of 4n/(4n⁴+1), n = 1..12). Same scene ids, fraction cards, totals table and domino row.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px
(KaTeX rows >= 56 px, `\dfrac`), badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line.
The bank has no figure.

Prompt (verbatim): "What is the value of \(\displaystyle\sum_{k=1}^{20}\frac{k}{k^4+k^2+1}\)?"
Choices: A \(\frac{20}{41}\), B \(\frac{419}{840}\), C \(\frac{210}{421}\), D \(\frac12\), E \(\frac{211}{421}\).

## What differs from the parent
- The letter is k, not n. The gap B − A is **2k, twice the top**, so a **1/2 stays in front** of the whole domino row (the parent has none). Never write a tile pair as equal to the term without the 1/2.
- The totals are T/(2T+1) (T = triangle number), not 1 − 1/bottom. Drop the parent's "1 − 1/d" rows under the choices and on the trap cards.
- sol2-factor starts from (k²+1)² and removes one k². sol2-chain L1 (why B is the next A) is new. All five trap/answer stories are new.
- The variant has no 1/2 (the gap equals the top); the parent's variant is the one that needs a half.

## Shared numbers (verify.py)
A_k = k² − k + 1, B_k = k² + k + 1, B_k = A_(k+1).
k: 1, 2, 3, 19, 20 -> A: 1, 3, 7, 343, 381 -> B: 3, 7, 13, 381, 421. Variant ends A_10 = 91, B_10 = 111.
Terms 1/3, 2/21, 3/91, 4/273, ..., 20/160401. Running totals 1/3, 3/7, 6/13, 10/21.

## Not on screen too early
- 210/421 only as choice C until sol1-answer L2, with no tick on C before then. 210 alone from sol1-answer L0, 421 from L1. No other scene before that shows them.
- In sol1-pattern the k = 4 total 10/21 is dashed with "?" on L2 and confirmed only at the end of L3.
- Variant: 111 not before variant-answer L3, 110/111 not before L4. In L2 the last piece reads `-\dfrac{1}{B_{10}}`.

## Figures
- **Fraction cards** (intro, question, thumb): white cards `\dfrac{1}{3}`, `\dfrac{2}{21}`, `\dfrac{3}{91}`, `\cdots`, `\dfrac{20}{160401}`, joined by "+", tags "k = 1", "k = 2", "k = 3", "k = 20" above.
  Widths 150 / 170 / 170 / 110 / 330, 60 px gaps: 1170 px in all. Intro: x 580-1750, y 330-470, dead calculator at x 120-420, y 220-640 (blank screen, empty battery).
- **Domino row** (sol2-chain, traps, variant-answer): `\tfrac12\times` at x 90-215 (digits >= 48 px), a large bracket at x 225-245, tiles 264 x 140 at y 300-440 with left edges x = 260, 544, 828,
  ellipsis 1112-1192, then 1212, 1496 (ends 1760), closing bracket x 1775-1795. Left half green `+1/A`, right half purple `-1/B`, tag "k = ..." above.
  Tiles: 1 [1/1 | −1/3], 2 [1/3 | −1/7], 3 [1/7 | −1/13], 19 [1/343 | −1/381], 20 [1/381 | −1/421]. Between 3 and 19 only the ellipsis: −1/13 and +1/343 cancel INTO it (never link them with each other).
  Equation rows at y 520-840. The variant row has no `1/2` and no brackets.

## Scenes
- **intro**: figure from frame 0. L0 screen goes dark, tag "20 fractions". L1 cards wobble in turn, "?" after the row.
- **question**: card with the prompt and the five choices by ~8 s. L2 general term `\dfrac{k}{k^4+k^2+1}` and `k = 1, 2, \ldots, 20`. L3 first and last cards. L4 pulses A, B; L5 C, D; L6 E.
- **asked**: L0 a "close to 1/2" bracket round all five choices, tag "exact sum needed" (mark none of them). L1 cards flash, "shortcut?".
- **sol1-list**: table k | term | running total, as parent. L1 `\dfrac{1}{1+1+1}=\dfrac13`, total 1/3. L2 `\dfrac{2}{16+4+1}=\dfrac{2}{21}`. L3 `\dfrac{7}{21}+\dfrac{2}{21}=\dfrac{9}{21}=\dfrac37`.
  L4 `\dfrac{3}{81+9+1}=\dfrac{3}{91}`. L5 `\dfrac37=\dfrac{39}{91}`, then `\dfrac{39}{91}+\dfrac{3}{91}=\dfrac{42}{91}=\dfrac{6}{13}`.
- **sol1-pattern**: totals 1/3, 3/7, 6/13 on the left. L0 tops lit green, then triangle dot pictures of 1, 3, 6. L1 `3=2\cdot1+1`, `7=2\cdot3+1`, `13=2\cdot6+1`. L2 a 10-dot triangle, `2\cdot10+1=21`, dashed `10/21 ?`.
  L3 `\dfrac{6}{13}+\dfrac{4}{273}=\dfrac{126}{273}+\dfrac{4}{273}=\dfrac{130}{273}=\dfrac{10}{21}`, tick.
- **sol1-answer**: L0 pairs 1+20, 2+19, ..., 10+11, each 21: `10\times21=210`. L1 `2\times210+1=421`. L2 `210/421`, tick on C, chime.
- **sol2-factor**: L0 `k^4+k^2+1` with "why?". L1 `(k^2+1)^2`. L2 `=k^4+2k^2+1`, the extra `k^2` red. L3 `k^4+k^2+1+k^2-k^2` (added green, removed red), then `=(k^2+1)^2-k^2`. L4 rule chip `p^2-q^2=(p-q)(p+q)`, `p=k^2+1`, `q=k`.
  L5 `(k^2-k+1)(k^2+k+1)`, green and purple boxes. L6 `k=2`: `4-2+1=3`, `4+2+1=7`, then `3\times7=21=16+4+1`, tick.
- **sol2-split**: L0 boxes A and B, `B-A=2k`, "2 × the top". L1 `\dfrac1A-\dfrac1B=\dfrac{B-A}{AB}=\dfrac{2k}{k^4+k^2+1}`. L2 `\dfrac{k}{k^4+k^2+1}=\dfrac12\left(\dfrac1A-\dfrac1B\right)`, the 1/2 highlighted.
  L3 `\dfrac12\left(\dfrac11-\dfrac13\right)=\dfrac12\cdot\dfrac23=\dfrac13`. L4 `\dfrac12\left(\dfrac13-\dfrac17\right)=\dfrac12\cdot\dfrac{4}{21}=\dfrac{2}{21}`.
- **sol2-chain**: L0 the 1/2 moves to the front, tiles 1 and 2 land, arc links −1/3 and +1/3. L1 `(k+1)^2-(k+1)+1=k^2+2k+1-k-1+1=k^2+k+1`, tag "next A = this B".
  L2 tiles 3, ellipsis, 19, 20 land and the pairs cancel left to right (the one strong motion); then +1/1 and −1/421 outlined gold. L3 `B_{20}=400+20+1=421`. L4 `1-\dfrac{1}{421}=\dfrac{420}{421}`,
  then `\dfrac12\cdot\dfrac{420}{421}=\dfrac{210}{421}`, boxed, chime. L5 chip "bottom factors + gap = number × top -> split".
- **traps**: 2x2 red cards. L0 card B `\dfrac12\left(1-\dfrac{1}{420}\right)=\dfrac{419}{840}`, `20^2+20=420`, missing `+1` in green. L1 card D: totals 1/3, 3/7, 6/13, ... creeping up to a 1/2 line without touching it.
  L2 card E `\dfrac12\left(1+\dfrac{1}{421}\right)=\dfrac{211}{421}`, the plus red. L3 card A `\dfrac{20}{2\cdot20+1}=\dfrac{20}{41}`, beside it `1+2+\cdots+20=210` in green.
- **variant**: card `\displaystyle\sum_{k=1}^{10}\dfrac{2k}{k^4+k^2+1}`; L1 tops 2k highlighted, "doubled" tag. No choices. **try2**: card stays.
- **variant-answer**: L0 `B-A=2k`, matches the top. L1 `\dfrac{2k}{k^4+k^2+1}=\dfrac1A-\dfrac1B`. L2 short domino row 1, 2, ellipsis, 10 cancels to `1-\dfrac{1}{B_{10}}`; tile 10 = [1/91 | −1/B_10].
  L3 `B_{10}=100+10+1=111`. L4 `1-\dfrac{1}{111}=\dfrac{110}{111}`, boxed, chime.
- **recap**: L0 `k^4+k^2+1=(k^2+1)^2-k^2`. L1 three tiles cancelling, "each B = the next A". L2 `<SignOff start={at(recap, 2, 0.1)} text="You have got this!" />`.

## Traps in one line each
A 20/41: 20 as the top instead of 1 + 2 + ... + 20 = 210 · B 419/840: last bottom 420, no + 1 · D 1/2: the never-ending sum · E 211/421: adds 1/421 instead of subtracting it.

## Thumb
Chip "AMC 10 Practice", hook **"Dead Calculator!"** ("Calculator!" red; shares no word with the title). Figure: the fraction cards, big (80 px `\dfrac`): 1/3 + 2/21 + 3/91 + ... + 20/160401, then "= ?" in purple.
At thumb size drop the "k =" tags. No choices, no running totals, no dominoes.

## Build notes (as built)
- Question prompt is the sum notation (size 58) with a "general term" card at the right; the k = 4 prediction sits under the three totals in sol1-pattern; sol2-split has no tiles (rows of equations only).
- Trap D is a small plot (totals as dots creeping toward a dashed 1/2 line); trap heads are plain text (419/840, 1/2, 211/421, 20/41).
- Variant-answer row is 1, 2, ..., 10 tiles with no 1/2 and no brackets; recap tiles carry a 1/2 x in front.
- After review: tiles are 232 x 160 (320 wide for k = 19, 20 and the variant's k = 10), left edges 260, 506, 752, 1092, 1426, struck out diagonally; question card 330 px high, choices 154 px; the variant result box sits right of its tiles.
