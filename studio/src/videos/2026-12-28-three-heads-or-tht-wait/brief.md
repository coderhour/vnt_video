# Build brief: 2026-12-28-three-heads-or-tht-wait

Question `amc_practice_amc10_mock_test_template:c2-045` (level 5). Answer **35/6** (choice C, index 2). Variant (stop at HHH or HTT) answer **28/5**.
Parent: `2026-12-15-heads-tails-heads-wait` (stops at HTH or HHH, answer 34/5). Reuse its coin strip, state boxes, tree, pause and trap-card code.
`narration.json` (58 lines) and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860,
maths >= 48 px (KaTeX rows >= 56 px, `\dfrac`), badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question card visible,
chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim, on the card): "A fair coin is flipped again and again until either HHH or THT appears as three flips in a row. What is the expected number of flips?"
Choices, in order: A `5`, B `\dfrac{17}{3}`, C `\dfrac{35}{6}`, D `6`, E `7`. The narration adds the name Joaquin; the card does not.

## What differs from the parent (don't copy these over)
- Patterns HHH / THT, NOT HTH / HHH. There is no "heads, anything, heads" shortcut here: no `H ? H` merge, no "?" coin in the solutions.
- FIVE boxes, not four, and the letters mean different things: `start` = **F** (no coins), `H` = **w** (first flip only), `T` = **x** (last flip is tails),
  `T H` = **y**, `H H` = **z**. In the parent x was T H, y was H T, z was H H and F was T T.
- THT ends on a TAILS after T H; the parent's T H box had no STOP arrow. A heads after T H goes to `H H`.
- Solution 2's loop starts from x (a tails), not from the start F.
- Traps have different letters: D = 6 (was B), E = 7 (was D). The 5, 17/3 and 7 stories are new. There is no choice 8 or 34/5.

## Not on screen too early
- Pre-pause scenes (intro, question, asked, try1): no boxes, letters, equations, or highlight on a choice.
- 14/3 and 10/3: not before sol1-solve L4. w = 5: not before L5. F = 35/6 or a tick on C: not before L7 (L6 ends with `F = ?`).
- 28/5: not before variant-answer L6 (L5 shows `2 + \dfrac{18}{5} = ?`). 18/5 not before L5.
- Numbers on screen on a line = numbers spoken on it, plus earlier ones still visible.

## Shared visuals
Coins: 96 px discs, H green `#0cc281`, T grey `#9aa3ad`, white letter. Letters F, w, x, y, z italic violet `#7b61ff`.
Boxes: 220 x 150 rounded cards showing their coins + letter. Centres: start (210, 480); H (470, 270); T (470, 690); T H (770, 690); H H (770, 270).
Green STOP token at (1010, 480). Arrows (each labelled with its coin and 1/2):
start->H, start->T, H->HH, H->T, T->T (loop below the box), T->TH, TH->STOP (tails), TH->HH (heads, straight up at x ~ 800),
HH->STOP (heads), HH->T (tails, diagonal from the box's left bottom). H->T runs straight down at x = 470; keep the HH->T end
on T's top right corner so the two arrowheads stay apart. Bottom loop stays above y = 860 (box bottom 765). Equation rows: x 1120-1860.

## Scenes
- **intro** L0: coins flip one by one into a strip, fixed sequence `T T H H T T H H T T` (contains neither HHH nor THT), two target pills `H H H` and `T H T`,
  a "? flips" counter. No choices.
- **question**: L0 card appears. L1 highlight "flipped again and again". L2 highlight "HHH or THT", pills beside the card. L3 highlight "expected number of flips".
  L4 choice row, one chip per choice as said (card and row up by about 10 s at normal pace; the card itself from L0).
- **asked**: L0 row "Expected = average number of flips over many games". L1 "Either pattern ends the game" with the pills, "Every flip counts, including the last".
- **try1**: pause card + question card + choices.
- **sol1-key**: L0 a strip whose older coins fade, only its end stays bright. L1 `H H H` with `H`, then `H H` lit; then `T H T` with `T`, then `T H` lit.
- **sol1-boxes**: L0 the five cards arrive without letters, note "letter = average flips left". L1 letters F, w, x as said. L2 y, z.
- **sol1-eqs** (glow the box being discussed, draw its two arrows; rows stack on the right):
  L0 arrows T->TH, T->T. L1 `x = 1 + \dfrac12 x + \dfrac12 y`, the 1 pulses with "this flip". L2 TH->STOP, TH->HH, `y = 1 + \dfrac12 z`.
  L3 HH->STOP, HH->T, `z = 1 + \dfrac12 x`. L4 arrows H->HH, H->T. L5 `w = 1 + \dfrac12 z + \dfrac12 x`. L6 start's arrows, `F = 1 + \dfrac12 w + \dfrac12 x`.
- **sol1-solve** (boxes shrink left, the rows stay small on top): L0 loop x -> y -> z -> x glows. L1 `\dfrac12 x = 1 + \dfrac12 y`, then `x = 2 + y`.
  L2 `y = 1 + \dfrac12(1 + \dfrac12 x)`, then `y = \dfrac32 + \dfrac14 x`. L3 `x = \dfrac72 + \dfrac14 x`, then `\dfrac34 x = \dfrac72`.
  L4 `x = \dfrac{14}{3}`, `z = 1 + \dfrac12 x = \dfrac{10}{3}`. L5 `w = 1 + \dfrac53 + \dfrac73`, then `w = 5` (tags: half of z, half of x).
  L6 `F = 1 + \dfrac52 + \dfrac73`, then `F = ?`. L7 big `\dfrac{35}{6}`, chip C green with a tick, chime, hold 2 s.
- **sol2**: L0 big T coin, "x = average flips left". L1 strip `T T H`, "wait for H: 2 flips", tag "1 in 2". L2 tree from `T H`: T -> STOP; H then H -> STOP.
  L3 H then T -> amber "back to x", tag `\dfrac14`. L4 bracket "1 flip" on level one, "2nd flip, half of the time" on level two, chip `\dfrac32`.
  L5 `x = 2 + \dfrac32 + \dfrac14 x`, then `x = \dfrac{14}{3}`. L6 a new tree from the start: openings `T`, `H T`, `H H T` (amber, "to x") and `H H H` (STOP, `\dfrac18`).
  L7 `1 + \dfrac12 + \dfrac14 = \dfrac74`: flip 1 always, flip 2 only after H, flip 3 only after H H. L8 `F = \dfrac74 + \dfrac78 \cdot \dfrac{14}{3}`,
  the 7/8 linked to the three amber leaves. L9 `\dfrac{21}{12} + \dfrac{49}{12}`, then `\dfrac{35}{6}` green, chime. L10 chip "keeps falling back to the same ending? use one unknown".
- **traps** (red cards, choice chip on the left): L0 D: "fresh 1 in 4 from the 3rd flip on". L1 `2 + 4 = 6`, two overlapping three-coin windows sharing coins.
  L2 A: box H with `w = 5`, the first H coin outlined "forgotten". L3 B: `1 + x = \dfrac{17}{3}` beside a first T coin, "only when flip 1 is T".
  L4 E: pill `H H H` alone, "14 flips on average". L5 `14 \div 2 = 7` with a red cross.
- **variant**: card with pills `H H H` and `H T T`. L1 "expected number of flips?". No choices. **try2**: pause, same card.
- **variant-answer**: main boxes gone; three new cards `H` (**w**), `H H` (**z**), `H T` (**y**). L0 opening tails greyed, "first H: 2 flips".
  L1 letters. L2 `w = 1 + \dfrac12 z + \dfrac12 y`, `z = 1 + \dfrac12 y`. L3 HT->STOP on tails, HT->H on heads (strip `H T H`, only the last H stays lit), `y = 1 + \dfrac12 w`.
  L4 `w = \dfrac32 + \dfrac34 y`, then `w = \dfrac94 + \dfrac38 w`. L5 `w = \dfrac{18}{5}`, then `2 + \dfrac{18}{5} = ?`. L6 `\dfrac{28}{5}` green, chime.
- **recap**: L0 "stops on a pattern -> one box per ending -> one equation per box". L1 `<SignOff text="Now go try the variant again without me!" />`.

Unspoken in-between rows (`y = 1 + 1/2(1 + 1/2 x)`, `w = 3/2 + 3/4 y`, `1/2 x = 1 + 1/2 y`) are wanted: they show the step the voice skips.

## Traps in one line each
A 5: w, flips left after a first heads, first flip forgotten · B 17/3: 1 + x, average only when the first flip is tails ·
D 6: 2 + 4, treats overlapping checks as fresh · E 7: half of HHH's own wait of 14.

## Titles
1. "Flip Until HHH or THT: How Long? | AMC 10 Expected Value" + "When Does It Stop?" <- pick: the patterns lead, the end is the search phrase
2. "HHH or THT: Expected Flips? | AMC 10 Probability" + "Guess the Average" (runner-up: closer to the parent's title)
3. "Joaquin's Coin Stops at HHH or THT | AMC 10 Probability" + "Your Guess?"
4. "Two Patterns End This Game: When? | AMC 10 Probability" + "HHH or THT?"
5. "Can You Average This Coin Game? | AMC 10 Expected Value" + "Three in a Row"

## Thumb
Chip "AMC 10 Practice", hook **"When Does It Stop?"** ("Stop?" red). Figure: a row of big coins `T T H H T` and a sixth mid-flip with "?",
pills `H H H` and `T H T` above. No number, no choice row, no boxes.

## As built (differences from the plan above)
Boxes are 200 x 150 (TH/HH column at x 700, so each arrow label fits its gap); equation rows 52 px, 130-140 px apart (stacked fractions). sol1-solve: loop of three small boxes, then two columns of rows left, the five equations small on the right.
sol2 L6+: rows T / HT / HHT (amber "to x") and HHH (STOP, 1/8) with a 7/8 bracket; the sum 1 + 1/2 + 1/4 = 7/4 and its three notes fade at L8. variant-answer: boxes w, z, y in a column, y's two arrows (STOP, back to w) and the strip H T H.
After review: the results x, z (then w = 5) stay on screen while the next equation uses them; trap D has its cross on the choice chip; the spoken word is "neighboring".
