# Build brief: 2026-12-28-ten-coin-ring-no-heads-together

Question `amc_practice_amc10_counting_template:c2-004` (AMC 10, level 4). Answer **B = 123/1024** (index 1). Variant (eight coins) answer **47/256**.
Parent: `2026-11-18-spinner-red-blue` (6 sections, red/blue, a count, answer 18).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "Ten fair coins are placed around a circle, so each coin has two neighbors, and all ten are flipped. What is the probability that no two neighboring coins are both heads?"
Choices: A \(\frac{89}{1024}\), B \(\frac{123}{1024}\), C \(\frac{9}{64}\), D \(\frac{199}{1024}\), E \(\frac{233}{1024}\). Draw with `\\dfrac`.

## What differs from the parent
- Ten COINS (H / T), not a spinner with six wedges: no pointer, no paint, no Mia, no red/blue wording, no "turned colorings" note. The answer is a probability, so 1024 appears.
- Solution 1 is now the split on coin 1 (the parent only used it on a trap card). The parent's "count the reds" solution is gone. Solution 2 = the parent's cut-and-tape.
- The row chain runs to 10 (and 11 on trap E). Traps C, D, E and the variant (eight coins, not seven sections) are new.
- Leftovers to grep for: 18, 29, 20, 17, "section", "spinner", "red", "blue", "color", "Choice C!", "AMC 8". (21 and 13 are true here as row counts.)

## Figures
- **Ring**: centre (480, 480), coin centres on radius 250, coin radius 62; coin k at angle -90 + 36(k - 1) degrees (screen y down), so coin 1 is at the top and numbers go clockwise.
  Neighbour centres are 154 px apart, so there is a 30 px gap: coins don't overlap. Numbers 1-10 (48 px) on radius 155, inside the ring. The middle (radius ~110) stays free.
- **Variant ring**: same centre and radii, 8 coins, 45 degrees apart.
- **Coins**: heads = gold face, dark "H"; tails = silver face, dark "T"; unflipped = plain grey, no letter. Letters 56 px. Red `#ef4343` only for a clash ring or a strike, never a coin face.
- **Straight row**: coins 100 px wide, 16 px gap, numbers under them. Ten coins = 1144 px, x 388 to 1532.
- **Chain**: boxes 150 px wide, 20 px gap; ten boxes = 1680 px, x 120 to 1800. Header "coins in the row", box label 1, 2, ... 10, count under it. A box stays empty until its count is spoken.

## Not on screen too early
- No count of good patterns before sol1-row. 34 not before sol1-build L2, 89 not before sol1-build L4 (sol1-cases shows "row of 9: ?" and "row of 7: ?").
- 123 and a tick on B not before sol1-finish L1 / L2. 144 not before sol2 L1. 233 (chain box 11) only on trap E L7. Apart from the choice chips, of course.
- Variant: 256, 34, 13, 47 only in variant-answer. No working on the variant or try2 cards.
- Don't show a "good patterns" gallery or counter before the reveal.

## Scenes
- **intro**: ring of 10 grey coins from frame 0; they flip and land H T T H H T H T T T (coin 1 to 10). Coins 4 and 5 get a red clash ring on "neighbors". No numbers yet.
- **question**: full question card with the choices row from the first frame (visible by frame 240), ring grey again. L0 marks coin 1 and its two neighbours on "two neighbors". L1 marks "no two neighboring coins are both heads", choices pulse. L2 nothing new.
- **asked**: L0 numbers 1-10 appear clockwise; coins 2 and 3 show H H with a clash ring, then T T with a green check. L1 coins 10 and 1 pulse with an arc between them. L2 `2^{10} = 1024`, tag "all equally likely". L3 goal chip "Count the good patterns". Question and choices stay visible.
- **try1**: pause card with the question, choices and grey ring.
- **sol1-cases**: L0 coin 1 highlighted, the others dim. L1 coin 1 = T, slides out of the ring. L2 coins 2-10 unroll into a straight row of nine; a dashed gap mark shows that ends 2 and 10 don't meet; tag "row of 9: ?". L3 second ring: coin 1 = H, coins 2 and 10 turn T (forced). L4 coins 3-9 unroll into a row of seven, tag "row of 7: ?". Keep both cases as two small cards.
- **sol1-row**: L0 empty chain (boxes 1-9). L1 box 1 lists H, T and gets 2. L2 box 2 lists TT, TH, HT and gets 3, HH shown struck. L3 "[any good row] + T". L4 "[any good row] + T H", the T highlighted as forced.
- **sol1-build**: arcs from the two previous boxes on every step. L0 box 3 `2 + 3 = 5`. L1 box 4 `3 + 5 = 8`, box 5 `5 + 8 = 13`, box 6 `8 + 13 = 21`. L2 box 7 `13 + 21 = 34`. L3 box 8 `21 + 34 = 55`. L4 box 9 `34 + 55 = 89`. Boxes 7 and 9 glow: the two we need.
- **sol1-finish**: L0 the two case cards return, "row of 9: 89", "row of 7: 34". L1 `89 + 34 = 123`. L2 `\dfrac{123}{1024}`, B green, chime. L3 `1024 = 2 x 2 x ... x 2` (ten twos), tag "123 is odd". 
- **sol2**: L0 scissors between coins 10 and 1; the ring unrolls into a row of ten. L1 chain box 10 `55 + 89 = 144`. L2 the row bends back, tape on the 10|1 joint. L3 row H T _ _ _ _ _ _ T H: coins 1 and 10 = H, then 2 and 9 turn T. L4 coins 3-8 boxed, "row of 6", chain box 6 = 21 glows; example H T H T T T H T T H, struck. L5 `144 - 21 = 123`, green check. L6 chip "know the straight-row count? cut and tape".
- **traps**: one card per choice. L0 C: `\dfrac{144}{1024} = \dfrac{9}{64}`. L1 the straight row with the missing 10|1 joint flashing. L2 A: ring with coin 1 locked on T, box 9 = 89. L3 coin 1 turns H, "+ 34". L4 D: two rows labelled "one coin too long". L5 `144 + 55 = 199` (true: strike the row labels "10 and 8", not the sum), then "9 and 7" in green. L6 E: arrow past box 10 to a new box 11 (first slide the chain left 170 px and fade box 1: box 11 would start at x 1820 and run off screen). L7 `89 + 144 = 233`, label "straight row of 11". L8 habit card with the taped 10|1 joint.
- **variant**: L0 ring of 8 grey coins, numbered 1-8. L1 the rule on the card. **try2**: pause card, same card.
- **variant-answer**: L0 `2^8 = 256`, coin 1 highlighted. L1 coin 1 = T, coins 2-8 as a row of seven, chain box 7 = 34. L2 coin 1 = H, coins 2 and 8 = T, coins 3-7 as a row of five, box 5 = 13. L3 `34 + 13 = 47`, then `\dfrac{47}{256}`, chime. L4 row of eight, box 8 = 55. L5 coins 1 and 8 = H, 2 and 7 = T, coins 3-6 boxed, box 4 = 8. L6 `55 - 8 = 47`, green check.
- **recap**: L0 ring with coin 1 highlighted, branches "tails" and "heads". L1 each branch ends in a straight row (9 and 7), small chain beside it. L2 `<SignOff text="Keep that pencil moving!" />`.

## Traps in one line each
A 89: only coin 1 tails (forgets the 34) · C 9/64 = 144/1024: straight row of ten, coins 10 and 1 both allowed heads · D 199 = 144 + 55: rows of 10 and 8 instead of 9 and 7 · E 233 = 89 + 144: one chain step too far, straight row of eleven.
A and C are the bank's stories; D and E are ours, so they stay worded "what you'd get if...".

## Thumb
Chip "AMC 10 Practice", hook **"Mind the Neighbors"** ("Neighbors" red). Figure: the big ring of ten coins, some H, some T, two neighbours still spinning. No numbers, no 1024, no cut or straight row.

## As built
Single Composition.tsx (no helper files). Ring scenes use small rings (R 180, r 48; cases/traps R 130, r 36) because the question card and choices stay visible in question / asked / try1; the big ring (R 250, r 62) is intro, variant and the sol2 unroll. Chain boxes 150 px at y 580 with the "coins in the row" caption under them. Trap D shows two small rows (10 and 8) with an amber ring on the extra coin; trap E slides the chain 170 px and adds box 11. Variant answer uses a small ring that unrolls to a row of 7, then 5, then 8.
After review: case 1 card starts centred and slides left when case 2 comes; coins 2 and 10 numbered; sol2 ring numbered 1-10 until it unrolls; the variant question is printed in full on variant / try2; the variant-answer chain comes in complete with case 1 (every count was built in solution 1) and boxes are ringed when used; the chain fades out for the habit card.
