# Build brief: 2026-12-24-midpoint-whole-coordinates
AMC 8-style, `amc_practice_amc8_mock_test_template:c2-581` (level 5). Answer **1/5** (choice B, index 1). Variant (3×3 grid, x and y each
0, 1 or 2) answer **2/9**. Parent: `2026-11-29-grid-midpoint-odds` (the same problem, other choices). TWIN, app only.
Prompt (verbatim): "Two different points are chosen at random from the \(16\) points \((x,y)\) with \(x\) and \(y\) each in
\(\{0, 1, 2, 3\}\). What is the probability that the midpoint of the segment joining them has whole-number coordinates?"
Choices A–E: 1/6, 1/5, 1/4, 4/15, 1/3 (`\dfrac`). No bank figure.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene.
**Copy the parent's Composition.tsx; only the scenes marked CHANGED differ. 42 of the 50 lines are word for word the parent's.**

## Figure (parent's)
Plain 4×4 dot grid, x and y ticks 0–3, y grows up; colors by kind only from sol1-colors on: even-even green `#0cc281`, even-odd purple
`#7b61ff`, odd-even amber `#f59e0b`, odd-odd blue `#3b82f6`; never red dots. No lengths, so no scale issue. Taps jump dot to dot, never glide.

## Not on screen before
- Pre-pause (intro to try1): grey dots only; no "even"/"odd", no colors, no "3 partners", no segment whose midpoint is judged (no tick or cross).
- `sol1-fix` L3: "3 good out of 15". L5: 3/15. L6: 1/5 as the answer, ✓ on B.
- `variant-answer` L5: 8 and 36. L6: 8/36. L7: 2/9. Variant and try2 cards: question only.

## Scenes
- **intro** CHANGED (text only; no Lucas): two tap rings land on (0,0) and (3,1), dashed segment, hollow "?" marker halfway (parent's visual).
- **question** CHANGED: card = the prompt above (note "in {0, 1, 2, 3}"); choice chips 1/6, 1/5, 1/4, 4/15, 1/3, up by ~8 s, pulse on L5.
- **asked, try1, sol1-parity, sol1-colors**: as the parent (choice chips changed where shown).
- **sol1-fix** L1 CHANGED (words only: "Say it lands on the dot zero, zero"): same visual, ring on (0,0). L2–L6 as the parent; ✓ goes on chip B.
- **sol2**: as the parent (`16 × 15 = 240`, `÷ 2 = 120`, 6 pairs per color, `4 × 6 = 24`, `24/120 = 1/5`).
- **traps** CHANGED, one red card per wrong choice:
  - L1–L2 C 1/4 (parent's): the same dot tapped twice, `4/16 = 1/4`; "points must be different".
  - L3–L4 D 4/15 (NEW): the ring on (0,0), its 4 green dots glow, row `4/15`; L4 dot (0,0) gets a grey "already used" tag and drops out, 3 green
    dots stay (the count 4 is struck, 3 in green).
  - L5–L7 E 1/3 (parent's traps L3–L5): only x checked, six x-pairs, `2/6 = 1/3`; "y must work too", two dots in one column.
  - L8–L9 A 1/6 (parent's L6–L7, one value instead of two): row `partners out of 15`, then `1/6 × 15 = 2½`, red "half a partner?".
    Drop the parent's 1/8 and 3/10.
- **variant, try2, variant-answer, recap**: as the parent (variant-answer L3 reads "like in our second way": pill text to match). SignOff text "Happy dot hopping!".

## Traps in one line each
A 1/6: would need 2½ partners. C 1/4: same dot allowed twice. D 4/15: first dot counted as its own partner. E 1/3: only x checked.

## Thumb
Chip "AMC 8 Practice", hook **"A Dot in Between?"** Figure: the GREY 4×4 grid, big, two ringed dots (0,0) and (3,1), dashed segment, hollow "?" marker
at its midpoint (parent's figure: it shows no trap and no answer; swap the hook only). No colors by kind, no fraction, no choice row.
Title pick: "Two Random Grid Points: Whole Midpoint? | AMC 8 Probability" (search words "grid points", "midpoint", "probability").
