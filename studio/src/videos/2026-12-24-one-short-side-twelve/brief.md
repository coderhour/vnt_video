# Build brief: 2026-12-24-one-short-side-twelve

Question `amc_practice_amc8_mixed_template:c1-760`. Answer **4** (choice C, index 2). Variant answer **3**.
Nearest video by wording: `2026-12-21-hypotenuse-sixty-five` (NEAR: new script; only stock lines shared).

Prompt (verbatim): "How many different right triangles with whole-number side lengths have one of the two shorter sides equal to \(12\)?"
Choices: A 2, B 3, C 4, D 5, E 6

## Global
- `narration.json` + `verify.py` are the contract. Line numbers are 1-based inside each scene. Badge "AMC 8-style · Level 4", never a real-contest label.
- Pause cards: Countdown 5. Question card + choice row visible from question L2 on; choice chips light up as spoken in the last question line.
- Answer reveals get their own beat (chime at line end). Stage above y = 860; numbers at least 48 px.
- Traps: one red (#ef4343) card per wrong choice, headed letter + value; the spoken card is bright, the others dim.
- Variant card shows only the variant question: no choices, no hint, no answer before the reveal line.

Sibling with the same method: `2026-12-24-leg-24-triangles` (u, v pairs + divisor count). Keep the look different: here a pair table and rows of odd-number chips.

## Figure before the pause (OFF-scale)
Right triangle, right angle at (320, 740), vertical short side 380 px labelled **12**, horizontal side 400 px labelled "?", longest side "?".
Ratio 1 : 1.05 matches no real triangle (5, 9, 16, 35 against 12; asserted in verify.py). Never label b and c with numbers here.

## Scenes
- **intro**: only the side 12 stands; the two other sides sketch in dashed. **question / asked / try1**: figure left, card right. asked L1: right-angle box, then the longest side glows. L2: figure flips, "= same triangle".
- **sol1-setup** L1: labels b, c replace "?". L2–L3: `12² + b² = c²`, `c² − b² = 144`. L4–L5: `(c − b) × (c + b) = 144`.
- **sol1-even** L1: `(c − b) + (c + b) = 2c`. L2: tags "both even" (kept), "both odd" (struck).
- **sol1-list** L2: table rows 2 × 72, 4 × 36, 6 × 24, 8 × 18. L3: 10 grey ✗; 12 × 12 grey, "b = 0". L4: list closed.
- **sol1-build** L1: `sum = 2c`, `difference = 2b`, then headers `c = half the sum`, `b = half the difference`. L2: 37, 35. L3: 20, 16 and 15, 9. L4: 13, 5. From here on draw the triangles to scale, about 80 px tall, beside their rows: 12-35-37, 12-16-20, 9-12-15, 5-12-13.
- **sol1-answer** L1: the four triangle cards. L2: badge **4**; L3: chip C green.
- **sol2** L1: square chips 0, 1, 4, 9, 16 with +1, +3, +5, +7 between them. L2: `b² + (run) = c²`, total 144. L3: number chips 71, 73 and "avg 72"; `35² → 37²`. L4: chips 33, 35, 37, 39, avg 36 (16² → 20²); 19 … 29, avg 24 (9² → 15²); 11 … 25, avg 18 (5² → 13²). L5: "odd count ✗", "10 in a row ✗". L6: 1 … 23 starts at 0², so b = 0 (red chip), and "longer runs: too big". L7: the squares turn into the four triangles, "4 runs, 4 triangles".
- **traps** A: 12-16-20 and 12-35-37 lit, 5-12-13 and 9-12-15 marked "missed". B: 12-35-37 missing. D: a flat segment, b = 0. E (L4–L5): 1 × 144, 3 × 48, 9 × 16 with sums 145, 51, 25, all odd.
- **variant / try2**: same off-scale triangle, side **16**. **variant-answer** L1 `16² = 256`; L2 pairs 2 × 128, 4 × 64, 8 × 32; L3 1 × 256 grey ("sum is odd"), 16 × 16 grey ("b = 0"); L4 badge **3**, with triangles 16-63-65, 16-30-34, 12-16-20 as labels.
- **recap** L2: sign-off "Happy hunting!".

## Must not appear early
Any real triple, the pairs, or "factor" before sol1; the count 4 and chip C before sol1-answer L2 (the row 4 × 36 is a pair, not the count: no highlight).

## Thumb
Hook "Build On 12?"; the off-scale triangle, 12 on the short side, "?" on the others. No triple, no 3-4-5.
