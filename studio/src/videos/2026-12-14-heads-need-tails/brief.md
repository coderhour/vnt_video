# Build brief: 2026-12-14-heads-need-tails

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-914` (difficulty 5, concept probability).
Answer **1/4** (third choice, index 2, "Choice C"). Variant (7 flips, every head followed right away by TWO tails) answer **9/128**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No bank figure, no lengths.** The visuals are rows of coins, glued blocks filling 5 slots, and a small count table.
Nothing is measured, so there is no off-scale concern.

**Near-twin: keep visuals different.** `2026-11-18-coin-no-two-heads` (7 flips, no two heads in a row, 17/64) uses the same
Fibonacci numbers: its visuals are lists sorted by how they END and a tails-with-gaps picture. Here: **blocks (capsules)
dropped into 5 slots from the left**, a block-sliding counter, and a vertical "flips → rows" ladder built from the FRONT
(what a row STARTS with). No tails-and-gaps picture, no "ends in" lists. Also related: `2026-11-19-ht-th-switches`
(green/purple switch marks on rows): don't reuse its switch colouring.

Bank prompt (verbatim on the question card): "A fair coin is flipped \(5\) times. What is the probability that every head
is followed right away by a tail?"
Choices (in this order, lettered A–E): \(\dfrac{5}{32}\), \(\dfrac{3}{16}\), \(\dfrac{1}{4}\), \(\dfrac{13}{32}\), \(\dfrac{1}{2}\).

Hook pattern: **surprise claim**, name Fenna: "Fenna can pass this coin test without flipping a single head!" It is true
(TTTTT passes: no head breaks the rule), makes no size claim, names no method and rules out no choice.

## Global rules
- Full question card AND the answer-choice row (A–E chips) on screen by ~8 s (from question L1).
- Never show 8 (as a count), 1/4, 8/32, a ✓ on C before sol1-count L7–L8 (8 and "8/32" on L7, "= 1/4" + ✓ C on L8,
  chime at the END of L8).
- Never show the ladder 1, 2, 3, 5, 8 before sol2; its entries appear exactly on the lines that say them.
- Never show 13, 16, "5 end in heads" before traps.
- Before the pause (intro, question, asked, try1): the only row marked as passing is all tails (TTTTT). No other example
  row is marked pass/fail, no glued block, no "last flip must be tails" note.
- Variant: never show 9 (as a count), 9/128, 128 before variant-answer L4/L5/L6 (9 on L4, 128 on L5, "9/128" on L6, chime
  at the END of L6). The variant and try2 cards show only the variant question (no choices). "Three blocks won't fit"
  (VA L3) shows a ✗, no number 9.
- Shown == said: numbers on screen per line = numbers spoken on that line.
- Fractions with `\dfrac` (never `\tfrac`), math ≥ 48 px, KaTeX rows ≥ 56 px. Never chain equations
  (`8/32 = 1/4` is fine; no `1+4+3 = 8 / 32 = …`).
- Trap cards in error red `#ef4343`; the correct count in success `#21c45d`.

## Shared visuals
- **Coin**: circle 120 px (solution scenes 110 px), letter centred, Nunito 800 64 px. Heads = violet `#7b61ff` fill, white "H".
  Tails = white fill, 6 px `#333333`-ish grey ring (`#94a3b8`), dark "T". A row = 5 coins, 30 px gap, centred.
- **Slots**: 5 dashed rounded boxes, 160 × 160 px, x = 560, 720, 880, 1040, 1200 (left edges; gap 0, 160 pitch, centre of
  the strip x = 960), y = 360…520. Label "flip 1 … flip 5" above each in 28 px grey (small text, not math).
- **Glued block (HT)**: a rounded capsule 2 slots wide (320 × 160), green `#0cc281` 8 px border, pale green fill, holding an
  H coin then a T coin with a short thick green "glue" bar between them. **Single tail block**: 1 slot wide, same border
  but grey `#94a3b8`, holding one T coin.
- Variant block (HTT): capsule 3 slots wide holding H, T, T. Variant uses 7 slots (pitch 160, x from 400 to 1360).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: a row of 5 coins, all TAILS, big (coin 150 px), centre stage (y ≈ 420). A label pill above: "Fenna's coin test".
On "without flipping a single head": a big green "PASS ✓" stamp lands on the row (the one motion beat of the intro).
Numbers on screen: none (no "5" yet except the 5 coins).

### question, 3 lines
Row shrinks and slides to the top (y ≈ 170, coin 80 px). The full prompt card + choice row appear on L1 (by ~5–8 s).
- L1: highlight "flipped 5 times".
- L2: highlight "every head is followed right away by a tail". On "Here are the choices", the A–E chips pulse once.
- L3 ("Hi, I'm Vantee."): no new visual.

### asked, 2 lines
Right panel "What we know".
- L1: row `2^5 = 32 rows, all equally likely` (KaTeX `2^5 = 32`). Numbers: 2, 5, 32.
- L2: the all-tails row (small) with the green ✓ again, caption chip "no heads → nothing breaks the rule". No other rows.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice row still visible, calm.

### sol1-glue (chapter "Solution 1: glue the blocks"), 4 lines
- L1: one H coin and one T coin next to it centre stage; on "glue the two together" the green glue bar snaps between them
  and the capsule border wraps them (strong but short motion).
- L2: the HT capsule labelled "2 flips long"; beside it a single-tail block labelled "1 flip long". Numbers: 2, 1.
- L3: both blocks' right ends (the T) glow; then a small "flip 5" slot appears with a T in it and a ✓: "last flip = T".
  Numbers: 5 (flip 5 label only).
- L4: the 5 empty slots appear (positions above); text "fill 5 spots with blocks". Numbers: 5.

### sol1-count, 8 lines (hold 1.2)
Slots stay at y 360–520. A tally column at the right (x ≈ 1500) builds `0 blocks: 1`, `1 block: 4`, `2 blocks: 3`.
- L1: header over the tally: "glued blocks used". No numbers.
- L2: 5 single-tail blocks drop into the 5 slots. Tally row "0 glued → 1 row". Numbers: 0, 5 (the five tails), 1.
- L3: slots refill: one HT capsule + 3 single tails, shown as "4 blocks" (a brace under the slots labelled 4). Numbers: 1, 3, 4.
- L4: the capsule slides through block positions 1 → 2 → 3 → 4 (step, don't tween through invalid states: each step
  re-lays the 4 blocks), leaving faint ghost rows below (y ≈ 600, 680, 760, 840 small), counter ×4. Tally "1 glued → 4 rows".
  Numbers: 4.
- L5: two HT capsules + 1 single tail ("3 blocks"); the single tail steps first → middle → last with ghosts, ×3. Tally
  "2 glued → 3 rows". Numbers: 2, 1, 3.
- L6: three capsules try to drop in; the third sticks out past slot 5 in red, ✗, label "6 flips > 5". Numbers: 3, 6.
- L7: tally sums `1 + 4 + 3 = 8` (8 in success green), then `8 out of 32`. Numbers: 1, 4, 3, 8, 32.
- L8: `\dfrac{8}{32} = \dfrac{1}{4}` big, choice C chip gets the ✓ and glows. Chime at end of line. Numbers: 8, 32, 1, 4.

### sol2 (chapter "Solution 2: grow the rows"), 8 lines
A vertical ladder at the left (x ≈ 300): rows "1 flip", "2 flips", … "5 flips", each with its count cell on the right.
Example rows drawn small (coin 60 px) to the right of the ladder.
- L1: empty ladder appears. Numbers: none (labels appear as said later? Only the "1 flip" row label now).
- L2: "1 flip" row: a T coin, count **1**. "2 flips" row: TT and the HT capsule, count **2**. Numbers: 1, 2.
- L3: a template row of length n: first block highlighted, either a single tail or an HT capsule, then a grey "rest" bar.
- L4: single tail + grey bar labelled "any good row, 1 flip shorter".  Numbers: 1.
- L5: HT capsule + grey bar labelled "any good row, 2 flips shorter". Then two arrows from the two cells above feed a "+"
  into the next empty cell (no value yet). Numbers: 2.
- L6: "3 flips" cell: `1 + 2 = 3`; "4 flips" cell: `2 + 3 = 5`. Numbers: 1, 2, 3, 2, 3, 5.
- L7: "5 flips" cell: `3 + 5 = 8`, 8 in green, a small chip "same as Solution 1 ✓". Numbers: 3, 5, 8.
- L8: chip "long rows → keep adding" and "20 flips" as a faint extension of the ladder (no value). Numbers: 20.

### traps (chapter "Common traps"), 9 lines
One red trap card per choice; keep the choice row visible at the top, the discussed chip outlined red.
- L1: card D `\dfrac{13}{32}` "only banned H H". Numbers: 13, 32.
- L2: "13 rows pass 'no HH'"; then 5 small example rows that END in H (e.g. TTTTH, HTTTH, THTTH, TTHTH, HTHTH; verify.py
  confirms there are exactly 5 no-HH rows ending in H), each last H circled red with "no tail after it". Numbers: 13, 5.
- L3: card E `\dfrac{1}{2}` "only checked the last flip". Numbers: 1, 2.
- L4: "16 rows end in T"; the row H H T T T with the first H circled red (its next flip is H). Numbers: 16.
- L5: card A `\dfrac{5}{32}` "table stopped one row early". Numbers: 5, 32.
- L6: mini ladder with "4 flips: 5" highlighted and "5 flips" empty. Numbers: 4, 5 (the "5 flips" label / five times).
- L7: card B `\dfrac{3}{16} = \dfrac{6}{32}`. Numbers: 3, 16, 6, 32.
- L8: tally `1 + 4 + 1` with the last 1 in red, one example row H T H T T. Numbers: 1, 4, 1.
- L9: the three two-block rows (T placed first / middle / last), the red 1 crossed out → 3. Numbers: 3, 1.

### variant (chapter "Your turn: two tails after each head"), 2 lines
Card: "Flip a coin 7 times. What is the probability that every head is followed right away by TWO tails?" ("TWO"
emphasised). 7 empty slots below. Numbers: 7, 2 (as "TWO").

### try2 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, variant card only, no choices.

### variant-answer (chapter "Two tails: the answer"), 6 lines
7 slots (pitch 160). Tally at right.
- L1: H coin glued to T, T: HTT capsule labelled "3 flips long". Numbers: 2 (two tails), 3.
- L2: all tails → tally "0 glued → 1". Then one HTT + 4 single tails, capsule steps through 5 positions, ×5, tally
  "1 glued → 5". Numbers: 0, 1, 4, 5.
- L3: two HTT + 1 single tail; the tail steps first / middle / last, ×3, tally "2 glued → 3". Then a third capsule sticks
  out in red ✗ (no number). Numbers: 2, 1, 3.
- L4: `1 + 5 + 3 = 9`. Numbers: 1, 5, 3, 9.
- L5: `2^7 = 128 rows`. Numbers: 7, 128.
- L6: `\dfrac{9}{128}` big in green. Chime at end. Numbers: 9, 128.

### recap (chapter "Recap"), 3 lines
- L1: the H + T glue snap again (small), text "must come right after → glue into one block".
- L2: the 5 slots filled with H T | T | H T (one good row), "count how blocks fill the row".
- L3: `<SignOff start={at('recap', 2, 0.1)} text="Flip five coins. Pass Fenna's test!" />`.
  Spoken sign-off (exact): "Flip a coin five times at breakfast and take Fenna's test. Heads up, and see you soon!"

## TTS notes
- "heads, tails" / "tails, tails" / "heads, heads, tails, tails, tails" lists: every word must survive `--check`; if one drops,
  give the row a noun ("the row heads, heads, tails, tails, tails").
- "TWO" and "FOUR" are emphasis caps; captions keep them.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 8 Practice", hook **"Pass Fenna's Test?"** (96 px), figure: a row of 5 big coins H T ? ? ?, a curved green arrow from the H
to the T after it, the last three as grey "?" coins (no glued capsule: that names the method). No answer, no choices.

## Title + thumb-hook pairs
1. "5 Coin Flips: Every Head Then a Tail? | AMC 8 Probability" (57) · thumb "Pass Fenna's Test?"  ← picked
2. "5 Flips, Each Head Followed by a Tail? | AMC 8 Probability" (58) · thumb "Tail Right After?"
3. "Can Every Head Get Its Tail? | AMC 8 Probability" (48) · thumb "5 Flips. What Chance?"
4. "Heads Need Tails: 5 Flips, What Chance? | AMC 8 Probability" (59) · thumb "Can You Pass?"
5. "Every Head Gets a Tail Right After? | AMC 8 Probability" (55) · thumb "Zero Heads Wins?"
Pick 1 over 2: "5 Coin Flips" puts the problem's number and the searched words ("coin flips") first, and the thumb hook
shares no words with it; 2 repeats "Tail" across title and thumb.
