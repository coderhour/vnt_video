# Build brief: 2026-12-14-flip-still-by-four

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-305` (difficulty 5). Answer **3** (choice B, index 1):
the numbers 276, 672, 636. Variant (digit sum 13) answer **4**: 292, 256, 652, 616.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-11-19-reverse-multiples-4`** (number and its reverse both multiples of 4, no digit sum; it used a list of
two-digit endings sorted in rows by tens digit and an odd/even-middle split). Keep visuals different: NO table/rows of
endings here. Our visuals are digit tiles with parity chips (E/O), a 2×2 grid of end pairs, and a middle-digit ladder.

**No figure.** The bank has no SVG. Nothing is drawn to scale, so there is no off-scale concern.

Bank prompt (verbatim on the question card): "A three-digit number has digits that add up to \(15\). Both the number and
the number made by reversing its digits are divisible by \(4\). How many such numbers are there?"
Choices (in this order, lettered A–E): 2, 3, 4, 5, 6. No letters are used for digits (narration says "first / middle /
last digit"), so choice letters are safe. Label the three digit tiles "first", "middle", "last" (small grey text, 36 px) if needed.

Hook pattern: **surprise** (a true, checkable fact with Yael). Trap-first was assigned but NOT used: the bank's tempting
trap (2) sits next to the answer (3). 236 is not a solution (digit sum 11), so the hook leaks nothing.

## Global rules
- Never show 3 as a count, a ✓ on the 3 chip, or the full list {276, 672, 636} together with a total before sol1-pairs L8.
  276, 672, 636 appear one by one on sol1-pairs L3–L5 (that is fine, but no counter/tally "= 3" until L8).
- Before the pause (intro, question, asked, try1): never show "odd", "even", "2 or 6", 70/72/76, or any of 276, 672, 636.
- Never show the variant's answer 4 or its four numbers before variant-answer L3/L4 (numbers on L3, the "4" only on L4).
  variant and try2 cards show only the variant question (digit sum 13), no choices.
- Shown == said: the numbers listed per line are the new numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880, one idea per row. No `\tfrac`. No "mod", no "≡".
  Never chain equations (write `15 − 2 − 2 = 11` as its own row, then a separate "not a digit" tag).
- Answer reveals (sol1-pairs L8, variant-answer L4): chime at the END of the line; strong motion beat on the 3 chip.
- Trap cards red `#ef4343`; correct count / passing numbers green `#21c45d`; parity chips: EVEN in `#0cc281`, ODD in `#7b61ff`.
- Full question card AND the choice row must be on screen by ~8 s (by question L2 at the latest; see below).

## Shared visual: the flip pair
Two rows of three big digit tiles (~130 px each): top row = the number, bottom row = its flip, with a curved "flip" arrow
between them (the tiles swap ends: first ↔ last, middle stays). Under each row, a bracket marks the LAST TWO tiles
("ending"). Reuse it scaled ~0.6 at the top of solution scenes.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the flip pair showing `2 3 6` on top. On "into six hundred thirty-two" the tiles animate the flip to `6 3 2`
(end tiles swap with a small arc, middle 3 stays). On "Both divide by four!": a green "÷ 4 ✓" chip beside each row.
Numbers on screen: 236, 632, 4.

### question, 4 lines
L1 ("Hi, I'm Vantee."): the flip pair shrinks to the top-right; the FULL prompt card and the choice row (A 2, B 3, C 4,
D 5, E 6) appear together right away (≈ 6 s), so both are up by 8 s.
- L2: highlight "digits that add up to 15".
- L3: highlight "the number made by reversing its digits" and "divisible by 4".
- L4: pulse each choice chip as it's said.

### asked, 2 lines
Right panel "What we need" with two check rows:
- L1: row 1 "digit sum = 15", row 2 "÷ 4 forwards AND flipped". Numbers: 15, 4.
- L2: the 236/632 pair again: the flip row gets a green ✓, then a digit-sum row `2 + 3 + 6 = 11` in red with tag
  "not 15" (no strike; the sum is true). Numbers: 236, 11, 15.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice row still visible, calm.

### sol1-test (chapter "Solution 1: odd or even digits"), 2 lines
- L1: row `100 = 4 × 25` then a tag "only the last two digits matter". Numbers: 100, 4, 25.
- L2: the flip pair with blank tiles labelled first / middle / last. Bracket the last two tiles of the top row
  ("middle, last"), then the last two tiles of the flip row ("middle, first"). Make the middle tile glow in BOTH
  brackets: it is shared. No numbers.

### sol1-parity, 3 lines
- L1: an EVEN chip drops onto the last tile, then an EVEN chip onto the first tile (in both rows, as they're the same
  digits). Row: "multiple of 4 → even".
- L2: row `even + even = even` under the end tiles.
- L3: row `15 = even + middle`; the middle tile gets an ODD chip (purple) with a pop. Numbers: 15.

### sol1-rule, 4 lines
Small number line or bead strip from 68 to 80 with multiples of 4 marked as dots (68, 72, 76, 80). Do NOT build a table of
endings (near-twin uses one).
- L1: row `70 = 4 × 17 + 2` (split into `4 × 17 = 68` and `68 + 2 = 70` if you prefer; never chain). 70 sits 2 past the
  68 dot. Numbers: 7, 70, 4, 17, 2.
- L2: the dots 72 and 76 light up green with labels. Numbers: 72, 76.
- L3: a rule card: "odd tens digit → ones digit 2 or 6", with 0, 4, 8 shown struck in red as small chips. Numbers: 2, 6, 0, 4, 8.
- L4: on the flip pair (top), the first and last tiles both show a "2 / 6" choice chip. Numbers: 2, 6.

### sol1-pairs, 8 lines
A 2×2 grid: rows = first digit (2, 6), columns = last digit (2, 6). Each cell fills on its line, with the row
`middle = 15 − first − last` above the grid.
- L1: empty grid + the middle formula. Numbers: 4 (count of pairs), 15.
- L2: cell (2,2): `15 − 2 − 2 = 11`, cell goes red with tag "not a digit". Numbers: 2, 11.
- L3: cell (2,6): `15 − 2 − 6 = 7` → green number tile `276`. Numbers: 2, 6, 7, 276.
- L4: cell (6,2): middle 7 → `672`, with a small flip arrow linking it to 276. Numbers: 6, 2, 7, 672.
- L5: cell (6,6): `15 − 6 − 6 = 3` → `636`. Numbers: 6, 3, 636.
- L6: under the three green tiles, their endings 76, 72, 36 each get a "÷ 4 ✓" chip. Numbers: 76, 72, 36, 4.
- L7: the three green tiles gather into a row. No count shown.
- L8: big "3", the B chip (value 3) turns green with ✓ (strong motion beat). Chime at line end. Numbers: 3.

### sol2 (chapter "Solution 2: start from the middle"), 6 lines
A vertical ladder of middle digits 1, 3, 5, 7, 9 (left), with a column "ends add to" (right).
- L1: ladder appears: 1, 3, 5, 7, 9 with ODD chips. Numbers: 1, 3, 5, 7, 9.
- L2: right column fills: 14, 12, 10, 8, 6 (`15 − middle`). Numbers: 15, 14, 12, 10, 8, 6.
- L3: a side box "2 or 6 + 2 or 6 → 4, 8, 12" (show `2 + 2 = 4`, `2 + 6 = 8`, `6 + 6 = 12` as three short rows).
  Numbers: 2, 6, 4, 8, 12.
- L4: rows 8 (middle 7) and 12 (middle 3) light green; 14, 10, 6 fade grey. Tags: "8 = 2 + 6 or 6 + 2", "12 = 6 + 6". Numbers: 8, 2, 6, 12.
- L5: middle 7 → 276, 672; middle 3 → 636; total "3". Numbers: 7, 2, 3, 1 (as counts "×2", "×1"), 3.
- L6: a "when to pick it" card: "fixed sum → start from the digit you know best". No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per choice, each with its working:
- L1–L2: card "A: 2": 636 with its flip arrow pointing back at itself; red strike over 636 → then on L2 the strike lifts and
  636 turns green: "a number can flip into itself". Numbers: 2, 636.
- L3–L4: card "C: 4": the 2×2 grid with all four cells green-tinted, then the (2,2) cell turns red: `15 − 2 − 2 = 11`,
  "not a digit". Numbers: 4, 2, 11.
- L5–L6: card "E: 6": row `3 × 2 = 6`, then 276 and 672 tiles swap places (flip arrows) to show they are each other's flip,
  so the six collapse to three. Numbers: 6, 3, 2, 276, 672.
- L7: card "D: 5": tag "needs 2 more numbers" beside the 2×2 grid (all 4 pairs tested, only 3 green). Numbers: 5, 2.

### variant (chapter "Your turn: digit sum thirteen"), 2 lines
Card: "Same rules: three-digit number, digit sum 13, divisible by 4 forwards and flipped. How many?" No choices.
Numbers: 13 (L1), 4 only inside "divisible by 4" (L2 says "forwards and flipped").

### try2 (pause, hold 5)
PauseCard / `<Countdown seconds={5}>` with the variant card.

### variant-answer, 4 lines
- L1: parity chips on the flip pair (ODD middle, ends "2 / 6"). Numbers: 13, 2, 6.
- L2: a mini ladder: ends add 4 → middle 9, 8 → 5, 12 → 1, all three green. Numbers: 4, 8, 12, 9, 5, 1.
- L3: four green tiles appear one per spoken number: 292, 256, 652, 616.
- L4: big "4" (strong beat), chime at line end. Numbers: 4.

### recap (chapter "Recap"), 3 lines
- L1: card "÷ 4 → last two digits". Numbers: 4.
- L2: the flip pair with EVEN chips on both ends and an ODD chip on the middle; caption row "odd digit sum → odd middle".
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Flip a few numbers tonight!" />`. Spoken sign-off:
  "Flip a few numbers at dinner tonight, and test them both ways. Have a great week!"

## Thumb (SKILL §7)
ThumbFrame, chip "AMC 8 Practice", hook **"Flip It. Still Works?"** (96 px, ≤ 4 words; no word shared with the title).
Figure: the flip pair with three "?" tiles on top and the flipped "?" row below, a curved flip arrow, a badge "digits add to 15"
and a "÷ 4 ?" chip on each row. Never 276/672/636 or 3.

## Title / thumb pairs (picked #1)
1. "Digit Sum 15, ÷ 4 Both Ways: How Many? | AMC 8 Divisibility" + "Flip It. Still Works?"  ← picked (59 chars)
2. "Sum 15 and ÷ 4 Forwards AND Reversed | AMC 8 Number Theory" + "Mirror Numbers?"
3. "236 Flips to 632. Now Make the Sum 15 | AMC 8 Divisibility" + "Find Them All"
4. "Digit Sum 15, Divisible by 4 Flipped Too | AMC 8 Number Theory" (62, too long) + "Both Ways?"
5. "Reverse It, Still a Multiple of 4? Sum 15 | AMC 8 Divisibility" (62, too long) + "Flip Test"
#1 beat #3: it carries both search phrases ("digit sum 15", "÷ 4") in the first 40 chars; #3 spends its hook on a non-answer example.
