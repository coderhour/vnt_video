# Builder brief: 2026-12-22-square-plus-three-gcd

Question `amc_practice_amc10_number_theory_template:c1-222` (AMC 10, level 4): for how many integers n, 1 ≤ n ≤ 1000, is
gcd(n² + 3, (n + 1)² + 3) > 1? Choices 38 / 76 / **77 (C)** / 78 / 153. `verify.py` asserts everything below.
Hook pattern: **surprise** (39 and 52 share 13; every such pair shares 13 or nothing). Sign-off: "Keep that pencil moving!".
58 narration lines. Related older video (different problem, cubic + "largest gcd"): `2026-11-30-cubes-plus-three-gcd`; reuse its
style of stacked "knockout" equation rows if handy, but this video is quadratic + a count.

Title: "When Do n²+3 and (n+1)²+3 Share a Factor? | AMC 10 GCD" (54 chars). Thumb hook: **"Always 13?"**.
Pairs considered: (1) chosen / "Always 13?"; (2) "39 and 52 Share 13. Who Else Does? | AMC 10 Number Theory" / "Count Them All";
(3) "Square Plus Three, Side by Side | AMC 10 GCD Problem" / "Ever Share?"; (4) "GCD of n²+3 and (n+1)²+3 Over 1? | AMC 10
Number Theory" / "Which n Work?"; (5) "Think It's 76? Count Again! | AMC 10 GCD" / "One Short?". (1) beat (2): it carries the
exact expressions people search ("gcd n^2+3 (n+1)^2+3") and "AMC 10 GCD", while the thumb carries the surprise.

## Global rules
- Never show 77 (or "77 values", or a counter reaching 77) before `sol1-count` line 2 ("That's seventy-seven values!"). A k-counter
  ticking 0…76 may run on line 1–2 but must stop at k = 76 and only then show "77 values".
- 13 may be shown from the intro (it is the hook, not the answer).
- Never show the gcd-is-13 rule as proven before `sol1-knock` line 4 ("is thirteen!"); in the intro it is a claim (use "?"-free
  plain statement as spoken, it is true: verified gcd ∈ {1, 13} for n ≤ 20000 and proven in Sol 1).
- KaTeX: `n^2+3`, `(n+1)^2+3`, `\gcd`, `d \mid 13`. Rows ≤ x 1880, math ≥ 48 px, `\dfrac` for fractions.
- Choice chips: A 38, B 76, C 77, D 78, E 153.

## Scenes (line numbers 0-based)
**intro** (figure from frame 0): two big tiles side by side: left "6² + 3 = 39", right "7² + 3 = 52". L0 tiles fill in as spoken.
L1: factor them under the tiles: 39 = 3 × **13**, 52 = 4 × **13**, the 13s highlighted green and joined by an arc; then a small
tag "shared: 13 or nothing" (text: "Any pair: 13 or 1").

**question**: full question card by ~8 s: "For how many integers n with 1 ≤ n ≤ 1000 is gcd(n² + 3, (n + 1)² + 3) > 1?" + choice
row (L3–L4 highlight chips as read). L0 = shared name line.

**asked**: L0 Mark-highlight "gcd … > 1" → side note "share a factor". L1: n = 1 → tiles "1² + 3 = 4", "2² + 3 = 7",
gcd(4, 7) = 1, red ✗ "n = 1 fails".

**try1**: pause card, Countdown 5, question visible.

**sol1-rule** (chapter "Solution 1: shrink the pair"): L0 "d" badge. L1 rule card: "d | a and d | b ⇒ d | a − b, d | any multiple".
L2 example: 3 | 15, 3 | 9 → 3 | 6 (= 15 − 9), 3 | 30 (= 2 × 15).

**sol1-gap**: equation rows on a right panel (keep the two numbers as tiles on the left all through Solution 1:
A = n² + 3, B = (n + 1)² + 3). L0 row: (n+1)² + 3 = n² + 2n + 4. L1 row: (n² + 2n + 4) − (n² + 3) = 2n + 1 (n² and the 3/4
fade). L2: box "d | 2n + 1" labelled "the gap".

**sol1-knock**: stacked rows, the kept facts in a "d divides…" list on the left that grows:
L0: 2(n² + 3) = 2n² + 6. L1: n(2n + 1) = 2n² + n. L2: (2n² + 6) − (2n² + n) = 6 − n with a strike through both 2n²
(strike every cancelled term); list gains "d | n − 6". L3: (2n + 1) − 2(n − 6). L4: = 2n + 1 − 2n + 12 = **13** (strike 2n
and −2n); big "d | 13" with the strong motion beat (aha). List now: d | 2n + 1, d | n − 6, d | 13.

**sol1-which**: L0 "13 is prime ⇒ d = 13". L1 number line / strip 1…50 with 6, 19, 32, 45 lit, "+13" hops between them
(step dot to dot, no smooth tween). L2 tiles back: n = 6 → 39 = 13 × 3, 52 = 13 × 4, green ✓. L3 "n = 6 + 13k". L4 rows:
n² + 3 = 39 + 13(12k + 13k²) (show the expansion 36 + 156k + 169k² + 3 as the in-between row), 2n + 1 = 13 + 26k.
L5: both tiles stamped "multiple of 13" ✓.

**sol1-count**: L0 table "k = 0 → n = 6, k = 1 → 19, k = 2 → 32, …". L1 "n = 994 = 6 + 13 × 76" (and a faint "next: 1007 > 1000"
✗). L2 "k = 0, 1, …, 76 → 77 values". L3 answer reveal: choice C 77 chip glows, chime at END of the line, Confetti.

**sol2-four** (chapter "Solution 2: the times-four trick"): L1 row 4(n² + 3) = 4n² + 12. L2 row (2n + 1)(2n − 1) = 4n² − 1
(colour 2n + 1 purple = the gap). L3 row 4n² + 12 = (2n + 1)(2n − 1) + 13, the 13 boxed. L4 "d | gap ⇒ d | product ⇒ d | 13".

**sol2-count**: L0 "2n + 1 is odd". L1 strip of multiples of 13: 13, 26, 39, 52, 65 with the even ones (26, 52) greyed/crossed,
odd ones green. L2 "2n + 1 ≤ 2001", "13 × 153 = 1989 ≤ 2001". L3 "odd k from 1 to 153: 77" (show 1, 3, 5, …, 153 → 77). L4 side
note "gap = 2n + 1 → multiply by 4".

**traps** (chapter "Common traps"): one red card per choice, each showing its computation:
- L0–L2 B 76: "1000 ÷ 13 → 76 multiples: 13, 26, 39, …" vs the right list "6, 19, 32, …" (L1, both lists side by side); L2 "k = 1…76
  → 76 ✗, forgot k = 0 (n = 6)".
- L3 A 38: "odd multiples of 13 ≤ 1000: 13, 39, 65, … → 38" with "n ≠ 2n + 1" tag.
- L4 E 153: "2001 ÷ 13 → 153 multiples" with 26, 52 crossed ("even ≠ 2n + 1").
- L5 D 78: "(1000 − 6) ÷ 13 ≈ 76.5 → round up 77 → +1 = 78" (on screen only; the voice says "rounding … up to seventy-seven").
- L6: "994 = 6 + 13 × 76 → 76 + 1 = 77" green.

**variant** (chapter "Your turn: a variant"): card "1 ≤ n ≤ 300: gcd(n² + 1, (n + 1)² + 1) > 1?". **try2** Countdown 5, card visible.
**variant-answer**: L0 "gap = 2n + 1". L1 rows 2(n² + 1) − n(2n + 1) = 2 − n → d | n − 2. L2 (2n + 1) − 2(n − 2) = 5; strip 2, 7,
12, … L3 "297 = 2 + 5 × 59 → k = 0…59 → **60**" (chime at line end). Check: n = 2 → 5 and 10.

**recap** (chapter "Recap"): L0 card "Subtract and combine until a plain number is left." L1 "The shared factor divides it. Then count."
L2 `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook "Always 13?" at 96 px ("13" in Vantee green or purple, not red: it is a true fact, not the trap). Figure: two big tiles
"n² + 3" and "(n+1)² + 3" joined by an arc with a "?" badge; under them, smaller, "39 · 52". No 77, no choice row, no captions.
