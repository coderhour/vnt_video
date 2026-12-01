# Brief: 2026-12-01-odd-solutions-mirror  (amc_practice_amc10_algebra_template:c6-100)

Answer: C, 98. Variant (1 ≤ a ≤ 50, even and nonzero number of solutions): 23 (a = 5, 7, …, 49).
59 lines. Hook: real-world setup (a game slider digs a pit; integer solutions = coins). Sign-off: "Keep that pencil moving!".
verify.py runs and asserts: brute force 98, f(1) = f(a−1) = 1, coin lists 2..a−2 (a ≥ 5) and a..0 (a ≤ −1), none for 0..4,
mirror f(x) = f(a−x), parity rule, every trap number, variant 23.
Near-duplicate note: 2026-11-30-exactly-two-below-zero also counts integers under a quadratic (exactly 2, sum of k); this one is a
parity count over 201 values solved by fixed points and mirror pairs, so it is a different problem and method.

## TTS note
The variable "a" can be read as the article "uh". Lines are worded so "a" is mostly a noun ("a equals ten", "values of a"). If
`--check` or a listen shows "a" swallowed, reword with "the value a" / "the number a" and report the line.

## The figure (most scenes): "the pit"
Maths plane, y up, NON-uniform scale (say so nowhere; no angles are claimed). Plot box x ∈ [60, 1040] px, y ∈ [140, 820] px,
clip the curve to it. Origin at screen (360, 420). x: 1 unit = 55 px (x = −5 → 85, x = 12 → 1020). y: 1 unit = 22 px.
Curve y = x² − a·x + a (same formula as verify.py), primary green #0cc281 stroke; region below the x-axis inside the curve lightly shaded.
Integer ticks on the x-axis with labels ≥ 48 px only where needed (label only the numbers spoken in the scene; others small ticks).
Coins = gold discs (r ≈ 18 px) sitting just below the axis at each integer x with f(x) < 0 (centre y = −1 unit), popping in
left to right with a soft tick. A slider widget top-left ("a = …") shows the current a; change a STEP-wise (integers only, never tween
through non-integer a, never show a coin count while scrubbing).
Equations/rows live in a right panel (x ≥ 1080, rows end before x ≈ 1880); stage above y ≈ 860.
Settings used: a = 8 (intro/question/asked: coins 2..6, min −8), a = 10 (sol1-right: coins 2..8, min −15 → y = 750 px),
a = −3 (sol1-left: coins −3..0, roots ≈ −3.79, 0.79, min −5.25), a = 2 (sol1-middle: min height 1, no coins),
a = 4 (traps: touches at x = 2), a = 7 and a = 8 (sol2), a = 5 (variant: coins 2, 3).

## Scenes
- **intro** (chapter The question): figure at frame 0 with slider; slider steps a = 3 → 5 → 8 (one step per ~1 s), the pit
  redrawn each step, coins popping in (a = 3: none; a = 5: coins 2, 3; a = 8: coins 2..6). L2: a "odd?" tag over the coins.
- **question**: question card on the right: "−100 ≤ a ≤ 100 (integer). For how many a does x² − ax + a < 0 have an odd number of
  integer solutions x?" by ~8 s. L5–L6: choice row A 50, B 96, C 98, D 99, E 101 (no highlight). L1 "Hi, I'm Vantee." no change.
- **asked**: L1 label the curve "y = x² − ax + a" (a = 8). L2 shade the part below the axis, coins pulse, label "solutions = coins".
  L3 small card "0 coins → even" (0 grey coin outline).
- **try1**: PauseCard, Countdown seconds={5}, question card still visible.
- **sol1-secret** (chapter Solution 1): L1–L2 row "x = 1:  1 − a + a = 1" with "−a" and "+a" both struck (cancel), result "1" boxed green.
  L3 row "x = a − 1:  (a − 1)² − a(a − 1) + a". L4 expand row "a² − 2a + 1 − a² + a + a = 1" with a², −a² struck and −2a, +a, +a
  struck (strike every cancelled term). L5: on the figure (a = 8) green dots at (1, 1) and (7, 1) labelled "height 1", dashed
  stems down to the axis; keep them through sol1-right.
- **sol1-right**: slider → a = 10 (dots move to (1, 1) and (9, 1)). L1 row "x = 2:  4 − 2a + a = 4 − a". L2 "a > 4 → 4 − a < 0";
  red dots at (2, −6) and (8, −6) (4 − 10 = −6) labelled "below 0"; small row "x = a − 2 → 4 − a" too. L3 shade the curve
  between x = 2 and x = 8 (all below). L4 arrows on the arms beyond x = 1 and x = 9 going up. L5 coins pop at 2..8; row
  "coins: 2, 3, …, a − 2  →  a − 3 coins". L6 counter "7 coins" and "10 − 3 = 7".
- **sol1-left**: slider → a = −3. L1 red dot at (0, −3), row "x = 0: a < 0". L2 row "x = a: a² − a² + a = a" (strike a², −a²), red dot
  at (−3, −3). L3 green dots at (−4, 1) and (1, 1) ("height 1"); coins −3..0 pop. L4 row "coins: a, …, 0 → 1 − a coins", counter
  "4 coins", "1 − (−3) = 4".
- **sol1-middle**: slider → a = 2: curve with vertex (1, 1) entirely above axis. L1 row "lowest height = a − a²/4" (dashed line to
  the vertex). L2 row "0 ≤ a ≤ 4 → a − a²/4 ≥ 0" and a grey "0 coins (even)" tag. Optionally flash a = 0, 4 (touches at x = 0 / x = 2).
- **sol1-count**: a summary table on the right:
  "a ≥ 5: a − 3 coins", "a ≤ −1: 1 − a coins", "0 to 4: 0 coins". L1–L2 Mark "a − 3 odd ⇔ a even", "1 − a odd ⇔ a even".
  L3 a number line of a from −100 to 100 with even values dotted, 0, 2, 4 struck red. L4 "50 + 50 + 1 = 101 even values" (braces:
  50 below zero, 50 above, zero itself). L5 "101 − 3 = 98" → Answer chip C (chime at END of line). Confetti ok.
- **sol2** (chapter Solution 2): L1–L2 slider a = 7: dashed purple (#7b61ff) vertical mirror line x = a/2 = 3.5, label "x = a/2".
  L3 coins 2..5 joined in pairs by arcs (2↔5, 3↔4), row "f(x) = f(a − x)". L4–L5 "a odd → a/2 = 3.5, no coin on the line → even (4)".
  L6–L7 slider a = 8: mirror line x = 4, pairs 2↔6, 3↔5, lone coin at 4 glows; "a even → middle coin alone → odd (5)".
  L8 row "middle height = a − a²/4 < 0 unless a = 0, 2, 4" (red tags 0, 2, 4). L9 "101 − 3 = 98" (green, no second chime needed).
  L10 "when to use" card: "Only odd or even asked? Pair by the mirror."
- **traps** (chapter Common traps): one red trap card per choice:
  A: "only negative even a: −100, −98, …, −2 → 50" (+ green note "positives count too").
  E: "every even a → 101" with 0, 2, 4 shown as "0 coins".
  D: "101 − 2 = 99 (kept a = 4)"; L4 figure a = 4: (x − 2)² touches the axis at x = 2, label "= 0, not < 0", no coin.
  B: "101 − 5 = 96 (removed 0, 1, 2, 3, 4)"; L6 strike 1 and 3 with "odd: never counted".
- **variant** (chapter Your turn): card "1 ≤ a ≤ 50. For how many a is the number of solutions of x² − ax + a < 0 even, but not 0?"
- **try2**: PauseCard Countdown seconds={5}.
- **variant-answer**: L1 row "even ⇔ a odd" (mirror line on a half). L2 "not 0 ⇔ a > 4 → a = 5, 7, …, 49". L3 "(49 − 5)/2 + 1 = 23"
  → answer chip "23" (chime at end); figure a = 5 with coins 2, 3 and mirror line x = 2.5.
- **recap** (chapter Recap): rule cards "Coins pair up across x = a/2" and "Whole-number middle → one lone coin → odd".
  L3: <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />.

## Thumb (lib/Thumb.tsx ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px, "101" in red #ef4343): "Think It's 101?" (shares no word with the title).
Figure: big pit for a = 8 with 5 gold coins (2..6), dashed purple mirror line at x = 4, arcs pairing 2↔6 and 3↔5, the middle coin
glowing; "x² − ax + a < 0" in KaTeX above. No answer, no choice row.

## Title choice
Title: "x² − ax + a < 0: Odd Number of Solutions? | AMC 10 Algebra" (58 chars) + thumb "Think It's 101?".
Considered: "x² − ax + a < 0: When Is the Count Odd?" / "Think It's 101? Odd Integer Solutions" / "201 Values of a, One Parity Trick" /
"Plug In x = 1, Get 1 Every Time". Chosen because it carries the searchable inequality and "odd number of solutions" (query test:
"AMC 10 quadratic inequality integer solutions", "x^2-ax+a<0 odd number of solutions") while the thumb carries the trap (101);
the "Think It's 101?" title runner-up would have wasted the thumb and dropped the inequality from the title.
