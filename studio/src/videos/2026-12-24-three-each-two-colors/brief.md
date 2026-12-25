# Build brief: 2026-12-24-three-each-two-colors

AMC 8-style, question `amc_practice_amc8_counting_template:c1-997` (difficulty 4). Answer **17** (choice D, index 3). Variant answer **21 (12 red, 7 blue, 5 green, 2 yellow; at least 4 of each of two colors)**.
Nearest video: `2026-12-01-marble-colors-tie` (NEAR: other question, no scene to copy).
`narration.json` and `verify.py` are the contract. Lines are 1-based within a scene. Frame 1920x1080, stage above y = 860. No lengths in this
question, so nothing to draw off-scale. Text at least 48 px, one equation per row, a number appears when it is said.
Colors: red `#f2555a`, yellow `#f5b82e`, blue `#4a7cf6`, green `#2fb36b`, purple `#7b61ff`; put a small letter (R/Y/B/G/P) in each colored part.
Traps use error `#ef4343`, right answers `#21c45d`. Chime at the end of each reveal line. Pauses: PauseCard, countdown 5.

Prompt (verbatim): "A bag has \(10\) red, \(8\) blue, \(6\) green and \(4\) yellow marbles. Without looking, what is the fewest marbles you must draw to be sure of having at least \(3\) marbles of each of two different colors?"
Choices: A 9, B 13, C 16, D 17, E 20.

Useful from the nearest video: its bag, its tray of color columns and the "+1" marble (four columns: see its variant-answer). Remove its tie badge.

## Not on screen before its line
- 17 or a tick on D: sol1-plus1 L4. 16 as a result, or a 10/2/2/2 tray: sol1-build L1. 28: sol2 L1. 12: sol2 L4. 20 as the variant's miss: variant-answer L4. 21: L6.
- Before the pause: only the bag's 10 / 8 / 6 / 4 and the small example trays of `asked`.

## Shared visual
Bag at the left with four color tags. Tray at the right: columns red, blue, green, yellow, marbles r 20, step 44 px, count under each column,
a dashed goal line at height 3 (height 4 in the variant). A column at the goal line gets a tick. Badge "goal" only when two columns have ticks.

## Scenes
- intro: bag, a hand reaching in, color hidden. question: prompt card, bag tags, choice row by L4; L3 goal line drawn.
- asked: L1 tray 3 red, 3 blue "goal"; then 4 green, 3 yellow "goal". L2 tray red only, one tick, "not yet". L3 card "works for EVERY draw of that size".
- sol1-idea: L1 chip "miss the goal as long as you can". L2 one column free, the others capped at 2. L3 red fills to 10.
- sol1-build: L1 2 blue, 2 green, 2 yellow drop in, `10 + 2 + 2 + 2 = 16`. L2 one tick only. L3 `8 + 2 + 2 + 2 = 14`. L4 mini rows 12 and 10; 16 circled.
- sol1-plus1: L1 one more marble, red struck. L2 it lands on blue, 2 to 3, "goal". L3 `16 + 1 = ?`. L4 `17`, chip D green.
- sol2: L1 full bag, `10 + 8 + 6 + 4 = 28`. L2 three columns capped at 2. L3 leftovers 8, 6, 4, 2 as hollow marbles. L4 the 8 fades, `6 + 4 + 2 = 12`.
  L5 `28 - 12 = 16`, "+ 1". L6 `17`.
- traps: one card per choice (below). variant: new bag tags 12 / 7 / 5 / 2, goal line at 4.
- variant-answer: L1 one free column, others capped at 3. L2 red 12, blue 3, green 3. L3 yellow 2, bag has no more yellow. L4 `12 + 3 + 3 + 2 = 20`.
  L5 one more marble lands on blue, "goal". L6 `21`.
- recap: L1 card "most you can miss with, + 1". L2 SignOff "Happy drawing!".

## Traps
- 16 (C): stops at the unluckiest draw. 13 (B): 10 red and 3 of one other color; L3 shows tray 10 / 1 / 1 / 1, no goal.
- 9 (A): 3 of each of three colors; tray 9 red, no goal. 20 (E): `10 + 3 + 3 + 3 + 1`; sure, but not the fewest.

## Thumb
Hook "Don't Peek!" (chip "AMC 8 Practice"). Figure: the bag with mixed marbles and a hand, one "?" marble. No counts, no tray.
