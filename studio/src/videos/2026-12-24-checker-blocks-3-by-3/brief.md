# Build brief: 2026-12-24-checker-blocks-3-by-3

Question `amc_practice_amc8_mixed_template:c1-010` (Level 5). Answer **14** (choice C, index 2). Variant (6 rows × 4 columns) **78**.
Parent: `2026-12-01-two-black-every-block` (4 × 5 grid, AMC 10). Here **3 × 3**, and every chip / label says **AMC 8**.
`narration.json` + `verify.py` are the contract. Line numbers are 1-based in each scene.
Prompt (verbatim): "Each square of a \(3\)-by-\(3\) grid is colored black or white. Every \(2\)-by-\(2\) block of four squares inside
the grid must have exactly \(2\) black squares. How many different colorings are possible?"
Choices: A 8, B 12, C 14, D 16, E 18. **No bank figure, nothing measured** (no scale concern).

## Global
- Parent colors: black `#333333`, white `#ffffff` + `#9aa0a6` outline, unpainted `#eef0f2` with "?"; block outline primary `#0cc281`;
  forced / flip arrows purple `#7b61ff`; row family purple, column family green, traps `#ef4343`, correct `#21c45d`.
- Main grid 3 × 3, cell ~160 px, on the left; right panel for rows of math (parent layout, but bigger cells).
- Samples (rows top to bottom, B/W), asserted in verify.py:
  P (columns alternate, not a checkerboard): BBW / WWB / BBW. Q (rows alternate, not a checkerboard): BWB / BWB / WBW.
  Checkerboards K1: BWB / WBW / BWB, K2 = its flip.
- Not on screen before: "alternate", families or a finished valid grid before the pause; 14 or a check on C before sol1-count L4;
  64, 16, 78 (variant) before their variant-answer line. No running count of colorings. Shown == said; one equation per row.
- Reveals (sol1-count L4, variant-answer L4): strong beat, chime at line end.

## Scenes (reuse = the parent's scene of the same id, redrawn on 3 × 3)
- **intro** (new line): blank 3 × 3 grid with "?" squares from frame 0; the green outline steps through the 4 blocks, one at a time.
  No colored grid, no count, no "2 black" tag yet. Drop the parent's "million" text.
- **question**: reuse. L2 "3 rows, 3 columns" brackets. L3 one block outlined, tag "2 black". L4 chips A–E pulse.
- **asked**: L1 outline steps through 4 positions (jump, ghosts), counter ×4; the center square glows, it is in all four. L2 one block
  with 2 black + 2 white; a small colored grid turns a quarter turn, tag "counts separately" (the painted block, other squares blank).
- **try1**: PauseCard, 5 s, prompt + chips.
- **top-row**: reuse. L2 the 8 top rows are listed one by one; `2 × 2 × 2 = 8`.
- **block-rule**: reuse as is (lines word for word).
- **forced**: L1 top row B B W. L2 row 2 fills W W (arrows from the pair), then B (arrow from the right block). L3 label
  "next row = top row flipped" over 3 examples (BBW, BWW, BBB). L4 bottom row fills B B W, tag "forced".
- **alternate**: L1 top row B W B, "?" on its 2 neighbor pairs, tag "alternates". L2 each top pair "1". L3 two ghost rows: same B W B,
  flipped W B W, tag "2 choices".
- **sol1-count**: reuse the tree: "8 top rows" → "2 alternate" / "6 with a same-color pair". L1 `2 × 2 × 2 = 8` with labels "top, row 2,
  row 3". L2 "6 × forced → 6". L3 `8 + 6 =` + empty box. L4 box **14**, chip C green.
- **families**: two columns from the start (Q left, P right, no big left grid). L1 P with column arrows. L2 Q with row arrows. L3 cards appear around them. L4 one block on each: "1 + 1". L5 rows card
  `2 × 2 × 2 = 8`. L6 columns card `2 × 2 × 2 = 8`.
- **overlap**: reuse the Venn with K1, K2. L1 top-left corner of each pulses first ("corner color sets the rest"). L2 `8 + 8 − 2 = 14`. L3 "when?" note.
- **traps** (red cards): L1 **8** row family only. L2 **16** `8 + 8`. L3 **18** `16 + 2`. L4 **12** `16 − 2 − 2`. L5 K1, K2 inside the 12 card,
  tag "each counts once" (the other three cards dim).
- **variant** / **try2**: blank grid 6 rows × 4 columns, cell ~100 px, brackets, one block "2 black". No families.
- **variant-answer** (own chapter): L1 rows card `2 × 2 × 2 × 2 × 2 × 2 = 64`. L2 columns card `2 × 2 × 2 × 2 = 16`. L3 `64 + 16 − 2 =` + box.
  L4 **78**.
- **recap**: L1, L2 reuse (`8 + 8 − 2` instead of the parent's row; Q and P mini grids).
  L3 `<SignOff start={at(scene, 2, 0.1)} text="Until next time!" />`.

## Thumb
Chip "AMC 8 Practice". Hook: **"Color the Grid!"** Figure: 3 × 3 grid, one 2 × 2 block outlined green with a "2" badge and its squares
B W / "?" "?", the other squares "?". No finished grid, no choices. (Not the parent's "Think It's 48?".)
