# Builder brief: 2026-11-30-mountain-order-a2-a5

Question `amc_practice_amc10_counting_template:c4-001`. Answer **C, 44**. Variant (1..6, a2 < a4): **22**.
Line numbers L1-L60 are global (counted across all scenes in narration.json order). 60 lines.
Hook pattern: surprise (5040 orders, only 64 mountains). Sign-off: "Keep that pencil moving!"
Title: "Unimodal Permutations of 1-7: Is a2 < a5? | AMC 10 Counting". Thumb hook: **"Think It's 32?"** ("32" red).
verify.py asserts every number below. Do not show 44 (or any choice value as a result) before L29.

## Core figure: the 7-spot row + mountain chart (reuse everywhere)
Seven boxes in a row, labelled under each box with KaTeX a_1 ... a_7 (>= 48 px), e.g. box centers x = 360 + 200*i
(i = 0..6), y = 300, box 150x150. Above/behind the row (or as a separate panel) a "mountain" bar/dot chart:
each spot gets a bar whose height = the number in it (unit 40 px), so the shape is visibly up-then-down.
Spots a_2 and a_5 permanently tinted (a_2 purple #7b61ff outline, a_5 green #0cc281 outline) from L8 on.
Example mountain to use in intro/question: 1 3 6 7 5 4 2 (a2 = 3 < a5 = 5, a real "yes" row; it is also the L32-33 build).
A "no" example if needed: 4 5 6 7 3 2 1 (a2 = 5 > a5 = 3).

## Scenes
- **intro** (L1-2, chapter "The question"): row + bar chart on screen from frame 0, showing 1 3 6 7 5 4 2.
  L1: counter chip `7! = 5040` while the bars shuffle through 3-4 seeded jagged orders (step, don't tween values).
  L2: bars settle into 1 3 6 7 5 4 2, a mountain outline is drawn over the bar tops, chip "only 64" (purple). Surprise beat.
- **question** (L3-10): full question card by ~8 s: "A row of 1, 2, ..., 7 is unimodal if it rises to its biggest
  number, then falls", KaTeX `a_1<a_2<\cdots<a_k` and `a_k>a_{k+1}>\cdots>a_7`. L6: two mini thumbnails: 1234567 (only
  rising) and 7654321 (only falling), green ticks. L7: a_1 ... a_7 labels pop under the boxes. L8: goal
  `a_2 < a_5` (Mark sweep). L9-10: choice row (A) 24 (B) 32 (C) 44 (D) 48 (E) 52, each highlighted as read.
- **asked** (L11-12): L11 the mountain outline glows, 7 at the peak. L12: a_2 and a_5 boxes pulse, "<" between their
  tags: "2nd < 5th".
- **try1** pause: hold 5, `<Countdown seconds={5}>`, question card stays visible.
- **sol1-setup** (L14-15, chapter "Solution 1: where is the seven?"): L14: the 7 tile hovers over the row; seven ghost
  slots. L15: example: left set {1,3,6} -> left side auto-sorts up 1 3 6, right {2,4,5} sorts down 5 4 2. Arrows "up" / "down".
- **sol1-easy** (L16-21): a case table on the right, one row per peak spot k = 1..7, filled as spoken:
  L16 k=1: 7 x x x x x x falling; show a_2 > a_5 red; row "k=1: 0". L17 k=2: a_2 = 7 red; "k=2: 0".
  L18 k=5: a_5 = 7 green. L19 `\binom{6}{4} = 15` ("choose 4 of 6 for the left"); "k=5: 15".
  L20 k=6 and k=7: bracket over spots 1..6 (k=6) labelled "rising", a_2, a_5 inside. L21 "k=6: 6", "k=7: 1" (`\binom65=6`, `\binom66=1`) -> 7.
- **sol1-hard** (L22-29): L22 k=3: row `_ _ 7 _ _ _ _`, left 2 slots, right 4 slots. L23: a_2 = max of left (purple),
  a_5 = 2nd biggest of right (green). L24: show right side as 4 sorted-down tiles; the top two right tiles must
  beat both left tiles -> 6 and 5 tiles fly to the right side (5 lands in a_5, 6 in a_4). L25 `\binom{4}{2} = 6`, left
  pair from {1,2,3,4}; table "k=3: 6". L26 k=4: `_ _ _ 7 _ _ _`, a_2 = middle left. L27: a_5 = biggest right; the
  bad case shown in red: 6 and 5 both left (e.g. 4 5 6 7 3 2 1 with a_2 = 5 > a_5 = 3). L28 `\binom{6}{3} - 4 = 20 - 4 = 16`
  (the 4 = third left number from {1,2,3,4}); "k=4: 16". L29: table sum `0+0+6+16+15+6+1 = 44` (row order k=1..7),
  Answer chip "C) 44", chime at END of line.
- **sol2-build** (L30-34, chapter "Solution 2: left or right?"): empty 7 boxes, two "door" arrows at both ends (L / R).
  L31: tile 1 drops into the far left or far right (show both options ghosted, pick left). L32: step through the move
  string L R L R R L one tile per beat: 1 -> a_1, 2 -> a_7, 3 -> a_2, 4 -> a_6, 5 -> a_5, 6 -> a_3, then 7 drops into
  the last open spot a_4. Move string shown above as chips "L R L R R L". L33: result 1 3 6 7 5 4 2 with the bar
  mountain. L34: `2^6 = 64` (six chips, each L or R), echo of the intro "only 64" chip.
- **sol2-count** (L35-42): L35: arrow from the 2nd "L" chip to a_2 ("2nd L fills a_2"). L36: count from the right
  a_7, a_6, a_5 = 1st, 2nd, 3rd R; "3rd R fills a_5". L37: "earlier move = smaller number", rule chip
  "2nd L before 3rd R". L38: first-four chip box `? ? ? ?`, examples LLRR, LRLR (green). L39: RRRL / LRRR (red),
  show the 3rd R landing first. L40: 16 patterns grid (4x4) of four-letter strings; strike RRRR (1) and the four with
  one L (LRRR, RLRR, RRLR, RRRL) in red; 11 left green (`16 - 1 - 4 = 11`). L41: moves 5, 6 chips "L/R" each, `11 x 2 x 2 = 44`.
  L42: two small cards "Peak cases: few cases, careful sizes" / "L/R moves: spots deep inside".
- **traps** (L43-50, chapter "Common traps"): red trap cards with choice letter and its sum:
  B: `64 / 2 = 32` (L43); L44 a split bar 44 yes | 20 no (`64 - 44 = 20`), unequal.
  A: `6 x 2^2 = 24` (exactly two L in four: 6 patterns) (L45); L46 add the 4 three-L patterns + LLLL: `6 + 4 + 1 = 11`.
  D: `64 - 4 x 2^2 = 48` (L47); L48 RRRR highlighted red "forgot".
  E: `(32 - 1 - 5) x 2 = 52` (26 five-move patterns with >= 2 L) (L49); L50 a_5 label "3rd R" -> only 4 moves matter.
- **variant** (L51-52, chapter "Your turn: a variant"): card: row of 6 boxes a_1..a_6, "unimodal, numbers 1..6",
  goal `a_2 < a_4`. No choices needed.
- **try2** pause: hold 5, `<Countdown seconds={5}>`.
- **variant-answer** (L54-57): L54 tiles 1..5 make moves, 6 last. L55 a_2 = 2nd L; a_6, a_5, a_4 = 1st, 2nd, 3rd R.
  L56 "at least two L in first four" -> 11. L57 `11 x 2 = 22`, badge 22 green (chime at end).
- **recap** (L58-60, chapter "Recap"): key card "Place 1, 2, 3, ... at the left or right end" -> "mountain = string of
  L/R moves" -> `2^6 = 64`. L60: `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice". Hook "Think It's 32?" with "32" in red (trap B; no word shared with the title).
Figure: the 7-box row with the bar mountain 1 3 6 7 5 4 2, a_2 and a_5 boxes highlighted with a big "?" between them.
No 44, no case table, no choice row.
