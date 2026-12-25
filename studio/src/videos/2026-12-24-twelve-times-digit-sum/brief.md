# Build brief: 2026-12-24-twelve-times-digit-sum

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-284` (level 4). Answer **108 (choice A, index 0)**. Variant answer **135**.
Parent: none (NEAR only, new scenes). No bank figure unless stated below.

Bank prompt (verbatim on the card): "A three-digit number is exactly \(12\) times the sum of its digits. What is the number?"
Choices in order A–E: 108, 117, 144, 156, 216.

## Global rules
- `narration.json` and `verify.py` are the contract: don't change maths. Line numbers are 1-based per scene. Stage above y ≈ 860 (1920×1080).
- Question card (bank prompt, verbatim) + choice row A–E appear at question L2 or earlier and stay through try1.
- Shown == said: a line's numbers are on screen while it is spoken, no extra numbers. Numbers ≥ 48 px, KaTeX ≥ 56 px, one equation per row.
- Reveal lines are their own lines: green #21c45d + chime at the line's start. Trap cards red #ef4343.
- Pause scenes: `<Countdown seconds={5}>`, the question (or variant) card still visible.

Related but different: `2026-12-14-nineteen-times-digit-sum` COUNTS all the numbers that are 19 times their digit sum (hotel door plates). Don't reuse its door plate or its table look.

## Not before
- 108 as the result, a tick on A, "12 × 9 = 108", "digit sum 9" for any CHOICE: not before sol1-test L5 (the choice row's plain chips are fine).
- Variant: 135 and 15 × 9 = 135 not before variant-answer L5.

## Shared visual: the round-trip loop
A round loop with three stops: number card (three digit boxes) → "add the digits" → "× 12" → back to the number card. A match turns the loop green; a miss leaves the
returning arrow red with "≠". Reuse it for every test.

## Scenes
- intro: the loop runs with "? ? ?" in the digit boxes.
- question L2: loop + prompt card. L4: choice chips light up one by one.
- asked L1: loop with 312: 3 + 1 + 2 = 6, 12 × 6 = 72, 72 ≠ 312. L2: "back to itself?".
- sol1-nines: a ladder of rows. L2: number = 12 × digit sum → "multiple of 3". L3: digit sum → "multiple of 3". L4: 12 × (multiple of 3) → "multiple of 36" → "multiple of 9". L5: digit sum → "multiple of 9".
- sol1-test L1: 9 + 9 + 9 = 27; three tickets 9, 18, 27. L2: loop 12 × 27 = 324, digits 9 ≠ 27 ✗. L3: 12 × 18 = 216, digits 9 ≠ 18 ✗. L4: 12 × 9 = ?. L5: 108, A ticks. L6: 1 + 0 + 8 = 9 ✓.
- sol2, one row per line: digit boxes a b c; 100a + 10b + c and a + b + c; 100a + 10b + c = 12a + 12b + 12c; 88a = 2b + 11c; 2·9 + 11·9 = 18 + 99 = 117 (the "117" here is a bound:
  tag it "at most 117" so nobody reads it as choice B); 88 × 2 = 176, "a ≥ 2: at least 176" ✗ → a = 1; then 2b + 11c = 88 with a small table c = 9 "too much", 8 → b = 0 ✓ (L7), 7 → 2b = 11, odd ✗, 6 or less → b ≥ 11 ✗ (L8). L9: boxes 1, 0, 8.
- traps, red cards. L1: 117, 144, 216 all → digit sum 9 → 108. C: 144 = 12 × 12, digit sum "not 12". D: 156 → 12 → 12 × 12 = 144 ≠ 156. E: 216 = 12 × 18, digits not checked. B: 117 = 13 × 9.
- variant: the loop with × 15.
- variant-answer L1–L2: the ladder again with 15 and 45. L3: 15 × 18 = 270, 15 × 27 = 405. L4: both digit sum 9 ✗; 15 × 9 = ?. L5: 135. L6: 1 + 3 + 5 = 9 ✓.
- recap L1: "multiple of 3 or 9 → so is the digit sum". L2: "100a + 10b + c". L3: `<SignOff text="Keep hunting!" />`.

## Thumb
Hook "Round Trip Number?" Figure: the loop with "? ? ?" in the digit boxes, "add digits" and "× 12". No choice values, no 9.
