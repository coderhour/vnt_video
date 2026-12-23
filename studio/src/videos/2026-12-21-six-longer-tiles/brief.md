# Build brief: 2026-12-21-six-longer-tiles

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-332` (difficulty 5). Answer **8** (first
choice, index 0). Variant (n by n + 10, n from 1 to 70, largest tile exactly 5) answer **7**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-12-01-biggest-tile-four`** (largest tile = GCF = 4, counting pairs a ≤ b ≤ 20) and the tile family
(`2026-12-01-sixty-wide-tiles`, `2026-12-01-tile-and-square-sides`, `2026-12-14-perimeter-100-no-factor`), plus
`2026-12-21-ten-apart-lcm-gcf` (this batch, two numbers 10 apart, but solved with the g·x, g·y rectangle factoring: different
problem; don't reuse its x-by-y rectangle-cutting visual). Same topic,
different problem (here the key is "a common factor divides the difference"). **Keep visuals different**: no x/y pair grid,
no "shrink by four" rows. Our signature visuals are the **square + strip split** and the **repeating tile table**.

Bank prompt (verbatim on the question card): "For how many whole numbers \(n\) from \(1\) to \(50\) is \(3\) the side of the
largest square tile, with a whole-number side, that covers an \(n\) by \((n + 6)\) rectangle exactly?"
Choices (in this order): A 8, B 9, C 16, D 17, E 25.

Character: **Jerome** (added by us; the bank names nobody). Hook pattern: **direct challenge** (a plain question to the
viewer: "When is three your largest tile on a rectangle six longer than wide?"). It makes no size claim, names no method
and rules out no choice. Jerome first appears in question L2.

## Global rules
- Never show 8 (as a count), a ✓ on the 8 chip, "8 blocks" or the finished list count before sol1-list L4 ("Eight!").
  The list values 3, 9, …, 45 appear one by one on sol1-list L2 (no running counter, no index numbers under them before L4).
- Never show the variant answer 7, its list 5, 15, …, 65 or "odd multiple of 5" before variant-answer. The variant and try2
  cards show only the variant question (no choices).
- Pre-pause scenes (intro, question, asked, try1): no "divides 6", no "1, 2, 3, 6", no "odd", no example rectangle with
  numbers (3×9, 9×15 etc.), no grid of tiles with a numeric size. The rectangle is labelled only `n` and `n + 6`.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Every spoken result stays on screen ≥ 2 s.
- `narration.json` has a `"captions"` override map (8 lines) where the digit converter would turn a word "one" into a
  stray digit; keep it if you reword any of those lines.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. Fractions with `\dfrac`
  (never `\tfrac`). Never chain false equations.
- Answer reveals (sol1-list L4, variant-answer L6): chime at the END of the line; strong motion beat on the reveal only.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`. Primary `#0cc281`, secondary `#7b61ff`.
- Full question card AND the choice row must be on screen by ~8 s (question L2–L4).

## Shared visual: the rectangle
A rectangle, **off-scale on purpose**: 380 px wide × 560 px tall (ratio 1.47; verify.py checks it isn't 9:15 or 3:9).
Width label `n` (bottom), height label `n + 6` (left). Light grey fill, dark 4 px outline. No numeric labels before the
pause. Keep this same generic rectangle (scaled 0.6) at top-left in sol1-gap so the kid always sees the shape.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the generic rectangle center-left, with a ghost "?" square tile in its corner (outline only, no size). On the right
a pill "Largest tile = 3 ?" on "When is three your largest tile", then a pill "6 longer than wide" on the rest.
Numbers on screen: 3, 6.

### question, 5 lines
Rectangle slides to the left (scale 0.75); the full prompt card AND the five choice chips (A 8, B 9, C 16, D 17, E 25)
appear right of it on L1 ("Hi, I'm Vantee."), so both are on screen by ~5 s.
- L2: highlight "whole numbers n from 1 to 50". Small name tag "Jerome" above the rectangle. Numbers: 1, 50.
- L3: highlight "an n by (n + 6) rectangle"; rectangle labels pulse. Numbers: 6.
- L4: highlight "largest square tile, with a whole-number side, that covers … exactly".
- L5: highlight "3 the side"; each choice chip (already on screen) pulses as its value is said.
  Numbers: 3, 8, 9, 16, 17, 25.

### asked, 2 lines
Right panel "What we know".
- L1: row "Tile covers exactly ⇔ its side divides both sides". No numeric example.
- L2: row `largest tile = GCF(n, n + 6)`, then row `GCF(n, n + 6) = 3` with "exactly" underlined. Numbers: 6, 3.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice chips still visible, calm.

### sol1-gap (chapter "Solution 1: follow the gap"), 5 lines
Center: the rectangle, now split by a horizontal dashed line into a bottom **n × n square** (teal tint `#0cc281`, 20%) and
a top **strip** (purple tint `#7b61ff`, 20%). Draw it 380 wide; square 380 × 380, strip 380 × 180 (off-scale; only
labels `n`, `n`, `6`).
- L1: the split line draws, square and strip tint in; labels `n` (square side) and `6` (strip height). Numbers: 6.
- L2: a small ghost tile (no size label) steps (dot to dot, no smooth tween) up the `n + 6` side; brace on the strip with
  row `(n + 6) − n = 6`. Then row "tile side divides 6". Numbers: 6.
- L3: four tile chips appear in a row: `1`, `2`, `3`, `6` (sizes drawn proportional to each other, small), and the row
  "largest tile ∈ {1, 2, 3, 6}" — write it as "largest tile: 1, 2, 3 or 6" (no set symbol). Numbers: 6, 1, 2, 3.
- L4: the `3` chip glows ("a tile of 3"); rows `3 divides n` and `3 divides n + 6` (with "6 is a multiple of 3"). Numbers: 3, 6.
- L5: row `2 does not divide n` (n odd). The `6` chip flashes red with tag "n even → 6 fits, beats 3". Numbers: 2, 6, 3.

### sol1-check, 3 lines
Three small real rectangles drawn **to scale with each other** (unit 22 px), each tiled by its largest tile, appear one per line:
- L1: 6 × 12 rectangle (132 × 264 px) covered by **2** tiles of side 6, red tag "6 beats 3". Numbers: 6, 12, 2, 3.
- L2: 9 × 15 rectangle (198 × 330 px) covered by 15 tiles of side 3 (3 × 5 grid), with small red ✗ chips "2" and "6"
  ("don't fit along 9"), green tag "3 wins". Numbers: 9, 15, 2, 6, 3.
  (The 15 tiles are shown as a grid but the count 15 is NOT spoken or labelled.)
- L3: 3 × 9 rectangle (66 × 198 px) covered by **3** tiles of side 3, green tag. Numbers: 3, 9.

### sol1-list, 4 lines
- L1: row "n = odd multiple of 3" and an arrow chain "start 3, +6 each time". Numbers: 3, 6.
- L2: chips 3, 9, 15, 21, 27, 33, 39, 45 step in one per number on a number strip from 1 to 50 (no count shown).
  Numbers: 3, 9, 15, 21, 27, 33, 39, 45.
- L3: a ghost chip 51 ("next odd multiple") slides in past the "50" end mark and turns red/strikes out ("past 50"). Numbers: 51, 50.
- L4: a quick tick sweeps across the eight chips (no index numbers), then big **8** in green; the 8 chip (A) in the choice
  row turns green with a ✓. Chime at line end. Numbers: 8.

### sol2 (chapter "Solution 2: the pattern of six"), 7 lines
A two-row table, header `n` and `largest tile`.
- L1: empty table with columns n = 1 … 12 (headers fade in). Numbers: 1, 12.
- L2: tiles for n = 1–6 fill in: 1, 2, 3, 2, 1, 6 (the 3 cell in teal). Numbers: 1, 2, 3, 6 (and n values 1–6 shown).
- L3: n = 7–12 fill in: 1, 2, 3, 2, 1, 6; a bracket over each block of six with "repeats every 6". Numbers: 7, 12, 1, 2, 3, 6.
- L4: row "tile depends only on which of 1, 2, 3, 6 divide n" — keep it to "factors of 6 that divide n"; then
  `n → n + 6` arrow with "same tile". Numbers: 6.
- L5: a number strip 1–50 cut into 8 blocks of 6 (alternating light tints) up to 48, plus a stub "49, 50"; one teal "3"
  dot per block ("a 3 in exactly one spot"). Label "8 blocks" only after "eight full blocks" is said. Numbers: 6, 8, 48, 2.
- L6: stub cells 49 → tile 1, 50 → tile 2. Row `8 blocks → eight 3s`. Numbers: 49, 50, 1, 2, 8, 3.
- L7: card "Pick it when the range is long and a pattern repeats".

### traps (chapter "Common traps"), 7 lines
The choice row at top; each wrong chip turns red as its trap card opens.
- L1–L2 (16): number strip with all multiples of 3 to 48 marked; on L2 the even ones 6, 12, 18 get a 6-tile icon and red
  tag "6 fits". Numbers: L1 16, 3, 50, 48; L2 6, 12, 18, 3.
- L3 (25): odd numbers marked; 1, 5, 7 get a "1 × 1 tile" tag. Numbers: 25, 50, 1, 5, 7.
- L4–L5 (17): row "odd AND 3 does NOT divide n" → 17 (flip of the check); L5 tag "largest tile 1, not 3". Numbers: 17, 3, 1.
- L6–L7 (9): two rows: `50 ÷ 6 = 8 and a bit` (no decimal, no remainder digit), then "round up → 9";
  L7: the odd multiples strip with a 9th chip 51, red, "past 50". Numbers: 9, 50, 6, 8; L7 3, 51, 50.

### variant (chapter "Your turn: a gap of ten"), 2 lines
New rectangle (off-scale, 380 × 620), labels `n` and `n + 10`. Card: "n from 1 to 70. Largest square tile exactly 5?"
Numbers: 10, 1, 70, 5.

### try2 (pause, hold 5)
Variant card + `<Countdown seconds={5}>`. No answer, no choices.

### variant-answer (chapter "Gap of ten: the answer"), 6 lines
- L1: square + strip split, strip labelled 10; chips 1, 2, 5, 10. Numbers: 10, 1, 2, 5.
- L2: rows `5 divides n`, `2 does not divide n` → "n = odd multiple of 5". Numbers: 5, 2.
- L3: 15 × 25 rectangle tiled by tiles of side 5 (3 × 5 grid), red ✗ chip "10" on the 15 side. Numbers: 15, 25, 5, 10.
- L4: chips 5, 15, 25, 35, 45, 55, 65 step in; ghost 70 struck "even". Numbers: those, 70.
- L5: "That makes…" (no number).
- L6: big green **7**. Chime at line end.

### recap (chapter "Recap"), 3 lines
- L1: card "Common factor of two numbers → divides their difference" with the square + strip mini figure.
- L2: row "List the factors of the gap first".
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Try a gap of your own tonight, and see which tiles win. Cheers, puzzlers!" />`

## Thumbnail (`Thumb`, ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px, red accent on "Bigger"): **"Nothing Bigger Fits?"**. Figure: the generic off-scale
rectangle labelled `n` and `n + 6`, with two small teal square tiles (no size label) in the bottom-left corner,
stopping well short of the full width, and a dashed purple bigger tile with "?" hovering. No answer, no choices, no captions.

## Title + thumb options
1. **n by n+6: Largest Square Tile 3? | AMC 8 Number Theory** / "Nothing Bigger Fits?" ← picked
2. Six Longer Than Wide: When Does 3 Win? | AMC 8 GCF / "Largest Tile?"
3. When Is 3 the Biggest Tile? n × (n+6) | AMC 8 GCF / "Six Apart"
4. Tile an n × (n+6) Rectangle With 3s | AMC 8 Number Theory / "Only Threes?"
5. Jerome's Rectangles: Largest Tile Is 3? | AMC 8 GCF / "Gap of Six"
Picked 1 over 3: it carries the searched words "largest square tile" and the exact rectangle, and the thumb hook adds the
"exactly / nothing bigger" twist without repeating title words.
