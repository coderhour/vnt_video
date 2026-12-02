# Build brief: 2026-12-01-tile-and-square-sides

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-325` (difficulty 5). Answer **96** (choice B,
index 1): the rectangle is 18 by 30. Variant (largest tile 4, smallest square 84, no side 4) answer **80** (12 by 28).
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "A rectangle has whole-number sides. The largest square tile that covers it
exactly has side \(6\) cm. Copies of the rectangle, all turned the same way, can fill a square, and the smallest such
square has side \(90\) cm. Neither side of the rectangle is \(6\) cm. What is its perimeter, in cm?"
Choices (in this order, lettered A–E): 48, 96, 192, 360, 540.

Hook pattern: **real-world setup** ("Felix stacks rectangle panels into a perfect square. How far around is one?"). One
story line, then the question; no size claim, no method named, no choice ruled out.

## Global rules
- **The full question card AND the answer-choice row are on screen by ~8 s** (both appear on question L1, "Hi, I'm Vantee.";
  question L6 only highlights each chip as its value is said).
- Never show 96, "18", "30", "18 × 30", a ✓ on the B chip, or the rectangle drawn as a 3 × 5 tile grid before sol1-pairs L1.
  96 / ✓ first appear on sol1-answer L2 (the lead-in sol1-answer L1 shows `36 + 60 =` with a "?" only).
- Never show GCF / LCM / "540" / "area" before sol2 (pre-pause scenes show only 6, 90 and the choices).
- Never show the variant's answer 80, "12", "28", "21" before variant-answer. The variant and try2 cards show only the variant
  question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. Use `\dfrac` if any fraction
  (none planned). Never chain equations (`6 × 90 = 540` and `540 = 18 × 30` are two rows, never `6×90=540=18×30`).
- Answer reveals (sol1-answer L2, variant-answer L5): chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct answer uses success `#21c45d`. Tile squares in primary `#0cc281`,
  rectangle copies outlined in secondary `#7b61ff`.

## Pre-pause figure: OFF-SCALE (checked in verify.py)
Two panels side by side, with a small "not to scale" note under them:
- Left panel "rectangle": a rectangle **352 × 160 px** (aspect 2.2, deliberately NOT the true 5:3), with ONE tile square
  **40 × 40 px** in its top-left corner, labelled "6". Nothing else inside (no tile grid). No side lengths labelled.
  (Measured with the tile as a ruler it reads ≈ 52.8 × 24 → perimeter ≈ 154, nearest choice 192, not 96.)
- Right panel "square": a square **420 × 420 px** labelled "90" on one side, with ONE copy of the rectangle (same 352 × 160
  px) in its top-left corner and the rest of the square faint with a "?" (no further copies, no rows/columns).
  (Measured against the 90 side the copy reads ≈ 75 × 34 → perimeter ≈ 219, nearest 192, not 96.)
Don't draw any accidental grid that divides evenly.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the two-panel figure, big, center stage; a stack of 2–3 rectangle "panels" slides into the square's corner (only
the one copy stays). A "How far around?" arrow traces the rectangle's outline on "How far around". Numbers: none spoken
(the figure's "6" and "90" labels may already be visible: they're on the card a second later).

### question, 6 lines
Figure shrinks to the right (x ≈ 1150–1850); the full prompt card on the left and the five lettered choice chips under it
appear on L1. Highlights:
- L2: "whole-number sides". L3: "largest square tile … side 6 cm" (pulse the 6-tile). L4: "all turned the same way, can fill
  a square". L5: "smallest such square … side 90 cm" (pulse the 90 label) and "Neither side … is 6 cm".
- L6: each chip lights as its value is said: 48, 96, 192, 360, 540.

### asked, 2 lines
"What we know" panel, 3 rows:
- L1: "6 cm tiles fit exactly" + "no bigger tile does". Numbers: 6.
- L2: "copies first make a square at 90" and "Goal: the perimeter" (a dashed outline traced around the rectangle). Numbers: 90.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice chips still visible, calm.

### sol1-sides (chapter "Solution 1: list the possible sides"), 4 lines
- L1: row "each side = multiple of 6". Numbers: 6.
- L2: row "each side divides 90" (a small square with ghost rows/columns, no numbers). Numbers: 90.
- L3: a number strip of multiples of 6 up to 90 (6, 12, 18, …, 90) appears faint, then 6, 18, 30, 90 light up green; the
  rest stay faint grey. Only the four lit numbers are said; label the faint ones small (≤ 40 px OK, they're decoration) or
  better, show only the four values as chips popping in. Prefer the four chips. Numbers: 6, 18, 30, 90.
- L4: the 6 chip is struck red ("no side is 6"); the 18, 30, 90 chips remain. Numbers: 6, 18, 30, 90.

### sol1-pairs, 6 lines
Now draw TO SCALE (60 px per 6 cm unit): rectangle 18 × 30 = 3 × 5 tile cells (e.g. 180 × 300 px, width 18 across,
height 30 down).
- L1: rectangle 18 × 30 with side labels 18 and 30; 6-tiles fill it cell by cell (3 × 5 grid); a ghost 12-tile tries and
  doesn't fit (red flash). Row `biggest tile = 6`. Numbers: 18, 30, 6.
- L2: a 90-square (e.g. 450 × 450 px at 5 px/cm, so one copy is 90 × 150 px) fills with copies: ONE copy slides through
  its spots leaving ghosts with a counter (`Slide`/`slideCount`): 5 across, 3 rows down. Rows `5 × 18 = 90` and
  `3 × 30 = 90`. Numbers: 5, 3, 90.
- L3: two rows of multiples: "18: 18, 36, 54, 72, 90" and "30: 30, 60, 90"; 90 circled in both. Say-matching: only 18,
  30, 90 are spoken, so show the lists as small grey sub-labels (≤ 40 px decoration) with 18, 30, 90 at 56 px; or show
  just `first common multiple of 18 and 30 = 90`. Prefer the single row. Numbers: 18, 30, 90.
- L4: mini card "18 by 90": an 18-tile fits both sides (green square, 18) → red "out". Numbers: 18, 90.
- L5: mini card "30 by 90": a 30-tile fits → red "out". Numbers: 30, 90.
- L6: mini card "30 by 30": the whole square is the tile → "biggest tile 30, not 6" → red "out". Numbers: 30, 6.

### sol1-answer, 2 lines
- L1: the 18 × 30 rectangle with all four sides labelled (18, 30, 18, 30); rows `2 × 18 = 36`, `2 × 30 = 60`, then
  `36 + 60 = ?`. Numbers: 18, 30, 36, 60.
- L2: `?` becomes `96` (big, green); the B chip turns green with ✓. Strong motion beat; chime at line end. Numbers: 96.

### sol2 (chapter "Solution 2: GCF times LCM"), 8 lines
- L1: row "GCF of the two sides = 6". Numbers: 6.
- L2: row "LCM = 90". Numbers: 90.
- L3: rule card "GCF × LCM = side × side" (purple border). No numbers.
- L4: row `6 × 90 = 540` → tag "= area". Numbers: 6, 90, 540.
- L5: sides as `6 × ☐` and `6 × △` (two shapes, not letters; TTS says "a whole number"); note "☐ and △ share no factor".
  Numbers: 6.
- L6: rows `36 × (☐ × △) = 540` then `☐ × △ = 15`. Numbers: 36, 540, 15.
- L7: two pair cards: `1 × 15` → `6 by 90` (red: side 6); `3 × 5` → `18 by 30` (green). Numbers: 1, 15, 6, 90, 3, 5, 18, 30.
- L8: "When to use it" pill: "the puzzle gives the GCF and the LCM together". No numbers.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by its letter and value; voiced card full opacity, others dimmed.
- L1 (A, 48): row `18 + 30 = 48`; the rectangle shows only two sides highlighted. Numbers: 48, 18, 30.
- L2 (C, 192): row `2 × 96 = 192`. Numbers: 192. (96 is already revealed; showing it is fine.)
- L3 (C): mini rectangle 6 by 90 (red "6" side struck), row `2 × (6 + 90) = 192`. Numbers: 6, 90. (192 already shown.)
- L4 (D, 360): the 90-square outline traced. Numbers: 360.
- L5 (D): row `4 × 90 = 360`; tag "the square, not the rectangle". Numbers: 90, 360.
- L6 (E, 540): row `18 × 30 = 540` with tag "area ≠ perimeter". Numbers: 540, 18, 30.

### variant (chapter "Your turn: tile 4, square 84"), 3 lines
Variant card with the same two-panel figure OFF-SCALE (reuse the 352 × 160 rectangle, a 40 px tile labelled "4", a square
labelled "84"). L1 numbers: 4. L2: 84. L3: 4 + "Perimeter?". No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Tile 4, square 84: the answer"), 5 lines
- L1: row `4 × 84 = 336` → tag "area". Numbers: 4, 84, 336.
- L2: rows `16 × (☐ × △) = 336`, then `336 ÷ 16 = 21`, then `☐ × △ = 21` (three separate rows).
  Numbers: 4, 336, 16, 21.
- L3: pair cards `1 × 21` → side `4` (red, "not allowed"); `3 × 7` → `12 by 28` (green). Numbers: 1, 21, 4, 3, 7, 12, 28.
- L4: rows `2 × 12 = 24`, `2 × 28 = 56`, `24 + 56 = ?`. Numbers: 12, 28, 24, 56.
- L5: `?` → `80` green badge, chime at line end. Numbers: 80.

### recap (chapter "Recap"), 3 lines
- L1: card "Biggest exact tile = GCF. Smallest square filled = LCM." No numbers.
- L2: card "GCF × LCM = area → split it into the two sides". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy tiling!" />` (sign-off line: "Next time you see floor tiles, look for
  the biggest square that fits. Happy tiling!").

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Which Rectangle?"**. Figure: the off-scale two-panel figure (rectangle with one
6-tile, square labelled 90 with one copy and a "?"). Never 96, no 18/30, no choice row.

## Title + thumb-hook candidates
1. "6 cm Tile, 90 cm Square: Perimeter? | AMC 8 GCF and LCM" (55) + "Which Rectangle?"  ← picked
2. "Tile 6, Square 90: How Far Around? | AMC 8 GCF and LCM" (54) + "Find the Sides!"
3. "Find the Rectangle: Tile 6, Square 90 | AMC 8 GCF & LCM" (55) + "How Far Around?"
4. "6 cm Tiles, 90 cm Square: Which Rectangle? | AMC 8 GCF and LCM" (62, too long) + "Perimeter?"
5. "Biggest Tile 6, Smallest Square 90: Perimeter? | AMC 8 GCF and LCM" (66, too long) + "Find It!"
Why 1 beat 2: units make the numbers read as a real measuring puzzle and "Perimeter" is the word a searcher types
("rectangle perimeter GCF LCM"); "How Far Around" is vaguer in search.

## meta.json
Written at `videos/2026-12-01-tile-and-square-sides/meta.json` (builder adds the chapter lines to the description).
