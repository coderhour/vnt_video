# Build brief: 2026-12-28-reflip-the-tails-three-coins

Question `amc_practice_amc10_counting_template:c1-846` (AMC 10, level 4, expected value). Answer **C = 22/7** (index 2).
Variant (same coins, stop once at least TWO show heads) answer **12/7**.
Parent: `2026-12-15-last-coin-stops` (three friends flip once a minute until their first head; same process, same 22/7).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860,
maths >= 48 px, `\dfrac`, badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible,
chime at the END of each reveal line. `caption_digits` is on. The bank has no figure.

Prompt (verbatim on the card): "Three fair coins are flipped in round \(1\). In each later round, every coin still showing tails is
flipped again. This stops after the first round in which all three coins show heads. What is the expected number of rounds?"
Choices: A \(\dfrac87\), B \(\dfrac52\), C \(\dfrac{22}{7}\), D \(\dfrac72\), E \(\dfrac{11}{3}\).

## What differs from the parent
- Coins and ROUNDS, never friends or minutes. No "Pascal" label; the three coins carry no names. Drop those words from every copied label.
- Correct letter is **C** (parent: B). All choices except 22/7 and 11/3 are new, and 11/3 is now **E** with a new story (`8/3 + 1`, not the
  parent's `2 x (1 + 1/2 + 1/3)`). 8/3 is NOT a choice here.
- 8/7 IS a choice here (A). It also appears as the multiplier in s1-three L7 and as the x³ sum in s2-tail L7: never mark chip A there.
- `s1-one` has 2 lines, `s1-two` 5, `s1-three` 9, `traps` 8, `variant` 2, `variant-sol` 8. The variant and its working are new.
- Solution 2 wording: "we need that round" (parent: "still going").

## Shared visual: the coin rows
Three rows (one per coin), columns = rounds. Cells 90x90, 16 px gap, left x = 300, rows at y = 260 / 400 / 540.
Head = green `#0cc281` disc "H", tail = grey `#c9ced6` disc "T". After a coin's H, the rest of its row stays a faint green "H" (it still shows
heads and is not flipped). A vertical green "stop" line follows the column of the last H.
Example used in intro and question: coin 1 `T T T T H`, coin 2 `H`, coin 3 `T H` (5 rounds, so not near the answer). Columns unlabelled, no round counter.
State ladder (left, solutions): boxes "3 tails left", "2 tails left", "1 tail left", "all heads".

## Not on screen too early
- Before s1-one: no W, no formula, no numbers beyond the prompt and choices.
- 8/3 not before s1-two L4. 11/4 not before s1-three L6. 22/7 as a result, or a tick on C, not before s1-three L8 (L7 shows `W = 11/4 x 8/7`).
- Trap stories only on their own lines. Variant: 4/3 (as a wait) not before variant-sol L2, 3/2 not before L6, 12/7 not before L7. The variant
  and try2 cards show no choices.
- In-between algebra rows are separate rows: never chain a false equality.

## Scenes
- **intro**: L0 coin rows playing from frame 0, column by column, only the T coins flip again. End on "?" (no digits).
- **question**: rows shrink top-left; card and choice row fade in at once at the scene start. L0 marks "three fair coins", L1 "still showing tails",
  L2 "all three coins show heads", L3 "expected number of rounds". L4 chips A, B, C in turn, L5 chips D, E. L6 calm.
- **asked**: L0 row "Expected = average", and an H coin with a small lock. L1 arrow to the "stop" line at the last H.
- **try1**: countdown, card and chips visible.
- **s1-one**: L0 "1 tail left" -> "all heads", label 1/2. L1 loop arrow back to "1 tail left", label 1/2; chip `W = average number of rounds`, tag "1 coin";
  `W = 1 + \dfrac12 W`, then `W = 2`; tag "2 rounds" stays beside the "1 tail left" box.
- **s1-two**: L0 2x2 grid TT, TH, HT, HH; W tag "2 coins". L1 TT loops back (1/4), HH -> "all heads" (1/4). L2 TH, HT -> "1 tail left" (2/4), tag "2 rounds" pulses.
  L3 `W = 1 + \dfrac14 W + \dfrac12 x 2`. L4 `\dfrac34 W = 2`, then `W = \dfrac83`; tag "8/3 rounds" beside "2 tails left".
- **s1-three**: L0 eight three-coin rows grouped by heads (1, 3, 3, 1); W tag "3 coins". L1 TTT loops back (1/8), HHH -> "all heads" (1/8).
  L2 the 3 one-head rows -> "2 tails left" (3/8, 8/3). L3 the 3 two-head rows -> "1 tail left" (3/8, 2). L4 `W = 1 + \dfrac18 W`.
  L5 the same row grows `+ \dfrac38 x \dfrac83 + \dfrac38 x 2`. L6 `\dfrac78 W = 1 + 1 + \dfrac34`, then `\dfrac78 W = \dfrac{11}{4}`.
  L7 `W = \dfrac{11}{4} x \dfrac87` (no result). L8 `W = \dfrac{22}{7}`, chip C green with a tick, chime.
- **s2-tail**: bar chart "chance that we need round m", m = 1 to 6, true heights `1 - (1 - (1/2)^{m-1})^3` (1, 7/8, 37/64, 169/512 ...), heights unlabelled.
  L0 chart. L1 the sample game as `T T T H` / `H` / `T H`; ticks under rounds 1, 2, 3, 4 -> "counted 4 times". L2 row "We need more than k rounds unless all 3 got a head in k flips".
  L3 `x = \left(\dfrac12\right)^k`, "one coin has no head yet". L4 `1 - (1 - x)^3`. L5 `= 3x - 3x^2 + x^3`.
  L6 k = 0, 1, 2 over x = 1, 1/2, 1/4, ...; `sum = 2`. L7 `x^2: sum = \dfrac43`, `x^3: sum = \dfrac87`.
  L8 `3 x 2 - 3 x \dfrac43 + \dfrac87`, next row `= \dfrac{22}{7}` green. L9 pill "many coins -> one formula".
- **traps**: one red card per wrong choice, voiced card full opacity.
  L0 A: three coins with one H, "at least one head"; `W = 1 + \dfrac18 W` gives `\dfrac87`.
  L1 B: both loop arrows of the ladder erased (at "2 tails left" and "3 tails left"). L2 `2 coins: 1 + \dfrac12 x 2 = 2`; `3 coins: 1 + \dfrac34 + \dfrac34 = \dfrac52`
  (each 3/4 is `\dfrac38 x 2`, small label). L3 TTT returns with its loop arrow, tag "too short".
  L4 D: `2 + 1 + \dfrac12 = \dfrac72`. L5 `2 + \dfrac23 = \dfrac83`, "not 3".
  L6-L7 E: `\dfrac83 + 1 = \dfrac{11}{3}`; L7 the three coins flip in the same column, "adds less than 1".
- **variant**: L0 three coins, "reflip only the tails"; "stop: at least 2 heads" replaces "all 3 heads". L1 card: "Same three coins, reflipping only the tails. Stop after the first round in which at least two coins show heads. Expected number of rounds?"
- **try2**: countdown, variant card visible.
- **variant-sol**: L0 coins `H T T`, "need 1 more head". L1 TT loops (1/4); `W = 1 + \dfrac14 W`. L2 `\dfrac34 W = 1`, then `W = \dfrac43`, tag "1 head so far: 4/3 rounds".
  L3 new W, tag "start"; TTT loops (1/8). L4 the 3 one-head rows -> "4/3 rounds" (3/8); the other 4 rows green "done". L5 `W = 1 + \dfrac18 W + \dfrac38 x \dfrac43`.
  L6 `\dfrac78 W = 1 + \dfrac12`, then `\dfrac78 W = \dfrac32`. L7 `W = \dfrac32 x \dfrac87`, then `W = \dfrac{12}{7}` green, chime at line end.
- **recap**: L0 mini bar chart, "average rounds = add the chance each round is needed".
  L1 three coins flip once, then `<SignOff start={at('recap', 1, 0.6)} text="Keep exploring!" />`.

## Traps in one line each
A 8/7: wait for at least one head · B 5/2: no start-over cases (`1 + 3/4 + 3/4`) · D 7/2: pattern `2 + 1 + 1/2` · E 11/3: `8/3 + 1`.
The third coin really adds `22/7 - 8/3 = 10/21` of a round.

## Thumb
Chip "AMC 10 Practice", hook **"All Heads Yet?"** ("Yet?" red). Figure: the example coin rows, big, the last T above a curved flip arrow. No answer, no choices, no ladder.

## As built (layout changes)
- Ladder boxes at x 150-550 (loop arrows on their left, tags to their right; no tags in s1-three); s1-two grid at x 900 with the notes at x 1300 (end at L3), equations below.
- s1-three algebra is four rows: `W = ...`, `7/8 W = 1 + 1 + 3/4`, `7/8 W = 11/4`, `W = 11/4 x 8/7`.
- Traps: two pairs of cards, A + B, then D + E from L4. B strikes the two start-over arrows, then shows TTT + "5/2 is too short"; E's bars are to scale
  (120 px = 1 round) and the amber "+1" shrinks to 10/21 on "less".
- Variant stop chip swaps "stop: all 3 heads" -> "stop: at least 2 heads" on "least"; variant-sol rows spaced 175 px.
