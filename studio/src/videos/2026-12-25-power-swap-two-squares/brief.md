# Builder brief: 2026-12-25-power-swap-two-squares

Question `amc_practice_amc10_number_theory_template:c2-013` (AMC 10, level 4): For how many positive integers n <= 100 is n^4 + 4^n a prime number?
Choices A 0, B 1, C 2, D 3, E 50. **Answer 1 (B)**, only n = 1. Variant: same question for n^4 + 4^(n+2) → **0**.
Core trick: even n is out. For odd n, 2^n = 2k^2 with k = 2^((n−1)/2), so n^4 + 4^n = (n^2 + 2k^2)^2 − (2nk)^2, and the smaller factor (n − k)^2 + k^2 is 1 only at n = 1.
`verify.py` asserts every number below. Contract: `narration.json` (58 lines, 16 scenes, 7 chapters); line refs are 0-based (L0 = first line). APP-FIRST: meta has `"mp4": "pending"`; do NOT render an mp4.
In `videos/<slug>/meta.json` replace the line `CHAPTERS` with the chapter lines from tts.py.
Hook pattern: **surprise** (as assigned). Sign-off: `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.
Closest sibling: `2026-12-25-fourth-power-plus-324` (n^4 + 324, a fixed number, answer 0). It uses the same difference-of-squares family, but here the exponent moves, so parity and 2^n = 2k^2 do the work. Keep the look different: **no** cut-a-square-into-a-rectangle picture; use the chip row of 2s and the hundred grid.

Title + thumb pairs: (1) CHOSEN "A 58-Digit Number Breaks in Two | AMC 10 Number Theory" / **"Ever Prime?"**;
(2) "n⁴ + 4ⁿ: How Many Primes? | AMC 10 Number Theory" / "Think It's 50?"; (3) "1,649 Looks Prime. Look Again | AMC 10 Number Theory" / "Trust It?";
(4) "100 Numbers, How Many Primes? | AMC 10 Number Theory" / "Try n = 5"; (5) "Two Powers, Two Hidden Squares | AMC 10 Algebra" / "Can It Split?".
(1) beats (2): a giant number breaking is a picture and a surprise, and "How Many Primes" titles already exist on the channel.

## Global rules
- Before sol1-check L5: never say or show that exactly one n works, no green on choice B. A green ✓ on n = 1 alone (small L1) is fine; the neutral choice row may show 1.
- 1649 stays "prime?" (grey, no ✗, no factors) until sol1-split L3.
- 2^n = 2k^2 and k do not appear before sol1-odd L4. The rows with k always carry a small tag "n odd".
- Never show "1 × 5" before sol1-check L4. Never write the variant's 0, "5 × 13" or "≥ 4" for the variant before its line.
- Colors: n-part (n^4, n^2) = blue #3b82f6; 4^n-part (2^n, 2k^2) = orange #f59e0b with dark text; the middle part / subtracted square (2nk)^2 = purple #7b61ff; traps and crossed-out cells red #ef4343; answers green #21c45d.
- KaTeX ≥ 48 px, stage above y ≈ 860, longest row ends before x ≈ 1880. Double the backslashes in JS strings. Spell exponents as KaTeX (`4^{n+2}`), so the "+ 2" is clearly in the exponent.

## The 58-digit number (n = 95), exact
1569275433846670190958947355801916604025588861116090078849
Set it with thousands commas over two rows, break after a comma: `1,569,275,433,846,670,190,958,947,355,` / `801,916,604,025,588,861,116,090,078,849`, both ≤ 1600 px wide, about 64 px.

## Scenes
**intro** (≤ 8 s, from frame 0). The number fills the middle. L0 counter chip "58 digits". L1 small label `95^4 + 4^{95}` above it; pill "not prime", "÷" struck out. No factors.

**question** Full card up at L0 (by ~8–9 s): "For how many positive integers n ≤ 100 is n^4 + 4^n a prime number?" L0 highlight `n^4 + 4^n`; L1 highlight "n ≤ 100" and "prime number"; L2 choices A–E enter, neutral; L3 no change (name line).

**asked** L0 big `n^4 + 4^n`: the left n pulses (tag "base"), then the right n (tag "exponent"). L1 "prime = exactly two factors: 1 and itself", goal pill "count the prime results".

**try1** PauseCard, `<Countdown seconds={5}>`, question and choices visible.

**small** (chapter "First look: small numbers") Table: columns `n`, `n^4 + 4^n`, verdict.
L0 row 1: `1 + 4 = 5`. L1 "prime ✓". L2 row 2: `16 + 16 = 32`, "even + even = even, > 2", red ✗. L3 pill `n = 2, 4, 6, …, 100: 50 numbers out`. L4 row 3: `81 + 64 = 145`, `145 = 5 × 29`, red ✗. L5 row 5: `625 + 1024 = 1649`, grey "prime?".

**sol1-odd** (chapter "Solution 1: a square minus a square") Chip row: five orange tiles, each "2", 130 px wide, centers x = 400, 600, 800, 1120, 1320 at y = 380 once grouped (start evenly spaced at x = 560, 760, 960, 1160, 1360).
L0 target frame `■^2 − ■^2` at the top. L1 the five tiles, label `2^5`. L2 the first tile slides to x = 400 (set aside); the other four form two pairs (600, 800) and (1120, 1320), each boxed and labelled `2 × 2 = 4`. L3 `2^5 = 2 × 4^2`. L4 `n odd: 2^n = 2k^2` in a box, small note `n − 1 twos split into two equal groups, k = one group multiplied out` (the boxed 4 in the tiles gets the tag k). L5 mini table: n = 1, 3, 5; `2^n` = 2, 8, 32; `2k^2` = 2·1², 2·2², 2·4²; k = 1, 2, 4 highlighted.

**sol1-square** `2^n = 2k^2` stays pinned top right with the tag "n odd". One row per line, left panel.
L0 `4^n = (2^2)^n = (2^n)^2`. L1 `n^4 + 4^n = (n^2)^2 + (2k^2)^2`. L2 a 2 × 2 box with sides n^2 and 2k^2: cells `n^4`, `2n^2k^2`, `2n^2k^2`, `(2k^2)^2`; beside it `(n^2 + 2k^2)^2`. This is only a multiplication table: draw equal cells, no lengths implied. L3 the two mixed cells turn purple and merge: `2n^2k^2 + 2n^2k^2 = 4n^2k^2 = (2nk)^2`. L4 `n^4 + 4^n = (n^2 + 2k^2)^2 − (2nk)^2` (strong motion beat; it drops into the L0 target frame of sol1-odd).

**sol1-split** L0 rule card `A^2 − B^2 = (A − B)(A + B)`, with small working `A^2 + AB − AB − B^2` (the AB terms cancel). L1 `n = 5, k = 4`: `n^2 + 2k^2 = 25 + 32 = 57`, `2nk = 40`, then `1649 = 57^2 − 40^2`, small `3249 − 1600 ✓`. L2 `57 − 40 = 17`, `57 + 40 = 97`. L3 `1649 = 17 × 97`, "not prime".

**sol1-check** L0 `result = smaller × bigger`; caution card "1 × prime = still prime". L1 `smaller = n^2 + 2k^2 − 2nk`. L2 regroup `(n^2 − 2nk + k^2) + k^2`, then `= (n − k)^2 + k^2`. L3 `n ≥ 3: k ≥ 2, so smaller ≥ 0 + 4 = 4`, note "a square is never negative", "bigger > smaller", red "not prime". L4 `n = 1, k = 1: (1 − 1)^2 + 1^2 = 1`, then `1 × 5 = 5`, "prime ✓". L5 choice B green, Answer badge, chime at line END.

**sol2-digits** (chapter "Solution 2: cross them out") Hundred grid, 10 × 10, numbers 1–100 in rows of ten, cells 56 px, top-left (120, 220) to (680, 780). Right panel from x = 780.
L0 all even columns already grey with a red slash. L1 panel `4^1 = 4, 4^2 = 16, 4^3 = 64, 4^4 = 256`, last digits colored, pill "odd exponent → ends in 4", small reason `4 × 4 = 16, 6 × 4 = 24`. L2 columns 1, 3, 7, 9 highlight; `1^4 = 1, 3^4 = 81, 7^4 = 2401, 9^4 = 6561`; pill "only the last digit of n matters". L3 `…1 + …4 = …5`, "5 divides it". L4 cell 1 turns green (`= 5`), the other cells of these columns get slashes in a quick sweep; counter `40 − 1 = 39`.

**sol2-ten** L0 column 5 glows: 5, 15, 25, 35, 45, 55, 65, 75, 85, 95; counter "10 suspects"; pill `…5 + …4 = …9`. L1 `smaller = (n − k)^2 + k^2 ≥ 4` beside the column; the ten cells split with a crack from 5 down to 95 and get slashes; the 58-digit number (small, two rows) cracks in half with the last one: decoration only, not its factors. L2 two tip cards: "digits: shrink the list", "squares: finish".

**traps** (chapter "Common traps") Choice row on top, B green from the start; each other choice turns red on its line.
L0 `n = 1: 1 + 4 = 5`, "prime ✓". L1 `n = 5: 1649 = 17 × 97`. L2 `n = 15: 50,625 + 1,073,741,824 = 1,073,792,449`, then `= 29,153 × 36,833`. L3 `n = 3: 81 + 64 = 145 = 5 × 29`. Card titles: "skipped n = 1", "trusted 1 and 5", "trusted 1, 5 and 15", "trusted all 50 odd n".

**variant** (chapter "Your turn: a variant") L0 `n^4 + 4^n` changes to `n^4 + 4^{n+2}`, the new exponent circled. L1 full card "For how many positive integers n ≤ 100 is n^4 + 4^{n+2} a prime number?" (up by the start of L1).
**try2** PauseCard, seconds = 5, variant card visible.

**var-answer** L0 "n even: even, > 2" crossed out; `n odd → n + 2 odd → 2^{n+2} = 2k^2`, `4^{n+2} = (2k^2)^2`. L1 `smaller = (n − k)^2 + k^2`. L2 `n = 1: 2^3 = 2 × 2^2, k = 2`, `k ≥ 2, so smaller ≥ 4`. L3 `1 + 64 = 65`, `(1 − 2)^2 + 2^2 = 5`, `65 = 5 × 13`; answer "0" green, chime at line END.

**recap** L0 `n^4 + 4^n = ■^2 − ■^2`, blocks in blue/orange and purple. L1 two mini rows: `n^4 + 4^n`: smaller = 1 at n = 1, one prime; `n^4 + 4^{n+2}`: smaller ≥ 4, zero primes. L2 SignOff.

## Thumb (`ThumbFrame`)
Chip "AMC 10 Practice". Hook "Ever Prime?" at 96 px, "Prime?" in red. Figure: huge `n⁴ + 4ⁿ` (blue / orange) over a dark slab holding the 58-digit number in four rows as texture, one jagged crack down the slab. No 1649, no factors, no choices, never the answer. Check at scale 0.25.
