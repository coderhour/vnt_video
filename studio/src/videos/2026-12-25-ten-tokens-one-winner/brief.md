# Builder brief: 2026-12-25-ten-tokens-one-winner

Question `amc_practice_amc10_mock_test_template:c2-110` (AMC 10-style, level 4).
Prompt: "Ana, Ben and Cal have 2, 3 and 5 tokens. In each round, two of the players who still have tokens are chosen at random. They flip a fair coin, and the loser of the flip gives one token to the winner. A player with no tokens is out. The game ends when one player has all 10 tokens. What is the probability that Ben ends with all 10 tokens?"
Choices A 1/5 | B 9/38 | C 3/10 | D 1/3 | E 1/2. Answer **C, 3/10**.
Core trick: every flip is fair, so Ben's chance climbs a 0 to 10 ladder in equal steps; or, his average number of tokens stays 3, so 10p = 3.
Variant: Zoe starts at 4 and stops at 7 or 2 → **2/5** (not 4/7: the ladder starts at 2). `verify.py` solves every state of the real three-player game exactly and asserts all numbers here. L0 = first line of a scene.
Hook pattern: "guess first" (above, below or exactly 1 in 3, as assigned). The guess is answered in `sol1-answer` L3.
Related but different: `2026-12-01-token-ends-at-five` (expected number of moves, given the end), `2026-12-21-drifting-token-two-left` (biased steps).
Title: "Can Ben Win All 10 Tokens? | AMC 10 Probability". **Thumb hook: "Is it 1 in 3?"** It beat the runner-up because the title states the puzzle with a name and a number, and the thumb adds the tempting wrong guess without sharing a word.
Other pairs considered: "Ana 2, Ben 3, Cal 5: Who Takes All?" + "Is it 1 in 3?" (runner-up: the question is only about Ben); "One Winner, 10 Tokens" + "Bet on Ben?"; "Three Players, One Fair Coin" + "Is it 50–50?"; "Down to Zero or Up to 10?" + "Ben's odds?".
meta.json: replace the line `CHAPTERS` with the chapter lines from tts.py. App-first: no mp4.

## Global rules
- Never highlight choice C, or show 3/10 or 1/10, before `sol1-answer` (1/10 on L1, 3/10 and the badge on L2, "below 1 in 3" on L3). The plain choices row on the question card is fine.
- No ladder before `sol1-ladder`. No chances on the middle rungs (use "?") before `sol1-answer`; never let the equal spacing of the rungs carry chance values early.
- "equal steps" (equal gaps in chance) only from `sol1-halfway` L3 on. No "average" picture of tokens before `sol2-average`; no p before `sol2-end` L1.
- Variant: ladder, 1/5 and 2/5 only in `variant-answer`, each on its own line.
- Never show an average of 3 as a single outcome: after a flip Ben has 2 OR 4, never 3.
- Token counts always total 10 (never animate an in-between state: one token slides from loser to winner).
- Colours: Ana = orange `#f59e0b`, Ben = green `#0cc281`, Cal = purple `#7b61ff`. Red `#ef4343` only on traps and the Thumb hook. Players = simple drawn faces, one component.
- Fractions with `\dfrac`, digits ≥ 48 px. Stage above y = 860. No `Math.random()`: coin results and round order are hard-coded.

## Figures (reuse one component each)
**Table**: three players at x 400 / 960 / 1520, face at y 300, tokens stacked upward from y 760, token 110 × 44 px, 50 px pitch (Cal's 5 reach y 510; a stack of up to 7 fits under the face at y 400). Name and count under each stack at y 810.
**Ladder**: rungs 0..10, y(n) = 790 − 64n (0 at 790, 10 at 150), rails x 260 and 480, rung numbers left at x 200, chance slots right at x 560. Ben's face (60 px) sits on his rung. Rung 0 labelled "out", rung 10 "wins all" (small, at the far left or above; no overlap with chance slots).
**Chance line** (right panel, for `sol1-halfway` only): a vertical strip x 1150, three dots labelled "rung 2", "rung 3", "rung 4" at y 640 / 460 / 280, no numbers; brackets on both gaps (180 px each).
**Tree** (sol2): 3 at (300, 460); 2 and 4 at (620, 600 / 320); 1, 3, 3, 5 at (940, 670 / 530 / 390 / 250), top to bottom 5, 3, 3, 1. Up = win, down = loss, each branch labelled `\dfrac12`. Right panel x 1100 → 1860.

## Scenes
**intro** (from frame 0): the table with the 2, 3 and 5 stacks. L0 a trophy or "10" tag over the middle. L1 Ben's stack glows; three equal cards "above", "below", "exactly" around `1 in 3` (no hint).
**question**: full card with the exact prompt and the choices row at once, small table beside it. L0 Mark "2, 3 and 5 tokens"; L1 "two of the players who still have tokens" then "fair coin"; L2 "gives one token to the winner", then "no tokens is out"; L3 "all 10 tokens", then "Ben ends".
**asked**: the table. L0 name line, no wordmark. L1 the others fade, Ben's 3 tokens glow, "Ben: 3". L2 two end cards: "10 → wins all", "0 → out".
**try1**: pause card, question visible, `<Countdown seconds={5}>`.

**sol1-ladder**: L0 the ladder draws, Ben lands on rung 3. L1 mini table: Ana and Cal flip, a token slides between them, Ben's face doesn't move; tag "not chosen: skip". L2 up arrow to rung 4 and down arrow to rung 2, each `\dfrac12`. L3 the same two arrows with "vs Ana" and "vs Cal" side by side.
**sol1-ends**: L0 header "chance of winning" over the slots. L1 rung 0 gets 0, then rung 10 gets 1, on the words. L2 "?" on rungs 1 to 9.
**sol1-halfway**: ladder stays left with rungs 2, 3, 4 lit. L0 the two half-chance arrows. L1 `chance on 3 = average of chance on 2 and chance on 4`. L2 chance line: dots for rungs 2 and 4, then the rung 3 dot lands midway. L3 both gaps get the same green bracket, "same step". L4 the same bracket repeats up the whole ladder, all ten gaps equal.
**sol1-answer**: L0 the ten gaps count 1 to 10, total bracket "0 to 1". L1 `1 ÷ 10 = \dfrac{1}{10}` and "+1/10" on each gap. L2 the three gaps under Ben light one by one, slots 1, 2, 3 fill `\dfrac{1}{10}`, `\dfrac{2}{10}`, `\dfrac{3}{10}`; badge "C", chime at the END of the line; the strong motion beat. L3 `\dfrac{3}{10} = \dfrac{9}{30}` is less than `\dfrac{1}{3} = \dfrac{10}{30}`; the "below" card from the intro gets a check.

**sol2-average**: L0 a few small rows of Ben playing, "average tokens?". L1 tree: 3, then 2 and 4, `(2 + 4) ÷ 2 = 3`. L2 the second level, 2 → 1, 3 and 4 → 3, 5. L3 `1 + 3 + 3 + 5 = 12`, `12 ÷ 4 = 3`. L4 a flat line "average = 3" running right; tag "not chosen: no change". The tree covers only rounds Ben plays.
**sol2-end**: L0 the flat line ends in two boxes "10 tokens" and "0 tokens". L1 `p` on the first box, `1 - p` on the second; `10 × p + 0 × (1 - p) = 10p`. L2 `10p = 3`, then `p = \dfrac{3}{10}`, check, chime at line end. L3 two mini icons: ladder / flat line.
**traps**: red cards, the table small at the left. A (L0): `\dfrac{1}{5} = \dfrac{2}{10}`, Ana's stack glows. E (L1): `\dfrac{1}{2} = \dfrac{5}{10}`, Cal's stack glows. L2 "fair coin → 50–50?" L3 the ladder with Ben on rung 3, bracket "7 up" and bracket "3 down". D (L4): three equal boxes `\dfrac{1}{3}`. L5 Ana: start 2, average at the end `10 × \dfrac{1}{3} = 3\tfrac{1}{3}`, bigger than 2 (large digits). B (L6): `\dfrac{3^2}{2^2 + 3^2 + 5^2} = \dfrac{9}{4 + 9 + 25} = \dfrac{9}{38}`. L7 `10 × \dfrac{9}{38} = \dfrac{90}{38}`, less than `\dfrac{114}{38} = 3`.
**variant**: card "Zoe has 4 tokens. On each fair flip, she wins one token or loses one token. She stops when she has 7 tokens, or when she is down to 2 tokens. What is the probability that she stops with 7 tokens?" No choices. A stack of 4 tokens; L1 marks 7 and 2.
**try2**: pause card, variant card visible, `<Countdown seconds={5}>`.
**variant-answer**: ladder with rungs 2..7 only, y(n) = 760 − 110(n − 2) (2 at 760, 7 at 210). L0 0 on rung 2, 1 on rung 7. L1 five gaps count, `1 ÷ 5 = \dfrac{1}{5}`. L2 Zoe on rung 4, two gaps light, `2 × \dfrac{1}{5} = \dfrac{2}{5}`, chime at line end. L3 `7 × \dfrac{2}{5} = \dfrac{14}{5}`. L4 `1 - \dfrac{2}{5} = \dfrac{3}{5}` (chance of stopping at 2), `2 × \dfrac{3}{5} = \dfrac{6}{5}`, then `\dfrac{14}{5} + \dfrac{6}{5} = \dfrac{20}{5} = 4`.
**recap**: L0 the flat average line. L1 the table with shares `\dfrac{2}{10}`, `\dfrac{3}{10}`, `\dfrac{5}{10}` under the stacks, `\dfrac{2 + 3 + 5}{10} = 1`. L2 `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.

Voice note: "Ana" may be transcribed "Anna" (same sound, not an error). Watch that it isn't heard as "and a".

## Thumb (`Thumb`, ThumbFrame, 1280×720)
Chip "AMC 10 Practice". Hook "Is it 1 in 3?" at 96 px, "1 in 3?" in red `#ef4343`. Figure: the three faces with their 2, 3 and 5 token stacks, large, Ben's in the middle, glowing with a "?" above him. No ladder, no fractions, no choices.
