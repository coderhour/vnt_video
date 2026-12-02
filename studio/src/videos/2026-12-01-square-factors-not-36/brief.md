# Build brief: 2026-12-01-square-factors-not-36

App-first AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-383` (difficulty 5). Answer **4**
(second choice, **B**, index 1): the factors 8, 16, 24, 27. Variant (factors of 900 below 30 that are not factors of 30)
answer **6** (4, 9, 12, 18, 20, 25).
`narration.json` (46 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, with `captions` overrides for powers ("2⁴", "3³") and "two 2s"-style lines.
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "How many positive factors of \(1296\) are less than \(36\) but are not
factors of \(36\)?"  Choices (in this order, lettered A–E): 3, 4, 8, 12, 16.

**No figure.** The bank has no SVG. Number-theory video: visuals are a factor-pair ladder, chips struck through, and a
5×5 "powers of 2 × powers of 3" grid. Nothing is a length or area, so there is no to-scale/off-scale concern; the only
leak risk is numbers (see global rules).

Hook pattern: **surprise claim** with the assigned name **Pablo**: "Pablo claims twenty-seven divides 1296, but not
thirty-six. He's right!" True and checkable (1296 = 27 × 48; 36 ÷ 27 leaves a remainder). It reveals one member of the answer set but
no count, makes no size claim, names no method, and 27 is not a choice value, so it narrows nothing.

## Global rules
- Never show 4 as the answer, a ✓ on choice B, the list {8, 16, 24}, "12 below 36", "8 crossed out", the 5×5 grid,
  "2⁴ × 3⁴", or "36 × 36" / "36²" before sol1-pairs. The pre-pause scenes (intro, question, asked, try1) may show only:
  27, 1296, 36, 9 and the choice values.
- The answer "4" (big, green) first appears on sol1-cut **L5** ("Four!"), not on L4 (L4 shows `12 − 8 =` with an empty
  slot/"?" only). Choice B chip turns green ✓ on L6 ("That's choice B").
- Never show the variant answer 6 or its list before variant-answer L6. Its factor list appears only on L4; the count
  "6" only on L6 (chime at line end). The variant and try2 cards show only the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line. In particular **don't show
  48 in the intro** (1296 ÷ 27 = 48 is not spoken there); it first appears in sol1-pairs L5.
- No chained equations: `2⁴ = 16`, then separately `16 × 3 = 48`; never `2⁴ = 16 × 3 = 48`.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880. Fractions: none needed (if any, `\dfrac`, never `\tfrac`).
- Trap cards use error red `#ef4343`; correct items success `#21c45d`; "factor of 36" items purple `#7b61ff`.
- Full question card AND the answer-choice row must be on screen by ~8 s (question L1, "Hi, I'm Vantee.").

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0 (figure from frame 0): a big "27" tile (center-left, x≈560, y≈420, 220 px square, purple border) with a small
"Pablo" name tag above it. Two arrows go right to two number cards: top "1296" (x≈1200, y≈300) and bottom "36"
(x≈1200, y≈560). On "divides 1296" the top arrow draws and a green ✓ "divides" badge pops; on "but not thirty-six" the
bottom arrow draws dashed and a red ✗ "doesn't divide" badge pops. On "He's right!" a small green "True!" stamp.
Numbers: 27, 1296, 36. No 48.

### question, 4 lines
The intro figure shrinks to a strip at the top (y ≈ 130, scale 0.5). **L1 ("Hi, I'm Vantee.")**: the full prompt card
fades in under it (y ≈ 300–480) AND the choice row (A 3, B 4, C 8, D 12, E 16) at y ≈ 640, all at once, so both are
up by ~7–8 s.
- L2: highlight "1296" in the prompt.
- L3: highlight "less than 36" (teal) and "not factors of 36" (red).
- L4: the five chips pulse one by one as each value is said.

### asked, 2 lines
Right panel "What we want" (two rows), prompt card stays left/top.
- L1: row "factor of 1296" + "smaller than 36" (a filter funnel icon is fine). Numbers: 1296, 36.
- L2: row "throw out: also divides 36". Example chip **9** drops in then gets a purple strike "out"; chip **27** drops in
  and stays with a green "stays" tag. Numbers: 36, 9, 27.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row visible, calm.

### sol1-pairs (chapter "Solution 1: factor pairs"), 6 lines
A two-column ladder, centered (left column x≈760 right-aligned "small", "×", right column x≈1160 left-aligned "big"),
13 rows, row height ≤ 52 px (two half-ladders side by side is fine if it doesn't fit: rows 1–7 at x≈500, rows 8–13 at
x≈1300). Header row `small × big = 1296`.
- L1: header appears. Numbers: 1296.
- L2: rows `1 × 1296`, `2 × 648`, `3 × 432`, one per spoken pair.
- L3: `4 × 324`, `6 × 216`, `8 × 162`.
- L4: `9 × 144`, `12 × 108`, `16 × 81`, `18 × 72`.
- L5: `24 × 54`, `27 × 48` (the 27 gets Pablo's purple border), then `36 × 36` in a highlighted middle row labelled
  "middle".
- L6: a small side note: chips 5, 10, 32 each with "÷ → remainder" in grey (no remainders values shown). Numbers: 5, 10, 32.

### sol1-cut, 6 lines
Ladder stays.
- L1: a horizontal divider line at the 36 × 36 row; the small column tints teal "below 36", the big column tints grey
  "above 36". Numbers: 36.
- L2: the 12 small numbers lift out into a row of chips at y≈780 (1, 2, 3, 4, 6, 8, 9, 12, 16, 18, 24, 27), then a
  counter "12". Numbers: 36, 12 (the chip values are already on screen).
- L3: strike the chips 1, 2, 3, 4, 6, 9, 12, 18 in purple, one per spoken number, each tagged "divides 36".
  Numbers: 36, 1, 2, 3, 4, 6, 9, 12, 18.
- L4: counter "8 crossed out", then row `12 − 8 = ?` (empty slot). Numbers: 8, 12.
- L5: the slot fills: big green **4** (strong motion beat; chime at line end). Numbers: 4.
- L6: the four surviving chips 8, 16, 24, 27 glow green and slide together; choice B chip (value 4) turns green ✓.
  Numbers: 8, 16, 24, 27.

### sol2 (chapter "Solution 2: count the twos and threes"), 9 lines
- L1: row `1296 = 2⁴ × 3⁴`. Numbers: 1296, 2, 4, 3.
- L2: row `36 = 2² × 3²`. Numbers: 36, 2, 3.
- L3: the 5×5 grid appears (center-right, cells ~120 px, origin top-left at x≈820, y≈150): columns = powers of 2
  (headers 1, 2, 4, 8, 16 = 2⁰…2⁴), rows = powers of 3 (headers 1, 3, 9, 27, 81 = 3⁰…3⁴); each cell shows its product
  (row 0: 1 2 4 8 16; row 1: 3 6 12 24 48; row 2: 9 18 36 72 144; row 3: 27 54 108 216 432; row 4: 81 162 324 648 1296).
  Then the top-left 3×3 block gets a purple outline labelled "divides 36: at most two 2s, at most two 3s".
  (All 25 values are on screen; they're the ladder's numbers, already said. Numbers spoken: 1296, 36, two, two.)
- L4: columns 3–4 ("three or more 2s") and rows 3–4 ("three or more 3s") get a soft red-orange band labelled "misses 36".
  Numbers: 36, 3.
- L5: column 2³ = 8: cell 8 green, `8 × 3 = 24` cell green, `8 × 9 = 72` cell grey with "too big". Rows on the left:
  `2³ = 8`, `8 × 3 = 24`, `8 × 9 = 72` (three separate rows). Numbers: 8, 3, 24, 9, 72.
- L6: column 16: cell 16 green, cell 48 grey "too big". Rows `2⁴ = 16`, `16 × 3 = 48`. Numbers: 16, 3, 48.
- L7: row 27: cell 27 green, cell 54 grey "too big"; cell 81 grey "too big". Rows `3³ = 27`, `27 × 2 = 54`, `81 > 36`.
  Numbers: 27, 2, 54, 81.
- L8: the four green cells (8, 16, 24, 27) pulse; badge "4 factors". Numbers: 8, 16, 24, 27, 4.
- L9: "When to use it" pill: "both numbers built from the same few primes". No numbers.

### traps (chapter "Common traps"), 5 lines
One red trap card per wrong choice, headed by its choice letter + value (D 12, C 8, E 16, A 3); the voiced card full
opacity, others dimmed.
- L1 (D 12): the 12-chip row from sol1 with NO strikes, red tag "forgot to cross out". Numbers: 12, 36.
- L2 (C 8): only the 8 purple (struck) chips, tag "counted the wrong ones". Numbers: 8, 36.
- L3 (E 16): rows `5 × 5 = 25` and `25 − 9 = 16`. Numbers: 16, 25, 5, 9, 36.
- L4: the grid in miniature with the 16 non-36 cells marked; the 12 of them above 36 flash red; chips 48 and 72 called
  out. Numbers: 12, 16, 36, 48, 72.
- L5 (A 3): chips 8, 16, 24 green with tag "extra 2s"; chip 27 appears red-outlined "missed: 3³ = 27". Numbers: 3, 27.

### variant (chapter "Your turn: factors of 900"), 2 lines
Variant card: "How many positive factors of 900 are less than 30 but are not factors of 30?" L1 shows "900" big; L2 the
full question. Numbers: 900, 30. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Factors of 900: the answer"), 6 lines
- L1: rows `900 = 30 × 30` and `900 = 2² × 3² × 5²`. Numbers: 900, 30, 2, 3, 5.
- L2: row `30 = 2 × 3 × 5`, each prime with a small "×1" tag. Numbers: 30, 2, 3, 5.
- L3: three pills "two 2s → 4", "two 3s → 9", "two 5s → 25". Numbers: 30, 2, 3, 5, 4, 9, 25 (4, 9, 25 = 2², 3², 5²;
  if you prefer, show the pills as `2²`, `3²`, `5²` only and add 4 / 9 / 25 on L4).
- L4: chips by group: {4, 12, 20} (teal), {9, 18} (purple), {25} (amber); then a grey note "anything else ≥ 36".
  Numbers: 4, 12, 20, 9, 18, 25, 36.
- L5: a counting tally only: the chips pulse one by one (no numbers on screen; the voice says none). Then a "?" slot.
- L6: big green **6** ("6 factors"); chime at line end. Numbers: 6.

### recap (chapter "Recap"), 3 lines
- L1: card "List the factors under the limit → cross out the ones that aren't allowed." Background: mini ladder. No numbers.
- L2: card "Same primes? Compare how many of each prime." Background: the mini 5×5 grid with the 3×3 block outlined. No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy hunting!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Small but Sneaky?"**. Figure: the intro figure big: a "27" tile with arrows to
"1296 ✓" and "36 ✗". Never 4, no 8/16/24, no choice row, no grid.

## Title + thumb-hook candidates
1. `Divides 1296 but Not 36: How Many? | AMC 8 Factors` (50) + "Small but Sneaky?"  ← picked
2. `Factors of 1296 Under 36 That Miss 36? | AMC 8 Number Theory` (60) + "Which Slip Out?"
3. `Factors of 1296 That Skip 36: How Many? | AMC 8 Factors` (55) + "Under 36 Only"
4. `Under 36, Divides 1296, Not 36: How Many? | AMC 8 Factors` (57) + "Sneaky Factors?"
5. `Pablo's 27 Divides 1296, Not 36. More? | AMC 8 Factors` (54) + "Find the Rest!"
Pick 1 over 2: its hook reads on its own in ~35 chars (the twist "but not 36" up front), and it keeps the full
"AMC 8 Factors" search tail well inside 60; 2 hits the 60 cap and repeats 36 twice in a row.
Query test: "AMC 8 factors problem", "factors of 1296", "factors less than 36 not factors of 36": all key words are in
the title or description line 1.

## meta.json
Written to `videos/2026-12-01-square-factors-not-36/meta.json` (builder adds chapter lines to the description).
