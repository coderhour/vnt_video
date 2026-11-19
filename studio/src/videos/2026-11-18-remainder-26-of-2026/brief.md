# Build brief: 2026-11-18-remainder-26-of-2026

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-009` (difficulty 5). Answer **11, choice C**
(n = 40, 50, 80, 100, 125, 200, 250, 400, 500, 1000, 2000). Variant (520 pencils, equal boxes, 20 left over) answer **6**
(25, 50, 100, 125, 250, 500). `narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning
(reword only for TTS, and list every reworded line). `caption_digits` is on. Line numbers below are 1-based within each
scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.
No bank figure: number theory, so the visuals are a sticker/bag picture, an equation row, a pair list and a 4×5 divisor grid.

Bank prompt (verbatim on the question card): "For how many positive whole numbers n does 2026 leave a remainder of 26
when divided by n?" Choices (letters fixed): A 9, B 10, C 11, D 12, E 20.

Hook pattern: **real-world setup** (stickers packed into equal bags; the leftover pile is the remainder, and "the
leftovers can't fill another bag" is the kid reason for n > 26).

## Global rules
- Never show "11" as a count, a C badge, or a ✓ on choice C before `sol1-pairs` L8. In sol1-pairs the survivors may
  glow as they are kept, but no running counter may pass through 9, 10, 11 before L7–L8 (L7 shows "9", L8 shows "+ 2 = 11").
- Never show the variant's answer 6 or the list 25, 50, 100, 125, 250, 500 before `variant-answer` L6. The variant card
  shows only the question (520 pencils, equal boxes, 20 left over). No variant hint anywhere in traps.
- Pictures before the pause (intro, question, asked) must NOT show a specific bag size or a bag count (no "how many in each
  bag" readout): bags are drawn as generic, unlabelled bags, and the leftover pile is labelled "26 left over" only.
- No "mod", no "!", no "d(n)", no "|" for divides. Write "divides" / "divisor" in words. Powers like `2^4` only as a small grey
  tag; the big row follows the voice ("four twos" → four blue 2-tiles).
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, `\times` not `·`, longest row ends before x ≈ 1880. One idea per row.
- Shown == said: the "Numbers" listed per line are the full set of NEW numbers that line must show.
- Every strike-through strikes the whole item (a crossed-out divisor chip, or a whole pair row), never half an equation.
- Answer reveals (sol1-pairs L8, sol2-grid L8 "eleven again", variant-answer L6): chime at the END of the line.

## Colors (one meaning each, whole video)
- Amber stickers / bags: the story picture. Leftover pile always in violet `#7b61ff` ("26 left over").
- Prime tiles: 2 = blue, 5 = pink.
- Green `#0cc281` / success `#21c45d`: divisors that work (bigger than the remainder), ✓.
- Red `#ef4343`: traps, too-small divisors (shaded cells), ✗.

## Figure B (bags)
A row of 6–8 generic amber bags (drawn identical, no numbers on them, "…" after the last to mean "many bags") plus a
violet pile of small sticker dots to the right with the label "26 left over". Total label above: "2026 stickers".

## Figure P (pair list)
Ten rows, two columns ("small" | "big"), each row `a \times b = 2000` with only a and b big (52 px) and the "= 2000" small grey:
(1, 2000) (2, 1000) (4, 500) (5, 400) (8, 250) (10, 200) (16, 125) (20, 100) (25, 80) (40, 50).
Rows y ≈ 170–800 (~63 px each); if it doesn't fit at 52 px, use two blocks side by side (rows 1–5 | rows 6–10).

## Figure G (divisor grid)
Header row (blue, across): 1, 2, 4, 8, 16. Header column (pink, down): 1, 5, 25, 125. Cells = column × row:
```
        1     2     4     8     16
  1     1     2     4     8     16
  5     5     10    20    40    80
 25     25    50    100   200   400
125     125   250   500   1000  2000
```
Cells ~150×110 px, numbers 52 px, grid centered around x ≈ 700–1500, y ≈ 250–800. Small cells (≤ 26) get red shading,
big ones green outline. Variant grid: same style, 3 columns (1, 2, 4) × 4 rows (1, 5, 25, 125):
```
        1     2     4
  1     1     2     4
  5     5     10    20
 25     25    50    100
125     125   250   500
```

## Scenes

**intro** (chapter "The question", 1 line, hold 0.3): Figure B on screen from frame 0.
- L1 "2026 stickers" label, bags fill in (stickers drop into bags), then the violet pile + "26 left over". Numbers: 2026, 26.

**question** (same chapter): full question card + choice chips up at scene start (≈ 5 s). Figure B shrinks to a corner.
- L1 "Hi, I'm Vantee." nothing new.
- L2 small "AMC 8-style" pill on the card.
- L3 Mark-sweep "2026", "remainder of 26", "divided by n". Numbers: 2026, 26.
- L4 choice chips pulse as read (A 9, B 10, C 11, D 12, E 20).

**asked** (card shrinks to a top strip with the choices; Figure B back, bigger)
- L1 tag "n = bag size" on one bag (no number in it); the violet pile gets "26 left: can't fill another bag". Numbers: 26.
- L2 goal chip: "Count every bag size n that leaves exactly 26". Numbers: 26.

**try1** (pause, hold 5): PauseCard, question + choices visible, `<Countdown seconds={5}>`.

**sol1-packed** (chapter "Solution 1: pair up the divisors")
- L1 the violet pile slides out of Figure B to the side, labelled "26 set aside". Numbers: 26.
- L2 row `2026 - 26 = 2000`; the bags get "2000 in full bags". Numbers: 2026, 26, 2000.
- L3 row "bag size divides 2000" → chip "divisor of 2000". Numbers: 2000.
- L4 example: bag size chip "10"; the 26 pile regroups into two bags of 10 (dots move into two outlined bags of 10) with 6 dots
  left, row `26 = 10 + 10 + 6`. Numbers: 10, 26, 2, 6. (Show "2 more bags" next to the two new bags.)
- L5 rule card: "bag size > 26" (violet border, keep small top-right through sol1-pairs and sol2-grid). Numbers: 26.

**sol1-pairs** (Figure P)
- L1 header "pairs that multiply to 2000". Numbers: 2000.
- L2 rows 1–4 draw in as read: (1, 2000), (2, 1000), (4, 500), (5, 400). Numbers: 1, 2000, 2, 1000, 4, 500, 5, 400.
- L3 rows 5–7: (8, 250), (10, 200), (16, 125). Numbers: 8, 250, 10, 200, 16, 125.
- L4 rows 8–10: (20, 100), (25, 80), (40, 50). Numbers: 20, 100, 25, 80, 40, 50.
- L5 a ghost row "(50, 40)" appears faded under row 10 with a "repeat" tag, then fades; chip "10 pairs → 20 divisors". Numbers: 10, 20.
- L6 a "> 26" filter tag appears; the small column of rows 1–9 turns red one by one
  and each small number gets crossed out (just that chip). Tag on that column: "25 or less". Numbers: 26, 9, 25.
- L7 the big partners of rows 1–9 glow green, counter "9"; then row 10's 40 and 50 both glow green, tag "both > 26". Numbers: 9, 40, 50.
- L8 row `9 + 2 = 11`; C chip lights green; Answer badge "11 — C". Chime at line END. Numbers: 9, 2, 11.

**sol2-grid** (chapter "Solution 2: the divisor grid")
- L1 row `2000 = 16 \times 125`, then tiles: four blue 2s under 16, three pink 5s under 125; chips "four 2s", "three 5s".
  Small grey `2^4 \times 5^3`. Numbers: 2000, 16, 125, 4, 3.
- L2 chips "0 to 4 twos", "0 to 3 fives" (tiles light up as "what's there"). Numbers: 0, 4, 3.
- L3 Figure G header row appears left to right: 1, 2, 4, 8, 16 (blue). Numbers: 1, 2, 4, 8, 16.
- L4 header column top to bottom: 1, 5, 25, 125 (pink). Numbers: 1, 5, 25, 125.
- L5 cells fill row by row (one at a time, quick); chip `5 \times 4 = 20` "divisors". Numbers: 5, 4, 20.
- L6 top row cells 1, 2, 4, 8, 16 shade red; tag "≤ 26"; row chip "5". Numbers: 26, 5.
- L7 second row: 5, 10, 20 shade red (40, 80 stay); third row: 25 shades red (50, 100, 200, 400 stay); row chips "3", "1".
  Numbers: 5, 10, 20, 25.
- L8 row `5 + 3 + 1 = 9`, then `20 - 9 = 11`; the 11 green cells pulse. Chime at line END. Numbers: 5, 3, 1, 9, 20, 11.
- L9 small tag "two primes → grid". No new numbers.

**traps** (chapter "Common traps"): one red trap card per line (choice chip + story) with its supporting row.
- L1 chip A "9": the 9 red small cells of Figure G (mini) / chips 1, 2, 4, 5, 8, 10, 16, 20, 25, with "these fail". Numbers: 9.
- L2 chip B "10": the 11 green chips with 2000 crossed out red → count 10; then 2000 restored green with row
  `2026 = 1 \times 2000 + 26` (one big bag + violet 26 pile) and ✓. Numbers: 10, 2000, 26. (Strike the chip 2000 only; the row
  appears after it is restored.)
- L3 chip D "12": the green chips plus 25 added in red → count 12. Numbers: 12, 25.
- L4 row `81 \times 25 = 2025`, then `2026 - 2025 = 1`: "just 1 left", ✗ on 25. Numbers: 81, 25, 2025, 2026, 1.
- L5 chip E "20": all 20 cells of mini Figure G lit. Numbers: 20, 2000.
- L6 no equation row (202 is never said): bag "10" with the 26 pile → "6 left, not 26" ✗
  (reuse the sol1-packed L4 picture). Numbers: 10, 6, 26.
- L7 habit card: "1. Subtract the remainder.  2. Keep divisors bigger than it." No new numbers.

**variant** (chapter "Your turn: pencil boxes")
- L1 card: "520 pencils → equal boxes, 20 left over" with a small box picture (generic boxes, violet "20 left over" pile).
  Numbers: 520, 20.
- L2 question: "How many box sizes could there be?" No new numbers.

**try2** (pause, hold 5): PauseCard with the variant card visible, `<Countdown seconds={5}>`.

**variant-answer** (chapter "Pencil boxes: the answer")
- L1 row `520 - 20 = 500`. Numbers: 20, 520, 500.
- L2 row `500 = 4 \times 125`; tiles two blue 2s, three pink 5s; chips "two 2s", "three 5s". Numbers: 500, 4, 125, 2, 3.
- L3 variant Figure G: header 1, 2, 4 across; 1, 5, 25, 125 down; cells fill; chip `3 \times 4 = 12` "divisors". Numbers: 1, 2, 4, 5, 25, 125, 3, 4, 12.
- L4 cells 1, 2, 4, 5, 10, 20 shade red, tag "≤ 20", chip "6 small". Numbers: 20, 1, 2, 4, 5, 10, 6.
- L5 the 20 cell gets an extra note: "20 pencils = 1 more box of 20" (one extra box drawn from the violet pile). Numbers: 20.
- L6 row `12 - 6 = 6`; the six green cells 25, 50, 100, 125, 250, 500 pulse; Answer badge "6". Chime at line END.
  Numbers: 12, 6, 6, 25, 50, 100, 125, 250, 500.

**recap** (chapter "Recap")
- L1 two-step card, step 1: "Subtract the remainder: what's left splits evenly". No numbers on screen
  (the voice says none).
- L2 step 2: "Count divisors bigger than the remainder (leftovers can't fill another group)". No new numbers.
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Check your leftovers!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame, 1280×720)
- Chip "AMC 8 Practice".
- Hook (96 px): "26 Left Over?" with "26" in violet (or red).
- Figure: Figure B big: generic amber bags + the violet sticker pile tagged "26", and a big "2026" label; a "? per bag" tag.
  Never show 11, a divisor list, the grid, or a C.

## meta.json text (step 7)
- title (67 chars): `2026 Stickers, 26 Left Over: Which Bag Sizes? | AMC 8 Number Theory`
- description:
  ```
  2026 stickers go into equal bags and exactly 26 are left over. How many bag sizes could work?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on remainders and counting divisors, solved with divisor pairs and a divisor grid. (Level 5 of 5)
  Two kid-friendly ways to list every divisor without missing one.
  Plus every trap and a pencil-box variant to try yourself.

  <chapter lines from tts.py>
  ```
- pinned_comment: `For how many positive whole numbers n does 2026 leave a remainder of 26 when divided by n? A) 9  B) 10  C) 11  D) 12  E) 20. Comment your answer before you watch the solution!`
