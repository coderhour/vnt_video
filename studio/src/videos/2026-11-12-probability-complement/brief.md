# Build brief: 2026-11-12-probability-complement

AMC 8 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). Model videos: `2026-11-11-mean-sum`, `2026-11-11-pythagorean-theorem`. No `question_id`: `meta.json` has
`"contest": "AMC 8"`, `"formula": "amc8-probability"`. Badge (Explainer `badge` prop): `AMC 8 Core Formula`.
`narration.json` (85 lines) and `verify.py` are the contract: do not change maths or meaning (reword only for TTS, and list it).
Line numbers below are 1-based within each scene.

TTS watch-list: "P of not A" (must not become "pee of nota"), "event A", "heads heads / heads tails" runs, every
"X over Y" fraction (never "X Yths", never "percent"). If "P" mishears, reword to "the probability of …" and list it.

## Colours (one per quantity, whole video, figure AND KaTeX)
- favorable / event **A** / "yes" outcomes (green slices, at-least-one cells) = primary green `C.primary` #0cc281.
- the opposite **not A** / "no" outcomes (complement cells, no-5 block, no-heads cell, the 7 "never" lists) = violet `C.violet` #7b61ff.
- **total** / the whole / the **1** in "1 − P(A)" = blue `C.blue` #3c83f6.
- Coin faces: H = amber disc #f59f0a with white "H", T = slate disc #64748b with white "T" (same in every figure). Amber is
  used for nothing else except the "counted twice" corner warning (ex2 L7), which is amber outline only.
- Neutral (not yet classified) cells/slices: #e8edf5 fill, 2 px slate outline (and dark-mode token).
- Traps red `C.error` #ef4343, correct answers success green #21c45d.
- KaTeX formula card:
  `P({\color{#0cc281}A}) = \dfrac{{\color{#0cc281}\text{favorable}}}{{\color{#3c83f6}\text{total}}}` and
  `P({\color{#7b61ff}\text{not }A}) = {\color{#3c83f6}1} - P({\color{#0cc281}A})`. Fractions always `\dfrac`, ≥ 72 px on cards, ≥ 48 px in rows.

## Figure H: four coins (intro; proof2 reuses the grid)
- **intro L1** (frame 0, already on screen, no fade): four big coins in a row (r = 70 px, centres x = 360, 540, 720, 900,
  y = 380), each flipping (scaleX cos-flip, staggered 6 frames) and landing H T H H. Right side: two bars/pills
  "at least one head" (green) and "no heads" (violet); on "FIFTEEN" the green one stretches to 15× the violet one's
  length (violet 40 px, green 600 px) with a chip `15×`. No fractions on screen in the intro (15/16 and 1/16 appear first in proof2 L5–L6).
- **intro L2**: title card "Probability + the Complement" (≥ 96 px, top) and a small chip `1 − ?` pulsing.

## Figure S: the spinner (says, formula, proof1, summary, Thumb, short) — THE key visual
Circle centre (520, 470) screen px, r = 300. Eight equal slices; slice k (k = 0..7) spans the screen angle
−90° + 45k → −90° + 45(k+1) (clockwise from 12 o'clock). Slices 0, 1, 2 (12 o'clock → 4:30) are green; slices 3..7
start neutral. 3 px white separators, 4 px dark outline, hub r = 18. Pointer: a dark triangle above the rim at (520, 150)
pointing down. Rows/cards live on the right half (x 1000..1880).
- **says** L1 spinner draws slice by slice (each ~6 frames), the green three fill green; pills `8 equal slices`, `3 green`.
  L2 the spinner spins once (ease-out, ~45 frames, lands with the pointer in slice 5); then each slice flashes in turn
  1→8 with a small counter `outcomes: 8` (blue 8). L3 the three green slices pulse; label `favorable` (green) with an
  arrow to them.
- **formula** L1 the formula card part 1 builds term by term (≥ 96 px): `P = favorable / total`, then the row
  `P(\text{green}) = \dfrac{3}{8}` (green 3, blue 8). L2 pill "equally likely" with a tick-mark on each slice edge
  (equal arcs); all 8 slices briefly outline the same. L3 a horizontal 0-to-1 bar (0 at left, 1 at right, labels
  "0 never", "1 always"), a dot at 3/8 of the way. L4 label `A` (green) on the green slices; the five other slices fill
  violet, label `not A`. L5 card part 2 builds: `P(\text{not }A) = 1 - P(A)` (colours above). L6 rows
  `\dfrac{8}{8} - \dfrac{3}{8} = \dfrac{5}{8}`; then the five violet slices count 1..5 ✓.
- **proof1**:
  - L1 the whole spinner glows blue, chip `all chances = 1` (blue 1).
  - L2 the 8 slices pull apart slightly (exploded view, 20 px outward, ~30 frames), each gets a label `\tfrac18`
    → use `\dfrac{1}{8}` at 48 px placed outside the rim; row `8 \times \dfrac{1}{8} = 1`.
  - L3 the three green slices slide back together and their labels merge into `\dfrac{3}{8}`; row `3 \times \dfrac18 = \dfrac38 = \dfrac{\text{favorable}}{\text{total}}`.
  - L4 inset (right panel, centre (1440, 400), r = 170): a lopsided spinner, one half-circle sector + two quarter sectors,
    neutral fills, NO numbers; a red pill "shares not equal". Then the inset fades; main spinner stays.
  - L5 slices regroup (no gap): green 3 and violet 5; caption pills "never both", "never neither".
  - L6 row `3 + 5 = 8` (green 3, violet 5, blue 8).
  - L7 row `\dfrac38 + \dfrac58 = 1` (blue 1).
  - L8 rows `P(A) + P(\text{not }A) = 1` then `P(\text{not }A) = 1 - P(A)`: the `P(A)` term visibly travels across the
    `=` and flips sign (one move, ~30 frames). The formula card glows (strong beat, soft chime at END of line).

## Figure C: the four-coin grid (proof2; trap 3; summary mini)
4×4 grid, cells 160 × 100 px, grid x 260..900, y 250..650. Rows = first two flips, columns = last two flips, both in the
order HH, HT, TH, TT. Row headers left of the grid (x ≈ 190, two mini coins 40 px each), column headers above (y ≈ 215).
Cells are BLANK (no letters: four 48 px discs don't fit a cell). The H/T live only in the row/column headers (two 48 px
coin discs each); a cell's outcome is read off its row × column (e.g. row HT × column TH = HTTH).
- L1 two big coins flip; "4 ways" chip. L2 the four pairs appear as the row headers, one per word group (HH, HT, TH, TT).
- L3 column headers copy across (~20 frames), cells fill in row by row; row `4 \times 4 = 16` (blue 16).
- L4 a scan highlight passes the cells; only the bottom-right cell (row TT, column TT) turns violet, label `no heads`.
- L5 row `P(\text{no heads}) = \dfrac{1}{16}` (violet 1).
- L6 the other 15 cells fill green; rows `\dfrac{16}{16} - \dfrac{1}{16} = \dfrac{15}{16}` and label `at least one head`.
- L7 the intro's two bars return beside the grid: `15` green vs `1` violet, chip `15×` (payoff, chime at END).
- L8 tie-back card: "Every outcome is either in, or out." Hold 1.5 s.

## Figure M: Maya's coins (ex1, ex1-solve)
Three coins (silver #cbd5e1 fill, dark outline), left half: nickel r = 70 at (300, 420) "5¢", dime r = 58 at (520, 420)
"10¢", quarter r = 82 at (760, 420) "25¢" (labels ≥ 48 px inside or under). Word labels under each (48 px).
- ex1 L1 the coins drop in. L2 a hand-picked "2 coins" bracket, chip `> 20¢ ?`. No choices on screen (Example 1 has none).
- ex1-solve L1 chip "favorable / total" and pill "list every outcome". L2 three pair cards appear in turn on the right
  (x 1060..1820, y 260/400/540): `5¢ + 10¢ = 15¢`, `5¢ + 25¢ = 30¢`, `10¢ + 25¢ = 35¢`. L3 bracket around all three,
  `total = 3` (blue). L4 the 30¢ and 35¢ cards turn green, the 15¢ card stays grey; `favorable = 2` (green).
  L5 row `P = \dfrac{2}{3}`, answer chip 2/3 green, chime at END of line. Do NOT show 2/3 before L5.

## Figure G: two spins grid (ex2, try2, ex2-solve, tips, Thumb-free, short `use`)
5×5 grid, cells 90 px, grid x 300..750, y 230..680. Rows = first spin 1..5 (top → bottom), labels left of the grid
(x ≈ 265); columns = second spin 1..5 (left → right), labels above (y ≈ 200), all ≥ 48 px. Axis titles "1st spin"
(left of the row labels, vertical text OK) and "2nd spin" (above the column labels). Cells start neutral and empty.
The row "first spin = 5" is the bottom row; the column "second spin = 5" is the right column; corner = bottom-right.
Small 5-slice spinner (numbered 1..5, neutral fills, r = 120) at (1500, 300) in ex2.
- ex2 L1 the small spinner draws, numbers 1..5. L2 it spins twice (two quick spins, no visible result numbers), text
  "at least one 5 ?". L3–L4 choice chips A–E: `\dfrac1{25}`, `\dfrac15`, `\dfrac{8}{25}`, `\dfrac{9}{25}`, `\dfrac25`
  (A–C on L3, D–E on L4), bottom right x 1000..1880, y ≈ 700.
- try2: pause card, the question + chips still visible.
- ex2-solve L1 the grid draws, row labels then column labels light up as said. L2 cells pop in (row by row, fast), row
  `5 \times 5 = 25` (blue). L3 pill "flip it around: NO five". L4 rows 1–4 × columns 1–4 fill violet (the top-left
  16 cells), label `4 \times 4 = 16`. L5 row `P(\text{no } 5) = \dfrac{16}{25}`. L6 rows
  `\dfrac{25}{25} - \dfrac{16}{25} = \dfrac{9}{25}`; the 9 remaining cells (bottom row + right column) fill green —
  answer reveal, strong beat, chip 9/25 green, chime at END. **Do not fill or outline those 9 cells before L6.**
- L7 green outline around the bottom row (`5`), then around the right column (`5`); the corner gets an amber outline
  and tag "counted twice"; row `5 + 5 - 1 = 9` ✓.
- L8 chip 1/25 grey + only the corner cell highlighted ("5 and 5"); chip 1/5 grey + only the bottom row highlighted
  ("1st spin only"). L9 chip 8/25 grey + the 8 cells without the corner ("exactly one 5"). L10 chip 2/5 grey, row
  `\dfrac15 + \dfrac15 = \dfrac25`, corner shows "×2" in red.

## Figure F: six flips (ex3, try3, ex3-solve)
Coin rows of 6 discs (r = 30, spacing 72 px), left half.
- ex3 L1 six blank coins "?" in a row at y = 380 (x 220..580), they flip in turn. L2 an example row H T H H T H with
  each H-then-T pair boxed amber (two boxes); label "head, then tail". L3–L4 choice chips A–E: `\dfrac{7}{64}`, `\dfrac12`,
  `\dfrac{57}{64}`, `\dfrac{29}{32}`, `\dfrac{63}{64}` (A–C on L3, D–E on L4).
- ex3-solve L1 a doubling readout: `1 flip: 2`, `2: 4`, … `6: 64`, ticking on each spoken number, final `total = 64` (blue).
- L2 a few random rows (3) with their H-T pairs boxed in many places; red scribble "mess".
- L3 pill "count the opposite: NO head-then-tail" (violet).
- L4 one row builds left to right: T, T, then H; the next slot shows a T ghost with a red ✗ ("H then T!"), it flips to H;
  then the rest fill H.
- L5 that row: T T H H H H (violet outline), label "some tails, then all heads".
- L6 the staircase: 7 rows (y = 170 + 75·i, i = 0..6), row i = i tails then 6 − i heads (top row all heads,
  bottom row all tails), labels on the right `0 tails` … `6 tails` (48 px), each row appears as its number is spoken
  ("zero, one, two, and so on up to six": rows 0, 1, 2 one at a time, then 3–6 quickly); counter `7 lists` (violet).
- L7 row `P(\text{never}) = \dfrac{7}{64}` (violet 7).
- L8 rows `\dfrac{64}{64} - \dfrac{7}{64} = \dfrac{57}{64}` — answer reveal, the strong motion beat (chip 57/64 green pops,
  staircase glows), chime at END. **Do not show 57 anywhere before L8.**
- L9 chip 7/64 grey, tag "the opposite, no 1 −". L10 the top (all-heads) row fades out, counter `6 lists`. L11 row
  `1 - \dfrac{6}{64} = \dfrac{58}{64} = \dfrac{29}{32}`, chip 29/32 grey. L12 only the bottom (all-tails) row stays lit,
  row `1 - \dfrac{1}{64} = \dfrac{63}{64}`, chip 63/64 grey. L13 chip 1/2 grey, tag "yes and no aren't equally likely";
  `\dfrac{57}{64}` vs `\dfrac{7}{64}` shown side by side.

## Traps (red cards on the left, the fix in green on the right)
- L1 title "Trap 1: not equally likely". L2 two coins; three cards "2 heads", "1 of each", "2 tails" each tagged `\dfrac13`
  in red with a red ✗ after "each?". L3 the "1 of each" card splits into two cards HT and TH (4 cards in all).
  L4 rows `P(\text{2 heads}) = \dfrac14`, `P(\text{1 of each}) = \dfrac24` ✓.
- L5 title "Trap 2: adding for at least one". L6 a 6×6 dice grid (cells 70 px, x 300..720, y 230..650; rows = die 1,
  columns = die 2, labels 1..6), red row `\dfrac16 + \dfrac16`. L7 row `= \dfrac{6}{36} + \dfrac{6}{36} = \dfrac{12}{36}` (spoken: "six over thirty-six twice")
  (bottom row and right column outlined red, corner "×2"). L8 the top-left 5×5 block fills violet, `5 \times 5 = 25`.
  L9 rows `36 - 25 = 11`, `\dfrac{11}{36}` ✓ (the 11 cells green).
- L10 title "Trap 3: the wrong opposite"; card `\text{at least one head}` ↔ `\text{no heads}` (violet, ✓).
  L11 red ✗ card `\text{at least one tail}`; coin row H T T T with both labels "has a head ✓" "has a tail ✓".

## Tips, summary
- **tips** L1 card "at least one → 1 − none" (green / violet). L2 the 5-slice spinner, slices 1–4 violet, row
  `P(\text{no } 5) = \dfrac45`. L3 Figure G small with the 4×4 violet block, row `\dfrac45 \times \dfrac45 = \dfrac{16}{25}`
  (no green cells, no 9/25 here).
- **summary** (the screenshot frame): Figure S (green 3 / violet 5) small + both formula lines big + pill "equally likely
  outcomes". L3 three mini reminders "Coins: list them", "Two spins: grid", "6 flips: count the opposite". Last line =
  `<SignOff start={at(scene, 3, 0.6)} text="Keep flipping!" />` (`at` is 0-based: line 4).

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 8 Formula`, hook lines `Count the` / `Opposite!` (96 px; check the 560 px column), figure: the
spinner, 3 green slices + 5 violet, big, with a small `1 −` tag on the violet part. The formula `P(not A) = 1 − P(A)` may
appear small under it. Never an example's answer (no 2/3, 9/25, 57/64) and no grids with green cells.

## Answer-leak rules (summary)
2/3 not before ex1-solve L5; the 9 green cells / 9/25 not before ex2-solve L6; 57 / 57/64 not before ex3-solve L8;
15/16 not before proof2 L6 (the intro uses bars and `15×` only); 11/36 not before traps L9.

## Short (`short/narration.json`, 1080×1920; chip "AMC 8 · Core Formula", no challenge number)
Suggested lines (the builder may tune for TTS; every number comes from the long video: 8, 3, 5, 25, 16, 9):
- **hook** (~3 s) "AMC eight formula! Why is P of not A equal to one minus P of A?" Frame 0 = Figure S centred big
  (r ≈ 380 px), green 3 / neutral 5, card `P(\text{not }A) = 1 - P(A)` (96 px) at y ≈ 385. No fade-in.
- **proof** (15–18 s) "Eight equal slices share one whole, so each gets one over eight." / "Three green slices: three over
  eight. The other five aren't green: five over eight." / "Green or not green, never both. So they add to one!" /
  "So not green is one minus three over eight." Visuals: exploded slices with `1/8` labels (whoosh), the five turn violet,
  rows `3/8 + 5/8 = 1`, the `P(A)` term travels across the `=` (zoom 1.4 on the card and back), something changes every 2–3 s.
- **use** (~8 s) "Two spins of a five-part spinner. At least one five? No five is a four by four block: sixteen of
  twenty-five. So it's nine over twenty-five!" Figure G big: violet 4×4 block, then the 9 cells green; answer chip `9/25`
  pops on "nine" (riser 31 frames before, chime at line end).
- **reveal** (~5 s) "Save this for the AMC 8! Which formula should I do next? Tell me below!" with
  `<CtaPill start={at(scene, 0)} />`; the last frame returns to frame 0's spinner + card (same place) for a clean loop.
