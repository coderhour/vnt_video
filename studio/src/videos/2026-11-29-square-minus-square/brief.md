# Build brief: 2026-11-29-square-minus-square

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-663` (difficulty 5). Answer **75** (third
choice, index 2). Variant (whole numbers 1 to 50 as a² − b², b = 0 allowed) answer **37**.
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on; 24 lines have caption overrides in `captions` (a² − b², 50² − 49², and
"1"/"0" as digits). Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the
1920×1080 frame (y down). Stage above y ≈ 860.

**No bank figure.** Number theory: the visuals are a row of square numbers with gap arcs, a 1–100 grid (10 × 10) that
gets coloured AFTER the pause, factor rows and remainder chips. No lengths, so no off-scale concern. The squares row is
a list of chips (equal spacing), not a to-scale number line.

Bank prompt (verbatim on the question card): "How many of the whole numbers from \(1\) to \(100\) can be written as
\(a^2 - b^2\), where \(a\) and \(b\) are whole numbers? (\(b = 0\) is allowed.)"
Choices (in this order): 50, 73, 75, 76, 100.

Hook pattern: **real-world setup (a person) + question**: "Jonah subtracts square numbers. How many whole numbers up to
one hundred can he make?" No size claim, no failing number named, no method named, so no choice is ruled out.

## LETTER COLLISION (most important rule)
The puzzle's variables are a and b; choices are normally lettered A–E. The narration NEVER says "choice A/B/…".
- Choice row: five value chips **without letters** (no A–E labels anywhere).
- The reveal (sol1-never L7) highlights the **75** chip by value.
- In maths rows a and b are always the puzzle's numbers: italic, brand secondary `#7b61ff`.

## TTS notes
- "a squared minus b squared" appears only in question L3 and variant L2 (prompt read-outs). If `--check` hears "uh
  squared" / "bee", reword minimally (e.g. "the letter a squared") and list the change. No line starts with a bare a/b.
- "Zero is allowed for b." (question L4, variant L2): if "b" drops, use "for the letter b".
- Lists ("Two, six, ten, fourteen…", "one, three, five, seven…") must keep every number.

## Global rules
- **Full question card AND the choice row on screen by ~8 s**: bring both in on question L1 ("Hi, I'm Vantee.", ~5–6 s);
  L4 only highlights the chips as they're read.
- Never show 75, a ✓ on the 75 chip, "50 + 25", or the 2-more-than-a-multiple-of-4 pattern before sol1-never L7
  (except: "50 + 25 = 75 work for sure" row appears at sol1-skip L4, after the pause, as spoken; the 75 chip turns green
  only at sol1-never L7).
- **Pre-pause (intro, question, asked, try1): the 1–100 grid is flat** — all cells the same colour, no stripes, no
  shading every 4th cell, no crossed-out cells. Words "odd", "multiple of 4", "factor", "gap" do not appear before the pause.
  The only examples shown are 9 − 4 = 5 and 16 − 0 = 16.
- Never show the variant answer 37, "25 + 12" or "12 more" before variant-answer. The variant and try2 cards show only
  the variant question (no choices).
- Shown == said: the numbers listed per line are the new numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Write "−", "×", "=", "+". No "mod", no "≡".
- Answer reveals (sol1-never L7, variant-answer L5): chime at the END of the line; the reveal line is the number alone.
- Trap cards use error red `#ef4343`; working numbers / correct count success `#21c45d`.
- Colour code used from sol1 on: odd numbers = primary `#0cc281`, multiples of 4 = secondary `#7b61ff`,
  "two more than a multiple of 4" (2, 6, 10, …) = error red `#ef4343` (light fill + strike only after sol1-never L5).

## Shared visuals
- **Squares row**: chips `0 1 4 9 16 25 36 …` (≈ 120 px apart, y ≈ 300), each chip labelled with its square in big
  digits (small grey "0², 1², 2², …" under each). Gap arcs drawn above (neighbours) or below (skip one).
- **1–100 grid**: 10 × 10 cells (≈ 64 px), numbers inside at ≥ 28 px (the grid is a map; the big numbers are in the
  rows). Lives on the right half (x ≈ 1180–1840, y ≈ 160–820) from sol1-gaps on.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: big row `□² − □² = ?` (two purple square tiles with a "−" between) and the flat 1–100 grid, small, beside it,
with a "?" badge. A boy avatar/name chip "Jonah" is optional (no mascot). Numbers on screen: 100 (grid end), 1.

### question, 4 lines
- L1 ("Hi, I'm Vantee."): prompt card + choice chip row (no letters) slide in together. Card + choices fully on by ~8 s.
- L2: highlight "whole numbers from 1 to 100".
- L3: highlight `a² − b²` and "whole numbers".
- L4: highlight "(b = 0 is allowed.)", then each chip pulses as read: 50, 73, 75, 76, 100.

### asked, 2 lines
"What we're hunting for" panel.
- L1: row `9 − 4 = 5` (9 and 4 as purple square tiles labelled 3², 2²). Numbers: 9, 4, 5.
- L2: row `16 − 0 = 16` with tag "0 is a square (0²)". Numbers: 16, 0.
The flat grid may sit dimmed on the right; nothing marked on it.

### try1 (pause, hold 5)
PauseCard with the prompt card + choice chips. `<Countdown seconds={5}>`.

### sol1-gaps (chapter "Solution 1: gaps between squares"), 4 lines
- L1: squares row fills in chip by chip: 0, 1, 4, 9, 16, 25, then "…". Numbers: 0, 1, 4, 9, 16, 25.
- L2: arcs above neighbours with labels: `1 − 0 = 1`, `4 − 1 = 3`, `9 − 4 = 5`. Numbers: 1, 0, 4, 3, 9, 5.
- L3: arc labels read 1, 3, 5, 7, then "…"; tag "every odd number" (teal). Numbers: 1, 3, 5, 7.
- L4: grid appears (right); all 50 odd cells fill teal in a quick sweep. Row `99 = 50² − 49²`; counter "50 odd".
  Numbers: 50, 99, 49.

### sol1-skip, 4 lines
- L1: arcs below, skipping one chip: `4 − 0 = 4`, `9 − 1 = 8`, `16 − 4 = 12`. Numbers: 4, 0, 9, 1, 8, 16, 12.
- L2: labels 4, 8, 12 with "+4" hops between them; tag "every multiple of 4" (purple). Numbers: 4.
- L3: row `100 = 26² − 24²`; grid: cells 4, 8, …, 100 fill purple in a sweep; counter "25 multiples of 4 (4 to 100)".
  Numbers: 100, 26, 24, 25, 4.
- L4: row `50 + 25 = 75` with tag "work for sure" (no ✓ on the choice chip yet). Numbers: 50, 25, 75.

### sol1-never, 7 lines
- L1: remaining grid cells (2, 6, 10, 14, … 98) outline in red with a "?"; row `2, 6, 10, 14, …` and tag
  "2 more than a multiple of 4". Numbers: 2, 6, 10, 14, 2, 4.
- L2: row `a² − b² = (a − b) × (a + b)`, with "difference" under (a − b) and "sum" under (a + b). No numbers.
- L3: row `(a + b) − (a − b) = 2b` → tag "even gap" → "both odd, or both even". Numbers: 2.
- L4: two mini rows: `odd × odd = odd` and `(2 × □) × (2 × □) = 4 × □ × □` → "multiple of 4". Numbers: 2, 4.
- L5: red cells get a light strike; counter "25 can't be made". Numbers: 25 (and 2, 4 in the tag).
- L6: lead-in, grid summary only (teal 50 / purple 25 / red 25 legend). No new numbers.
- L7: big "75" (strong motion beat), the 75 chip in the choice row turns green with ✓. Chime at line end.

### sol2 (chapter "Solution 2: leftovers after dividing by four"), 7 lines
Two-column card: "even squares" | "odd squares".
- L1: header "square ÷ 4 → leftover?". Numbers: 4.
- L2: even column: `(2 × □)² = 4 × □²` → leftover chip "0". Numbers: 2, 4, 0 (the chip; voice says "nothing left over").
- L3: odd column: `9 = 8 + 1`, `25 = 24 + 1` → leftover chip "1". Numbers: 9, 8, 1, 25, 24.
- L4: summary row "every square: multiple of 4, or 1 more". Numbers: 4, 1.
- L5: 2×2 table of leftover subtractions: 0 − 0, 1 − 1 → "multiple of 4"; 1 − 0 → "1 more"; 0 − 1 → "1 less";
  a big red "never 2 more!" stamp. Numbers: 0, 1, 4, 2.
- L6: row `100 − 25 = 75` beside the grid's 25 red cells. Numbers: 25, 100, 75 (and 2, 4 in the tag).
- L7: "When to use it" pill: "rule numbers out fast; the gaps show the rest work". No numbers.

### traps (chapter "Common traps"), 8 lines
One red trap card per wrong choice, headed by its value; voiced card full opacity, others dimmed.
- L1–L2 (50): grid with only teal odd cells, tag "odd only". L2: the skip arc `9 − 1 = 8` and the purple
  multiples-of-4 cells appear, "forgotten!". Numbers L1: 50. L2: 4, 9, 1, 8.
- L3–L4 (73): L3 card "if 0 isn't allowed as the smaller square", value 73 (no `75 − 2` row: not said).
  L4: cells 1 and 4 go grey with "?" then green with rows `1 = 1 − 0`, `4 = 4 − 0`. Numbers L3: 73, 0. L4: 1, 4, 0.
- L5–L6 (76): L5 row "multiples of 4 from 0: 0, 4, 8, …, 100" with counter 26. L6 row `50 + 26 = 76`, then the 0 is
  struck: "0 is not between 1 and 100", strike the `50 + 26 = 76` row. Numbers L5: 76, 4, 0, 26. L6: 50, 26, 76, 0, 1, 100.
- L7 (100): row "all 100?", then row `2 = □² − □² ?` with a red ✗ and tag "no two squares are 2 apart". Numbers: 100, 2.
- L8 (6): factor pairs `1 × 6`, `2 × 3`, each pair tagged "odd + even" in red. Numbers: 6, 1, 2, 3.
(All these stories are checked in verify.py: with b ≥ 1 exactly {1, 4} are lost; 26 multiples of 4 in 0–100.)

### variant (chapter "Your turn: one to fifty"), 2 lines
Variant card: "How many whole numbers from 1 to 50 can be written as a² − b²? (b = 0 is allowed.)". L1 highlight
"1 to 50"; L2 highlight `a² − b²` and "b = 0". Numbers: 1, 50, 0. No grid colouring, no choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "One to fifty: the answer"), 5 lines
A 5 × 10 grid of 1–50 (same cell style).
- L1: odd cells fill teal; row "odd: 1 to 49 → 25". Numbers: 1, 49, 25.
- L2: cells 4, 8, …, 48 fill purple; row "multiples of 4: 4 to 48 → 12". Numbers: 4, 48, 12.
- L3: cells 2, 6, 50 (then the rest of the red cells) outline red and strike. Numbers: 2, 6, 50, 4.
- L4: row `25 + 12 = ?`. Numbers: 25, 12.
- L5: big "37" green badge (chime at line end). Numbers: 37.

### recap (chapter "Recap"), 3 lines
- L1: card "a − b and a + b: both odd, or both even". No numbers.
- L2: card "a² − b² is never 2 more than a multiple of 4. Every other whole number can be made." Numbers: 2, 4.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Have fun squaring off!" />`.
  Exact sign-off line: "Pick a number and test it: odd, or a multiple of four? Have fun squaring off!"

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Guess the Count!"**. Figure: big `□² − □²` (two purple square tiles) above a
flat 1–100 grid (no colouring, no crossed cells). Never 75, no choice row, no odd/multiple-of-4 pattern.

## Title + thumb pairs
1. `a² − b² From 1 to 100: How Many Work? | AMC 8 Number Theory` (59) + "Guess the Count!"  **← picked**
2. `Square Minus Square: Which Numbers Work? | AMC 8 Number Theory` (62, too long) + "Up to 100?"
3. `Which of 1–100 Are a² − b²? | AMC 8 Number Theory` (49) + "Guess How Many!"
4. `Square Minus Square, 1 to 100: How Many? | AMC 8 Number Theory` (62, too long) + "a² − b² = ?"
5. `1 to 100 as a Square Minus a Square? | AMC 8 Number Theory` (58) + "How Many Hit?"
Why 1 beat 5: "a² − b²" is exactly what a searcher types for a difference-of-squares problem and reads in ~40 chars on
mobile; 5 is wordier and its hook doesn't ask for a count.
Query test: "AMC 8 difference of squares problem" (title a² − b² + description line 3 "difference of two squares"),
"numbers written as a difference of two squares 1 to 100" (line 1 + title).

## meta.json (videos/2026-11-29-square-minus-square/meta.json)
Written. Builder adds the chapter lines (from tts.py) after the kid lines, then "Sound effects: Freesound (CC0)." if SFX are used.
