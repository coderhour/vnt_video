# Builder brief: 2026-12-22-rooks-dodge-the-x

Question `amc_practice_amc10_mock_test_template:c2-082` (AMC 10, level 5). Answer **C = 4752** (brute force over all 8! permutations).
Variant: 6x6 board, off both long diagonals → **80**. `verify.py` checks every number below (incl. the figure examples).
Hook pattern: **surprise** ("This X of sixteen banned squares is secretly just four tiny two by two blocks." — true, and it's the key).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`. 60 lines.
Related, not a duplicate: `2026-12-15-three-rooks-off-diagonal` (3 rooks, 5x5, one diagonal, plain inclusion-exclusion); this one's idea is the X splitting into independent 2x2 blocks + multiplying block lists, and the color-pair count.
TTS note: "r k" (the count r_k) may transcribe oddly; if it mishears, reword to "r of k" everywhere (same meaning) and report it.

Packaging: title "8 Rooks Avoid the X: How Many Ways? | AMC 10 Counting" (53 chars); **thumb hook "16 Squares Banned"** (no shared word with the title).
Pairs considered: (1) chosen; (2) "8 Rooks Dodge Both Diagonals: How Many Ways?" / "Dodge the X!" (62 chars, too long, and "dodge" + X repeats the board); (3) "The X Hides 4 Blocks: 8 Rooks Puzzle" / "How Many Ways?" (gives the key idea away);
(4) "Rooks Off Both Diagonals: Not 5040!" / "8 Rooks, No X" (5040 is a guess pattern, not a real tempting answer); (5) "8 Rooks, 16 Banned Squares | AMC 10 Counting" / "Can You Count It?" (no question in the title, vague thumb).
(1) beat (4): it states the whole puzzle with the problem's numbers in ~35 chars and the thumb adds a second concrete number rather than a trap only solvers know.

## Global visual language
- **Board**: 8x8, cell 84 px, top-left (160, 130) → x 160–832, y 130–802 (stays above y 860). Rows 1..8 top→bottom, columns 1..8 left→right.
  Row numbers at x ≈ 120 (48 px, grey), column numbers above at y ≈ 100 (48 px). Light/dark checker in very light greys (#f4f4f4 / #e6e6e6) so colours read.
  Right panel x ≥ 900 for maths (KaTeX ≥ 48 px, `\dfrac` never needed; longest row must end before x ≈ 1880).
- **Banned squares** (the X): (r, r) and (r, 9−r), 16 squares. Fill error red #ef4343 at ~30% + a thin diagonal hatch, so they read as "off limits" even under pair colours.
- **Rooks**: simple rook glyph (dark #333, ~60 px) centred in a cell.
- **Pair colours** (used for blocks AND sol2): pair {1,8} red #ef4343, {2,7} blue #3b82f6, {3,6} green #0cc281, {4,5} orange #f59e0b. Note pair red = block 1; keep the banned-square fill lighter than the red pair outline.
- **Example placement** (valid, NOT the answer, verified): row→column 1→3, 2→5, 3→1, 4→7, 5→2, 6→8, 7→4, 8→6.
- **Reordered board** (after blocks L3–L4): row/col order 1, 8, 2, 7, 3, 6, 4, 5 → the 16 banned squares form four 2x2 blocks on the main diagonal (cells (0–1,0–1), (2–3,2–3), (4–5,4–5), (6–7,6–7) in new positions), each outlined in its pair colour. Labels travel with their rows/columns.
- **Never show 4752, or C highlighted, before sol1-sum L5** ("That's four thousand seven hundred fifty-two"). In sol1-sum show ONLY the terms, never a running total: the running totals 4032 / 4864 / 4736 are choices A / D / B. Running totals appear only in the traps scene.
- Never show 297 before sol2-answer L1. Never show 80 before variant-answer L3's last word ("Eighty!"); no running totals in the variant either.

## Scenes
**intro** (figure from frame 0): board with the X shaded. L0: the X pulses once; then four 2x2 groups get their pair-colour outlines drawn IN PLACE (each group = rows {i, 9−i} × cols {i, 9−i}: e.g. block red = the 4 corner squares (1,1),(1,8),(8,1),(8,8), so the outline is 4 separate corner cells joined by thin dashed connectors in red). Small text "16 squares → 4 blocks?" on the right. Keep it a teaser: no reorder yet.
**question**: board shrinks left (or keeps place); question card on the right (text, ≥ 40 px body). L1 "Eight rooks…": place the example placement's 8 rooks one by one (row 1 first). L2: for one rook (row 4 → col 7) draw faint row + column lines to show "no shared row/column"; flash the two diagonals (main + anti) as red lines through the X. L3–L5: choices row (Tex) A 4032 · B 4736 · C 4752 · D 4864 · E 5040, each highlighting as read (no colour hint on C).
**asked**: tick "1 rook per row ✓, 1 rook per column ✓" and "16 X squares: off limits" as chips; keep the example rooks.
**try1**: PauseCard `<Countdown seconds={5}>`, board + choices visible.
**blocks** (chapter "Four hidden blocks"): rooks removed, plain board with X.
 L0: highlight row 1 strip and row 8 strip (light yellow); their banned cells are in columns 1 and 8 — ring those 4 cells; "Row eight? The same two columns!" = ring pulses on (8,1),(8,8).
 L1: outline those 4 cells red; label "block 1" — show rows 1,8 × cols 1,8 brackets.
 L2: same for blue (rows/cols 2,7), green (3,6), orange (4,5), one after the other on the three phrases.
 L3: animate the reorder: ROWS slide as whole strips into order 1,8,2,7,3,6,4,5 (row labels move with them), then COLUMNS likewise. Show the order text "1, 8, 2, 7, 3, 6, 4, 5" on the right.
 L4: result: four 2x2 blocks on the diagonal, each filled with its pair colour outline; caption-side text "same count, new view".
 L5: draw thin row bands / column bands to show each block owns its 2 rows and 2 columns (no overlap). Hold 1.
**sol1-setup** (chapter "Solution 1: Inclusion-exclusion"): keep the reordered board small on the left (cell ~60), maths right.
 L0: "8 × 7 × 6 × … × 1". L1: "8! = 40320". L2: place k=2 example rooks on banned squares (two different blocks), grey out their rows/cols → leftover board "(8 − k)!" label. L3: sign row "− (1 rook) + (2 rooks) − (3 rooks) + …". L4: definition `r_k` = ways to put k rooks on banned squares, no two sharing a row/column; show formula `\sum (-1)^k\, r_k\,(8-k)!`.
**sol1-blocks**: zoom one 2x2 block (big, ~200 px cells). L0: 0 rooks: empty (1); 1 rook: 4 mini blocks with one rook each (4); 2 rooks: two mini blocks, rooks on the main diagonal and on the anti-diagonal of the block (2). L1: `1 + 4x + 2x^2` with "x-power = number of rooks". L2: `(1+4x+2x^2)^2 = 1 + 8x + 20x^2 + 16x^3 + 4x^4`. L3: `(1+8x+20x^2+16x^3+4x^4)^2 = 1 + 16x + 104x^2 + 352x^3 + 664x^4 + 704x^5 + 416x^6 + 128x^7 + 16x^8` — break it over two rows if needed; then a small table r_0..r_8 = 1, 16, 104, 352, 664, 704, 416, 128, 16. Hold 1.
**sol1-sum**: a 9-row table: k | r_k | (8−k)! | signed term. Rows: 0 | 1 | 40320 | +40320; 1 | 16 | 5040 | −80640; 2 | 104 | 720 | +74880; 3 | 352 | 120 | −42240; 4 | 664 | 24 | +15936; 5 | 704 | 6 | −4224; 6 | 416 | 2 | +832; 7 | 128 | 1 | −128; 8 | 16 | 1 | +16. Rows fill on L0 (r_k, factorial columns), the signed terms appear exactly as spoken on L1 (two), L2 (two), L3 (two), L4 (three). Minus terms in red, plus in green. NO running total column. L5: total "= 4752", Answer badge "C", chime at end of line. Hold 1.5. (Table: 9 rows × ~64 px fits y 140–760 at 48 px font.)
**sol2-colors** (chapter "Solution 2: Color pairs"): back to the ORIGINAL board order (not reordered). L0: colour row labels and column labels by pair colour (row 1 & 8 red, etc.), light coloured bands on the row/column headers. L1: rule chip "no row uses a column of its own colour"; show that row 1's banned cells are exactly in the two red columns. L2: right side: 8 row tokens (coloured by own pair) dropped into 4 colour bins (2 slots each) — use the example placement's plan: rows 1,8 → green bin; 2,7 → orange; 3,6 → red; 4,5 → blue. L3: in the green bin, the two rows swap between columns 3 and 6: "2 ways" ×4 → "2⁴ = 16". L4: header "plans by pairs together" with four empty case slots: 4, 2, 1, 0 (and "3: impossible" greyed later).
**sol2-cases**: bins diagram on the right, case tallies on the left column.
 L0–L1 (4 together): plan rows 1,8→G; 2,7→O; 3,6→R; 4,5→B (the example). Arrow diagram of pair→colour (a derangement of 4 colours). L1: "red: 3 picks × 3 finishes = 9". Tally "4 together: 9".
 L2–L4 (2 together): plan red pair → green, blue pair → orange; green rows 3→R, 6→B; orange rows 4→B, 5→R. L3: highlight the leftover colours red & blue — "can't be green's or orange's own colour". L4: "6 × 2 × 4 = 48". Tally.
 L5–L6 (1 together): plan red pair → blue bin (both); green 3→R, 6→O; orange 4→G, 5→R; blue 2→G, 7→O. Show green's two options appear one by one (forced), then orange, then blue takes the rest. L6: "4 × 3 × 8 = 96" with small labels "pair · colour · 2³". Tally.
 L7–L8 (0 together): plan 1→G, 8→O; 2→O, 7→G; 3→R, 6→B; 4→B, 5→R. L7: for the red bin show it receives one green row + one orange row, and the blue pair is the one that skips red (dashed "skip" arrow). L8: skip arrows red→blue, blue→red, green→orange, orange→green; "9 × 16 = 144". Tally.
**sol2-answer**: L0: grey "3 together: impossible" slot. L1: "9 + 48 + 96 + 144 = 297", then "297 × 16 = 4752", green check "same answer". L2: pill "banned squares in matching pairs → colour pairs". Hold 1.
**traps** (chapter "Common traps"): show the 9 signed terms in one column (small, 48 px) with a running total column NOW allowed. L0: card A: bracket over terms k=0..5, total 4032, red ✗ "stopped early". L1: card B: all but +16 → 4736. L2: card D: strike −128 and +16 → 4864. L3: card E: "7! = 5040", "no step gives it". Trap card sums: A = 40320 − 80640 + 74880 − 42240 + 15936 − 4224 = 4032; B = 4752 − 16 = 4736; D = 4752 + 128 − 16 = 4864. Hold 1.
**variant** (chapter "Your turn"): 6x6 board (cell 84, top-left (160,130) → x 160–664, y 130–634), X of 12 banned squares (both diagonals; 6 is even so no centre square). Question text on the right.
**try2**: PauseCard 5 s.
**variant-answer**: L0: reorder hint: three coloured 2x2 blocks (pairs {1,6}, {2,5}, {3,4}); `(1+4x+2x^2)^3`. L1: `= 1 + 12x + 54x^2 + 112x^3 + 108x^4 + 48x^5 + 8x^6`. L2–L3: terms `720 − 1440 + 1296 − 672 + 216 − 48 + 8` appearing as spoken (= 1·6! − 12·5! + 54·4! − 112·3! + 108·2! − 48·1! + 8·0!; show the products small under each term), then "= 80" on "Eighty!" with chime at line end. Hold 1.5.
**recap** (chapter "Recap"): three-step card: ① split banned squares into blocks (mini reordered board) ② multiply block lists `(1+4x+2x^2)^4` ③ switch signs `\sum(-1)^k r_k (8-k)!`. SignOff on L2.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook **"16 Squares Banned"** (96 px, "Banned" in red #ef4343). Figure: the 8x8 board big (cell ~70 px) on the right half with the X shaded red + hatched, and three rooks from the example placement (rows 1, 4, 6 → cols 3, 7, 8) to say "rooks". No numbers other than 16, no choices, no answer, no pair colours.
