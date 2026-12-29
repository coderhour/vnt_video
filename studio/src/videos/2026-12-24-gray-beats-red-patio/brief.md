# Build brief: 2026-12-24-gray-beats-red-patio

AMC 8-style explainer, `amc_practice_amc8_mixed_template:c1-847` (Level 4). Answer **144**, index 2. Variant answer **256** (lead of 136).
NEAR (new script). Nearest video for looks: 2026-10-31-border-tiles (tile floor drawing only; that floor is a rectangle, a different question). The bank question has no figure.

Prompt (verbatim): "A square patio is made of \(1\)-foot square tiles. The tiles along the edge are red, and all the others are gray. There are \(56\) more gray tiles than red tiles. How many tiles are there in all?"
Choices, in order: \(100\), \(121\), \(144\), \(169\), \(196\).

## Global rules
- `narration.json` + `verify.py` are the contract. Line numbers are 1-based inside each scene. `caption_digits` is on; overrides are in `captions`.
- Choices are spoken by VALUE, never by letter. Prompt card and choice row on screen from question L1; the last question line pulses each choice as it is read.
- Every new number appears with the line that says it. Reveal lines: strong beat, chime at the line's end, correct choice turns green.
- try1 / try2: PauseCard with the question still visible, Countdown 5 = `hold`. Traps: red cards (#ef4343), the voiced one bright, the others dim.

## Never on screen early
- Before the pause: never a 12 × 12 grid, no side number, no 100 or 44 as counts. The patio drawn in intro / question / asked is a 6 × 6 SAMPLE (16 gray, 20 red) tagged "sample, not the real size"; 36 tiles is no choice, and red is ahead there.
- Before sol1-list L4: side 12. Before sol1-list L7: 144 as a result. Before variant-answer L2: 14. Before L3: 16. Before L4: 256.

## Shared visual
Tile grid: red edge tiles #ef4343 (light), gray inside #9ca3af, thin white gaps. Use error-red outlines + a cross for traps so they differ from red tiles.

## Scenes
- **intro**: sample 6 × 6 patio, "how many tiles?".
- **question** L2 patio outline and tiles; L3 edge turns red, inside gray; L4 `gray − red = 56`; L5 choices.
- **asked** L1 ring lifts off, gray square stays. L2 "red + gray = ?".
- **sol1-ring** L1 6 × 6 patio with side label 6. L2 arrows on both ends, `6 − 2 = 4`. L3 `16 gray`, `36 − 16 = 20 red`. L4 bar compare: red longer.
- **sol1-list** table side | gray | red | lead: L1 8, 36, 28, 8. L2 10, 64, 36, 28. L3 11, 81, 40, 41. L4 12, 100, 44, 56 (row turns green). L5 arrows: red +4 each step, gray grows faster. L6 `12 × 12 = ?`. L7 144.
- **sol2** (draw the general patio with a 10 × 10 gray square but label its side n until L7)
  L1 side n. L2 four red strips of n and four corner tiles separate. L3 each strip slides onto one gray column; four columns fade. L4 rectangle left: height n, width n − 4. L5 four corners cancel four more gray tiles: 56 left. L6 `56 + 4 = 60`. L7 `10 × 6 = 60`, n = 10. L8 ring back, 10 + 2 = 12, 144. L9 pill.
- **traps** L1 100: only the gray part lit. L2–L3 121 = 11 × 11: one-sided ring, then the second side added, 10 → 12. L4 196 = 14 × 14: ring added twice. L5–L6 169 = 13 × 13: 121 gray, 48 red, lead 73.
- **variant** L1 sample patio again (same "sample" tag). L2 `gray − red = 136`. No choices.
- **variant-answer** L1 strips and corners cancel, `136 + 4 = 140`. L2 `14 × 10 = 140`. L3 14 + 2 = 16, `16 × 16 = ?`. L4 256. L5 `196 − 60 = 136`.
- **recap** L1 edge and middle side by side with the difference. L2 SignOff "Keep counting!".

## Traps
100 = gray only (bank note) · 121 = ring added at one end · 196 = ring added again to 12 · 169 = no natural slip; its lead is 73.

## Thumb
Hook "Edge vs Middle" with the 6 × 6 sample patio cropped at the frame edge so its side cannot be counted. No numbers.

## As built (differs from the plan above)
- sol1-list: the patio on the right is redrawn at each side (8, 10, 11, 12, same tile size) with the gray square's size on it; L5 draws arrows between the table rows 10, 11, 12: +4, +4 for red, no number for gray (the voice says only "a lot more").
- sol2: strips land on the four right-hand gray columns and vanish with them; corners land on four tiles of the last column left, which come back outlined for `56 + 4 = 60`.
- traps: four stacked cards left, one figure right; 196 is the 12 x 12 patio with a dashed second ring; 11 x 11, 14 x 14 and 13 x 13 show as they are said.
- variant-answer: plain shapes without tile lines until "sixteen" (then the 16 x 16 patio).
- recap: middle - edge -> the side; SignOff starts 40% into L2.
- Thumb: a patio corner running off the frame (no side can be counted).

Title: `56 More Gray Tiles Than Red: How Big? | AMC 8 Geometry`
