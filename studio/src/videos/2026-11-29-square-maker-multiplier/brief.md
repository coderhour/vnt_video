# Build brief: 2026-11-29-square-maker-multiplier

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-282` (difficulty 5). Answer **61** (choice C,
index 2). Variant (same rule, k from 1 to 50) answer **31**.
`narration.json` (50 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, with `captions` overrides for lines where a lone "one" must be a digit or
k × m appears. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No figure.** The bank has no SVG. Visuals: an equation tile `k × m = perfect square`, a 10×10 number grid 1–100 used as
the sieve, equation rows and trap cards. Nothing is drawn to scale, so there is no off-scale concern.

Bank prompt (verbatim on the question card): "For each positive integer \(k\), let \(m\) be the smallest positive integer
such that \(km\) is a perfect square. For how many values of \(k\) from 1 to 100 is \(m = k\)?"
Choices (A–E, in this order): 39, 58, 61, 63, 66.

Hook pattern: **real-world setup** (one line of story: Ruby's square maker), no size claim, no method named, no choice
ruled out. Trap-first was avoided on purpose: the two tempting traps (58, 63) sit right next to the answer.

## Packaging timing (hard)
- Intro (1 line, ≈ 5 s): the equation tile from frame 0.
- The full question card AND the five-choice row must be on screen by ~8 s: bring both in at question L1 ("Hi, I'm
  Vantee."), not when the voice reads them. Later lines only highlight parts of the card.

## TTS notes
- k and m are always given nouns ("call it k", "the multiplier m"); no line starts with a bare letter. If `--check` hears
  "okay"/"Kay" for k or "em"/"them" for m, reword minimally (e.g. "the number k") and list the change.
- "Choice A, thirty-nine, …": if "A" drops, keep "Choice A" and add nothing else.
- Lists of numbers ("twenty-five, fifty, seventy-five and one hundred") must keep every number.

## Global rules
- Never show 61, a ✓ on the 61 chip, "39 crossed out", the green total, or "100 − 39" before sol1-sieve L7/L8. The 61
  appears only at sol1-sieve L9 (chime at line end).
- Before the pause (intro, question, asked, try1): no 4 / 9 / 25 / 49 list, no "square factor", no crossed-out grid, no
  36/72/100 overlap, no "+2 +1". The asked scene may show 12 × 3 = 36, 6 × 6 = 36 and 1 × 1 = 1 only.
- The add-back (`+ 2 + 1`) and the overlaps 36, 72, 100 appear only in sol2 L3–L4 (sieve: 36/72 are mentioned as
  "already crossed out" in sol1-sieve L3, 100 in L5; that's fine there).
- Never show the variant's answer 31 or its counts 12 / 5 / 2 / 1 / +1 before variant-answer. The variant and try2 cards
  show only the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Write ×, −, +, =; no "mod", no Σ, no "μ".
- Answer reveals (sol1-sieve L9, sol2 L7, variant-answer L4): chime at the END of the line. sol1-sieve L9 is the strong
  motion beat; sol2 L7 is a smaller echo (the 61 chip pulses, no second confetti).
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`.
- Grid colors: crossed by 4 = red-ish strike/grey fill; by 9 (new) = purple `#7b61ff` tint; by 25 (new) = amber; by 49
  (new) = teal-blue. Survivors stay white with dark text, turning green `#21c45d` outline at the reveal.

## Shared visual: the equation tile
`k × m = ■²` (a square glyph meaning "a perfect square"): `k` in dark text on a light grey tile, `m` in `#7b61ff` on a
pale purple tile labelled "multiplier" underneath, `= perfect square` on the right. ~120 px tiles. Reused small (scale 0.6,
top of stage) in asked and sol1-why.

## Shared visual: the 1–100 grid
10 columns × 10 rows, cells ~66 × 66 px, numbers 28–32 px (the only place small numbers are allowed: they are the grid
labels, not spoken values), left half of stage (x ≈ 140–800, y ≈ 160–820). Right half: equation rows / tally.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the equation tile big, center. The `m` tile has a "?" that shimmers. On "Sometimes the multiplier is the number
itself!" the `m` tile morphs to read "k" (`k × k`) with a small sparkle, then back to "?". Numbers on screen: none.

### question, 5 lines
- L1: the tile slides up to y ≈ 140 (scale 0.6); the full prompt card (KaTeX) appears under it AND the choice row
  `(A) 39 (B) 58 (C) 61 (D) 63 (E) 66` at the bottom of the stage, all by ~8 s.
- L2: highlight "For each positive integer k" in the prompt.
- L3: highlight "smallest positive integer such that km is a perfect square"; the tile's `m` gets the label "smallest".
- L4: highlight "from 1 to 100" and "m = k".
- L5: the choice chips pulse one by one as each value is said (39, 58, 61, 63, 66).

### asked, 3 lines
Right panel "Let's test", rows build as said; the small tile at top.
- L1: row `12 × 3 = 36 ✓` (green) and badge "m = 3". No ×1/×2 tries (unsaid numbers). Numbers: 12, 3, 36.
- L2: row `6 × 6 = 36 ✓`, a small grey strip "6 × 1 … 6 × 5: no square" (no other numbers), badge "m = 6 = k" in green
  with a ✓ "counts!". Numbers: 6, 36.
- L3: row `1 × 1 = 1 ✓` badge "m = 1 = k". Then a pill "Find every k like 6". Numbers: 1, 6.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice row still visible, calm.

### sol1-why (chapter "Solution 1: cross out the square factors"), 7 lines
Factor rows, center-right. Use small coloured blocks for primes if you like (2 = teal, 3 = purple).
- L1: `12 = 4 × 3`, the 4 boxed green with tag "already a square". Numbers: 12, 3, 4.
- L2: under it `3 × 3 = 9`, the leftover 3 gets a partner 3 (the multiplier block, purple). Numbers: 3, 9.
- L3: `4 × 9 = 36` (both squares, green). Then a new row for six: `6 = 2 × 3`, tag "no square inside". Numbers: 4, 9, 36,
  6, 2, 3.
- L4: the 2 and 3 blocks each get an unpaired outline; the multiplier tile fills with a 2 and a 3 → `m = 2 × 3 = 6`.
  Numbers: 2, 3, 6.
- L5: rule card (green border): "m = k exactly when no square bigger than 1 divides k". Numbers: 1.
- L6: four square chips appear one by one: `4 = 2²`, `9 = 3²`, `25 = 5²`, `49 = 7²`; then a grey chip `11² = 121 > 100`
  struck (it's a true fact; strike only the chip as "too big", or tag it "too big" without a strike). Numbers: 4, 9, 25,
  49, 11, 121.
- L7: chips `16` and `36` appear, each with an arrow to the `4` chip and the note "4 divides it too". Numbers: 16, 36, 4.

### sol1-sieve, 9 lines
The 1–100 grid on the left; a running tally on the right.
- L1: the grid appears (cells step in by row, fast). Header "Cross out multiples of 4". Numbers: 1, 100, 4.
- L2: the 25 multiples of 4 get struck, sweeping in order (4, 8, …, 100). Tally row `100 ÷ 4 = 25`. Numbers: 100, 4, 25.
- L3: the 11 multiples of 9 pulse; 36 and 72 flash (already struck). Tally: `multiples of 9: 11`. Numbers: 9, 11, 36, 72.
- L4: the 9 new ones (9, 18, 27, 45, 54, 63, 81, 90, 99) get the purple strike. Tally `+ 9 new`. Numbers: 9.
- L5: 25, 50, 75, 100 pulse; 100 flashes (already struck); 25, 50, 75 get the amber strike. Tally `+ 3 new`.
  Numbers: 25, 50, 75, 100, 3.
- L6: 49 and 98 get the teal-blue strike. Tally `+ 2 new`. Numbers: 49, 98, 2.
- L7: tally total `25 + 9 + 3 + 2 = 39` and a red "crossed out" label. Numbers: 25, 9, 3, 2, 39.
- L8: row `100 − 39 = ?` (the result hidden). Numbers: 100, 39.
- L9: `= 61`; the 61 survivors get green outlines in one sweep, the (C) 61 chip turns green with a ✓. Chime at line end.
  Numbers: 61.

### sol2 (chapter "Solution 2: subtract, then add back"), 8 lines
No grid; one long KaTeX row that builds, plus overlap chips.
- L1: `100` and a header "subtract each square's multiples". Numbers: 100.
- L2: `100 − 25 − 11 − 4 − 2`, each term with a small label under it (4, 9, 25, 49) appearing as said. Numbers: 25, 4,
  11, 9, 25, 2, 49.
- L3: chips `36`, `72` with tag "multiple of 4 and 9: subtracted twice". Numbers: 36, 72, 4, 9.
- L4: chip `100` with tag "multiple of 4 and 25"; then the row grows `+ 2 + 1` (green). Say-show: "those three" = the three
  chips; numbers: 100, 4, 25, 3 (show a small "3 numbers" bracket over the chips).
- L5: grey chip `9 × 25 > 100` with tag "no more overlaps" (no 225, no other pairs: unsaid). Numbers: 9, 25, 100.
- L6: the full row `100 − 25 − 11 − 4 − 2 + 2 + 1` highlighted term by term. Numbers: 100, 25, 11, 4, 2, 2, 1.
- L7: `= 61` (green), the 61 chip pulses. Chime at line end. Numbers: 61.
- L8: "When to use it" pill: "the list is too long to cross out by hand". No numbers.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by its choice letter + value. Voiced card full opacity, others dimmed.
- L1 (A, 39): card "39 = the crossed-out ones (WITH a square factor)" + a mini grid with the struck cells in red; on
  "Flip it!" a flip arrow turns the view to the green survivor cells (no numbers). Numbers: 39.
- L2 (B, 58): row `100 − 25 − 11 − 4 − 2 = 58` with a red tag "no add-back". Numbers: 58 (the row's terms were said in sol2;
  dim them, highlight 58).
- L3: chips 36, 72, 100 each with "−2×" (taken away twice). Numbers: 36, 72, 100.
- L4 (D, 63): row `100 − 25 − 11 − 4 + 2 + 1 = 63` with the `− 2` (for 49) shown as a ghost gap, tag "forgot 49"; then
  chips 49, 98 slide out of the grid "slip through". Numbers: 63, 49, 98.
- L5 (E, 66): row `100 − 25 − 11 + 2 = 66`, tag "only 4 and 9". Numbers: 66, 4, 9, 100, 25, 11, 2.
- L6: chips 25, 50, 75, 49, 98 slide out "sneak through". Numbers: 25, 50, 75, 49, 98.

### variant (chapter "Your turn: one to fifty"), 2 lines
Variant card: the equation tile + "k from 1 to 50: how many have m = k?". L1 highlights "1 to 50"; L2 shows "m = k ?".
Numbers: 1, 50. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "One to fifty: the answer"), 4 lines
- L1: square chips 4, 9, 25, 49; rows `50 ÷ 4 → 12`, `50 ÷ 9 → 5` (whole multiples). Numbers: 4, 9, 25, 49, 12, 5.
- L2: rows `25 → 2`, `49 → 1`; chip `36` "subtracted twice → + 1". Numbers: 2, 25, 1, 49, 36.
- L3: row `50 − 12 − 5 − 2 − 1 + 1 = ?`. Numbers: 50, 12, 5, 2, 1, 1.
- L4: `= 31` and a green "31 values" badge (chime at line end). Numbers: 31.

### recap (chapter "Recap"), 3 lines
- L1: card "m = k exactly when no square bigger than 1 divides k". Numbers: 1.
- L2: card "Subtract each square's multiples → add back the overlaps" (text only).
- L3: `<SignOff start={at(scene, 2, 0.1)} text="See what's left. Enjoy!" />` (spoken line stays as written).

## Title / thumb candidates (≤ 60 chars)
1. `Make a Perfect Square: When Is m = k? | AMC 8 Number Theory` (59) + thumb **"Its Own Multiplier?"**  ← picked
2. `Ruby's Square Maker: When Is m = k? | AMC 8 Number Theory` (57) + thumb "Times Itself?"
3. `1 to 100: When Does k Square Itself? | AMC 8 Number Theory` (58) + thumb "Smallest Multiplier?"
4. `Perfect Square Multiplier: When Is m = k? | AMC 8 Number Theory` (63, too long)
5. `k × m Is a Perfect Square. When Is m = k? | AMC 8 Number Theory` (63, too long)
Why 1 beat 2: "perfect square" is what a parent searches; "Ruby's Square Maker" reads well but no one types it.
Query test: "AMC 8 perfect square problem", "smallest multiplier perfect square", "square-free numbers 1 to 100" → title
has "Perfect Square", description line 1 has "smallest … perfect square", line 3 "square-free" and "1 to 100".

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Its Own Multiplier?"**. Figure: the equation tile `k × ? = ■²` big, with the "?"
tile glowing purple and a faint 1–100 grid behind it (no struck cells). Never 61, no choice row, no 4/9/25/49 list.

## meta.json (videos/2026-11-29-square-maker-multiplier/meta.json)
Written. Append the chapter lines from `tts.py` to the description, then the "Sound effects: Freesound (CC0)." line,
as in the example (`\n\n<chapters>\n\nSound effects: Freesound (CC0).`).
