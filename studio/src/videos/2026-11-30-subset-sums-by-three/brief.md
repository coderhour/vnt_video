# Builder brief: 2026-11-30-subset-sums-by-three

Question `amc_practice_amc10_mock_test_template:c2-011`, answer D = 1376. 60 lines. Hook: surprise.
verify.py and narration.json are the contract (don't change maths/meaning).

## Visual language
- Remainder colours used throughout: remainder 0 = primary green `#0cc281`, remainder 1 = purple `#7b61ff`,
  remainder 2 = amber `#f59e0b`. Traps red `#ef4343`, success `#21c45d`.
- Core figure: 12 rounded number tiles (~110 px, numbers ≥ 56 px). In the intro/question they sit in one row 1..12
  (neutral grey). In Solution 1 they slide into three labelled rows: "r = 0: 3 6 9 12", "r = 1: 1 4 7 10", "r = 2: 2 5 8 11".
- "Piles": three vertical bars/stacks labelled "sum ≡ 0", "≡ 1", "≡ 2" (mod 3). In the intro they are clearly unequal
  but with NO numbers (don't show 1376/1360). Keep pile heights schematic (exaggerate the lead so it is visible, never label heights before sol2-solve).

## Scenes
- **intro** (L1–2): tiles 1..12 in a row at top; small subset examples fly into the three piles (e.g. {1,2}→≡0, {4}→≡1, {5}→≡2, {} →≡0) with seeded order. L2 ("NOT the same size"): pile 0 visibly taller, a "≠" between piles. No numbers on piles.
- **question** (L1–6): full question card by ~8 s: "How many subsets of {1,2,3,…,12}, including the empty set, have a sum divisible by 3?" Choice row A 86, B 1365, C 1375, D 1376, E 1456 (Tex, ≥ 48 px); highlight each choice as it is read (L3–5). L6 "Hi, I'm Vantee." no extra visual.
- **asked** (L1–3): L1 show a few example subsets: {} , {5}, {2,7,11}, {1,…,12}. L2: each tile gets an in/out toggle; "2 × 2 × … × 2 = 2^{12} = 4096". L3: Mark "sum divisible by 3" and "empty set counts: sum 0" (show {} → 0).
- **try1** pause: PauseCard, Countdown seconds={5}, question + choices still visible.
- **sol1-sort** (L1–4): tiles slide from the row into the three coloured rows; L2 green row 3,6,9,12; L3 purple row 1,4,7,10; L4 amber row 2,5,8,11; then "4 | 4 | 4" counts at row ends.
- **sol1-free** (L1–2): L1 example: {1,5} sum 6 → add 9 → sum 15, both "≡ 0" (remainder unchanged). L2 green row tiles each get an in/out switch; "2^4 = 16" badge on the green row.
- **sol1-rule** (L1–5): L1 purple brace "x numbers", amber brace "y numbers". L2 row: "x·1 + y·2 = x + 2y" ; L3 row below: "x + 2y − 3y = x − y" (strike −3y as "multiple of 3"); L4: "x = y or x − y = ±3". L5: mini examples: purple 1 + amber 2 = 3 ✓; purple 1+1+1 = 3 ✓ (as remainder chips).
- **sol1-table** (L1–6): 5×5 grid, rows x = 0..4 (purple), columns y = 0..4 (amber), headers show C(4,k): 1,4,6,4,1 (L1: highlight 6 and 4 with "pick 2 of 4 = 6", "pick 3 of 4 = 4"). Only valid cells fill in: L2 (0,0)=1, (1,1)=4·4=16; L3 (2,2)=6·6=36, (3,3)=4·4=16, (4,4)=1 (diagonal green); L4 (0,3)=1·4=4, (3,0)=4; L5 (1,4)=4·1=4, (4,1)=4 (off-diagonal cells purple-tinted); invalid cells stay empty/grey. L6: "1+16+36+16+1 = 70", "4+4+4+4 = 16", "70 + 16 = 86".
- **sol1-answer** (L1–2): "16 × 86" with 16 from green row badge and 86 from table; L2 "= 1376" Answer reveal, chime at END of L2, highlight choice D.
- **sol2-block** (L1–4): tiles regroup into 4 blocks [1 2 3] [4 5 6] [7 8 9] [10 11 12]. L2: list the 8 subsets of {1,2,3}: {}, {1}, {2}, {3}, {1,2}, {1,3}, {2,3}, {1,2,3}. L3: their sums 0,1,2,3,3,4,5,6 appear under each. L4: colour each sum by remainder and tally: ≡0: 4 ({},{3},{1,2},{1,2,3}), ≡1: 2 ({1},{1,3}), ≡2: 2 ({2},{2,3}). Show "(4, 2, 2)".
- **sol2-lead** (L1–3): L1 split (4,2,2) = (2,2,2) + (2,0,0). L2: an arrow from one subset "sum ≡ r" fans out to all three piles (one each) — "fair". L3: the (2,0,0) part: piles are copied twice → "lead × 2".
- **sol2-run** (L1–3): L1 blocks [4 5 6] etc. recoloured: each is (r1, r2, r0) — same remainders. L2: piles start (1, 0, 0), "lead 1". L3: lead counter steps 1 → 2 → 4 → 8 → 16, one block lighting per step (optional small piles counts: (4,2,2), (24,20,20), (176,168,168) — these are fine, none is a choice value; DON'T show (1376,1360,1360) until sol2-solve).
- **sol2-solve** (L1–4): piles labelled n, n, n + 16. L1 "3n + 16 = 4096". L2 "3n = 4080", "n = 1360". L3 "1360 + 16 = 1376" Answer, chime at end of L3. L4 small tag: "repeating blocks of remainders".
- **traps** (L1–7) one red trap card per choice: A "86 — forgot × 16 (free multiples of 3)", correct "86 × 16 = 1376" in green; B "4096 ÷ 3 ≈ 1365.3 → 1365" crossed, "piles aren't equal: lead 16"; C "1376 − 1 = 1375: dropped {}", "{} has sum 0 ✓ counts"; E "1456 → others: (4096 − 1456) ÷ 2 = 1320 each", "lead 1456 − 1320 = 136 ≠ 16".
- **variant** (L1): card "How many subsets of {1,…,9} have a sum divisible by 3?" with tiles 1..9.
- **try2** pause: Countdown seconds={5}, variant card visible.
- **variant-answer** (L1–4): L1 green row 3,6,9 → "2^3 = 8". L2 table 4×4 (headers 1,3,3,1): diagonal 1·1=1, 3·3=9, 3·3=9, 1·1=1; gaps (0,3)=1, (3,0)=1; "1+9+9+1+1+1 = 22". L3 "8 × 22 = 176" Answer (chime end of L3). L4: blocks [1 2 3][4 5 6][7 8 9], lead 1→2→4→8, "(512 + 2·8) ÷ 3 = 176"(piles 176, 168, 168).
- **recap** (L1–2): key-idea card: "Sort by remainder: multiples of 3 are free, the rest must cancel." L2 `<SignOff start={at(scene,1,0.1)} text="See you at the next one!" />`.

## Thumb
ThumbFrame, chip "AMC 10 Practice", hook "Just One Third?" (96 px; "One Third" in red). Figure: the three remainder-coloured rows of tiles (3 6 9 12 / 1 4 7 10 / 2 5 8 11) on the left, three piles on the right with pile 0 visibly taller and a big "?" — no numbers on piles, no answer.

## Title
"Subset Sums Divisible by 3? It's Not 1365 | AMC 10 Counting" (thumb hook shares no word with it).
