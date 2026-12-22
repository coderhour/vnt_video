# Builder brief: 2026-12-22-cycles-of-six-shuffle

Question `amc_practice_amc10_mock_test_template:c2-044` (AMC 10, level 5): expected number of cycles of a random
permutation of 1..6. Answer **B = 49/20** (= 1 + 1/2 + ... + 1/6). `verify.py` asserts everything below.
Hook pattern: **surprise** (H_1,000,000 ≈ 14.39 < 15). Sign-off: "Keep that pencil moving!".
59 lines. Chapters: The question / Solution 1: Follow the arrows / Solution 2: Weigh each number / Common traps /
Your turn: a variant / Recap. Related (not duplicates): 2026-11-30-three-share-a-cycle (uniform cycle length lemma),
2026-12-15-shuffle-six-times (1/k cycles of length k).

Title: "Shuffle 1 to 6: How Many Cycles? | AMC 10 Expected Value"  · **Thumb hook: "Count The Loops"**
(pairs considered: "Six Numbers, How Many Loops?"/"Under 15 Loops?"; "A Million Numbers, Under 15 Loops?"/"Count The Cycles";
"Random Shuffle: Not 7/2!"/"Loops Hide Here"; "Follow the Arrows: How Many Loops?"/"Think It's 7/2?".
Chosen: it carries the search words "shuffle", "cycles", "expected value" and the thumb shares no word with it.)

## Global rules
- Never show 49/20 as a result (or highlight choice B) before sol1-sum line 6 ("That's one hundred forty-seven over sixty...").
  The choices row may show it as a plain choice. Don't show the sum 147 before that line either.
- Never show 25/12 before variant-answer line 1 ("In twelfths...").
- Don't show the distribution of cycle counts (120/274/225/85/15/1) before the traps scene.
- Fractions with `\dfrac`, ≥ 48 px. Stage above y ≈ 860.

## Shared figure: the arrow circle
Six nodes (radius ~46, numbers 1–6) on a circle, centre (560, 470), R = 260, node k at angle −90° + 60°(k−1)
(y down, clockwise): 1 (560,210), 2 (785,340), 3 (785,600), 4 (560,730), 5 (335,600), 6 (335,340).
Arrows are curved chords with arrowheads; a self-arrow is a small loop drawn OUTSIDE the circle at the node.
Colour each closed cycle its own colour (green #0cc281, purple #7b61ff, orange, teal…). Right panel x ≥ 1000 for text/math.
Two-way pairs (a→b, b→a) are drawn as two separate curved arrows bending opposite ways, never one double-headed line.

**Question shuffle** (used in intro + question + asked): 1→3, 3→1, 2→2, 4→5, 5→4, 6→6
(4 cycles: {1,3}, {2}, {4,5}, {6}; 4 is deliberately not a choice).

## Scenes
- **intro** (0:00, figure from frame 0): the question shuffle on the circle, arrows drawing in one by one, loops
  tinting as they close. L1: right panel "1,000,000 numbers shuffled → on average **fewer than 15 loops**".
  L2: "6 numbers → how many loops?" with a big "?" No H_6 anywhere.
- **question**: L1 name line. L2–L3: full question card (prompt text in plain words, "1, 2, 3, 4, 5, 6", "720 shuffles,
  all equally likely") with the circle beside it; full question on screen by ~8 s. L4: arrows appear (i → σ(i)).
  L5: the word "cycles" labels the loops. L6: highlight 1→3, 3→1 and 2's self-loop (others dim). L7: ring {1,3} and {2}
  as two cycles. L8: "Expected number of cycles = ?" L9–L10: choice row A 2 · B 49/20 · C 5/2 · D 3 · E 7/2.
- **asked**: L1: "expected = average over all 720 shuffles". L2: two mini circles: one big 6-loop
  (1→2→3→4→5→6→1) labelled "1 cycle (fewest)", all self-loops labelled "6 cycles (most)".
- **try1** pause (hold 5, `<Countdown seconds={5}>`), question + choices visible.

### Solution 1: follow the arrows (demo shuffle 1→4, 4→2, 2→1, 3→3, 5→5, 6→6)
Show a "free targets" strip on the right: the six numbers as chips; a chip greys out once something points at it.
At each step outline the free targets, the ONE closing target glows green, and a step row logs "step j: k free → closes with 1/k".
- sol1-start L2: from node 1, six faint candidate arrows (to 1..6, incl. the self-loop). L3: the self-loop candidate green
  ("back to 1"). L4: "step 1: 6 free → \dfrac16". Then the real arrow 1→4 is drawn (miss).
- sol1-walk L1: at node 4. L2: chip 4 greys out (used); 5 free chips outlined. L3: chip 1 green (the loop's start),
  arrow 4→2 drawn (miss), log "step 2: 5 free → \dfrac15". Then 2→1 drawn with 4 free (1,3,5,6), closes: loop {1,4,2}
  tints green, log "step 3: 4 free → \dfrac14 ✓ closed". L4: jump to 3 (smallest with no arrow), 3 free (3,5,6).
  L5: 3→3 self-loop closes (green), log "step 4: 3 free → \dfrac13 ✓". Quickly 5→5 (2 free) and 6→6 (1 free) close.
  L6: big "every step: exactly ONE free target closes a loop".
- sol1-sum L1: the free counts 6, 5, 4, 3, 2, 1 in a row. L2: under them \dfrac16, \dfrac15, \dfrac14, \dfrac13, \dfrac12, \dfrac11.
  L3: "cycles = closings" (the demo had 4 closings = 4 loops). L4: "average = sum of the chances".
  L5: row 1 + \dfrac12 + \dfrac13 + \dfrac14 + \dfrac15 + \dfrac16. L6: row \dfrac{60+30+20+15+12+10}{60}.
  L7: = \dfrac{147}{60} = \dfrac{49}{20}. L8: answer badge, choice B lights green; chime at line END.
- sol1-check (3 numbers): six mini arrow circles for 1,2,3: identity (3), swaps 1↔2, 1↔3, 2↔3 with the third fixed (2 each),
  1→2→3→1 and 1→3→2→1 (1 each). L2: count tags 3, 2, 2, 2, 1, 1 appear and sum "= 11". L3: \dfrac{11}{6} = 1 + \dfrac12 + \dfrac13 ✓.

### Solution 2: weigh each number
- sol2-weights (shuffle 1→4→2→1, 3→3, 5→6→5): L1: weight tags under each node. L2: nodes 1, 4, 2 each tagged \dfrac13,
  then they merge into "1". L3: 3 tagged 1, 5 and 6 tagged \dfrac12 each; per-cycle sums 1 + 1 + 1;
  "total weight = number of cycles".
- sol2-length: table "length of 1's cycle" rows k = 1..6, chance chain:
  k=1: \dfrac16; k=2: \dfrac56·\dfrac15; k=3: \dfrac56·\dfrac45·\dfrac14; … k=6: \dfrac56·\dfrac45·\dfrac34·\dfrac23·\dfrac12·\dfrac11.
  L2 reveals row 1, L3 row 2 (strike the 5s → \dfrac16), L4 rows 3–6 with diagonal cancels, every row "= \dfrac16".
- sol2-total: L1: average weight of 1 = \dfrac16(1 + \dfrac12 + … + \dfrac16). L2: × 6 numbers, cancel the 6s → \dfrac{49}{20} (green).
  L3: tip card "count groups → follow one member".

### Common traps (red cards; each card shows its own sum)
- L1–L2 (E, 7/2): card "\dfrac{1+2+3+4+5+6}{6} = \dfrac{21}{6} = \dfrac72" = average LENGTH of 1's cycle ≠ number of cycles.
- L3–L4 (A, 2): bar chart of the 720 shuffles by cycle count: 1: 120, 2: 274, 3: 225, 4: 85, 5: 15, 6: 1 (sum 720);
  the 2 bar highlighted "most likely"; a marker at \dfrac{49}{20} labelled "average" between bars 2 and 3.
- L5 (D, 3): six dots grouped as 3 pairs (crossed out) vs the real sizes 1–6.
- L6 (C, 5/2): \dfrac52 = \dfrac{50}{20} vs \dfrac{49}{20}: "\dfrac{1}{20} too big".

### Your turn (shuffle of 1..4)
- variant: 4-node circle (square layout), "expected number of cycles = ?". try2 pause (hold 5, Countdown 5), variant visible.
- variant-answer L1: free counts 4, 3, 2, 1 → \dfrac14, \dfrac13, \dfrac12, 1. L2: \dfrac{3+4+6+12}{12} = \dfrac{25}{12}. (verify.py brute-forces 24 shuffles.)

### Recap
- L1: callback to the hook: 1 + \dfrac12 + … + \dfrac{1}{1{,}000{,}000} ≈ 14.4 "just over 14" (on screen 14.39 is fine).
- L2: two-line key card: "add each step's chance of closing a loop" / "weigh each member \dfrac{1}{\text{group size}}".
- L3: `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook **"Count The Loops"** (96 px), figure: the six-node arrow circle, big, with
1→4→2→1 (green), 3 self-loop (orange), 5↔6 (purple), and a small "average = ?" tag. No answer, no choices, no captions.
