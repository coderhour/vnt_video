# Build brief: 2026-12-21-smudged-card-72

AMC 8-style app-first explainer, question `amc_practice_amc8_number_theory_template:c1-092` (difficulty 5). Answer **10**
(third choice, index 2). Variant (1A3B5C divisible by 72) answer **11**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins: keep visuals different.** `2026-11-29-ababa-by-72` (same 72 = 8 × 9 split, Kenji's lock code, list of
multiples of 9 then the 8 test) and `2026-11-19-2a3b4c-by-9` (digit strip `2 A 3 B 4 C`, digit-set columns). Don't copy
their layouts. Also near: the Core Formula `2026-11-12-divisibility-rules` ex2 (3A7B by 36: test for 4, then digit sum).
This one adds a C that depends on B's parity, a free third digit and the A = 0-or-9 check. No lock/keypad imagery, no number line, no digit-set columns. This video's visual language is a
**library card with a coffee stain** and a **10-row table** (one row per B).

**No figure.** The bank has no SVG; nothing is drawn to scale, so there is no off-scale concern.

Bank prompt (verbatim on the question card): "In the six-digit number \(\underline{1}\,\underline{a}\,\underline{2}\,\underline{b}\,\underline{3}\,\underline{c}\),
\(a\), \(b\) and \(c\) are digits. How many such numbers are divisible by \(72\)?"
On screen write the digits as capital A, B, C everywhere, the prompt card included (underlined `1A2B3C`), to match the
narration.
Choices (in this order): 5, 8, 10, 11, 12.

Hook pattern: **real-world setup** (one story line, then the question). Character: Dorothy. It names no method, makes no
size claim and rules out no choice.

## LETTER COLLISION (most important rule)
Digits are A, B, C and choices are normally lettered A–E. The narration NEVER says "choice A/B/C…".
- Choice row = five value chips **without letters** (no A–E labels anywhere).
- The reveal (sol1-nine L8) highlights the **10** chip by value.
- Letters A, B, C are always the puzzle's digits; style them italic in `#7b61ff` everywhere.

## TTS notes
- "one, A, two, B, three, C" is read with commas on purpose. If `--check` hears "a"/"be"/"see", reword minimally
  ("the letter C") and list the change. No line starts with a bare letter.
- "Row B zero", "Row B one", "row B one", "Row B seven": if TTS blurs these, "The row with B as zero" is fine.

## Global rules
- Never show 10, a ✓ on the 10 chip, a "10 rows" count, or a row counter reaching 10 before sol1-nine L8. The table may
  have its 10 B-rows (B = 0…9) visible from sol1-eight L5 on, but **no total/count label** before L8.
- Never show the variant's answer 11, its two-A row, or the 18 for row B7 before variant-answer. The variant and try2 cards
  show only the variant question (no choices).
- Pre-pause scenes (intro, question, asked, try1): no 8, no 9 (except inside choices: 8 is a choice, fine), no "8 × 9",
  no last-three-digits hint, no table.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Every spoken result stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. No `\tfrac`.
- No "mod", no "≡". Write "+", "×", "=", and words. Never chain false equations (`6+2=8+1=9` → two rows).
- Answer reveals (sol1-nine L8, sol2 L8, variant-answer L5): chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`.

## Shared visual: the coffee-stained card
A library-card shape (rounded rect ~1000×300, cream `#fdf8ee`, thin border, small "LIBRARY" header text and a barcode
stripe as decoration, no real library name). The card number in big digit tiles: `1 A 2 B 3 C`. Fixed digits dark
`#333333`; the A, B, C tiles are covered by brown coffee-ring blots (soft circles `#8b5a2b` at ~35% opacity) with the
purple letter showing through. A "÷ 72" badge sits at the card's right edge.
Reuse it small (scale ~0.5, top-left, y ≈ 110) in every solution scene.

## Shared visual: the row table (solution 1)
Right/center of stage, 10 rows (B = 0 … 9), columns: **B | C | fixed part 6 + B + C | A | number**. Row height ≤ 62 px,
compact; even-B rows tinted teal `#0cc281` at 12%, odd-B rows purple `#7b61ff` at 12%. Columns fill only as narrated.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the card big (scale 1), center; a coffee cup tips off the top edge and the blots land on A, B, C in the first
~0.6 s (fast, it's frame 0 so the card is already visible). "÷ 72" badge pulses on "seventy-two divides it". Numbers: 72
(plus the card's 1, 2, 3).

### question, 4 lines
Card slides up to y ≈ 200 (scale 0.7); full prompt card appears under it on L1 ("Hi, I'm Vantee.") so the full question
AND the choice row are on screen by ~8 s (the choice chips may be present, dim, from L1, lighting up as read in L4).
- L2: highlight "six-digit number 1A2B3C". Numbers: 1, 2, 3.
- L3: small note "digits may repeat" (e.g. A = B allowed). No new numbers.
- L4: highlight "divisible by 72"; choice chips light up one by one as said: 5, 8, 10, 11, 12.

### asked, 1 line
Purple question marks pop on the A, B, C blots and a label "count every filling" appears. No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips still visible, calm.

### sol1-split (chapter "Solution 1: eight, then nine"), 2 lines
- L1: `72 = 8 × 9`; under it a small note "share no factor except 1". Numbers: 72, 8, 9, 1.
- L2: two test badges side by side, "÷ 8 ✓" and "÷ 9 ✓" → arrow → "÷ 72 ✓". Numbers: 8, 9, 72.

### sol1-eight, 5 lines
Card small top-left. Big "÷ 8" header.
- L1: row "1000 is a multiple of 8"; then on the card the first three tiles dim and a bracket groups the last three
  tiles `B 3 C`. Numbers: 1000, 8, 3.
- L2: B tile = 0: a row of chips 30 31 … 39 (the thirties), 32 lights green; label "C = 2". Don't show `8 × 4`
  (not said). Numbers: 0, 8, the 30s chips, 32, 2.
- L3: B = 1: `136 = 8 × 17`, label "C = 6". Numbers: 1, 136, 8, 17, 6.
- L4: "200 is a multiple of 8" and a "B + 2" arrow (B = 0 → 2 → 4 …) showing the C stays the same. Numbers: 200, 8, 2.
- L5: the row table appears with columns B and C filled for all 10 rows: even rows C = 2, odd rows C = 6 (cascade top to
  bottom, quick). A pill "one C per row". Numbers: 2, 6 (and the B digits 0–9 in the column, no count label).

### sol1-nine, 8 lines
- L1: row `1 + 2 + 3 = 6`; then `6 + A + B + C`. Numbers: 1, 2, 3, 6.
- L2: table row B0: fixed part column fills `6 + 0 + 2 = 8`, then A column `1`, and a mini row `8 + 1 = 9`.
  Numbers: 6, 0, 2, 8, 1, 9.
- L3: row B1: `6 + 1 + 6 = 13`, A = `5`, mini row `13 + 5 = 18`. Numbers: 6, 1, 13, 5, 18.
- L4: a warning card (amber, not red): "fixed part already 9 or 18 → A = 0 or A = 9: two numbers". Numbers: 9, 18, 0, 9.
- L5: fixed-part column fills the remaining rows: 8, 13, 10, 15, 12, 17, 14, 19, 16, 21 (cascade); a bracket "8 … 21".
  Numbers: 8, 21 said (the column values are visible; fine as table content).
- L6: scan line down the fixed-part column; no 9 or 18 anywhere → green check "exactly one A per row". A column fills:
  1, 5, 8, 3, 6, 1, 4, 8, 2, 6 (B = 0…9). Numbers: 9, 18.
- L7: number column fills (112032, 152136, 182232, 132336, 162432, 112536, 142632, 182736, 122832, 162936 for
  B = 0…9) — no total yet. A bracket over the B column "0 to 9". Numbers: 0, 9.
- L8: big "10 numbers" badge in green; the 10 chip in the choice row turns green with ✓ (strong motion beat; chime at
  line end). Numbers: 10.

### sol2 (chapter "Solution 2: aim at the totals"), 9 lines
Fresh layout (no table). Card small top-left.
- L1: "C = 2 or 6" → row `8 ≤ digit total ≤ 30`. Numbers: 2, 6, 8, 30.
- L2: three target pills `9`, `18`, `27`. Numbers: 9, 18, 27.
- L3: teal panel "even B, C = 2": `6 + 2 = 8`, then `A + B = 1` or `A + B = 10`, and a struck-through pill `A + B = 19`
  (tag "too big"). Numbers: 8, 1, 10, 19.
- L4: pairs as chips (A, B): (1, 0); then (8, 2), (6, 4), (4, 6), (2, 8); "5 numbers". Numbers: 1, 0, 10, 2, 4, 6, 8, 5.
- L5: purple panel "odd B, C = 6": `6 + 6 = 12`, `A + B = 6` or `A + B = 15`. Numbers: 12, 6, 15.
- L6: pairs (5, 1), (3, 3), (1, 5); (8, 7), (6, 9); "5 more". Numbers: 6, 1, 3, 5, 15, 7, 9.
- L7: `5 + 5 =` (no result yet). Numbers: 5.
- L8: `= 10` green (chime at end). Numbers: 10.
- L9: "When to use it" pill: "sort by digit totals instead of walking every row". No numbers.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by its value; voiced card full opacity, others dimmed.
- L1 (11): card "11: tested 8 on the last two digits only". Numbers: 11, 8.
- L2: "C = 2 for every B", then red "132 is not a multiple of 8". Numbers: 2, 132, 8.
- L3: mini table of the 5 odd rows with C = 2 in red ("fake"), row B1 shows two A chips 0 and 9. Numbers: 5, 1, 0, 9.
- L4 (5): card "5: only C = 2, odd rows dropped" — the five even rows green, odd rows greyed. Numbers: 5, 2.
- L5 (8): card "8: aimed at 9 and 18 only" — the 27 pill red "missed"; Numbers: 8, 9, 18, 27.
- L6 (12): card "12: needs two rows with A = 0 or 9" → green "none" (refer back to the fixed-part column). Numbers: 12, 0, 9.

### variant (chapter "Your turn: a variant"), 2 lines
A second, clean card `1 A 3 B 5 C` with coffee blots, "÷ 72" badge. Numbers: 1, 3, 5, 72. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Variant: the answer"), 5 lines
- L1: bracket `B 5 C`; `56 = 8 × 7` → "even B: C = 6". Numbers: 5, 56, 8, 7, 6.
- L2: `152 = 8 × 19` → "odd B: C = 2". Numbers: 152, 8, 19, 2.
- L3: `1 + 3 + 5 = 9`; then row B7: `9 + 7 + 2 = 18` (amber highlight "already 18"). Numbers: 1, 3, 5, 9, 7, 2, 18.
- L4: row B7 gets two A chips 0 and 9; other rows "one A each". Numbers: 0, 9.
- L5: green "11" badge (chime at end). Numbers: 11.

### recap (chapter "Recap"), 3 lines
- L1: card "72 = 8 × 9: last three digits pin C, digit total pins A". Numbers: 72, 8, 9.
- L2: amber note "fixed part already a multiple of 9 → A = 0 or 9". Numbers: 9, 0.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Have a sweet week!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Fill the Blanks?"**. Figure: the coffee-stained card `1 A 2 B 3 C` big, coffee
blots on the letters, "÷ 72" badge. Never 10, no choice row, no table.

## Title options (title + thumb hook)
1. `1A2B3C Divisible by 72: How Many? | AMC 8 Divisibility` + "Fill the Blanks?" ← picked
2. `Three Hidden Digits and the Number 72 | AMC 8 Divisibility` + "Coffee Spill!"
3. `Fill 1_2_3_ So 72 Divides It | AMC 8 Divisibility` + "How Many Fit?"
4. `Dorothy's Card Number and 72 | AMC 8 Divisibility` + "Which Digits Hide?"
5. `Which 1A2B3C Pass the 72 Test? | AMC 8 Number Theory` + "Stained Digits"
Picked 1: it carries the problem's own string and "divisible by 72", exactly what a parent searches; runner-up 3's
underscores read poorly in search results.
