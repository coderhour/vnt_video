# Build brief: 2026-12-24-twin-ones-apart

AMC 8-style, Level 4, `amc_practice_amc8_mixed_template:c1-478`. Answer **18 (choice B, index 1)**. Variant answer **40 (digits 4, 4, 5, 5, 5, 6; the 4s apart)**.
Bank prompt (verbatim on the card): "The digits \(1\), \(1\), \(2\), \(2\) and \(3\) are arranged to make a \(5\)-digit number. The two \(1\)s may not be next to each other. How many such numbers are there?"
Choices A-E: 12, 18, 24, 30, 36.
No parent: written new. `2026-12-14-notebook-os-apart` and `2026-12-24-six-flags-in-a-row` are only the same topic; no numbers shared. L numbers are 1-based within a scene.

## Global rules
- Question card (verbatim prompt) and the choice row A-E on screen from the start of `question` and through try1.
- Shown = said: per line show only the numbers spoken in it, plus the standing figure. One equation per row, KaTeX >= 56 px, other numbers >= 48 px.
- Traps in red #ef4343, right counts in green #21c45d, primary #0cc281, secondary #7b61ff. Badge "AMC 8-style · Level 4".
- Pause scenes: `Countdown seconds={5}`. Sign-off: `SignOff`. Tiles are all the same size (no lengths carry meaning).
- The answer appears first in its own reveal line (green tick on its chip, chime at the line's end); same for the variant.

## Figure
Five spots in a row (labels 1st to 5th). Tiles: the 1s green, the 2s violet, the 3 orange. Equal digits are drawn identically.

## Scenes
- intro: the two 1 tiles try to stand side by side and bounce apart.
- question: card + choices; L2 the five tiles, L3 highlight "not next to each other", L4 choice chips pulse.
- asked: L1 12132 green tick, 21132 red cross on the 1s. L2 the two 2s touch, small green tick.
- sol1: L2 left 1 on 1st, twin steps to 3rd, 4th, 5th: "3 ways". L3 left on 2nd: 4th, 5th, "2 ways". L4 left on 3rd: 5th, "1 way".
  L5 left on 4th: 5th, red cross. L6 the 6 patterns as small strips; row 3 + 2 + 1 = 6.
- sol1-rest: L1 three free spots, the 3 steps through them, "3 ways". L2 the 2s fill in, "1 way". L3 row 6 × 3. L4 = 18.
- sol2: L2 3 on one of five spots; four left. L3 (4 × 3) / 2 = 6. L4 5 × 6 = 30. L5 the 1s glued into one double tile. L6 four pieces 11, 2, 2, 3.
  L7 4 × 3 = 12. L8 30 − 12 = 18, pill "touching is quicker to count".
- traps: A 12 = the glued pile. C L2 4 × 3 × 2 × 1 = 24 struck; L3 the 2s flash as twins, the glued 11 gets a cross. D 30 = everything. E L5 the 2s in two shades, 36;
  L6 swapping them leaves the number as it was.
- variant: six spots, tiles 4, 4, 5, 5, 5, 6, no choices.
- variant-answer: L1 left 4 on 1st, twin 3rd to 6th, "4". L2 3, 2, 1. L3 left 4 on 5th struck, row 4 + 3 + 2 + 1 = 10. L4 the 6 steps through four free spots, "4 ways". L5 10 × 4. L6 = 40.
- recap: card "rule digits first → drop in the rest"; L2 twin swap changes nothing.

## Not on screen early
Before sol1: no list of 1-placements, no glued tile. 18 as a result only from sol1-rest L4; 40 only at variant-answer L6.

## Traps
A 12 = the 1s together (bank note). C 24 = 4! with the 1s glued and the 2s treated as different (own story). D 30 = rule ignored (bank note). E 36 = the 2s treated as different (own story).

## Thumb
Hook "No Twin Huddles!" Figure: two 1 tiles pushing apart, tiles 2, 2, 3 scattered below. No spots, no glued tile.
