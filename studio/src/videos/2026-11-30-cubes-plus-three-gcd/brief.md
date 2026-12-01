# Builder brief: 2026-11-30-cubes-plus-three-gcd

Question `amc_practice_amc10_number_theory_template:c3-015` (AMC 10, level 5): largest gcd(n³ + 3, (n + 1)³ + 3) over positive integers n.
Answer **61 (choice B)**. Variant: n³ + 5 and (n + 1)³ + 5 gives **169** (reached at n = 161). `verify.py` checks every number below.
60 narration lines, `caption_digits: true`. Hook pattern: which is bigger / guess first (as assigned). Sign-off: `<SignOff text="Keep exploring!">`.
Sibling note: `2026-11-30-square-plus-one-divides` also does polynomial "take away copies" and has a "Guess first" hook too, but it's a different problem (n²+1 | n³+2025). No duplicate found.

No geometry figure. The look is a number-theory board: the two expressions as two coloured "towers" or cards, A = n³ + 3 (primary #0cc281) and B = (n + 1)³ + 3 (secondary #7b61ff),
with a shared-divisor badge **d** (amber/neutral) that stays visible in a corner through Solution 1. Q = 3n² + 3n + 1 gets its own colour (e.g. #0ea5e9) and keeps it for the whole video.
Equation rows: KaTeX, ≥ 48 px, one idea per row, right panel or centred stack. Moved terms travel; cancelled terms are struck with `\cancel` (strike EVERY cancelled term) and fade.

## intro (chapter "The question")
- L0 "Guess first: can two neighbors…": from frame 0, a horizontal list of n³ + 3 for n = 1…6: **4, 11, 30, 67, 128, 219, …** with small "n = 1 … 6" labels above.
  A bracket hops between neighbour pairs (4,11), (11,30), (30,67)… A big "> 50 ?" chip with YES / NO buttons.
- L1 "Lock in yes or no": YES/NO pulse. Do NOT reveal which.

## question
- Full question card by ~8 s: "As n ranges over all positive integers, what is the largest possible value of gcd(n³ + 3, (n + 1)³ + 3)?"
- L1 highlight n³ + 3 (green) and (n + 1)³ + 3 (purple) as they're read. L2 highlight "largest" + "gcd".
- L3–L4 choice row: A 27, B 61, C 82, D 122, E 244 (chips; never mark B).
- L5 "Hi, I'm Vantee." no new visual.

## asked
- L0: "GCD = biggest number dividing both" label.
- L1: n = 1 → 1³ + 3 = **4**, 2³ + 3 = **11**, gcd(4, 11) = **1**.

## try1 (pause, hold 5): question + choices visible, `<Countdown seconds={5}>`.

## sol1-rule (chapter "Solution 1: shrink the pair")
- L0: introduce badge "d divides both".
- L1: rule card: "d | a and d | b ⇒ d | a − b, and d | any multiple (k·a)". Keep this rule card as a small sticky note for the rest of Solution 1.
- L2: worked tiny example: 7 | 21, 7 | 14 ⇒ 7 | 21 − 14 = **7**, 7 | 2·21 = **42**.

## sol1-diff
- L0: (n + 1)³ = n³ + 3n² + 3n + 1 (Pascal row 1 3 3 1 as a small hint is fine).
- L1: row: [n³ + 3n² + 3n + 1 + 3] − [n³ + 3]: strike n³ and the two +3s together as spoken.
- L2: result **Q = 3n² + 3n + 1** boxed in Q-colour; "d | Q".

## sol1-knock
- L0: 3·(n³ + 3) = 3n³ + 9.
- L1: n·Q = 3n³ + 3n² + n.
- L2: subtract (n·Q − 3·A): 3n³ cancels → **3n² + n − 9**; "d | this".
- L3: Q − (3n² + n − 9): 3n² cancels → **2n + 10**; "d | 2n + 10" (strong highlight: this is the aha, the cubes are gone).
  Show the shrinking: cubic → quadratic → linear as a small "degree ladder" (n³ → n² → n) ticking down if space allows.

## sol1-odd
- L0: rewrite Q = 3·n(n + 1) + 1 (show 3n² + 3n = 3n(n + 1)).
- L1: n and n + 1 as two adjacent tiles, one tagged "even"; ⇒ 3n(n + 1) even.
- L2: even + 1 = **odd** ⇒ Q odd ⇒ d odd (badge gets "odd" tag).
- L3: 2n + 10 = 2(n + 5); the 2 fades/greys out ("odd d can't use it") ⇒ **d | n + 5**.

## sol1-plug
- L0: put n³ + 3 next to n + 5.
- L1: n³ + 125 = (n + 5)(n² − 5n + 25) (small check: 125 = 5³; optional mini "expand to check").
- L2: n³ + 3 = (n + 5)(n² − 5n + 25) − **122** (the −122 = 3 − 125 in red-ish highlight).
- L3: d | 122 = 2 · 61.
- L4: d odd ⇒ strike the 2 ⇒ d = 1 or **61**. Don't celebrate yet.

## sol1-check
- L0: n = 56, n + 5 = 61.
- L1: 56³ + 3 = 175 619 = 61 × 2879.
- L2: 57³ + 3 = 185 196 = 61 × 3036.
- L3: answer reveal: **61, choice B** (`Answer` with chime at END of line, the one strong motion beat).

## sol2 (chapter "Solution 2: rule out choices")
- L0: choice chips 27, 61, 82, 122, 244 in a row.
- L1: "d | Q, Q odd" tag.
- L2: red strike through 82, 122, 244 (even).
- L3: Q = 3·n(n + 1) + 1 → "remainder 1 when ÷ 3".
- L4: strike 27 (= 3³).
- L5: 61 left, glows green; small "n = 56 ✓" tag.
- L6: "When: choices given + quick test" card. (Solution 1 still needed with no choices; on screen only.)

## traps (chapter "Common traps"): one red trap card per choice, each with its sum
- E 244: L0 "244 = 4 × 61"; longer route card: 4Q = 3(2n + 1)² + 1, with 2n = −10 ⇒ 2n + 1 = −9 ⇒ 3·81 + 1 = **244**. L1: d odd ⇒ strike the 4 ⇒ 61.
- D 122: L2 "122 = Solution 1 before 'd is odd'"; L3 "122 even, Q odd ✗".
- C 82: L4 "82 even ✗"; L5 on the longer-route card: 3·81 + 1 = 244 vs **81 + 1 = 82** (the dropped 3× highlighted).
- A 27: L6 "27 = 3³"; L7 "Q ÷ 3 leaves remainder 1 ⇒ no shared 3 ✗".

## variant-q (chapter "Your turn: a variant")
- L1: gcd(n³ + 5, (n + 1)³ + 5): largest? (no choices).
## try2 (pause, hold 5): variant visible, `<Countdown seconds={5}>`.
## variant-a
- L0: difference = Q again (same Q colour).
- L1: knockout ⇒ 2n + 16 = 2(n + 8) ⇒ d | n + 8.
- L2: n³ + 5 = (n³ + 512) − 507 = (n + 8)(n² − 8n + 64) − **507**.
- L3: 507 = 3 × 13 × 13; strike the 3.
- L4: **169** (chime at end), tag "n = 161: 161 + 8 = 169".

## recap (chapter "Recap")
- L0: "Shrink the pair: subtract & combine until a number is left" (n³ → n² → n → number ladder icon).
- L1: "Throw out primes that can't divide both (here 2 and 3)".
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Thumb
- Chip "AMC 10 Practice". Hook (96 px): **"Factor Over 50?"** (shares no key word with the title; was "Bigger Than 50?", too close to "Biggest").
- Figure: the two expressions big, stacked: n³ + 3 (green card) and (n + 1)³ + 3 (purple card), linked by a bracket to a large "gcd = ?" badge. No 61, no choices.
- Title/thumb pairs considered: (1) "n³+3 and (n+1)³+3: Biggest GCD?" / "Bigger Than 50?" — chosen; (2) "Two Cubes, One Shared Factor: How Big?" / "Share a Big Factor?";
  (3) "Think the GCD Is 244?" / "Neighbors Share What?"; (4) "Neighbors n³+3 Share What?" / "Odd Only?"; (5) "Euclid vs Cubes: Biggest GCD?" / "Shrink the Pair".
  (1) beat (2): the exact expression plus "GCD" is what a searcher types, and a concrete expression beats an adjective.
