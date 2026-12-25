# Build brief: 2026-12-24-five-blame-both-neighbors

App-only AMC 8-style explainer, `amc_practice_amc8_mock_test_template:c2-778` (Level 4). NEAR: `2026-12-14-round-table-knights` has nine seats, another
sentence ("at least one neighbor is a liar") and asks for a maximum. Reuse only its table drawing (round table, seats, knight / liar tokens), none of its seatings.
Answer **2 (choice C, index 2)**. Variant answer **3**. Lines are 0-based.

Prompt (verbatim): "Five people sit around a round table. Each is either a knight, who always tells the truth, or a liar, who always lies. Each person says, "Both of my neighbors are liars." How many knights are at the table?"
Choices: A 0, B 1, C 2, D 3, E 4.

## Figure
Round table, 5 seats at 72° steps, seat 1 at the top, numbered clockwise in the notes only. Before the pause every token is grey "?" with the same speech bubble.
Knight token = violet #7b61ff shield "K", liar token = orange "L". Sentence that fits = green ring; sentence that breaks = red #ef4343 ring.

## Scenes
- intro: five grey tokens, each points left and right.
- question: L1 table; L2 legend K / L; L3 the bubble; L4 "knights = ?"; L5 choices one by one.
- asked: one token, its left and right neighbours glow, then five empty check boxes.
- try1 / try2: PauseCard, 5 s, question card still visible.
- sol1-rules: L1 tile "L K L"; L2 tile "L L L" crossed for a liar in the middle, then tiles "K L L", "L L K", "K L K" ticked.
- sol1-test: L0-L1 seats LLLLL, all five bubbles turn true, red; L2 K L L L L; L3 seats 3 and 4 red; L4 three K with a gap between each, a liar in each gap; L5 "3 + 3 = 6 > 5", 4 greyed.
- sol1-answer: L0 seats K L K L L clockwise; L1 green rings one by one, five boxes tick; L2 "knights = [ ]"; L3 2; L4 choice C ticks.
- sol2: L0 LLLLL crossed, walker at a K; L1 arc cut before each K, "K K" crossed; L2 "L L L" with the middle one red; L3 tiles "K L" = 2 and "K L L" = 3; L4 5 = 2 + 3 bar; L5 two arcs on the table, one K each.
- traps: L0 A all L; L1 B K L _ _ L; L2 seats 3 and 4 red; L3 D K L K L K; L4 seats 5 and 1 touch, red; L5 E one L, touching K's red.
- variant: 7 grey seats. variant-answer: L0 tiles 2 and 3; L1 2 + 2 + 2 = 6, one seat over; L2 3 + 3 + 1 crossed, then 3 + 2 + 2; L3 seats K L L K L K L with arcs, no count shown; L4 3.
- recap: L0 the two rule tiles, then a check mark runs round the table; L1 SignOff "See you next time!".

## Not on screen before
Any K or L token on a seat before sol1-test; a second knight at the table before sol1-test L4; 2 as the number of knights before sol1-answer L3; variant tokens before variant-answer L3, 3 before L4.

## Traps (no bank notes: all worded "if" or shown to fail)
A 0: everyone a liar, every sentence true. B 1: stops after K between two L. D 3: alternates K L K L K, ends touch (3 is also the number of liars). E 4: one liar, knights touch.

## Thumb
Hook "Who's Honest?". Figure: round table, five grey "?" tokens, one bubble "Both neighbors: liars!". No K or L tokens.
