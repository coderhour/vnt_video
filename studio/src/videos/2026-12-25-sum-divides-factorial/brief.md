# Builder brief: 2026-12-25-sum-divides-factorial

Question `amc_practice_amc10_mixed_template:c1-292` (AMC 10, level 4).
Prompt: For how many integers n with 1 ≤ n ≤ 50 does 1 + 2 + ... + n divide n!?
Core trick: n!/(1+...+n) = 2(n-1)!/(n+1), so it fails exactly when n+1 is an odd prime.

Answer **36 (choice C)**. Variant (n from 1 to 30) answer **20**. Choices: A 34, B 35, C 36, D 37, E 50.
Hook pattern: **guess first** (mostly yes or mostly no?), paid off in sol2-answer L0. Contract: `narration.json` + `verify.py`.
Line numbers are 0-based (L0 = first line). Captions use digits (`caption_digits: true`) with overrides in `captions`.

## Global look
- Sum = purple #7b61ff, product/factorial = primary #0cc281, the number n+1 = amber chip. Pass = green check, fail = red cross.
- Maths >= 48 px, stage above y = 860, everything within x 120-1800. Use `\dfrac`.
- **Fifty board** (sol1-count, sol2-answer, traps, variant): 50 square tiles, 10 per row, 5 rows, tile 84 px, step 96 px, top-left tile centre (190, 250), so
  the last centre is (1054, 634). Each tile shows n big (40 px); under the board a legend "tile = n". Right panel x 1180-1800 for text and sums.
  Fail tiles are n = 2, 4, 6, 10, 12, 16, 18, 22, 28, 30, 36, 40, 42, 46 (red tint; a small amber "n+1" tag shows the prime). A tile holds n, never n+1: do not mix them up.

## Never show X before Y
- 36, "14 fails" or a highlighted choice: not before sol1-count L3. Choice C turns green only at sol2-answer L0 (sol1's total is still conditional).
- The words "odd prime" or n+1: not before sol1-why L0. No running pass/fail tally on the board that reaches 34-37 before sol1-count L3.
- Fail/pass marks for n > 10: not before sol1-count. "Mostly yes": not before sol2-answer L0.
- The factorisation of n+1 in the trap scene is free to reuse. Variant 20 and "10 fails": not before variant-sol L3.

## Scenes
- **intro** (frame 0 = two cards already up, whole scene <= 8 s): purple card `1+2+3+\cdots+n`, green card `1\times2\times3\times\cdots\times n`, a "?" with "divides" between them.
  L1: "n = 1 to 50", two pills "Mostly YES?" / "Mostly NO?", same size, neither one favoured.
- **question**: full prompt card up from L0: "For how many integers n with 1 ≤ n ≤ 50 does 1 + 2 + ... + n divide n!?" L1 Mark sweep as read. L2 choice chips A-E as read.
- **asked**: L0 `n! = 1\times2\times3\times\cdots\times n`. L1 `\dfrac{n!}{1+2+\cdots+n}` = "a whole number?". L2 goal pill "Count the n that pass".
- **try1**: pause card, `<Countdown seconds={5}>`, question and choices visible.
- **sol1-small**: table, columns n | sum | n! | divides?. L0 headers only. L1 row 3: 6, 6, check. L2 row 4: 10, 24, cross, note `24 = 2\times10 + 4`.
  L3 row 5: 15, 120, check, note `120 = 15\times8`. L4 row 6: 21, 720, cross, note "21 needs a 7; 720 has none". (Do not write a quotient there: 720/21 is about 34, a choice value.)
  L5 swap to a compact strip, n = 1..10 with marks: checks 1, 3, 5, 7, 8, 9; crosses 2, 4, 6, 10. If sums are shown: 1, 3, 6, 10, 15, 21, 28, 36, 45, 55 (tiny grey, since 36 is a sum here too;
  better leave the sums out of the strip).
- **sol1-why**: L0 crosses from the strip: 2, 4, 6, 10 each get an amber "+1" → 3, 5, 7, 11, label "odd primes".
  L1-L3 two rows drawn for n = 10: `1, 2, 3, ..., 10` above `10, 9, 8, ..., 1`, equally spaced columns (x = 250 + 150(k-1), y = 260 and 370). L1 bottom row slides in.
  L2 column totals 11, 11, ..., 11 labelled "n + 1" (y = 480), brace "n columns". L3 `1+2+\cdots+n = \dfrac{n(n+1)}{2}`.
  L4 `\dfrac{10\times11}{2} = 55 = 5\times11`, the 11s glow amber. L5 `10! = 1\times2\times\cdots\times10`, each factor flashes, no 11 (**aha beat 1**, red cross).
  L6 rule card "prime divides a product → it divides one of the numbers". L7 `\dfrac{n\times p}{2}` with p = n+1 odd prime: the p stays amber while the 2 divides the n (n is even).
- **sol1-count**: Fifty board. L0 number bar: `n: 1 \to 50`, `n+1: 2 \to 51`. L1-L2 fail tiles redden in order as each prime is spoken (prime 3 lights tile 2, ..., prime 47 lights tile 46), primes listed at right.
  L3 `50 - 14 = 36` with a dashed "if all the others pass" tag. L4 the tiles after 10 that are not red show a "?" shimmer.
- **sol2-cancel**: one fraction row at a time, big. L0 `\dfrac{n!}{n(n+1)/2}`. L1 `\dfrac{2\cdot n!}{n(n+1)}` (the 2 travels up). L2 `\dfrac{2\cdot(n-1)!\cdot n}{n(n+1)}`, strike BOTH n factors.
  L3 `\dfrac{2\cdot(n-1)!}{n+1}` boxed (**aha beat 2**), "whole number?".
- **sol2-cases**: boxed fraction stays at the top. L0 `n+1 = 15 = 3\times5`. L1 n = 14, `13! = 1\cdot2\cdot\mathbf{3}\cdot4\cdot\mathbf{5}\cdots13`, 3 and 5 glow, check.
  L2 `n+1 = a\times b`, a ≠ b, "a, b bigger than 1". L3 number bar 1 ... n-1, "half of n+1" marked, a and b dots at or left of it.
  L4 `25 = 5\times5`. L5 `23!`: 5 and 10 = 2×5 glow; then small rows `9`: 3 and 6 in 7!; `49`: 7 and 14 in 47!.
  L6 `n+1 = 4`, n = 3: `\dfrac{2\cdot2!}{4} = \dfrac{4}{4} = 1`, check. L7 `n+1 = 2`, n = 1: `1 \div 1 = 1`, check.
- **sol2-answer**: L0 Fifty board, 14 red, the rest turn green; `50 - 14 = 36`, choice C green, "Mostly YES" pill, chime at END of the line. L1 two cards "Small cases: find the pattern" / "Cancel: prove it".
- **traps** (red cards, sum on each): L0 E: `50`, "no check at all". L1 B: `50 - 15 = 35`, "2, 3, 5, 7, ..., 47: 15 primes". L2 the 2 is struck out of that list; `n = 1:\ 1 \div 1 = 1`, check.
  L3 A: `\dfrac{(n-1)!}{n+1}` with a red gap where the 2 was, `50 - 16 = 34`. L4 `n=1:\ \dfrac{1}{2}`, `n=3:\ \dfrac{2}{4}`, both red "looks like a fail" (14 + 2 = 16).
  L5 D: `50 - 13 = 37`, "47 forgotten".
- **variant**: card "For how many integers n with 1 ≤ n ≤ 30 does 1 + 2 + ... + n divide n!?", "30" marked as changed.
- **try2**: pause card, `<Countdown seconds={5}>`, variant visible.
- **variant-sol**: board with only 30 tiles (3 rows). L0 `n+1: 2 \to 31`. L1 primes appear as spoken; fail tiles 2, 4, 6, 10, 12, 16, 18, 22, 28, 30.
  L2 tile 30 pulses, tag `30 + 1 = 31`. L3 `30 - 10 = 20`, chime at END.
- **recap**: L0 `\dfrac{2\cdot(n-1)!}{n+1}`. L1 "Fails exactly when n + 1 is an odd prime". L2 `<SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />`.

## Thumb (ThumbFrame, chip "AMC 10 Practice")
Hook **"6 Works. 10 Fails?"** ("10 Fails?" in red). Figure: two stacked cards, `1+2+3 = 6` with `1\times2\times3 = 6` and a green check; `1+2+3+4 = 10` with `1\times2\times3\times4 = 24` and a red cross.
No 36, no "prime", no choice row.

## Title / thumb pairs considered
1. **"Does the Sum Divide the Factorial? | AMC 10 Number Theory" + "6 Works. 10 Fails?"** (chosen)
2. "1 + 2 + ... + n Into n!: Does It Go? | AMC 10 Number Theory" + "Mostly Yes?"
3. "50 Sums, 50 Factorials: Which Fit? | AMC 10 Number Theory" + "10 Into 24?"
4. "Why Do 2, 4, 6 and 10 Fail? | AMC 10 Number Theory" + "Spot the Pattern"
5. "Not All 50 Work! Sum vs. Factorial | AMC 10 Factorials" + "Think It's 50?"
#1 beats #2: it is a plain question with the search words "divide" and "factorial", where symbols like "n!" search badly.
Query test: "AMC 10 factorial problem", "sum divides factorial", "AMC 10 number theory primes": all in the title or first description lines.
