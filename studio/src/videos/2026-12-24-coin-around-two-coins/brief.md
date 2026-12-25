# Brief: 2026-12-24-coin-around-two-coins

Answer **960, choice D (index 3)**. Variant answer **1080**. Parent `2026-11-18-coin-rolls-around` (THREE coins in a row).
Prompt (verbatim): "Two equal coins lie touching on a table and are held fixed. A third equal coin rolls without slipping all the way around the outside of the pair, staying in contact with them, until it is back where it started. Through how many degrees does the rolling coin turn?"
Choices A–E: 480, 720, 840, 960, 1440 (degrees). Lines are 0-based within each scene.

## Figure (radius 1, y up)
- Fixed coins L = (−1, 0), R = (1, 0). Rolling center P starts at (−1, 2), on top of L (as in the bank figure), and moves CLOCKWISE:
  about L 90° → 60°, reaching S = (0, √3); about R 120° → −120° through (3, 0), reaching S' = (0, −√3); about L −60° → −270° through (−3, 0).
- Arrow angle φ = 2 × sweep so far, clockwise from up. Total sweep 480, so φ ends at 960 = 2 turns + 240: the arrow does NOT end upright.
- Switches S, S': triangle L-R-S has all sides 2. Never tween P in a straight line. Path spans x −3…3, y −2…2, plus one radius.
- Equal coins must look equal, so there is no off-scale version. No radius label before `row`; the prompt gives none.

## Not on screen before
- Any full trip with the arrow, a turn counter or a dashed center path: not before `warmup` (one coin) / `sweep` (two coins).
- 960 or 2⅔ turns: before `sweep` 5. 540 and 1080: before `variant-answer` 2 and 3. 480 as a sum: before `sweep` 3.

## Scenes
- intro 0: NEW. Two fixed coins, third on top of L, rocking slightly; "?" on "spin". No trip, no arrow.
- question 0–1: NEW, two coins with a "fixed" tag, third coin drops onto L; a curved arrow hints the direction. 2–3: same.
- asked 0: parent's line 1; goal chip "total turn = ?°". try1: same pause card.
- warmup 0–2, 4–6: same scene (one coin). 3 NEW: "2 turns = 720°".
- row 0: NEW, `1 + 1 = 2` from a fixed center to P. 1–3 same words: arcs about TWO coins; triangle L-R-S, sides 2; coin resting at S.
- sweep 0: NEW, 60° marked at L in triangles L-R-S and L-R-S'. 1: `360° − 120° = 240°`. 2: right coin 240°.
  3: `240° + 240° = 480°`. 4: `2 × 480°`, roll the coin once around with the arrow. 5: `= 960°`, chip D green, chime.
- center 0, 2, 3, 8: same. 1: flat road, `2π` for radius 1. 4: 480° of radius-2 arcs. 5: `480/360 = 4/3`, `4/3 × 4π = 16π/3`.
  6: `16π/3 ÷ 2π = 8/3 = 2⅔` turns. 7: `8/3 × 360° = 960°`.
- traps 0–6: below; 6 is the parent's habit card.
- variant 0–1: NEW. Fixed centers (−1, 0), (1, 0), (0, √3); fourth coin on top at (0, √3 + 2). No numbers.
- try2: same. variant-answer 0: at one fixed coin, three triangles of side 2 (the fixed one in the middle, one switch triangle on each side).
  1: `360° − 3 × 60° = 180°`. 2: `3 × 180° = 540°`, then `× 2`. 3: `1080°`, green, chime (3 full turns, arrow upright).
- recap 0–2: same words, with the two-coin figure. Sign-off "Keep rolling!".

## Traps
- A 480 (line 0): the sweep, not doubled (bank note).
- B 720 (line 1): pair treated as one single coin, two turns.
- C 840 (lines 2–3): 480 rolling + 360 for one trip; the carrying is really 240 around EACH coin, 480.
- E 1440 (lines 4–5): two full loops, 720 each; the coins sit in each other's way (gray out the 120° of each loop that is blocked).

## Thumb
Chip "AMC 8 Practice". Hook "Count the Spins" ("Spins" red). Figure: the two coins with the third on top and a "?". No path, no numbers.
