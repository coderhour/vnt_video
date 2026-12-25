# Four Colors of Socks: Sure of 3 Pairs?
Question `amc_practice_amc8_counting_template:c1-868` (Level 4). Answer **9 (choice D, index 3)**. Variant answer **12**. Parent: 2026-12-14-socks-in-the-dark (TWIN).
Prompt: A drawer has 10 red, 10 blue, 10 green and 10 black socks. A pair is two socks of the same color, and no sock is in two pairs. In the dark, what is the fewest socks Ted must take to be sure he has 3 pairs?
Choices: (A) 6 (B) 7 (C) 8 (D) 9 (E) 10
`narration.json` and `verify.py` are the contract. Shown == said: a line's numbers appear with that line, not before. Rows are KaTeX, >= 56 px; other numbers >= 48 px. Chime at the END of each reveal line.
Shared pieces: PauseCard with Countdown 5, trap cards (red border, one per wrong choice), SignOff on the last line.
Line numbers are 1-based inside each scene; `at()` counts from 0.
## Reuse the parent's scenes one to one (same scene ids). Changes only:
Colors: red #e0533d, blue #3b82f6, green #0cc281, black #333333, in this order everywhere. The parent has THREE colors in the main question; here FOUR, so four single slots.
- intro: drawer in the dark with four colors, three empty pair capsules.
- question: drawer rows show 10 red, 10 blue, 10 green, 10 black. Name Ted. Choices 6, 7, 8, 9, 10.
- asked: unchanged (green socks: 2 -> 1 pair, 4 -> 2 pairs, 3 -> still 1 pair).
- sol1-worst: L2 two gray pairs = 4 socks. L4 four slots glow, "at most 4 singles". L5 row 4 + 4 = 8.
  L6 colors fill in: both pairs red, singles red, blue, green, black; badges "5 red, 1 blue, 1 green, 1 black". L7 brackets: 5 red = 2 pairs + 1 single.
- sol1-plus1: L1 FOUR mini panels (+ red, + blue, + green, + black), each snapping onto a single. L3 8 + 1 = ?. L4 9, choice D green.
- sol2 ledger: L2 singles cap 4. L3 9 - 4 = 5. L4 5 rounds up to 6, 6 / 2 = 3 pairs. L5 8 - 4 = 4, 4 / 2 = 2 pairs. L6 the four 10s fade to gray.
- traps, cards A 6, B 7, C 8, E 10. L1 three neat pairs, 3 x 2 = 6, "lucky". L2 6 + 1 = 7. L3 hand 5 red, 1 blue, 1 green: 2 pairs.
  L4 the 8-sock hand, "one short". L5 8 + 2 = 10. L6 one new sock snaps onto a single, "+2" struck out.
- variant / try2: drawer with FIVE colors (add yellow #f5b700), 8 of each; pill "sure of 4 pairs?".
- variant-answer: three capsules (6 socks) + five single slots. L3 6 + 5 = 11; fill with 7 red and 1 of each other color. L4 11 + 1 = ?. L5 12.
- recap: parent cards, L3 SignOff with this video's last line.
## Traps
A 6: every sock pairs at once (luck). B 7: six plus one extra. C 8: biggest hand with two pairs. E 10: two new socks for the third pair.
## Not on screen before
A "singles" label or an unlucky hand: not before sol1-worst. 9 (outside the choices): not before sol1-plus1 L4. The variant's 11 / 12: not before variant-answer L3 / L5.
## Thumb
Hook "Three Pairs?" Figure: dark drawer, four sock colors half visible, three empty glowing capsules with "?". Do not draw 8 socks or two full pairs plus singles (that is trap C).
Counts are drawn true to number; nothing on screen is a length to measure, so no figure can act as a ruler.
