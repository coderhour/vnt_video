# Builder brief: 2026-12-15-share-three-threes

Question `amc_practice_amc10_mock_test_template:c3-031` (AMC 10, level 5): for how many integers n, 1 ≤ n ≤ 180, is
(n² − 1)(2ⁿ + 1) divisible by 216? Choices 10 / 20 / 30 / 40 / 50. **Answer C, 30**
(n = 1, 9, 17 + every 18: 1, 9, 17, 19, 27, 35, …, 163, 171, 179).
Checks: `verify.py` (brute force + every number on screen). Variant: (n − 1)(2ⁿ + 1) divisible by 54, 1 ≤ n ≤ 90 → **10**
(n = 1, 19, 37, 55, 73 and 9, 27, 45, 63, 81).
Hook pattern: trap-first (as assigned), trap = E, 50. Sign-off: "Keep exploring, and happy factor hunting!"
(`<SignOff text="Keep exploring!" />` on recap L3). 59 lines (do not add lines). `caption_digits: true`.

Title: "When Does 216 Divide (n²−1)(2ⁿ+1)? | AMC 10 Number Theory". **Thumb hook: "Think It's 50?"** (50 in red `#ef4343`).
Pairs considered: (1) "When Does 216 Divide (n²−1)(2ⁿ+1)? | AMC 10 Number Theory" + "Think It's 50?" ← chosen;
(2) "Think It's 50? Count the Threes | AMC 10 Number Theory" + "Where Do the 3s Go?"; (3) "Three Threes, Two Places |
AMC 10 Number Theory" + "216 Divides It?"; (4) "Not Every Multiple of 3 Works! | AMC 10 Divisibility" + "Think It's 50?";
(5) "Divisible by 216? Don't Say 50 | AMC 10 Number Theory" + "Share the 3s". (1) beat (2): it carries the searchable
216 and the expression in the title, and the trap moves to the thumb, so the pair shares no word.

## Global rules
- Never show 30 as a result (badge, "= 30", ✓ on C) before sol1-total L1. Chime at the END of sol1-total L1.
- Never show the case-1 count 20 before sol1-case1 L7, the case-2 count 10 before sol1-case2 L8, the block hits "1, 9, 17"
  as the final list before sol2-block L5, and 10 (variant answer) before variant-sol L4 (chime at its end).
- No running counter that ticks through 10/20/40/50 (show lists with "…" and a final count chip, no 1…20 ticker).
- In the intro, "50" appears ONLY as the struck-through trap (red); the question/choices do not highlight any choice.
- Colours: twos = secondary purple `#7b61ff` tokens; threes = primary green `#0cc281` tokens ("3" in a circle, r ≈ 34, digit
  48 px). Case 1 panel border green, case 2 panel border purple. Correct ✓ `#21c45d`, traps `#ef4343`. Stage above y ≈ 860.
  All math ≥ 48 px; use `\dfrac` never `\frac`.
- The core figure, reused all video: **two baskets** side by side, left labeled `n^2-1` (box x 260–860, y 300–620), right
  labeled `2^n+1` (box x 1060–1660, y 300–620), a "need" bar above: `216 = 2^3 \cdot 3^3` with three purple "2" slots and three
  green "3" slots (y 160–240). Tokens fly from a basket into the matching slot when that factor is supplied; an unfilled slot
  stays a dashed outline. This is the "share the threes" picture: always show which basket each 3 came from.

## Scenes

**intro** (≤ 8 s; figure from frame 0). Frame 0: big Tex `(n^2-1)(2^n+1)` centred (y ≈ 300, ≥ 80 px), under it
`\div 216`, and the two empty baskets faint below. L1: a red chip "50?" drops in top-right, gets a red strike on "It's wrong";
on "n equals three" a small tag `n = 3` appears by the expression. L2: three green "3" tokens appear above the baskets,
each with a "?" hovering between the two baskets (do not drop them in yet).

**question** L1–L2: full question card (Tex) by ~8 s: "For how many integers n with 1 ≤ n ≤ 180 is (n² − 1)(2ⁿ + 1)
divisible by 216?" L3: `Choices` row (A) 10 (B) 20 (C) 30 (D) 40 (E) 50, no highlight. L4 name line, no change.

**asked** L1: `2^{180}` with a digit ribbon running off the right edge and a "too big!" chip (no digit count: not voiced);
then a pill "count factors". L2: Tex `216 = 8 \times 27 = 2^3 \times 3^3`; the need bar appears
(three purple 2 slots, three green 3 slots).

**try1** pause, `<Countdown seconds={5}>`, question card visible.

**sol1-twos** (chapter). Baskets + need bar on screen.
L1: right basket `2^n+1` gets a stamp "odd → no 2s" (purple, crossed 2). L2: side example `n = 8: 8^2 - 1 = 63` "odd"
(small, right panel) and the left basket also stamps "n even → no 2s"; chip "n must be odd". L3: left basket shows
`n^2-1 = (n-1)(n+1)`; examples row `n=5: 4 \times 6 = 24`, `n=7: 6 \times 8 = 48` (evens in purple). L4: in 4 × 6 the 4 and
in 6 × 8 the 8 get "×4" rings; three purple 2 tokens fly from the left basket into the three 2 slots; slots turn solid.
Sticky note top-right for the rest of Solution 1: "n odd".

**sol1-threes** L1: focus the three green 3 slots (still dashed). L2: row "2ⁿ ÷ 3 leaves": n = 1…6 → 2 1 2 1 2 1, odd
columns (n = 1, 3, 5) ringed. L3: one green 3 token flies from the RIGHT basket (`2^n+1`) into slot 1; label "free". L4:
the 3 slots 2 and 3 get "?"; a fork splits the stage: "Case 1: 3 ∤ n" (green) | "Case 2: 3 | n" (purple) — write it in
words "n not a multiple of 3" / "n a multiple of 3" (≥ 48 px), not the ∤ symbol.

**sol1-case1** (green panel). L1: heading "Case 1: n not a multiple of 3". L2: cycle row "2ⁿ ÷ 9 leaves" with n = 1…6
headers: 2 4 8 7 5 1, a loop arrow back to the start (cycle of 6). L3: ring columns n = 1 and n = 5 (the odd n that skip
multiples of 3): 2 and 5; under them `+1` → 3 and 6. L4: a "≠ 0" next to 3 and 6; the right basket keeps exactly ONE
3 token (badge "exactly one 3"); slots 2 and 3 now point to the LEFT basket with an arrow. L5: number line strip
`n-1 \;\; n \;\; n+1` as three boxes, exactly one box gets a green 3, the n box gets "not ×3". L6: that box's label
becomes "multiple of 9"; two green 3 tokens fly from the left basket into slots 2 and 3 (all three solid now).
L7: list "1, 17, 19, 35, 37, 53, …, 163, 179" (verified), a bracket on "1, 17" labelled "per 18: two"; then the count
chip `2 \times 10 = 20` (green). (Optional small note under 1: "n = 1: 0 × 3 = 0" — only if it fits; it's voiced in sol2.)

**sol1-case2** (purple panel). L1: heading "Case 2: n a multiple of 3"; the left basket stamps "no 3s" (n − 1, n + 1 boxes
both "not ×3"). L2: all three 3 slots now point to the RIGHT basket; label in words (no `\mid` symbol):
"2ⁿ + 1 a multiple of 27". L3: `n = 3: 2^3 + 1 = 9 = 3 \times 3` → two 3 tokens fill, third slot stays dashed, red "not
enough!". L4: `n = 9: 2^9 + 1 = 512 + 1 = 513`, then `513 = 27 \times 19` → three tokens, green ✓. L5: row of odd multiples
of 3: 3 → 9 → 15 → 21 with "+6" arcs, each arc labelled `\times 64` (on `2^n`). L6: chip `64 = 2 \times 27 + 10` →
"leaves 10"; remainder row under 3, 9, 15, 21: 8, 26, 17, 8 with "×10" arrows (no extra side sums). L7: 26 glows,
`26 = 27 - 1` → `2^n + 1` leaves 0 ✓ at n = 9; list "9, 27, 45, …" (green ✓ at 9; 3 and 15 red ×). L8: list
"9, 27, 45, …, 171" with "+18" arcs; count chip "10" (purple).

**sol1-total** L1: chips 20 (green) + 10 (purple) → `= 30`; C highlighted in a small choice row; big answer badge
"C 30" + chime at line end. Hold 1.5 s.

**sol2-repeat** (chapter). L1: title card "Find the repeat, check one block". L2: doubling table "2ⁿ ÷ 27 leaves", n = 1…18,
18 columns × 90 px (x 170–1790), filled cell by cell left to right: 2 4 8 16 5 10 20 13 26 25 23 19 11 22 17 7 14 1;
each "subtract 27" cell gets a tiny red −27 flick (16→32→5 etc.). L3: column 9 (26) and column 18 (1) ringed, bracket
"repeats every 18". L4: three small chips under the table: "odd/even: every 2", "÷ 9: every 9", "2ⁿ ÷ 27: every 18" →
arrow "the whole test: every 18".

**sol2-block** Table for odd n = 1…17 (9 columns, 160 px each, x 300–1740, label column x 60–290):
rows `n^2-1`: 0, 8, 24, 48, 80, 120, 168, 224, 288; "3s in it": —, 0, 1, 1, 0, 1, 1, 0, 2;
`2^n+1` ÷ 27 leaves: 3, 9, 6, 21, 0, 24, 12, 18, 15; "3s in it": 1, 2, 1, 1, 3+, 1, 1, 2, 1;
total row: ✓, 2, 2, 2, 3 ✓, 2, 2, 2, 3 ✓.
L1: row n and n² − 1 fill; column n = 1 ringed green, "0" with note "0 ÷ 216 = 0 ✓". L2: the `2^n+1` remainder row
fills (= doubling-table value + 1) and a legend card: "0 → 3 or more", "9 or 18 → two", "others → one"; the "3s in it" row
fills. L3: column 9: 80 (0 threes) + 513 (3 threes) → total 3 ✓. L4: column 17: `288 = 32 \times 9` (2 threes) + 1 → 3 ✓.
L5: the other six columns show total "2" in red; hits "1, 9, 17" boxed: "3 per block". L6: `180 = 10 \times 18`,
`3 \times 10 = 30` (green). L7: "When?" card: "everything repeats + one block is small".

**traps** (chapter). Trap cards, red header, one per choice, each with its sum:
L1: card E 50: `20 + 30 = 50` with "all 30 odd multiples of 3?" L2: on the card `n = 3: (9-1)(8+1) = 8 \times 9 = 72`,
two green 3 tokens + one dashed slot; `72 \ne 216` style tag "only two 3s" ✗. L3: card D 40: "n = 1 or 8 more than a
multiple of 9, odd or even: 20 + 20 = 40". L4: `n = 8: 8^2 - 1 = 63`, `2^8 + 1 = 257`, "both odd → no 2s" ✗.
L5: card B 20 "case 1 only", card A 10 "case 2 only", each with a "+ ?" for the missing case; C 30 = 20 + 10 ✓ small.

**variant** (chapter). L1: card: Tex `(n-1)(2^n+1)` (the n + 1 factor is gone: show `n^2-1` morph to `n-1`, the struck `(n+1)` fading). L2: full card
"For how many n with 1 ≤ n ≤ 90 is (n − 1)(2ⁿ + 1) divisible by 54?"
**try2** pause, `<Countdown seconds={5}>`, variant card visible.
**variant-sol** L1: `54 = 2 \times 27`; "n − 1 even → n odd". L2: case 1 (green): "n − 1 a multiple of 9": list 1, 19, 37, 55, 73
(n = 17 crossed small: "16 has no 3"; only if it fits, not voiced — otherwise skip). L3: case 2 (purple): 9, 27, 45, 63, 81.
L4: `5 + 5 = 10` badge + chime at line end.

**recap** (chapter). L1: card `216 = 2^3 \cdot 3^3` → arrows to the two baskets "which part gives each prime?".
L2: fork icon "could come from either → split into cases". L3: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice". Hook (96 px): "Think It's **50**?" with 50 in red. Figure: big Tex `(n^2-1)(2^n+1)` over
`\div 216` (≥ 110 px), below it the two baskets with three green "3" tokens hanging between them under a big "?"
(no tokens placed). No answer, no choices, no captions.
