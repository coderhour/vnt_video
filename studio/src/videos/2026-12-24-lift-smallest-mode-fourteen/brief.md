# Build brief: 2026-12-24-lift-smallest-mode-fourteen
AMC 8-style, `amc_practice_amc8_mock_test_template:c2-078` (Level 4). Answer **4** (choice B, index 1): only list 4, 6, 12, 14, 14. Variant answer **9**: 9, 11, 18, 21, 21.
Nearest video (NEAR, layout ideas only): `2026-11-18-median-after-adding` / seat row as in `2026-12-24-mode-twelve-only`. `narration.json` + `verify.py` are the contract.

Prompt (verbatim): "Five positive whole numbers have a mean of \(10\) and a median of \(12\). The number \(14\) is the only mode. What is the largest possible value of the smallest number?"
Choices, in order: A 3, B 4, C 5, D 6, E 10.

## Shared visual
Five equal seats, seat numbers 1–5 underneath. Median violet `#7b61ff`, mode green `#0cc281`, seat 1 (the goal) amber, seat 2 grey. Clue chips "mean 10", "median 12", "only mode 14".
## Global rules
- No figure, nothing to scale: tiles are ALL the same size (never sized by value), so nothing can be measured.
- One equation per row, numbers >= 48 px, a number appears when it is said. Reveals: one strong beat, chime at line end.
- Traps red `#ef4343`, correct chip green `#21c45d`. Lines are 1-based per scene. Traps marked "what you'd get if" are not from the bank: keep that wording.
## Not on screen early
- Before the pause: 50 in asked L1 and "median 12" on seat 3 in asked L2 are fine; no 14 in a seat, no 40, no 10 left over.
- 4 as the answer (seat 1, ✓ on B) not before sol1-share L5. Variant: filled seats only in variant-answer; 9 not before its L4. No choices on variant / try2.
## Scenes
- **intro**: five empty seats, a crown on a "14" chip; amber arrow up on seat 1.
- **question**: prompt card + chips on L1; L2 mean and median; L3 the mode; L4 the goal; L5 choice chips pulse.
- **asked**: L1 `5 × 10 = 50`; L2 order arrow, seat 3 "median 12"; L3 tally: 14 with the tallest stack. **try1**: pause card, prompt + chips.
- **sol1-seats**: L1 12 in seat 3; L2 bracket over seats 4–5; L3 one 14 among singles "tie", then two; L4 14, 14 lock in.
- **sol1-share**: L1 `12 + 14 + 14 = 40`, `50 − 40 = 10`; L2 a 10-block bar over seats 1–2; L3 cut 5 | 5, "two 5s, two 14s", red "tie"; L4 tag "below 5" on seat 1;
  L5 the cut moves to 4 | 6, both lock, chip B ✓; L6 full list with ticks.
- **sol2**: choice column from the top. L2 bracket 10; L3 10 | 0 ✗; L4 6 | 4 ✗ "out of order"; L5 5 | 5 ✗ "tie"; L6 4 | 6 ✓; L7 pill "asks for the largest? test from the top".
- **variant / try2**: card, five empty seats, "mean 16", "median 18", "only mode 21".
- **variant-answer**: L1 `5 × 16 = 80`, 18, 21, 21 seated; L2 `18 + 21 + 21 = 60`, `80 − 60 = 20`; L3 10 | 10 red "tie"; L4 9 (and 11); L5 list with ticks.
- **recap**: L1 "split what's left as evenly as the clues allow"; L2 "one mode → watch for ties"; L3 `<SignOff text="Until next time!" />`.
## Traps
- C 5 (L1–2): 5, 5, 12, 14, 14 has two modes. E 10 (L3): the sum of the two smallest. D 6 (L4): the second number of the right list.
- A 3 (L5): 3, 7, 12, 14, 14 is valid, not the largest (the bank's note on A says the same; "does not follow" is its note on D).
## Thumb
Hook **"Raise the Bottom!"** (red "Bottom!"). Five empty seats, seat 1 glowing with an up arrow, chips "mean 10", "median 12", "only mode 14". No number in a seat.

## As built (Composition.tsx)
Five-seat row copied from `2026-12-24-mode-twelve-only` (Seats, 190 px seats, no padlocks). Scenes: intro (crown on "only mode 14", amber up arrow on seat 1), question, asked (L3 tally: a tall "14" bar and a short "other" bar, not countable),
try1, sol1-seats, sol1-share (12+14+14=40, 50−40=10, bracket "10" over seats 1–2, ten equal blocks cut 5|5 "tie" → 4|6, "below 5" tag, B ✓ + badge 4 at the end of L5, ticks on L6),
sol2 (choice column E→A, tiles seat 1 | seat 2 per tested choice, ✗/✓ verdicts, pill on L7), traps (C 5, E 10 "4 + 6 = 10", D 6, A 3 valid), variant (mean 16, median 18, mode 21), try2, variant-answer (80, 60, 20, 10|10 tie, 9, 11 on "eleven"), recap.
Thumb: "Raise the Bottom!", five empty seats, seat 1 amber "?" with an up arrow.
