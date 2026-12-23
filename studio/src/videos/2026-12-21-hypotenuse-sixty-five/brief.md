# Build brief: 2026-12-21-hypotenuse-sixty-five

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-493` (difficulty 5). Answer **4** (choice D,
index 3). Variant (longest side 125) answer **3**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins (keep visuals different):** `2026-12-15-right-triangles-on-65-circle` (AMC 10; its point list finds these
same four leg pairs by trying a = 1…64 on a circle) and `2026-12-01-hundred-hypotenuses` (AMC 10; m, k recipe table).
`2026-12-15-side-sixty-triangles` is the same topic. So: NO circle, NO grid points, NO 64-row list, NO hundred grid.
This video's look = triangles that **shrink and grow** (a scale animation) + a short 19-row "long leg" ladder.

Bank prompt (verbatim on the question card): "How many different right triangles with whole-number side lengths have a
longest side of \(65\)? (Triangles with the same three side lengths count as the same.)"
Choices (in this order): A 1, B 2, C 3, D 4, E 5.

Hook pattern: **direct challenge** (a plain question to the viewer: "Quick: what's one right triangle…?"). It asks for
ONE example, makes no size claim, names no method. No character (the bank names nobody; the assigned name Ellis isn't needed).

## Global rules
- Never show 4, a ✓ on D, "two scaled + two new", or more than ONE triangle with hypotenuse 65 before sol1-answer L2.
  Before the pause (intro → try1) show NO real leg pair (no 39/52, 25/60, 33/56, 16/63), no 3-4-5, no 5-12-13, and never
  the words "scale", "shrink", "factor", "recipe".
- Never show the variant's answer 3, or any of 75/100, 35/120, 44/117, before variant-answer. The variant and try2 cards
  show only the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line. Every spoken result stays on
  screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `^2`, "+", "−", "×", "=". No "mod", no "≡".
  Never chain equations (`13 × 3 = 39`, then separately `13 × 4 = 52`; never `a = b = c` with different things).
  Fractions, if any: `\dfrac` (never `\tfrac`).
- Answer reveals (sol1-answer L2, variant-answer L6): chime at the END of the line; strong motion beat.
- Trap cards use error red `#ef4343`; correct `#21c45d`; primary `#0cc281`, secondary `#7b61ff`.

## Figure: the right triangle (OFF-scale)
Right angle at P = (300, 760), horizontal leg to Q = (870, 760) (570 px), vertical leg to R = (300, 460) (300 px).
Leg ratio 1.9 : 1 matches NONE of the real triangles (1.33, 1.70, 2.40, 3.94; checked in verify.py). Right-angle box
at P. Hypotenuse QR labelled **65** (bold, 64 px, `#7b61ff`), legs labelled **a** (vertical) and **b** (horizontal) in
`#0cc281`. Reuse it (scaled ~0.55, top-left, around (80–480, 120–330)) in every solution scene.
For scaled triangles in sol1 (3-4-5, 5-12-13 and their ×13, ×5 copies) it's fine to draw them to their TRUE shape: by
then the answer route is on screen. Draw the small one and the big one with the same shape, the small one growing into
the big one (a smooth scale is valid here: every frame is a similar right triangle).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the triangle figure, big, center; "65" on the hypotenuse pulses once; legs show "?" instead of a, b.
Numbers: 65. No choices yet.

### question, 4 lines
Figure slides left (scale 0.75, center ≈ (480, 520)); the full prompt card appears right (x 900–1860) at L1, and the
choice row (A 1 · B 2 · C 3 · D 4 · E 5) under it ALSO at L1, so the whole question + choices are on screen by ~6–8 s.
- L1 "Hi, I'm Vantee.": card + choices in.
- L2: highlight "right triangles with whole-number side lengths".
- L3: highlight "longest side of 65". Numbers: 65.
- L4: highlight the parenthetical "(same three side lengths count as the same)", then each choice chip pops as said.
  Numbers: 3, 1, 2, 3, 4, 5.

### asked, 2 lines
Figure back to center-left, card shrinks to a small strip at the top.
- L1: hypotenuse glows; label "hypotenuse" along it; right-angle box flashes. No numbers.
- L2: row `a^2 + b^2 = 65^2` big at right. Then a small swap animation: a and b labels trade places, a "= same triangle"
  tag. Numbers: 2 (the legs), 65.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choices still visible, calm.

### sol1-share (chapter "Solution 1: Shrink by a shared factor"), 4 lines
Figure small top-left. Center: a "shared factor" panel.
- L1: header "Biggest factor both legs share". No numbers.
- L2: rows `a = g × ...`, `b = g × ...` → arrow → `65 = g × ...` (g in `#7b61ff`). No numbers except 65.
- L3: row `65 = 5 × 13`; then four option chips: **1**, **5**, **13**, **65**. Numbers: 65, 5, 13, 1.
- L4: the 65 chip turns red and gets struck (a chip, not an equation), tag "legs ≥ 65: too big". Numbers: 65.
Leave chips 13, 5, 1 as three columns for the next scenes (13 column, 5 column, 1 column).

### sol1-thirteen, 3 lines
Column "13" active.
- L1: the big triangle 65 shrinks (smooth scale) to a small one with hypotenuse **5**; row `65 ÷ 13 = 5`. Numbers: 13, 5.
- L2: short-leg tries as three chips 1 ✗, 2 ✗, 3 ✓ (one per spoken number), then the triangle 3-4-5 labelled.
  Numbers: 1, 2, 3, 4, 5.
- L3: it grows back ×13: labels become 39, 52, 65; rows `3 × 13 = 39` and `4 × 13 = 52` (two separate rows). A card
  "#1: 39, 52, 65" parks in the 13 column. Numbers: 13, 39, 52, 65.

### sol1-five, 3 lines
Column "5" active. Same choreography.
- L1: shrink to hypotenuse **13**; row `65 ÷ 5 = 13`. Numbers: 5, 13.
- L2: a strip of short legs 1–9 (chips), 5 turns green, the rest grey ✗; triangle 5-12-13. Numbers: 1, 9, 5, 12, 13.
- L3: grows ×5: 25, 60, 65; rows `5 × 5 = 25`, `12 × 5 = 60`. Card "#2: 25, 60, 65" parks in the 5 column.
  Numbers: 5, 25, 60, 65.

### sol1-new, 5 lines
Column "1" active. Recipe card (purple border) center-right.
- L1: header "No shared factor: brand-new triangles", recipe card title "Recipe". No numbers.
- L2: card rows "m > k", "no shared factor", "one odd, one even". No numbers.
- L3: card rows `legs: m^2 − k^2 and 2mk`, `hypotenuse: m^2 + k^2`. Numbers: 2.
- L4: row `m^2 + k^2 = 65`; a column header `65 − k^2` with k = 1 … 5 labels. Numbers: 65, 1, 5.
- L5: the column fills: 64, 61, 56, 49, 40 (one per spoken number); 64 and 49 turn green; 61, 56, 40 grey.
  Numbers: 64, 61, 56, 49, 40. (The `= 8^2`, `= 7^2` tags come at sol1-legs L1, where 8 and 7 are spoken.)

### sol1-legs, 2 lines
- L1: `= 8^2`, `= 7^2` tags appear. Two rows: `m = 8, k = 1 → 63 and 16`, `m = 7, k = 4 → 33 and 56`. Two cards
  "#3: 16, 63, 65" and "#4: 33, 56, 65" park in the 1 column. Numbers: 8, 1, 63, 16, 7, 4, 33, 56.
- L2: row `256 + 3969 = 4225` with a ✓. Numbers: 256, 3969, 4225.

### sol1-answer, 2 lines
- L1: the 13 and 5 columns' cards glow ("scaled"), then the 1 column's two cards ("brand-new"). Numbers: 2, 2.
- L2: big **4** badge, the D chip turns green ✓ (strong motion beat, chime at line end). Numbers: 4.

### sol2 (chapter "Solution 2: List the long leg"), 7 lines
A "ladder" of b values 64 down to 46 on the right half (x 1000–1860): TWO columns (64…55 and 54…46), rows ~64 px
tall, numbers ≥ 48 px; a hit row expands into its product row beside it.
Figure small top-left with b highlighted.
- L1: highlight leg b. No numbers.
- L2: row `b^2 ≥ 4225 ÷ 2` (say-able: "at least half of 4225"), then the ladder labels 46 … 64 appear (range shown,
  ends emphasized). Numbers: 4225, 46, 64. (Do NOT show 2112.5 or 2025.)
- L3: rows `a^2 = 65^2 − b^2` and `= (65 − b) × (65 + b)` (separate rows). Numbers: 65.
- L4: ladder row 64 expands: `1 × 129 = 129` ✗ "not a square". Numbers: 64, 1, 129.
- L5: row 63: `2 × 128 = 256 = 16^2` → split into `2 × 128 = 256` and `256 = 16^2` ✓ (green). Numbers: 63, 2, 128, 256, 16.
- L6: rows 60, 56, 52 turn green with short legs 25, 33, 39; all other rows fade grey ✗ (no products shown for them).
  Numbers: 60, 56, 52, 25, 33, 39.
- L7: "When to use it" pill: "Check every case when you don't trust a recipe". No numbers.

### traps (chapter "Common traps"), 4 lines
One red trap card per wrong choice, headed by the choice letter + value. Voiced card full opacity, others dimmed.
- L1 (A, 1): only the 3-4-5 card (39, 52, 65) with a "scaled 3-4-5 only" tag. Numbers: 1, 3, 4, 5.
- L2 (B, 2): the two scaled cards, the two brand-new card slots empty with "missed!" tags. Numbers: 2.
- L3 (C, 3): the ladder with a red cut line drawn just above 52 (rows 63, 60, 56 green, 52 below the cut). Numbers: 3, 52.
- L4 (E, 5): a "triangle" with legs 0 and 65 collapsing into a flat segment; red tag "flat line". Numbers: 5, 0, 65.
Wording note: these are all "what you'd get if…" stories (the bank has no choice_notes); every count is computed in verify.py.

### variant (chapter "Your turn: hypotenuse 125"), 1 line
New triangle (same off-scale proportions, 1.9 : 1) with hypotenuse **125**, legs "?". Card with the question text.
Numbers: 125. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Hypotenuse 125: the answer"), 6 lines
Same three-column layout as sol1 (columns 25, 5, 1).
- L1: row `125 = 5 × 5 × 5`; chips 1, 5, 25 (and nothing else). Numbers: 125, 5, 1, 25.
- L2: column 25: small triangle with hypotenuse 5, legs 3 and 4, grows ×25: legs 75 and 100 (hypotenuse label 125 is
  already said). Numbers: 25, 5, 3, 4, 75, 100.
- L3: column 5: hypotenuse 25 triangle with legs 7 and 24 grows ×5: legs 35 and 120. Numbers: 5, 25, 7, 24, 35, 120.
- L4: column 1: row `11^2 + 2^2 = 125`, legs 117 and 44. Numbers: 1, 11, 2, 125, 117, 44.
- L5: the three cards glow one after another. No numbers.
- L6: big **3** badge, green (chime at line end). Numbers: 3.

### recap (chapter "Recap", hold 2 so the chapter lasts ≥ 10 s), 2 lines
- L1: card "Shrink by the shared factor → small triangle. Then the recipe finds the brand-new ones." No numbers.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Happy building!" />`.

## TTS notes
- "m" and "k" are letters: if `--check` hears "em"/"kay" wrong, reword minimally ("the letter k") and list it.
- "two times m times k" must keep "two".

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Name Just One?"**. Figure: the off-scale right triangle big, hypotenuse **65**
in purple, legs "?" and "?". Never 4, no choice row, no leg pairs, no 3-4-5.

## Title + thumb pairs (picked #1)
1. "Hypotenuse 65: How Many Right Triangles? | AMC 8 Geometry" (57) + "Name Just One?"  ← picked
2. "a² + b² = 65²: How Many Triangles? | AMC 8 Geometry" + "Whole Sides Only"
3. "Longest Side 65, Whole Sides: How Many? | AMC 8 Geometry" + "Find Them All?"
4. "Right Triangles With Long Side 65? | AMC 8 Pythagorean Triples" (62, too long) + "Just 3-4-5?"
5. "Hypotenuse 65: How Many Triangles? | AMC 8 Pythagorean Triples" (62, too long) + "Name Just One?"
#1 beats #2: "hypotenuse 65" + "right triangles" are the words a kid types; the a² + b² form reads worse at feed size.
"Pythagorean triples" goes into the description's first lines instead.

## meta.json
Written to `videos/2026-12-21-hypotenuse-sixty-five/meta.json` (title, description without chapters, pinned_comment).
