# Builder brief: 2026-11-30-coprime-triples-20

Question `amc_practice_amc10_number_theory_template:c4-135`. Answer **A, 132** (verify.py asserts it; variant: sum 18 -> 99).
60 narration lines. Hook pattern: which is bigger / guess first (as assigned). Sign-off: "Keep exploring!".
Colors: primary #0cc281, secondary #7b61ff, error #ef4343 (traps / bad groups), success #21c45d. Stage above y ~ 860.

## Shared figure: the dot row (reuse in intro, sol1, variant, thumb)
- 20 dots in one row, centre y = 380, x_i = 222 + 78*(i-1), i = 1..20 (x from 222 to 1704), radius 20, colour #333 at 85%.
- 19 gaps at x = 261 + 78*(k-1), k = 1..19; a divider = vertical #7b61ff bar 8 px wide, 120 px tall, centred on y = 380.
- Groups are tinted under the dots (rounded pill, 15% alpha): group 1 #0cc281, group 2 #7b61ff, group 3 #f5a524.
- Under each group, its size in 56 px (e.g. 3 / 6 / 11). Always step dividers from gap to gap (never a smooth slide that
  passes over dots), and never let the group sizes read 132 / 135 / 138 / 168 / 171 or any partial sum of the answer.
- Example cut used on screen: dividers in gaps 3 and 9 -> groups 3, 6, 11 (the "three, six, eleven" triple).

## Scenes (line numbers are 1-based inside the scene)
- **intro** (chapter "The question"): dot row from frame 0 with the 3 | 6 | 11 cut and "3 + 6 + 11 = 20" above it.
  L1: Tex "x + y + z = 20" big at top. L2: two big cards side by side: left "share a factor" (#ef4343 outline), right
  "share NO factor" (#21c45d outline), each with a "?" count; a pulsing "Guess now!" pill. Do not show any counts.
- **question**: full question card (prompt in KaTeX) + choice row A 132, B 135, C 138, D 168, E 171 (choices L4-L5,
  highlight each as spoken). Name line L1 is the shared clip.
- **asked**: L1 two chips "(1, 2, 17)" and "(2, 1, 17)" with a ≠ between, label "ordered". L2 "(4, 6, 10)" with each number
  showing "÷2" and a red X. L3 "(3, 6, 11)": draw a small bracket joining 3 and 6 labelled "÷3", then 11 with "÷3? no",
  green check on the triple. Key facts highlighted on the question card: "ordered", "positive", "= 20", "no common factor > 1".
- **try1** pause: Countdown seconds={5}, question card + choices still visible.
- **sol1-all** (chapter "Solution 1: count all, remove the bad"): L1 title "Count all - remove the bad" (plan pill).
  L2 dot row appears, the 19 gaps flash in order with a small "19 gaps" counter. L3 drop two dividers into gaps 3 and 9
  (step, don't slide); groups tint; sizes 3, 6, 11. L4 show "each group ≥ 1". L5 Tex "19 × 18". L6 Tex
  "\\dfrac{19 \\times 18}{2} = 171" and a box "all triples: 171" kept top-left for the rest of Solution 1.
- **sol1-why**: L1 "d | x, d | y, d | z". L2 add "⇒ d | x + y + z = 20". L3 Tex "20 = 2 × 2 × 5", circle the primes 2 and 5
  -> two red "bad group" cards appear: "all even" and "all multiples of 5".
- **sol1-even**: L1 highlight card "all even". L2 Tex "\\dfrac{x}{2} + \\dfrac{y}{2} + \\dfrac{z}{2} = 10" (no example numbers here; (4, 8, 8) appears only on L4).
  L3 a 10-dot row (9 gaps), Tex "\\dfrac{9 \\times 8}{2} = 36"; the card shows "36". L4 tag "(4, 8, 8): multiples of 4,
  already in the 36" next to the card (small, no subtraction).
- **sol1-five**: L1 highlight card "all multiples of 5". L2 "÷5" -> "sum = 4". L3 4-dot row, Tex "\\dfrac{3 \\times 2}{2} = 3",
  then list (5, 5, 10), (5, 10, 5), (10, 5, 5); card shows "3".
- **sol1-both**: L1 overlap of the two cards (Venn-style), centre label "multiples of 10". L2 Tex "10 + 10 + 10 = 30 > 20",
  centre shows "0" and "nothing removed twice".
- **sol1-answer**: L1 Tex rows "171 - 36 - 3" then "= 132" (strong reveal beat, chime at END of L1). L2 choice A
  chip glows green. L3 the intro's two cards come back filled: "share a factor: 39" (36 + 3) and "share NO factor: 132",
  the right card scales up a bit (hook payoff).
- **sol2-buckets** (chapter "Solution 2: sort into buckets"): L1 a pile labelled "171 triples". L2 Tex "gcd(x, y, z) | 20".
  L3 six buckets in a row, labelled 1, 2, 4, 5, 10, 20. L4 buckets 10 and 20 grey out with "0" ("sum ≥ 30").
- **sol2-fill**: L1 bucket 5: "÷5 -> sum 4", (1, 1, 2) in any order -> "3" drops in. L2-L3 bucket 4: "÷4 -> sum 5",
  show (1, 1, 3) and (1, 2, 2) "in any order" -> "6". L4 bucket 2: "÷2 -> sum 10: 36". L5 an arrow moves "6" of them
  from bucket 2 to bucket 4 (label "all even again"); bucket 2 reads "36 - 6 = 30".
- **sol2-answer**: L1 bucket 1 gets Tex "171 - 30 - 6 - 3"; L2 "= 132" (chime at end of L2). L3 "every triple: exactly one bucket"
  with the bucket counts 132 + 30 + 6 + 3 + 0 + 0 = 171 shown as a check row.
- **traps** (chapter "Common traps"): one red trap card per choice, each with its sum:
  B "171 - 36 = 135" (forgot the 5s), C "171 - 36 + 3 = 138" (added back), L3 adds the note "add back only when something
  was removed twice (here: 0)", D "171 - 3 = 168" (forgot the evens), E "171" (no condition). Correct card "171 - 36 - 3 = 132" stays green at top.
- **variant** (chapter "Your turn: a variant"): Tex "x + y + z = 18", "no common factor > 1". **try2**: Countdown seconds={5}.
- **variant-sol**: L1 Tex "\\dfrac{17 \\times 16}{2} = 136". L2 "18 = 2 × 3 × 3", circle 2 and 3. L3 "all even: sum 9,
  \\dfrac{8 \\times 7}{2} = 28". L4 "all multiples of 3: sum 6, \\dfrac{5 \\times 4}{2} = 10". L5 Venn: centre "(6, 6, 6)" (sum 3);
  L5 second half: the centre triple flashes twice ("removed twice") then "+1". L6 Tex "136 - 28 - 10 + 1 = 99" (chime at end).
- **recap** (chapter "Recap"): L1 rule card "count all, remove each prime's group"; L2 "removed twice? add back once".
  L3 SignOff start={at(scene, 2, 0.1)} text="Keep exploring!".

## Thumb (lib/Thumb.tsx ThumbFrame)
- Chip "AMC 10 Practice". Hook (96 px): **"Share or Not?"** (no word shared with the title).
- Figure: the 20-dot row (big, spanning the width) with the 3 | 6 | 11 cut and sizes under the groups, plus Tex "x + y + z = 20" above.
  No answer, no choices.

## Title pairs considered (chosen first)
1. "x+y+z=20, No Common Factor: How Many? | AMC 10 Number Theory" / "Share or Not?"  <- chosen: the equation is the exact search phrase, and "How Many?" is the puzzle
2. "x+y+z=20 With No Common Factor | AMC 10 Number Theory" / "How Many?"  (no hook)
3. "171 Triples Add to 20. How Many Share Nothing? | AMC 10" / "gcd = 1?"  (171 is a choice)
4. "Three Numbers Add to 20, No Common Factor | AMC 10 Counting" / "Share or Not?"
5. "Think It's 135? The Common Factor Trap | AMC 10 Number Theory" / "Forgot the 5s?"  (61 chars)
