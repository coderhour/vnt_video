# Build brief: 2026-12-24-minus-reverse-396
Question `amc_practice_amc8_number_theory_template:c1-717` (AMC 8, Level 4). Answer **50 (choice C, index 2)**. Variant answer **20**.
Nearest video: `2026-12-24-minus-reverse-594` (TWIN: difference 594 → 396, but here the ones digit may NOT be 0; not built yet when this was written). Row hint `2026-11-29-reverse-sum-8778` is only the same topic.

Contract: `narration.json` + `verify.py`. Line numbers are 1-based per scene. Shown = said: each new number appears with its line and stays on screen >= 2 s.
try1 / try2: standard pause card, `<Countdown seconds={5}>`, question (try1: with choices) still visible. Never write "mod" on screen.
Colours: primary #0cc281, secondary #7b61ff, traps #ef4343, correct #21c45d. KaTeX rows >= 56 px, one idea per row, never `\tfrac`.
No labelled lengths or areas in this video (digit tiles and rows only), so nothing needs off-scale drawing.

Prompt (verbatim): "How many three-digit numbers with ones digit not \(0\) are exactly \(396\) more than the number formed by reversing their digits?"
Choices A–E: 40, 45, 50, 55, 60

## Figure
None in the bank. Three digit tiles x (green), y (grey), z (violet) are the running visual.

## Scenes
- intro: tiles `□□□` flip in a mirror, "− 396". question: prompt card with choices on L1; L2 highlights "ones digit not 0".
- asked: L1 tiles 1 2 3 → 3 2 1. L2 pill "ones digit ≠ 0" (the 594 video says the opposite here).
- sol1-place: as 594. L1 tiles x y z. L2 `N = 100x + 10y + z`. L3 `reverse = 100z + 10y + x`. L4 both 10y fade. L5 `99x - 99z`, new row `99(x - z)`. L6 `4 \times 99 = 400 - 4`, `400 - 4 = 396`, then `x - z = 4`.
- sol1-count: L1 pair cards 9▢5, 8▢4, 7▢3, 6▢2, 5▢1 (FIVE cards; 594 has four). L2 4▢0 ✗, chip "5 pairs". L3 the middle tile spins 0–9, "10 choices". L4 `5 \times 10 = ?`. L5 "50 numbers", choice C ✓.
- sol2: column addition: top z y x (the reverse), then + 3 9 6, sum x y z. L2 ones column glows. L3 "x > z → carry". L4 `x + 6 = z + 10`, then `x = z + 4`. L5 tens: `y + 9 + 1 = y + 10`, write y, carry 1.
  L6 hundreds: `z + 3 + 1 = z + 4`, = x ✓. L7 5 pairs × 10.
- traps: L1 B card, middle 0 crossed out; 602 beside it ✓ (602 − 206 = 396). L2 E card 4▢0 in red. L3 A card, 9▢5 dimmed, `4 \times 10`. L4 D card: "pairs × 10 ends in 0".
- variant card: N − reverse = 693, "ones digit ≠ 0". variant-answer: L1 `693 = 7 \times 99`, "x − z = 7"; L2 card 7▢0 ✗, then cards 8▢1, 9▢2; L3 "2 pairs", "10 choices"; L4 "20 numbers".
- recap: y tile pops out; `99(x - z)`. SignOff text "Flip your own number!".

## Not before
x − z = 4 before sol1-place L6; "middle digit is free" before sol1-place L4; pair cards before sol1-count L1; 50 before sol1-count L5 (choice row excepted); 20 before variant-answer L4.

## Traps
A 40: if one pair was missed, 4 × 10. B 45: middle digit 0 left out (bank note). D 55: impossible, the count is pairs × 10. E 60: ones digit 0 allowed, pair 4▢0 (bank note).

## Thumb
Hook "Flip And Shrink". Tiles `□□□` over their mirror image with a "− 396" arrow. No digits in the tiles; differs from the 594 thumb (mirror stacked top/bottom, not an equation row).

## As built
Composition.tsx is built from scratch (the 594 twin had none): digit tiles `Tile`/`Row3`, pair cards `PCard`. Differences from the plan: traps run B, E, A, D (spoken order) as four cards; sol2 shows the carry as a "carry 1" chip over the receiving column; the pause cards show the question + choices (try1) or the variant tiles (try2); `sol1-place` got `"hold": 1.2` so `x - z = 4` stays up >= 2 s; line "The middle digit cancelled…" reworded to "dropped out" (TTS heard "canceled"). After review: the ten middle digits 0-9 stand as small tiles (no spinning tile), `x - z = 4` stays on screen in sol1-count, sol2 opens with the C 50 chip and `N - reverse = 396` turning into `reverse + 396 = N`, and the variant chip says "How many 3-digit N?".
