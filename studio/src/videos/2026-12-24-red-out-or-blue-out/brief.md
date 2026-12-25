# Build brief: 2026-12-24-red-out-or-blue-out
AMC 8-style, Level 4 of 5, question `amc_practice_amc8_mixed_template:c1-159`. Answer **31 (C, index 2)**. Variant answer **57 (8 red, 49 blue)**.
Parent: 2026-12-01-plus-minus-boxes (NEAR: no shared scenes to copy, only helpers). The bank has no figure. Visual language: two story panels side by side (red out / blue out), same box above both.
Title: Red Out or Blue Out: How Many Marbles? | AMC 8 Fractions
Prompt (verbatim): "A box has red and blue marbles. If one red marble is taken out, then \(\frac{1}{6}\) of the marbles left are red. If instead one blue marble is taken out, then \(\frac{1}{5}\) of the marbles left are red. How many marbles are in the box?"
Choices: A \(25\), B \(30\), C \(31\), D \(36\), E \(37\)

## Global rules
- `narration.json` and `verify.py` are the contract. Line numbers (L1...) are 1-based within each scene; `at()` is 0-indexed.
  A `captions` map writes fractions and short lists as digits: if you reword a line, update its key.
- Shown == said: a number appears with the line that says it, not earlier. Numbers >= 48 px, KaTeX rows >= 56 px, `\dfrac`, one step per row.
- Prompt card and choice row (A-E, order above) on screen from the question scene and still there on try1. try1/try2: PauseCard + 5 s countdown.
- Chime at the END of each reveal line. Traps in red `#ef4343`, struck when explained; the right choice in green `#21c45d`.
## Must not be on screen early
- Before the pause the box is closed or its marbles are a jumble cut off by the box edge, not countable; no red or blue totals. Fraction bars, if any, have no unit marks and are off-scale.
- 30 as "marbles left" first at sol1 L6; 31 as a result first at sol1 L9 (L8 shows `30 + 1 = ?`). 6 red / 25 blue only from sol1 L10.
- Variant: no choices on the card; 56 from variant-answer L2, 57 first at L5.
## Scenes
Red `#ef4343` marbles, blue `#3b82f6` marbles (trap marks use a cross, so red marbles are not read as wrong).
- intro: closed box, one grey "?" marble pops out, flickering red / blue.
- question: box left, card right. L3 panel "red out", `1/6` red; L4 panel "blue out", `1/5` red; L5 "?" on the box, pulse the choices.
- asked: L1 both panels start from the same box; L2 ring the full box.
- sol1: L1 "marbles left" equal in both panels. L2-L3 red rows of the two panels under each other (cut-off row, no count), one red missing: "differ by 1". L4 "1/6 whole, 1/5 whole".
  L5 list 30, 60, 90, ... L6 row `30: 5 | 6`, green "1 apart". L7 row `60: 10 | 12`, "2 apart", arrow "wider and wider". L8 `30 + 1 = ?`. L9 `31`, tick C. L10 real marbles: 6 red + 25 blue, then `5/30` and `6/30`.
- sol2: L1 `1/5 − 1/6`. L2 one bar of 30 cells, `6/30 − 5/30 = 1/30`. L3 the same bar under both panels. L4 one cell = one marble. L5 30 cells = 30 marbles, `+ 1 = 31`. L6 tip card.
- traps: L1 B, 30 with the taken marble beside it. L2 A, `31 − 6 = 25` blue. L3-L4 D, `6 × 6 = 36`, then the red panel with 5 reds left. L5 E, `37 − 1 = 36`, `36 ÷ 5` struck.
- variant: two panels `1/8`, `1/7`. variant-answer: L1 "same left, 1 apart"; L2 `8 × 7 = 56`; L3 `7 | 8`; L4 `56 + 1 = ?`; L5 `57`.
- recap: L1 the equal "left" tags; L2 `1/5 − 1/6` = one marble; L3 `<SignOff text="See you around!" />`.
## Traps in one line each
A 25 = blue marbles only; B 30 = marbles left (bank note); D 36 = 6 reds taken as 1/6 of the box; E 37 leaves 36, and 1/5 of 36 isn't whole.
## Thumb
"One Marble Out": closed box with a red and a blue marble above it, "?". No fractions worked out, no counts.
