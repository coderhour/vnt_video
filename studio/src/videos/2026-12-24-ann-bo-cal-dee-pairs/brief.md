# Build brief: 2026-12-24-ann-bo-cal-dee-pairs

AMC 8-style explainer, `amc_practice_amc8_counting_template:c1-351` (Level 4). Answer **1/35**, index 2 (choice C). Variant answer **1/63 (ten friends, five pairs)**.
NEAR (new script). Nearest topic: 2026-12-01-doubles-refuse-partner (eight players in four pairs, a different question); borrow only its look for friends and pair links.

Prompt (verbatim): "Eight friends, including Ann, Bo, Cal and Dee, are split at random into \(4\) pairs. What is the probability that Ann is paired with Bo and Cal is paired with Dee?"
Choices, in order: \(\frac{1}{49}\), \(\frac{1}{42}\), \(\frac{1}{35}\), \(\frac{2}{35}\), \(\frac{1}{7}\).

## Global rules
- `narration.json` + `verify.py` are the contract. Line numbers below are 1-based inside each scene. `caption_digits` is on; overrides are in `captions`.
- No bank figure, nothing to scale. Say and show "AMC 8-style". Prompt card and choice row on screen from question L2; the last question line pulses each choice as it is read.
- Every number appears with the line that says it. Fractions are stacked KaTeX. Reveal lines: one strong beat, chime at the line's end, the correct choice turns green.
- try1 / try2: PauseCard with the question still visible, Countdown 5 = `hold`. Traps: red cards (#ef4343), the voiced one bright, the others dim.

## Never on screen early
- Before sol1-cal L6: 1/35 outside the choice row, or the product worked out. Before sol2-all L5: 105. Before variant-answer L4: 63.
- Before the pause no picture shows Ann linked to Bo together with Cal linked to Dee, except as dashed "wanted" links in intro and asked.

## Shared visual
Eight friend tokens (round avatars with names). Ann and Bo purple #7b61ff, Cal and Dee green #0cc281, the other four gray with no names (one becomes "Eve" in sol2-good). A pair = a rounded link around two tokens.

## Scenes
- **intro**: four tokens Ann, Bo, Cal, Dee; dashed wanted links Ann-Bo, Cal-Dee; a shuffle of tokens that does not settle.
- **question** L2 all eight tokens and four empty pair boxes. L3 dashed links with "?". L4 choices.
- **asked** L1 the two dashed links and a chip "both". L2 the four gray tokens glow.
- **sol1-ann** L1 Ann steps forward. L2 seven faint lines from Ann to the others, "7 equally likely". L3 the Bo line turns solid, `1/7`.
- **sol1-cal** L1 Ann-Bo linked and moved aside, six tokens left. L2 five faint lines from Cal, a small x on a loop from Cal to Cal. L3 the Dee line solid, `1/5`. L4 a bar cut in 7, one part cut again in 5. L5 `1/7 × 1/5`. L6 `1/35`, choice C green.
- **sol2-all** L1 title chip "count every split". L2 Ann links, `7`. L3 the next friend, `5`. L4 `3`, then the last two link, `1`. L5 `7 × 5 × 3 = 105`.
- **sol2-good** L1 Ann-Bo and Cal-Dee locked. L2 Eve and three gray tokens: the 3 ways side by side. L3 `3/105 = 1/35`. L4 two chips: "step by step: fast", "count all: a check".
- **traps** see below; L3 Ann and Bo tokens grayed out; L4-L5 Cal with a loop to itself crossed out, 6 becomes 5; L6-L7 Ann-Bo and Bo-Ann cards merge into one.
- **variant** L1 ten tokens, names Fay, Gus, Hal, Ivy, five pair boxes. L2 dashed links. No choices.
- **variant-answer** L1 `1/9`. L2 eight tokens left, `1/7`. L3 `1/9 × 1/7`. L4 `1/63`.
- **recap** L1 pool shrinks by two each time: 8, 6, 4, 2. L2 "chance × chance". L3 SignOff "See you soon!".

## Traps
1/7 = Ann's part only (bank note) · 1/49 = 1/7 squared (bank) · 1/42 = 1/7 × 1/6, Cal counted as a possible partner (bank) · 2/35 = Ann-Bo counted in both orders (bank).

## Thumb
Hook "Perfect Partners?". Four tokens A, B, C, D with a dashed link and "?" between each pair. No fractions, no 7 or 5.

Title: `Ann Gets Bo, Cal Gets Dee? | AMC 8 Probability`
