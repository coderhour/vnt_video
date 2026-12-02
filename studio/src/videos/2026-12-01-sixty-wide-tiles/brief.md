# Build brief: 2026-12-01-sixty-wide-tiles

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-331` (difficulty 5). Answer **780**
(choice E, index 4). Variant (n by 24 rectangle, largest square tiles, exactly 4 tiles, sum of all n) answer **102**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (with overrides in `captions`). Line numbers below are 1-based within each
scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "For a whole number \(n\), an \(n\) by \(60\) rectangle is covered exactly by
the largest possible identical square tiles with whole-number sides, and exactly \(10\) tiles are used. What is the sum of
all possible values of \(n\)?"
Choices (in this order, lettered A–E): 30, 180, 630, 750, 780.

Hook pattern: **real-world setup** ("Ravi covers his rectangle with exactly ten giant square tiles. How long could it
be?"). No size claim, no choice ruled out, no method named.

## Global rules
- **Full question card AND the A–E choice row on screen by ~8 s**: both appear on question L1 ("Hi, I'm Vantee."); the
  choice row is only read aloud on L5.
- Never show 780, a ✓ on choice E, "750 + 30", or the list 6 / 24 / 150 / 600 before the pause (try1). Before the pause the
  rectangle is NEVER drawn with a tile grid (any grid shows one of the four cases).
- 780 first appears on sol1-sum L3 (chime at the END of that line). "750" appears on sol1-sum L1 only as a partial sum
  (`150 + 600 = 750`), not highlighted on the choice row.
- Never show the variant's answer 102, or 96, before variant-answer L3/L6. The variant and try2 cards show only the
  variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Variables x, y, n, d: italic, brand secondary `#7b61ff`. "Choice D" in traps is the choice letter, not the variable d:
  render it as a choice chip "D", upright, in the choice style, never italic purple.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Fractions with `\dfrac` (never `\tfrac`).
  One equation per row; never chain (`6 + 24 = 30`, then a separate row `150 + 600 = 750`).
- Trap cards use error red `#ef4343`; correct values success `#21c45d`.

## The figure: tile units, not to scale
Pre-pause figure (intro → try1): one rectangle outline, **750 px wide by 500 px tall** (verify.py: using the 60 side as a
ruler it reads n ≈ 90, ≥ 60 away from every valid n and every choice). Long bottom side labelled `n` (purple italic, with
a small "?"), right side labelled `60`. No grid inside. Beside it, ONE square tile icon (120 px, primary `#0cc281` fill,
darker edge) with a `× 10` label. That's the whole hook figure.

Solution figures (after the pause) are drawn in **tile units**: every case uses the same on-screen tile size, so the
picture is the 10-tile grid in four shapes. Grid cells: primary `#0cc281` at 25% fill, 3 px white gaps, one cell
highlighted full color to show "one tile". Label each case's sides with the real lengths (n under the bottom, 60 on the
right). Four shapes (columns × rows = x × y; the 60 side is vertical):
- case y = 1: 10 × 1 strip (tile 60, n = 600)
- case y = 2: 5 × 2 (tile 30, n = 150)
- case y = 5: 2 × 5 (tile 12, n = 24)
- case y = 10: 1 × 10 column (tile 6, n = 6)
With a 54 px cell: strip 540×54, 5×2 = 270×108, 2×5 = 108×270, column 54×540. Lay them out left to right across the stage
(x ≈ 120…1800), bottoms aligned at y ≈ 760. Note these are deliberately NOT to scale in length (the 600 strip is far shorter than
10× the 60 side would be) — that's fine after the pause; add a small grey note "not to scale".

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the pre-pause rectangle (750×500, centered, labels n? and 60) and the tile icon `× 10`. On "How long could it
be?" the bottom side `n` pulses with a "?" and a double arrow along it. Numbers: 10 (60 is a label on the figure; it's
said in the question scene L2).

### question, 5 lines
L1: figure shrinks to the left (scale 0.55, center x ≈ 420, y ≈ 380); the full prompt card appears on the right
(x ≈ 820–1860) and the A–E choice row below it (y ≈ 760). Both by ~8 s.
- L2: highlight "\(n\) by \(60\)" and "whole number". Numbers: 60 (8 from "AMC 8-style" is the name, keep it as text).
- L3: highlight "largest possible identical square tiles" and "whole-number sides".
- L4: highlight "exactly 10 tiles" and "sum of all possible values of n". Numbers: 10.
- L5: the choice chips pulse one by one as read: 30, 180, 630, 750, 780.

### asked, 2 lines
Right panel "What we know":
- L1: row "tile side = biggest number dividing both n and 60". Numbers: 60.
- L2: that row gets the tag "= GCF(n, 60)"; second row "goal: every n with exactly 10 tiles → add them". Numbers: 10.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row still visible.

### sol1-setup (chapter "Solution 1: split the ten"), 4 lines
A generic sketch that shows none of the four cases: the 750×500 outline again (scale 0.8) with one tile in the
bottom-left corner, a dotted row of "…" tiles along the bottom and a dotted column along the right (no full grid).
- L1: brace on the right side labelled "y tiles" (along 60), brace on the bottom labelled "x tiles" (along n). Numbers: 60.
- L2: row `x × y = 10`. Numbers: 10.
- L3: row "x and y: no common factor except 1". Numbers: 1.
- L4: side demo: a 4 × 2 grid of small tiles (both even); a 2×2 block of 4 tiles gets outlined and merges into one big
  square (the aha motion of this scene). Numbers: 2 (the 2 by 2 block).

### sol1-cases, 7 lines
Left: a table with columns `y` | `x` | tile side | `n`, rows filled line by line. Right/below: the four tile-unit shapes,
each appearing with its row.
- L1: rows (y, x) = (1, 10), (2, 5), (5, 2), (10, 1) appear in the first two columns as each pair is said ("1 × 10" etc.).
  Numbers: 10, 1, 2, 5.
- L2: a green ✓ "no shared factor > 1" beside all four rows. Numbers: 1, 4.
- L3: row 1: tile side `60 ÷ 1 = 60`; the 10 × 1 strip appears, its single-tile height labelled 60. Numbers: 1, 60.
- L4: row 1: `n = 10 × 60 = 600`; the strip's bottom labelled 600. Numbers: 10, 60, 600.
- L5: row 2: tile `60 ÷ 2 = 30`, `n = 5 × 30 = 150`; the 5 × 2 shape appears. Numbers: 2, 30, 5, 150.
- L6: row 3: tile `60 ÷ 5 = 12`, `n = 2 × 12 = 24`; the 2 × 5 shape. Numbers: 5, 12, 2, 24.
- L7: row 4: tile `60 ÷ 10 = 6`, `n = 1 × 6 = 6`; the 1 × 10 column. Numbers: 10, 6, 1.
(The ÷ rows are what "one tile fits across sixty, so the tile side is sixty" etc. means; keep them, they're the shown
numbers for the spoken tile sides.)

### sol1-sum, 3 lines
The four n values float up into a row of chips: 6, 24, 150, 600.
- L1: rows `6 + 24 = 30` and `150 + 600 = 750` (two separate rows). Numbers: 6, 24, 30, 150, 600, 750.
- L2: row `30 + 750 = ?`. Numbers: 30, 750.
- L3: `?` becomes `780` (big, green); choice E in the choice row turns green with ✓ (strong motion beat, chime at line
  end). Numbers: 780.

### sol2 (chapter "Solution 2: use the area"), 8 lines
Equation column on the left, a small "d by d" tile icon top right.
- L1: tile icon labelled d × d, `× 10`; the outline labelled n by 60. Numbers: 10, 60.
- L2: rows `60n = 10d²` then `6n = d²` (the ÷10 shown as a small grey note between the rows). Numbers: 60, 10, 6.
- L3: row "d² is a multiple of 2 and of 3" → row "d is a multiple of 6". Numbers: 2, 3, 6.
- L4: the divisors of 60 as a chip row: 1, 2, 3, 4, 5, 6, 10, 12, 15, 20, 30, 60 shown dimmed; then 6, 12, 30, 60 light
  up green. **Only 6, 12, 30, 60 at full opacity** (the dimmed chips are a background; if the reviewer flags shown≠said,
  drop the dimmed chips). Numbers: 60, 6, 12, 30.
- L5: row `n = \dfrac{d^2}{6}`; then `\dfrac{36}{6} = 6`, `\dfrac{144}{6} = 24`. Numbers: 6, 36, 144, 24.
- L6: `\dfrac{900}{6} = 150`, `\dfrac{3600}{6} = 600`. Numbers: 900, 6, 150, 3600, 600.
- L7: a ✓ row "6, 24, 150, 600 — same as Solution 1" and a small check column `GCF(6, 60) = 6`, `GCF(24, 60) = 12`,
  `GCF(150, 60) = 30`, `GCF(600, 60) = 60` appearing quickly. Numbers: 4 (the "four values" badge), 60, and the values
  already shown.
- L8: "When to use it" pill: "tile count given → area equation → every tile size". No new numbers.

### traps (chapter "Common traps"), 5 lines
One red trap card per wrong choice, headed by its choice letter + value; the four n chips (6, 24, 150, 600) sit in a row
above the cards; for each trap, the chips it uses are filled and the ones it drops are struck/greyed.
- L1 (B, 180): row `6 + 24 + 150 = 180`; chip 600 greyed with tag "left out". Numbers: 180, 6, 24, 150, 600.
- L2: the 10 × 1 strip (tile units) reappears under the card with one tile labelled 60 × 60 and "10 in a row".
  Numbers: 600, 60, 10.
- L3 (C, 630): row `6 + 24 + 600 = 630` (the row shows the sum it uses); chip 150 greyed, the 5 × 2 shape with tile
  label 30 × 30. Numbers: 630, 150, 30.
- L4 (A, 30): a dashed divider "60" between the chips: 6 and 24 left of it, 150 and 600 right. Row `6 + 24 = 30`; right
  side greyed. Numbers: 30, 60, 6, 24.
- L5 (D, 750): same divider; left side greyed, row `150 + 600 = 750`. Numbers: 750, 60 (150 and 600 already on screen).
(These trap stories are checked in verify.py. B and C follow the bank's choice notes; A and D are worded "That's what
you'd get if…".)

### variant (chapter "Your turn: an n by 24 rectangle"), 2 lines
A fresh outline 640×420 (not to scale; no grid), bottom `n?`, right side `24`, tile icon `× 4`.
- L1: labels n and 24 appear; "largest possible square tiles" tag. Numbers: 24.
- L2: `× 4` tile icon + "Sum of all n?". Numbers: 4.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "n by 24: the answer"), 6 lines
Same table layout as sol1-cases (columns y | x | tile side | n).
- L1: rows (1, 4), (2, 2), (4, 1). Numbers: 4, 1, 2.
- L2: the (2, 2) row turns red and is struck (it's a split, not an equation); side demo: a 2 × 2 grid of tiles merges into
  one big square. Numbers: 2, 4.
- L3: row (1, 4): tile 24, `n = 4 × 24 = 96`; a 4 × 1 strip in tile units. Numbers: 1, 24, 4, 96.
- L4: row (4, 1): tile 6, `n = 1 × 6 = 6`; a 1 × 4 column. Numbers: 4, 6.
- L5: row `96 + 6 = ?`. Numbers: 96, 6.
- L6: `?` becomes `102`, green badge (chime at line end). Numbers: 102.

### recap (chapter "Recap"), 3 lines
- L1: card "Split the tile count into two factors whose only common factor is 1." Numbers: 1.
- L2: card "Each split → a tile size → a length n. Add every n." (no numbers).
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep stepping!" />`.
  Exact sign-off line: "Next time you walk on a tiled floor, count the tiles along each wall. Keep stepping!"

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Which Lengths Work?"**. Figure: the pre-pause rectangle (wide outline, side `60`
labelled, bottom `n = ?` in purple) with the single tile icon `× 10`. No grid, no 780, no choice row, no 6/24/150/600.

## Title + thumb-hook candidates
1. `10 Biggest Square Tiles Cover n×60 | AMC 8 Number Theory` (56) / "Which Lengths Work?" ← **picked**
2. `n by 60, Exactly 10 Tiles: Every n? | AMC 8 GCF` (47) / "Add Them All?"
3. `Exactly 10 Square Tiles: How Long? | AMC 8 Number Theory` (56) / "More Than One n?"
4. `Ravi's 10 Square Tiles: Sum of Every n? | AMC 8 GCF` (50) / "How Long Is It?"
5. `An n×60 Rectangle, 10 Tiles: Sum of n? | AMC 8 GCF` (49) / "Biggest Tiles Only!"
Why 1 over 2: it carries the parent's search words ("square tiles", "Number Theory") and the problem's own numbers in the
hook, while 2's "AMC 8 GCF" is a rarer search term; the thumb hook asks the question the title doesn't.

## meta.json
Written at `videos/2026-12-01-sixty-wide-tiles/meta.json` (builder adds the chapter lines from tts.py to the description
after the kid lines, then "Sound effects: Freesound (CC0).").
