# Build brief: 2026-12-24-ribbon-twelve-fifteen

Question `amc_practice_amc8_number_theory_template:c1-308` (level 4). Answer **B = 24** (index 1). Variant (10 and 25 parts) answer **30**.
Nearest video (NEAR, that one counts only the shortest pieces): `2026-11-19-stick-red-blue-marks`; reuse its two-color tick and shared-mark helpers, stick becomes a ribbon.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 8-style", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "A ribbon has red marks that split it into \(12\) equal parts and blue marks that split it into \(15\) equal parts. It is cut at every mark. How many pieces are there?"
Choices: A \(23\), B \(24\), C \(25\), D \(26\), E \(27\).

## Not on screen too early
- Before sol1: the ribbon has NO marks (labels "red: 12 equal parts" above, "blue: 15 equal parts" below) and no cut lines, so nothing can be counted.
- 24 as the answer not before sol1-shared L7 (L6 shows `23 + 1 = ?`). Variant: plain ribbon; 30 as the answer not before variant-answer L5, so the violet ticks carry no number labels (only 0, 10 and 50).

## Scenes
- **intro**: plain ribbon, scissors gliding along it. **question**: L1 red label, L2 blue label, L3 question, L4 choices as read.
- **asked**: L0 both labels on one ribbon, one snip icon through the full width. L1 goal card "count the pieces".
- **sol1-marks**: L0 a small ribbon snipped once, then twice: 2 pieces, 3 pieces. L1 rule card "pieces = cuts + 1". L2 `12 parts -> 11 marks`, `15 parts -> 14 marks`. L3 `11 + 14 = 25`, "any shared?".
- **sol1-shared**: ribbon 0-60 to scale. L1 `60 / 12 = 5`, red ticks 5 ... 55. L2 `60 / 15 = 4`, blue ticks 4 ... 56. L3 ticks 20 and 40 turn violet. L4 60 at the end, "end, no cut".
  L5 `25 - 2 = 23 cuts`. L6 `23 + 1 = ?`. L7 `24`, B green.
- **sol2**: L0 three brackets 0-20, 20-40, 40-60. L1 zoom on the first: 4 red parts, 5 blue parts. L2 red 5 10 15, blue 4 8 12 16. L3 back out, 20 and 40 violet. L4 `3 + 4 = 7 cuts -> 8 pieces`, `3 x 8 = 24`.
  L5 chip "12 and 15 share the factor 3".
- **traps**: cards below; L4 `14 - 2 = 12` new blue ticks (all but 20 and 40), then `12 + 12 = 24`.
- **variant**: plain ribbon, labels 10 and 25. **variant-answer**: L0 `9 + 24 = 33`. L1 ribbon 0-50, `50 / 10 = 5`, `50 / 25 = 2`. L2 red ticks every 5, blue every 2. L3 four violet ticks (at 10, 20, 30, 40, unlabelled), the end 50 marked "no cut". L4 `33 - 4 = 29`, `29 + 1 = ?`. L5 `30`. L6 five brackets, `5 x 6 = 30`.
- **recap**: L0 a violet tick "count once" and "pieces = cuts + 1". L1 two tick rows meeting. L2 `<SignOff text="See you next time!" />`.

## Traps in one line each
A 23: cuts, not pieces · C 25: `11 + 14` and stop · D 26: `25 + 1`, shared spots forgotten · E 27: `12 + 15`.

## Thumb
Chip "AMC 8 Practice", hook **"Snip Every Mark"** ("Mark" red). Figure: plain ribbon with scissors, labels "12" red and "15" blue, no ticks.
