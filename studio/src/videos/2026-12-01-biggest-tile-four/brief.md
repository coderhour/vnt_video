# Build brief: 2026-12-01-biggest-tile-four

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-328` (difficulty 5). Answer **10**
(choice B, index 1). Variant (largest tile side 3, a ≤ b ≤ 18) answer **12**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "How many pairs of whole numbers \((a, b)\) with \(a \le b \le 20\) have this
property: the largest square tile with a whole-number side that covers an \(a\) by \(b\) rectangle exactly has side \(4\)?"
Choices (in this order, lettered A–E): 9, 10, 15, 19, 25.

Hook pattern: **surprise claim** ("Asha's rectangle has both sides multiples of four, yet its biggest tile isn't four!").
True (8 × 16: biggest tile 8), makes no size claim, names no choice. Asha = the hook's character only; no other line names her.

Near-twin note: `2026-12-01-sixty-wide-tiles` (same batch) is also "largest square tiles = GCF". Different question
(it fixes the tile COUNT); keep visuals distinct: here the core visual is a 5 × 5 grid of (x, y) cells, not tile-count factor pairs.

## TTS notes
- The letters a, b, x, y: "pick whole numbers a and b" / "an a by b rectangle" must read as letters. If `--check` hears an
  article, reword minimally ("the numbers a and b", "the letter a") and list the change. No line starts with a bare letter.
- "x" and "y" must stay letters ("ex", "why").

## Global rules
- **Full question card AND the choice row on screen by ~8 s** (question L1 at the latest; the intro is one line, ~5 s).
- Never show 10, a ✓ on the 10 chip, the "5 + 2 + 2 + 1" sum or the list total before sol1-list L7 ("Ten!").
  Reveal = sol1-list L7 alone (lead-in L6 has no answer). sol2 L7 is the second "Ten!".
- Never show the variant answer 12 or its sum before variant-answer L4 ("Twelve!"). Variant and try2 cards show only the
  variant question (no choices).
- Before the pause (intro, question, asked, try1): numbers on screen are only 4, 8, 16, 20, the choices, and "2 tiles" in the
  intro. **Never show 12 (or 10, 11) as a label before the pause** (verify.py: 12 lands nearest the answer). No x/y grid,
  no "share no factor", no "coprime" before the pause.
- Shown == said: numbers per line are exactly the numbers spoken on that line.
- Never a chained false equation: write `a = 4x` and `b = 4y` as separate rows; "5 + 2 + 2 + 1 = 10" only on L7.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, use `\dfrac` if any fraction (none planned). Don't use the word "coprime" on screen;
  say "share no factor".
- Trap cards use error red `#ef4343`; correct count success `#21c45d`. Chime at the END of each "Ten!" / "Twelve!" line.

## Shared visual: the tiled rectangle
Rectangle drawn with a light grid of 4-unit tiles. Scale 1 unit = 30 px for the intro (8 × 16 → 240 × 480 px, drawn LANDSCAPE
480 wide × 240 tall). Off-scale concern: none of its labels (8, 16, area 128, 2 tiles) is nearest 10 (checked in verify.py).
Sides labelled "8" and "16" only. No other rectangle before the pause.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the 8 × 16 rectangle, center (x 720–1200, y 300–540), filled with 4 × 4 tiles (8 small squares, pale green
`#0cc281` at 25 %), side labels 8 (left) and 16 (top). On "multiples of four" the labels pulse; on "isn't four!" the small
tiles merge into two big 8 × 8 tiles (purple `#7b61ff` outline) with a small "2 tiles" tag. Numbers: 4, 8, 16, 2.

### question, 4 lines
L1 ("Hi, I'm Vantee."): the rectangle shrinks to top-right (scale 0.5, still showing the two big tiles); the prompt card
(KaTeX, verbatim) fades in left/center, and the choice row (A 9, B 10, C 15, D 19, E 25) appears under it. By ~8 s both are up.
L2: highlight "\(a \le b \le 20\)". L3: highlight "largest square tile … side \(4\)". L4: the choice chips pulse in order.

### asked, 2 lines
L1: a generic a × b rectangle (unlabelled lengths, NOT the 8 × 16 one; draw 7 × 4 proportions so no grid count reads as a
number) with a tile sliding along each side; caption chips "side divides a", "side divides b". L2: "largest tile = GCF(a, b)"
then "GCF(a, b) = 4" in green. No numbers other than 4.

### try1 (pause, hold 5): question card + choices stay; `<Countdown seconds={5}>`.

### sol1-shrink (chapter "Solution 1: shrink by four"), 3 lines
L1: "4 | a" and "4 | b" as words: "4 divides a", "4 divides b". L2: a number line 0–20, the multiples 4, 8, 12, 16, 20
pop in one by one as spoken, with a "5 of them" tag. L3: two rows `a = 4x`, `b = 4y`, then `x ≤ y`, `1 ≤ x, y ≤ 5`
(the 1 and 5 appear as spoken).

### sol1-catch, 4 lines
L1: red tag "shared factor → bigger tile". L2: the 8 × 16 rectangle returns with `x = 2`, `y = 4`, both tagged "even".
L3: its 4-tiles merge into two 8-tiles (same animation as the intro), red "4 isn't the largest". L4: green rule
"x and y share no factor except 1". Then the 5 × 5 grid appears: rows x = 1..5 (top to bottom), columns y = 1..5; cells
with y < x greyed out (not allowed). Cell 110 px, grid at x 1000–1550, y 220–770.

### sol1-list, 8 lines
Row by row (one row per line), each allowed cell turns green ✓ or red ✗ as spoken:
L1 row x=1: (1,1)…(1,5) all green, tag "5". L2 row x=2: (2,2), (2,4) red, (2,3), (2,5) green, tag "2".
L3 row x=3: (3,3) red, (3,4), (3,5) green, tag "2". L4 row x=4: (4,4) red, (4,5) green, tag "1".
L5 row x=5: (5,5) red, tag "0". L6: the tags line up as "5 + 2 + 2 + 1" (no total). L7: "= 10" in green, chime, choice
B chip ✓. L8: the green cells relabel to real sizes; show "4×4", "4×8", "…", "16×20" only (the four spoken).

### sol2 (chapter "Solution 2: count by the bigger number"), 8 lines
Same grid, now counted by COLUMN y (left to right), green cells re-highlighted column by column. L1: column header "fix y".
L2: columns y=1 and y=2 (1 green each), tags "1", "1". L3: y=3 → x=1,2, tag "2". L4: y=4 → x=1,3, tag "2".
L5: y=5 → x=1..4, tag "4", little "prime" label. L6: "1 + 1 + 2 + 2 + 4" (no total). L7: "= 10", chime. L8: card
"Bigger limit? Count each column."

### traps (chapter "Common traps"), 6 lines
Red trap cards, one per choice, built on the same grid:
L1: 15: all 15 cells with x ≤ y lit, no check. L2: the (2,4) cell flashes, 8 × 16 thumbnail with its 8-tile.
L3: 25: all 25 cells lit, "5 × 5"; the y < x half flashes ("a ≤ b"). L4: 19: the 10 green cells plus their mirror images
across the diagonal. L5: "9 × 2 + 1 = 19" built as spoken (mixed pairs = 9 off-diagonal cells, (1,1) = 4 × 4 once).
L6: 9: the (1,1) cell (4 × 4) dims, "9"; then it relights green with "a = b is allowed".

### variant (chapter "Your turn: a variant"), 2 lines
Card: "Largest tile side 3, \(a \le b \le 18\). How many pairs?" (3 and 18 appear on L1). No choices.

### try2 (pause, hold 5): variant card + `<Countdown seconds={5}>`.

### variant-answer, 4 lines
L1: `a = 3x`, `b = 3y` rows, then `x ≤ y ≤ 6`. L2: a 6-column strip (y = 1..6) with counts 1, 1, 2, 2, 4 appearing as
spoken, then column 6 shows x = 1 and 5 green (2, 3, 4 red), count "2". L3: "1 + 1 + 2 + 2 + 4 + 2" (no total).
L4: "= 12" green, chime.

### recap (chapter "Recap"), 3 lines
L1: "largest tile = GCF of the two sides". L2: "divide by it → leftovers share no factor → count". L3: sign-off:
`<SignOff start={at(scene, 2, 0.1)} text="Happy tiling!" />`. Exact sign-off line: "Cut a few rectangles from graph paper,
and find their biggest tiles. Happy tiling!"

## Thumb (`Thumb` export, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice"; hook "Which Rectangles Count?" (96 px); figure: the 8 × 16 rectangle with its 4-grid and a
"?" over it, big. No 10, no 12, no choices.

## Title + thumb pairs (picked #1)
1. "Biggest Square Tile Is 4: How Many? | AMC 8 Number Theory" + "Which Rectangles Count?"  ← picked
2. "Largest Tile Side 4, Sides Up to 20 | AMC 8 Number Theory" + "How Many Pairs?"
3. "GCF Exactly 4, a ≤ b ≤ 20: How Many? | AMC 8 Number Theory" + "Bigger Tile Fits?"
4. "Square Tiles of Side 4: Which Rectangles? | AMC 8 GCF" + "Count the Pairs!"
5. "Tile Side Exactly 4: Count the Pairs | AMC 8 Number Theory" + "Not Every Multiple!"
#1 beat #3: "square tile" is the problem's own picture and reads to a kid; GCF is in the description for search.
Query test: "AMC 8 GCF problem", "largest square tile rectangle", "greatest common factor counting pairs": title + description cover them.
