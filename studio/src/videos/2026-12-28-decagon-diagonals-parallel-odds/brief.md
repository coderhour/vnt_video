# Build brief: 2026-12-28-decagon-diagonals-parallel-odds

Question `amc_practice_amc10_mock_test_template:c1-801` (level 4). Answer **C = 3/7** (index 2; 15 of 35 diagonals). Variant (regular dodecagon, same question) answer **4/9** (24 of 54).
Parent: `2026-12-01-stop-sign-diagonals` (octagon, "how many", answer 8; its variant was the decagon COUNT 15).
`narration.json` (58 lines) and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, `\dfrac`,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "A diagonal of a regular decagon is chosen at random. What is the probability that it is parallel to at least one side of the decagon?"
Choices: A \(\dfrac{2}{7}\), B \(\dfrac{1}{3}\), C \(\dfrac{3}{7}\), D \(\dfrac{1}{2}\), E \(\dfrac{4}{7}\).

## What differs from the parent
- Decagon, not octagon: 5 heights, 3 level diagonals, 5 directions. The lines through the center ARE parallel to a side here (in the octagon they were not).
- It asks for a probability: new scene `sol1-total` (35 diagonals), and solution 2 ends at 3 of 7 with no double count to fix.
- Solution 3 (odd and even corner labels) is new. Traps and variant are new. No stop sign, no Gus, no red fill.
- Leftovers to remove from copied scene code: 8, 12, 16, 20, four directions, eighth of a turn, "4 × 2", the octagon points, choice chips 4/8/12/16/20.

## Figures (exactly regular, flat top; corner k counterclockwise from top-left; y down)
Decagon, centre (960, 470), R = 300. Shift or scale all points together.
```
0 (867.3, 184.7)   9 (1052.7, 184.7)   top side
1 (717.3, 293.7)   8 (1202.7, 293.7)
2 (660.0, 470.0)   7 (1260.0, 470.0)   2-7 passes through the center
3 (717.3, 646.3)   6 (1202.7, 646.3)
4 (867.3, 755.3)   5 (1052.7, 755.3)   bottom side
```
Good diagonals (15) skip 2 or 4 corners, by direction (sum of labels mod 10):
sum 9: 1-8, 2-7, 3-6 · sum 1: 2-9, 3-8, 4-7 · sum 3: 0-3, 4-9, 5-8 · sum 5: 0-5, 1-4, 6-9 · sum 7: 0-7, 1-6, 2-5.
The other 20 skip 1 (10 of them) or 3 (10), and sit 18 degrees from the nearest side direction.
Dodecagon (variant), same centre and R:
```
0 (882.4, 180.2)   11 (1037.6, 180.2)  top side
1 (747.9, 257.9)   10 (1172.1, 257.9)
2 (670.2, 392.4)   9 (1249.8, 392.4)
3 (670.2, 547.6)   8 (1249.8, 547.6)
4 (747.9, 682.1)   7 (1172.1, 682.1)
5 (882.4, 759.8)   6 (1037.6, 759.8)   bottom side
```
Corner numbers appear ONLY in sol3. Colors: good green `#21c45d`, tilted grey `#9aa0a6`, level accent `#0cc281`, guides and fold `#7b61ff`, traps `#ef4343`.

## Not on screen too early
- Before the first pause: no diagonal colored by parallel or not, no 15, no 35, no pairs or heights.
- 15 not before sol1-spin L4 (L3 shows `5 × 3 = ?`). 35 not before sol1-total L1. 3/7 as a result, or a tick on C, not before sol1-total L3 (L2 shows `15/35 = ?`).
- sol2: 3/7 not before L7 (L6 shows "3 of 7 match" on the fan, result `= ?`).
- Variant: no diagonals drawn in `variant` / `try2`; 24 not before variant-answer L2, 54 not before L3, 4/9 not before L5 (L4 shows `24/54 = ?`).

## Scenes
- **intro**: frame 0 has a small square (left) and the big decagon (right), outlines only. L0 the square's two diagonals draw, visibly tilted against its sides. L1 all 35 decagon diagonals draw fast in one thin grey, then a "?" pill. No count.
- **question**: decagon left (centre ~(520, 470), R ~240), question card right from L0. L1 tick marks on the 10 sides. L2 one grey diagonal flickers around (random pick), highlight "parallel to at least one side"; stop it on 0-4, never on a good one. L3 the five chips as read.
- **asked**: L0 a side flashes "side", then 0-2 in dark grey "diagonal". L1 train tracks icon, "one side is enough". L2 word fraction "parallel diagonals / all diagonals". No numbers.
- **try1**: PauseCard, question card and choices, plain decagon.
- **sol1-level** (decagon at (700, 470), notes panel right): L0 top side 0-9 glows, "flat on top". L1 dashed level guide through it. L2 vertical mirror line, pairs 0-9, 1-8, 2-7, 3-6, 4-5 light up with guides; "10 corners, 5 pairs". L3 0-9 and 4-5 bold, tags "top side", "bottom side".
  L4 1-8, 2-7, 3-6 draw green; dot at the center on 2-7; "3 level diagonals". L5 0-2 and 1-5 in grey, tag "tilted".
- **sol1-spin**: L0 the figure turns 36 degrees CLOCKWISE on screen, so the side that was 0-1 (upper left) lands on top; small arrow "1/10 turn". L1 the new level trio turns green (original labels 2-9, 3-8, 4-7). The old trio stays green, thinner.
  L2 quick turns for the rest; opposite sides glow together; "10 sides, 5 directions" with 5 small arrows. L3 back to flat top, all 15 in 5 shades; `5 × 3 = ?`. L4 `= 15`.
- **sol1-total**: L0 fresh decagon, corner 0 glows, its neighbors 1 and 9 dim, seven grey diagonals fan out; "7 from each corner". L1 `10 × 7 = 70`, then a separate row `70 ÷ 2 = 35`, both ends of one diagonal glowing. L2 `\dfrac{15}{35} = ?` with "÷ 5" top and bottom. L3 `= \dfrac{3}{7}`, C green.
- **sol2**: L0 the fan from corner 0. L1 tags by kind: 0-2, 0-8 skip 1; 0-3, 0-7 skip 2; 0-4, 0-6 skip 3; 0-5 through the center. L2 only 0-3 and side 1-2, dashed fold line through the center and the middle of 1-2. L3 right-angle marks where the fold meets 1-2 and 0-3; both green.
  L4 0-3 moves out to 4-9 (0 to 9, 3 to 4), stepping corner to corner, right-angle mark at the center; tag "every line through the center has a matching side". Then show 0-5 with its side 2-3 in green. L5 0-2, 0-8, 0-4, 0-6 grey, "tilted".
  L6 the fan with 0-3, 0-5, 0-7 green, "3 of 7"; the fan hops to two more corners, same picture. L7 `\dfrac{3}{7}`. L8 pill "all corners alike: look from one corner".
- **sol3**: L0 labels 0 to 9 appear outside the corners. L1 even labels purple, odd labels orange; sides pulse, "even + odd = odd". L2 side 0-9 steps down to 1-8, 2-7, 3-6, 4-5 (corner to corner), the two label colors swap at each step; tag "sum stays odd".
  L3 0-5 steps in to 1-4, then 2-3 (a side), all three parallel. L4 `5 × 5 = 25`, then a separate row `25 - 10 = 15`. L5 `\dfrac{15}{35} = \dfrac{3}{7}`.
- **traps** (red card per choice, mini decagon R ~170): L0 A: only the 10 skip-2 diagonals green, the 5 center lines dashed red "forgotten"; `\dfrac{10}{35} = \dfrac{2}{7}`. L1 same card, the 10 sides glow red, "sides aren't diagonals". L2 B: `\dfrac{15}{45} = \dfrac{1}{3}`. L3 `35 + 10 = 45`, the 10 sides struck out.
  L4 D: coin icon; `35 = 17 + 18` may NOT be shown (not spoken), just "35 is odd". L5 E: the 20 tilted diagonals red; `\dfrac{20}{35} = \dfrac{4}{7}`, tag "NOT parallel".
- **variant**: L0 dodecagon with tick marks. L1 the question text. **try2**: PauseCard over it.
- **variant-answer**: L0 pairs 0-11, 1-10, 2-9, 3-8, 4-7, 5-6 with guides; "12 corners, 6 pairs". L1 0-11 and 5-6 tagged "sides"; 1-10, 2-9, 3-8, 4-7 green, "4 level diagonals" (none passes through the center). L2 6 direction arrows; `6 × 4 = 24`.
  L3 nine diagonals fan from corner 0; `12 × 9 = 108`, then `108 ÷ 2 = 54`. L4 `\dfrac{24}{54} = ?` with "÷ 6". L5 `= \dfrac{4}{9}`.
- **recap**: L0 card "same direction = parallel: sort by direction". L1 word fraction "(one direction × number of directions) / all diagonals" with the mini decagon and its level trio. L2 `<SignOff text="Keep exploring!" />`.

## Traps in one line each
A 2/7: 10/35, the 5 center lines forgotten, or the 10 sides counted · B 1/3: 15/45, sides added to the total · D 1/2: "it is or it isn't" · E 4/7: 20/35, the ones that are NOT parallel.

## Thumb
Chip "AMC 10 Practice", hook **"Match the Edge?"** ("Edge?" red). Figure: big decagon, all 35 diagonals thin grey, 0-4 (not a good one) thicker in dark grey with a "?". No green lines, no counts, no fraction.
Title pairs considered: "A Random Decagon Diagonal: Parallel? | AMC 10 Probability" / "Lucky Line?" was the runner-up; the chosen title carries the searched words "decagon diagonals parallel to a side".

## As built (deviations)
- Level scene and variant-answer: figure at cy 450 / R 290 so the side chips clear the caption. Pause cards: choices as a row of KaTeX fractions, decagon below.
- sol1-total L2 and variant-answer L4 show `15/35 = (15 ÷ 5)/(35 ÷ 5) = ?` (the "÷ 5" annotation inline). traps B: `45 = 10 + 35` (numbers in spoken order). Recap L1: three stacked words instead of a word fraction.
- Chimes at sol1-total L3, sol2 L7, sol3 L5, variant-answer L5.
- Review: the question card and choices slide in at the end of the intro (up by frame 240) and stay on screen in `asked`. sol1-total L2-L3 and variant-answer L4-L5 show the parallel diagonals green over all the others in grey. sol2 L4: 4-9 with side 1-2 green, 0-5 with side 2-3 blue; the 3/7 badge stays through L8.
