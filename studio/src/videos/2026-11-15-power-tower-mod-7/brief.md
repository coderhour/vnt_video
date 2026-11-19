# Build brief: 2026-11-15-power-tower-mod-7

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-508` (difficulty 5). Answer **2, choice B**.
`narration.json` (59 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list it).
`caption_digits` is on, and `narration.json` `captions` overrides the lines that speak a power (shown with superscripts:
2²⁰²⁶, 4¹⁰¹³; letter exponents in caret form: 2^N, 2^(3m), 8^m, since letter superscripts may not exist in Nunito). Keep those overrides.
Line numbers below are 1-based within each scene. Coordinates are px on the 1920×1080 frame (y down). Stage above
y ≈ 860 (captions). The bank has no figure; the key visuals are **the tower** and **the remainder cycle wheel/table**.

Choices (letters fixed): A 1, B 2, C 3, D 4, E 6.
Hook pattern: trap-first (the trap is choice D, 4: treating the exponent as leaving 2 when divided by 3).

## Colours (one meaning each, whole video, tiles AND KaTeX)
- **bottom floor** (the base 2, and everything "divided by 7") = primary green #0cc281.
- **top floor** (the exponent N = 2²⁰²⁶, and everything "divided by 3") = secondary violet #7b61ff.
- **cycle length / the number we divide the exponent by** (3, and 6 in the variant) = amber `C.amber` #f59f0a.
- Traps red #ef4343; correct answer success green #21c45d.

## Figure A: the tower (intro, question, asked, traps, variant, Thumb)
KaTeX, big: `2^{\left(2^{2026}\right)}` centred at x ≈ 960, y ≈ 330, base `2` at ≈ 200 px height. Colour the base green and the
exponent `2^{2026}` violet. A small label `÷ 7` next to it (`remainder when divided by 7`, 56 px).
After `asked` L1 the exponent can be boxed and tagged `N` (violet); keep the tag through the video.

## Figure B: the remainder cycle (cycle7, cycle3, traps, variant-answer)
A row of cells, one per power, 2 rows: top row the power (`2¹ … 2⁶` and its value: 2, 4, 8, 16, 32, 64), bottom row the
remainder in a coloured chip (2, 4, 1, 2, 4, 1). Cells ~200 wide, starting x ≈ 260. Under each repeat of `2, 4, 1` draw a
bracket; or (optional, nicer) a 3-spoke cycle wheel `2 → 4 → 1 → 2` on the right with an arrow labelled `×2`.
Never show remainders 3, 5 or 6 in this table: they don't occur.

## Scenes

### intro (chapter "The question", 1 line, tower on screen from frame 0)
Frame 0: Figure A plus a red chip `4?` top-right. On "it's wrong" a red strike through `4?`; on "the very top of this tower" a
violet ring/pulse on the exponent `2^{2026}`. No `2` answer anywhere (the base 2 is fine; never a "remainder 2").

### question (full question on screen by ~8 s)
L1 name line: keep the tower; nothing new.
L2 "a tower of twos": a floor-by-floor build (base 2 drops in, then the `2`, then the `2026` above), like stacking blocks.
L3: question card at top, KaTeX 56 px: `What is the remainder when 2^{(2^{2026})} is divided by 7?` Tower moves/scales below.
L4: choice row (Choices, A–E, ≥ 56 px) at y ≈ 700: A 1, B 2, C 3 on "one, two or three"; D 4, E 6 on "four, or six". Keep through `asked`.

### asked
L1: box the exponent violet, tag `N`. Rewrite the target as `2^N` (base green, N violet).
L2: `N = 2^{2026}` row; a long ribbon of digit placeholders (or a "610 digits" tag: on screen say `over 600 digits`).
  Optional decoration: the first digits of 2²⁰²⁶ scrolling off the edge (verify.py's N; use real digits, `str(2**2026)`).
L3: goal line: `remainder of 2^N ÷ 7` (≥ 56 px).

### try1 (pause, hold 5)
PauseCard + `<Countdown seconds={5}>`, the question card and choices still visible.

### cycle7 (chapter "Solution 1: two cycles")
Figure B, built one cell per spoken power, in green.
L1: nothing to multiply: a faded `2^N` with a "too big" shake, then the empty table appears.
L2: header row `power of 2` / `÷ 7 leaves`.
L3: cells 2¹=2 → 2, 2²=4 → 4, 2³=8 → `8 = 7 + 1` → 1 (show the small `7 + 1` working under 8).
L4: 2⁴=16 → `16 = 14 + 2` → 2 (highlight it equals cell 1).
L5: 2⁵=32 → 4, 2⁶=64 → 1; then brackets under `2 4 1 | 2 4 1`.
L6: arrows between remainder chips labelled `×2` (2 → 4 on this line).
L7: the `×2` arrows 4 → 1 (show `4 × 2 = 8 = 7 + 1 → 1`) and 1 → 2 (`1 × 2 = 2`), closing the loop.
L8: amber tag `cycle length 3`.
L9: the target updates: `need: N ÷ 3 leaves ?` (violet N, amber 3).
L10: a 3-row lookup table on the right, ≥ 48 px:
  `exponent leaves 1 → 2`, `leaves 2 → 4`, `leaves 0 → 1`. Keep it on screen into `cycle3` (it's used again on L7).
  This table shows 2 as a cycle entry, not as the answer, so it's fine; don't highlight the `→ 2` row yet.

### cycle3
A second, smaller table in violet ("one floor up"): powers of 2 divided by 3.
L1: an arrow from the base floor up to the exponent floor of the tower (small tower icon top-left).
L2: 2¹=2 → 2, 2²=4 → `4 = 3 + 1` → 1.
L3: 2³=8 → 2, 2⁴=16 → 1; bracket `2 1 | 2 1`, tag `cycle of 2`.
L4: two labels: `odd power → 2`, `even power → 1`.
L5: `N = 2^{2026}`, with `2026` highlighted: `2026 is even` (2026 = 2 × 1013).
L6: `N ÷ 3 leaves 1` (violet).
L7: arrow into the lookup table's `leaves 1 → 2` row, which lights up; answer badge `2`, choice B highlighted green;
  chime at the END of the line. Do not show `remainder = 2` / the badge anywhere before L7.

### check
L1: a small tower `2^{(2^2)}` = `2^4` = `16` (three rows).
L2: `2 is even → predict 2`; `16 = 14 + 2 → leaves 2 ✓` (success green).

### eights (chapter "Solution 2: groups of eight")
Equation rows on the right panel (x ≈ 1000–1860, KaTeX ≥ 56 px).
L1: `8 = 7 + 1` → `leaves 1`.
L2: `8 × 8 = (7 + 1)(7 + 1)`.
L3: an area picture: an 8 × 8 square split into a 7×7 block, two 7×1 strips and one 1×1 corner (= `7·7 + 7 + 7 + 1`).
  The three parts with a 7 shade green (multiples of 7); the 1×1 corner pops amber with label `1`. Row: `64 = 63 + 1`.
L4: `8 × 8 × 8 × ⋯` → `leaves 1` (a row of eights, each tagged `leaves 1`, `1 × 1 × 1 = 1`).

### fours
L1: the tower returns small, exponent N glowing violet.
L2: `2^{2026} = (2 × 2)^{1013} = 4^{1013}` (show twos grouped in pairs: `(2·2)(2·2)⋯`, 1013 pairs).
L3: `4 = 3 + 1` → `every power of 4 leaves 1 ÷ 3`.
L4: `N = 3m + 1` (m = some whole number; tag it).
L5: `2^N = 2^{3m} × 2`.
L6: `2^{3m} = 8^m` → `leaves 1` (link back to the eights rows).
L7: `1 × 2 = 2` → remainder 2 again (success green, small chime at the end of the line).
L8: a "when to pick it" chip: `look for a power that's 1 more than a multiple of the divisor` (8 = 7 + 1, 4 = 3 + 1).

### traps (chapter "Common traps")
Trap cards, one per choice, red border for wrong ones; show the choice letter and value.
L1–L3: card **D 4**: `if N ÷ 3 left 2 → 2² = 4 ÷ 7 leaves 4`. On L3 the cycle3 labels return: `odd → 2`, `even → 1`, with
  `2026 even` circled; red ✗ on the card.
L4: same card, second line: `N ÷ 7 leaves 2 → 2² = 4 ✗`; amber tag `divide the exponent by the cycle length, 3`.
L5–L6: card **A 1**: `if N were a multiple of 3 → 2³ → leaves 1`; then `N = 2 × 2 × ⋯ × 2` (no 3 inside) ✗.
L7–L8: cards **C 3** (`3 = the cycle length`) and **E 6**; then Figure B's remainder chips `2, 4, 1` with 3 and 6 greyed/crossed: `never appear`.
L9: habit card: `1) find the cycle  2) shrink the exponent` (≥ 56 px).

### variant (chapter "Your turn: a variant")
L1: new tower `3^{(2^{2026})}` with `÷ 7` (base 3 green, exponent violet), and the question line under it.

### try2 (pause, hold 5)
PauseCard + `<Countdown seconds={5}>` with the variant tower visible.

### variant-answer (chapter "Variant: the answer")
L1: Figure B for base 3: 3¹..3⁶ = 3, 9, 27, 81, 243, 729 → remainders 3, 2, 6, 4, 5, 1; amber tag `cycle of 6`.
L2: `need: N ÷ 6 leaves ?`.
L3: violet table: 2, 4, 8, 16 → ÷ 6 leaves 2, 4, 2, 4; labels `odd → 2`, `even → 4`.
L4: `2026 even → N leaves 4`; arrow to the 4th cell of the base-3 table (3⁴ → 4).
L5: `3^4 = 81 = 77 + 4` → answer badge `4` (success green; "This time" = 4 is right here, though it was the trap in the main question); chime at the END of the line. Don't show the badge before L5
  (the 4th cell's chip may be visible from L1: it's just part of the table; don't highlight it until L4).

### recap (chapter "Recap")
L1: card: `Powers' remainders repeat in a cycle → find the cycle length` (Figure B mini, green).
L2: `Shrink the exponent by that length. A power on top? Find its cycle too.` (mini tower with both floors' cycles).
L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep climbing!" />`.

## Thumb (`ThumbFrame`, chip "AMC 8 Practice")
Hook (96 px): `Think it's 4?` with `4?` in red. Figure: the tower `2^{(2^{2026})}` huge (base green, exponent violet) and
`÷ 7` beside it. Never the answer 2 as a remainder, no choice row, no captions.

## meta.json (step 7)
- title: `AMC 8 Practice: Remainder of a Power Tower — The Trap at the Top` (64 chars)
- description line 1: `AMC 8 practice problem on the remainder of a power tower divided by 7, solved with remainder cycles (Level 5 of 5)`
  then:
  `Powers of 2 divided by 7 repeat 2, 4, 1, so the giant exponent only matters by its remainder when divided by 3.`
  `We find that with a second cycle, check it on a tiny tower, then solve it again by grouping eights (8 = 7 + 1).`
  `Then try a variant: 3 to the power 2^2026, divided by 7.`
  (blank line, then the chapter lines from tts.py)
- pinned_comment: `What is the remainder when 2^(2^2026) is divided by 7? Is it 1, 2, 3, 4 or 6? Comment your answer before you watch the solution!`
- question_id: `amc_practice_amc8_number_theory_template:c1-508`; created `2026-11-15`.
