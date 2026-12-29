# Build brief: 2026-12-24-four-tiles-every-color

AMC 8-style explainer, `amc_practice_amc8_counting_template:c1-731` (Level 4). Answer **18**, index 0. Variant answer **42** (five tiles).
NEAR (new script). Nearest video for looks: 2026-11-17-tiles-three-colors (tile row look only; its tile-by-tile table is not used here). The bank question has no figure.

Prompt (verbatim): "Four tiles are in a row. Each tile is red, white or blue, and tiles next to each other must be different colors. How many rows use all three colors?"
Choices, in order: \(18\), \(24\), \(36\), \(48\), \(81\).

## Global rules
- `narration.json` + `verify.py` are the contract. Line numbers are 1-based inside each scene. `caption_digits` is on; overrides are in `captions`.
- Choices are spoken by VALUE, never by letter. Prompt card and choice row on screen from question L1; the last question line pulses each choice as it is read.
- Every new number appears with the line that says it. Reveal lines: strong beat, chime at the line's end, correct choice turns green.
- try1 / try2: PauseCard with the question still visible, Countdown 5 = `hold`. Traps: red cards (#ef4343), the voiced one bright, the others dim.

## Never on screen early
- Before sol1-bad: 24 − 6, "take away", "6 bad rows". Before sol1-bad L7: 18 as a result (it is only a plain choice chip). Before variant-answer L5: 42.
- Before the pause no full list of rows and no count next to a row.

## Shared visual
Row of rounded square tiles (≈ 150 px, small gaps), colors red #ef4343, white (#fff, dark outline), blue #3b82f6, with letters R / W / B so color is not the only cue. No lengths, so no scale issue.

## Scenes
- **intro**: four empty tiles with "?" and three paint dots (red, white, blue).
- **question** L2 empty row + three paints; L3 a "≠" between neighbors; L4 highlight "all three colors"; L5 choices.
- **asked** L1 two rule chips "neighbors differ", "all 3 colors used". L2 rows R W R B (green tick) and R W R W (red mark, tag "no blue").
- **sol1-all** L1 only the "neighbors differ" chip lit. L2 tile 1: badge 3. L3 tiles 2, 3, 4: badge 2 each, the previous tile's color crossed out in the paint dots. L4 `3 × 2 × 2 × 2 = 24`.
- **sol1-bad** L1 second chip lights. L2 R R with a red clash mark. L3 R W R W. L4 badges 3, 2, then two locked tiles. L5 `3 × 2 = 6` with the six rows: RWRW WRWR RBRB BRBR WBWB BWBW. L6 `24 − 6 = ?`. L7 18.
- **sol2** L1 four tiles, three paints. L2 two tiles get a "twins" ring. L3 three small rows, twins on 1 & 3, 1 & 4, 2 & 4. L4 all 6 pairs; 1-2, 2-3, 3-4 crossed as touching. L5 twins red, the last two spots W B then B W; badges 3 and 2. L6 tick between every pair of neighbors. L7 `3 × 3 × 2 = 18`. L8 "when to use" pill.
- **traps** L1–L2 24: the six two-color rows glow inside the 24. L3 81 = 3 × 3 × 3 × 3, a clash R R. L4–L5 36 = 6 × 3 × 2; the three touching pairs cross out. L6–L7 48 = 24 × 2, then `3 × 2 × 2 × 2` with an extra × 2 struck out.
- **variant** L1 five empty tiles + the three paints, "neighbors differ". L2 "all 3 colors used". No choices.
- **variant-answer** L1 `3 × 2 × 2 × 2 × 2 = 48`. L2 first two tiles filled, last three locked. L3 `3 × 2 = 6`. L4 `48 − 6 = ?`. L5 42.
- **recap** L1 two chips: "count all that fit" then "take away those missing a color". L2 SignOff "See you next time!".

## As built (differs from the plan above)
- Twins = violet star tiles; red marks (X) sit on the touching pair.
- **sol1-bad** L1 also shows all 24 rows (one column per first two tiles, the row that takes turns on top). L3-L4 one RWRW row stays for turns, badges, locks. L6-L7 the 24 rows again, top six struck.
- **variant-answer** L3-L5 the six five-tile rows stay on screen above `3 × 2 = 6` and `48 − 6`.
- Panels switch a few words into the next line where a result was said last, so it stays about 2 s. The trap card always lights on its own number's word.

## Traps
24 = forgot "all three colors" (bank note) · 81 = neighbors may match (bank note) · 36 = all three colors, touching allowed · 48 = one factor of 2 too many.

## Thumb
Hook "Use Every Color!" with four tiles: red, "?", "?", "?" and the three paint dots. No counts, no complete row, no alternating row.

Title: `4 Tiles, 3 Colors, None Left Out: How Many? | AMC 8 Counting`
