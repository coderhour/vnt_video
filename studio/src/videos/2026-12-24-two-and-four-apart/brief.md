# Build brief: 2026-12-24-two-and-four-apart

AMC 8-style, Level 4, `amc_practice_amc8_mixed_template:c1-490`. Answer **36 (choice C, index 2)**. Variant answer **192 (digits 1, 2, 3, 4, 5, 7; even; 2 and 4 apart)**.
Bank prompt (verbatim on the card): "The digits \(1\), \(2\), \(3\), \(4\) and \(5\) are each used once to make a \(5\)-digit number. The number is even, and the two even digits are not next to each other. How many such numbers are there?"
Choices A-E: 12, 24, 36, 48, 72.
No parent: written new. `2026-11-15-no-neighbor-digits` and `2026-12-24-one-to-five-no-neighbors` use the same digits with another rule; no numbers shared. L numbers are 1-based within a scene.

## Global rules
- Question card (verbatim prompt) and the choice row A-E on screen from the start of `question` and through try1.
- Shown = said: per line show only the numbers spoken in it, plus the standing figure. One equation per row, KaTeX >= 56 px, other numbers >= 48 px.
- Traps in red #ef4343, right counts in green #21c45d, primary #0cc281, secondary #7b61ff. Badge "AMC 8-style · Level 4".
- Pause scenes: `Countdown seconds={5}`. Sign-off: `SignOff`. Tiles are all the same size (no lengths carry meaning).
- The answer appears first in its own reveal line (green tick on its chip, chime at the line's end); same for the variant.

## Figure
Five digit tiles on five spots in a row (small labels 1st to 5th). Even tiles 2 and 4 violet, odd tiles 1, 3, 5 green.

## Scenes
- intro: tiles 2 and 4 with cross faces turn away from each other; other tiles faded.
- question: card + choices; L2 chips 1-5, L3 highlight "even" and "not next to each other", L4 choice chips pulse.
- asked: L1 two rule tags "even" and "2 and 4 apart". L2 14352 green tick; 13542 red cross with a spark between 4 and 2.
- sol1: L1 the 5th spot glows. L2 ghosts of 2 and 4 on it, "2 choices". L3 2 lands 5th, 4 waits above. L4 4 steps over 4th (red cross), then 1st, 2nd, 3rd
  (green ticks). L5 "3 choices"; the same picture with 4 last and 2 stepping.
- sol1-odds: L1 1, 3, 5 drop into the free spots. L2 3 × 2 × 1 = 6. L3 row 2 × 3 × 6. L4 = 36.
- sol2: L1 the "apart" tag greys out. L2 4 × 3 × 2 × 1 = 24. L3 2 × 24 = 48. L4 pair 2-4 framed on spots 4th and 5th. L5 2 × 6 = 12, bad pile.
  L6 48 − 12 = 36. L7 pill "bad ones quicker to count".
- traps: A 12 = the bad pile. B L2-L3 the 1st spot crossed out, 24, then 41352 green tick. D 48 = all even. E L5-L8: L6 the pair 2-4 slides over the
  4 neighbour places, 4 × 2 × 6 = 48; L7 120 − 48 = 72; L8 21435 with its last 5 marked "odd".
- variant: six spots, tiles 1, 2, 3, 4, 5, 7, the two rule tags, no choices.
- variant-answer: L1 6th spot, "2 choices". L2 5th crossed, 1st to 4th ticked, "4 choices". L3 4 × 3 × 2 × 1 = 24. L4 2 × 4 = 8, then 8 × 24. L5 = 192.
- recap: card "pickiest spot → other picky digit → the rest".

## Not on screen early
Before sol1: no glow on the last spot, no "2 or 4 last", no spot counts. 36 as a result only from sol1-odds L4; 192 only at variant-answer L5.

## Traps
A 12 = even with 2 and 4 touching. B 24 = one of the three spots missed (own story). D 48 = touching allowed (bank note). E 72 = apart but not always even (own story).

## Thumb
Hook "Don't Sit Together!" Figure: angry 2 and 4 tiles at arm's length, three "?" tiles, not in spot order. No spot marked.
