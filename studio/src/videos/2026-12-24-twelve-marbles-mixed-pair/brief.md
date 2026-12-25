# Build brief: 2026-12-24-twelve-marbles-mixed-pair

AMC 8-style explainer, `amc_practice_amc8_counting_template:c1-984` (Level 4). Answer **3**, index 1. Variant answer **5** (15 marbles, 10/21).
NEAR (new script). Nearest video for looks: 2026-12-22-colors-in-four-marbles (bag and marble look only; unrelated question). The bank question has no figure.

Prompt (verbatim): "A bag has \(12\) marbles, some red and the rest blue, with more blue than red. When two marbles are drawn at random without replacement, the probability that they are different colors is \(\frac{9}{22}\). How many red marbles are there?"
Choices, in order: \(2\), \(3\), \(4\), \(8\), \(9\).

## Global rules
- `narration.json` + `verify.py` are the contract. Line numbers are 1-based inside each scene. `caption_digits` is on; overrides are in `captions`.
- Choices are spoken by VALUE, never by letter. Prompt card and choice row on screen from question L1; the last question line pulses each choice as it is read.
- Every new number appears with the line that says it. Reveal lines: strong beat, chime at the line's end, correct choice turns green.
- try1 / try2: PauseCard with the question still visible, Countdown 5 = `hold`. Traps: red cards (#ef4343), the voiced one bright, the others dim.

## Never on screen early
- Before the pause: the bag is closed or its marbles are gray with "?". Never draw a countable red / blue split (no 3 red, no 9 blue). "more blue than red" is a text chip.
- Before sol1-product L4: 3 and 9 as a pair. Before sol1-product L7: "3 red". Before variant-answer L3: 5 and 10; before L5: "5 red".

## Shared visual
Bag plus marbles: red #ef4343, blue #3b82f6, letters R / B on them. Fractions as stacked KaTeX. A reds × blues grid is the key picture for mixed pairs.

## Scenes
- **intro**: closed bag, "12 marbles", "? red".
- **question** L2 bag tag 12. L3 chip "more blue than red"; two gray marbles come out, the first stays out. L4 `P(different colors) = 9/22`. L5 choices.
- **asked** L1 arrow from 9/22 back to the bag. L2 chip "blue > red" pinned; it stays through solution 1.
- **sol1-pairs** L1 "all ways to grab 2". L2 `12 × 11 = 132`. L3 pair (1st, 2nd) and its flip merge, `132 ÷ 2 = 66`. L4 `9/22 = 27/66` with × 3 top and bottom. L5 "27 mixed pairs".
- **sol1-product** L1 one red joins to any blue. L2 `reds × blues = 27`, `reds + blues = 12`. L3 two empty boxes. L4 3 and 9. L5 `1 × 27`, `1 + 27 = 28` crossed out. L6 the 9 turns blue, `red = ?`. L7 3 red; choice 3 turns green.
- **sol2** L1 bag of 2 R, 10 B. L2 `2/12 × 10/11 = 20/132`. L3 the other order, `20 + 20 = 40` over 132. L4 target `9/22 = 54/132` (× 6), 40 < 54. L5 3 R, 9 B: `3 × 9 = 27`, `27 × 2 = 54`, match. L6 4 R: `32 × 2 = 64`, too many; 8 and 9 fail the chip "blue > red". L7 pill.
- **traps** table reds | blues | mixed pairs. L1–L2 9, 3, 27, then the chip "blue > red" fails. L3 2, 10, 20, then 4, 8, 32. L4 8, 4, 32 and the chip fails too. L5 "one order only": `reds × blues = 54?`. L6 `6 × 6 = 36` is the biggest; 54 cannot be reached.
- **variant** L1 bag tag 15, "more blue than red". L2 `P = 10/21`. L3 "? red". No choices.
- **variant-answer** L1 `15 × 14 = 210`, `210 ÷ 2 = 105`. L2 `10/21 = 50/105`. L3 product 50, sum 15, then 5 and 10. L4 the 10 turns blue, `red = ?`. L5 5 red.
- **recap** L1 `mixed pairs = reds × blues`. L2 "product + sum → two numbers". L3 SignOff "Keep those marbles rolling!".

## Traps
9 = right product, ignores "more blue than red" (bank note) · 2, 4 = wrong number of mixed pairs (20, 32) · 8 = 32 pairs and more red. No made-up slips for 2, 4, 8. Extra: counting one order only needs a product of 54, impossible.

## Thumb
Hook "What's Inside?" with a closed bag, one red and one blue marble beside it, and a big "?". No split, no fraction worked out.

Title: `12 Marbles and One Clue: How Many Red? | AMC 8 Probability`
