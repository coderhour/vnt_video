# Builder brief: 2026-12-25-seven-eleven-flip-remainder

Question `amc_practice_amc10_number_theory_template:c4-123` (AMC 10, level 4, no bank figure).
Prompt: How many positive divisors of \(12!\) leave remainder \(1\) when divided by \(4\)? (Here \(12!=1\cdot2\cdot3\cdots12\).)
Choices A 18, **B 36 (correct_index 1)**, C 72, D 396, E 432. Variant (divisors of 10! that leave remainder 3 when divided by 4): **15**.
Core trick: only odd divisors can work; 3, 7 and 11 each flip the remainder 1 <-> 3 (mod 4) and 5 keeps it. Putting 11 in or out pairs the 72 odd divisors, one winner per pair.
`verify.py` asserts every number below. 56 lines, about 800 words. `narration.json` and `verify.py` are the contract. L1 = first line of a scene.
Hook pattern: "surprise" (as assigned): 7 and 11 both leave 3, but 77 leaves 1. Sign-off: `<SignOff text="Happy solving!" />` on recap L3.
App-first: `meta.json` has `"mp4": "pending"`; don't render an mp4. Replace the `CHAPTERS` line in its description after the voice step.
Not a duplicate: `square-divisors-12-factorial` counts square divisors of 12!; no other video counts divisors by remainder.

Title: "792 Divisors of 12!: How Many Leave 1? | AMC 10 Divisors" (56). Thumb hook: **"Keep or Toss?"** (not "Remainder 1 Only!": that repeats the title's "Leave 1")
Pairs considered: this one; "7 × 11 Leaves 1. Surprised? | AMC 10 Number Theory" + "3 and 3 Make 1?"; "12! ÷ 4 Test: Who Survives? | AMC 10 Remainders" + "Pass or Fail?";
"21 Passes, 15 Fails: Why? | AMC 10 Number Theory" + "Spot the Rule"; "18, 36 or 72 Divisors? | AMC 10 Number Theory" + "Count Again!".
The winner beats the runner-up because it states the real task and carries the search words (divisors, 12!), and it doesn't give away the flip.

## Global rules
- Remainder colours everywhere: **remainder 1 = green `#0cc281`, remainder 3 = purple `#7b61ff`**. Red `#ef4343` is only for traps and crossed-out evens. Prime tokens stay neutral until `sol1-flip`:
  2 = grey, 5 = blue ("keeps"), 3 / 7 / 11 = orange with a small ⇄ icon ("flips").
- **Core visual = block rows of 4.** A number is drawn as full rows of 4 blocks plus a leftover row; the leftover is coloured by remainder. Always draw the exact count (7 = 4 + 3, 11 = 4 + 4 + 3).
- Write remainders as "leaves 1" / "leaves 3" (or `÷ 4 → 1`), never "mod".
- Always say what a number is: "2 ways", "3 choices of 5s", "36 pairs". Exponents and products in KaTeX, digits ≥ 48 px.
- **"!" is maths here**: on screen use it only for a factorial. Never write "15!" or "36!" for excitement (the captions already avoid it for 15).
- **Never before the line:** no 36 as a result, no highlight of choice B, no "half" and no pairs before `sol1-count` L7. (The choice row and pause card show 36 neutrally.) In L6 show `12 × 3 = ?`.
  Don't show the words "flip" / "keep" or the ⇄ icon before `sol1-flip`. Don't show 792 before `traps` L4. 72 in `sol1-primes` L7 is a step, so don't link it to choice C.
  Variant: no 15 as an answer and no "15 pairs" before `variant-sol` L4; the green answer badge lands on L5. No counter may run through a choice value.
- Captions are overridden in `narration.json` (`captions`, keyed by the exact line text): if a line is reworded, update its key. Stage above y ≈ 860.

## Scenes
**intro** (figure at frame 0): two block figures side by side, 7 = one row of 4 + 3 and 11 = two rows of 4 + 3, tags `7 ÷ 4` and `11 ÷ 4`.
L1 the leftover 3s light up purple, "leaves 3" on each. L2 `7 × 11 = 77` and `77 = 19 × 4 + 1`: a stack labelled "19 rows of 4" (a labelled bar is fine) plus ONE green block, "leaves 1".

**question**: full prompt card from the first frame, KaTeX as in the bank. L1 underline "positive divisors of 12!", L2 "remainder 1 when divided by 4", L3 `12! = 1 × 2 × 3 × … × 12`, L4 choice row (each pulses, none stays lit), L5 name line.

**asked**: two gates, left to right. L1 gate 1 "divides 12! evenly". L2 gate 2 "÷ 4 leaves 1". L3 21 goes through both, `21 = 5 × 4 + 1`, green ✓;
15 goes through gate 1 and stops at gate 2, `15 = 3 × 4 + 3`, ✗. Don't add a hint about why.

**try1**: calm pause card, prompt and choices visible, `<Countdown seconds={5}>`.

**sol1-primes**
- L1 tiles 2 … 12 in a row, each with its prime tokens under it: 2 | 3 | 2 2 | 5 | 2 3 | 7 | 2 2 2 | 3 3 | 2 5 | 11 | 2 2 3.
- L2 tokens fly into piles: ten 2s, five 3s, two 5s, one 7, one 11. Row `12! = 2^{10} × 3^5 × 5^2 × 7 × 11`.
- L3 a divisor "box" takes tokens, e.g. [3][5] = 15; then a 2 token hovers over it with "?".
- L4 the 2 drops in: `30 = 7 × 4 + 2`, "even: leaves 0 or 2, never 1". The whole pile of 2s is crossed out in red.
- L5 slot row: "3s: 0 1 2 3 4 5 → 6 choices", "5s: 0 1 2 → 3 choices". L6 "7: out / in → 2 choices", "11: out / in → 2 choices".
- L7 `6 × 3 × 2 × 2 = 72` "odd divisors". Keep the slot row on screen for `sol1-count`.

**sol1-flip** (the reason scene; the number is a long bar "a number", n on screen only)
- L1 two sample odd numbers in rows of 4: 5 leaves 1, 7 leaves 3. Heading "What does multiplying do?"
- L2 `5n = 4n + n`: five equal bars, four bracketed together, one apart.
- L3 the four bars become "full groups of 4" and fade; the lone bar keeps its remainder. Badge "5 keeps it". Small check: `5 × 3 = 15`, 3 → 3.
- L4 `3n = 4n − n`: four bars, one is taken away.
- L5 left: full rows of 4 with 1 block removed → the last row has 3 (1 → 3). Right: full rows of 4 with 3 removed → 1 block left (3 → 1). Badge "3 flips it: 1 ⇄ 3".
- L6 `7n = 8n − n`, `11n = 12n − n`, with "8n and 12n are full groups of 4". Orange ⇄ badges on 3, 7, 11; blue "keeps" on 5.
- L7 chain starting at 1: green 1 → purple 3 → green 1 → purple 3 → green 1, labels "0, 1, 2, 3, 4 flips"; ring the even ones. Example under it: `1 → 3 → 21` (times 3, times 7), leaves 1 → 3 → 1.

**sol1-count**: two case cards, slot row on top.
- L1 goal pill "even number of flippers (3s + 7 + 11)". L2 card 1: chips "7 and 11" and "neither", "2 ways".
- L3 card 1: 3s slots 0, 2, 4 light; `2 × 3 = 6`. L4 card 2: chips "7 only" and "11 only", "2 ways".
- L5 card 2: 3s slots 1, 3, 5 light, "odd + 1 = even"; `2 × 3 = 6`. L6 `6 + 6 = 12`; 5s slots 0, 1, 2 light, "3 choices"; `12 × 3 = ?`.
- L7 `12 × 3 = 36`, choice B turns green, Answer chime at line END. This is the strong motion beat.

**sol2**: two-column table, left "without 11", right "× 11".
- L1 72 small neutral tiles. L2 36 tiles go to the left column (a 6 × 6 block), `6 × 3 × 2 = 36` labelled 3s, 5s, 7.
- L3 each left tile sends out a partner; right block 6 × 6; `36 + 36 = 72`. Then zoom to four sample rows: 1 | 11, 3 | 33, 5 | 55, 7 | 77.
- L4 colour the rows: 1 green | 11 purple; 3 purple | 33 green; 5 green | 55 purple; 7 purple | 77 green. The green one isn't always on the left.
- L5 row 3 | 33 is boxed: `3 = 0 × 4 + 3`, `33 = 8 × 4 + 1`. L6 "36 pairs × 1 winner = 36 ✓". L7 tip card "Flipper in or out → pair up" / "No pairs → count cases".

**traps**: one red card per choice, matching chip lit; a small green "36 ✓" chip in a corner.
- L1 A: `72 ÷ 4 = 18`, four buckets "0, 1, 2, 3". L2 buckets 0 and 2 are crossed out ("even only"); `72 ÷ 2 = 36`.
- L3 C: `6 × 3 × 2 × 2 = 72`, with 3, 7, 11 and 15 shown purple "leaves 3 ✗".
- L4 D: `11 × 6 × 3 × 2 × 2 = 792` (label the 11 "zero to ten 2s: 11 choices"), `792 ÷ 2 = 396`.
- L5 E: `792 − 72 = 720` even, `72 + 720 ÷ 2 = 432`. L6 the 720 even ones are crossed out; ceiling line "at most 72", with 396 and 432 above it.

**variant**: card "How many positive divisors of \(10!\) leave remainder \(3\) when divided by \(4\)?" L1 rings 10!, L2 rings "remainder 3" (purple).
**try2**: pause card with the variant visible, `<Countdown seconds={5}>`.

**variant-sol**
- L1 `10! = 2^8 × 3^4 × 5^2 × 7`; the 2s are crossed out ("remainder 3 is odd"). L2 `5 × 3 × 2 = 30` labelled "0 to 4", "0 to 2", "in or out".
- L3 rows 1 | 7, 3 | 21, 5 | 35, 9 | 63 (left without 7, right × 7). L4 purple = leaves 3: 7, 3, 35, 63; `30 ÷ 2 = 15` pairs.
- L5 answer 15, chime at line END. Optional side note: "Why not pair with 3? 5 choices don't split into pairs."

**recap**: L1 loop 1 ⇄ 3 with "× 3, × 7, × 11" on the arrows. L2 column pair green / purple, "half leave 1". L3 SignOff.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook **"Keep or Toss?"** ("Toss?" in red). Figure: big `12!` with four divisor tiles around it, 9, 15, 21, 35, all in the same neutral colour, and a "÷ 4" gate.
No ✓/✗, no 36, no 72, no 7 × 11, no pairs, no flip arrows.
