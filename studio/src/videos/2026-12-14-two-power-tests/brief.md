# Build brief: 2026-12-14-two-power-tests

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-349` (difficulty 5). Answer **6** (choice B,
index 1). Variant (2ⁿ − 1 a multiple of 5 and 3ⁿ − 1 a multiple of 13, n = 1…100) answer **8**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin (topic only, keep visuals different):** `2026-11-30-powers-leave-one-mod-11` (AMC 10, aᵇ − 1 by 11) and
`2026-11-15-power-tower-mod-7`. Also `2026-12-14-self-powers-end-six` (units-digit cycles, same batch): space them apart
when publishing. Don't reuse their clock/wheel look: this video uses **remainder tables + two loop rings + a 1–100 strip**.

**No figure.** The bank has no SVG; nothing is to scale, so no off-scale concern.

Bank prompt (verbatim on the question card): "For how many positive integers \(n\) from \(1\) to \(100\) is \(2^n - 1\) a
multiple of \(7\) and also \(3^n - 1\) a multiple of \(11\)?"
Choices (in this order, lettered A–E): 3, 6, 7, 20, 33.

Hook pattern: **surprise claim** ("Paz checks 2¹⁰⁰ − 1 by 7, all in her head."). True (2¹⁰⁰ leaves remainder 2, so
2¹⁰⁰ − 1 is not a multiple of 7), paid off in sol1-seven L7. It makes no size claim, rules out no choice, names no method.

## Global rules
- Full question card AND the choice row on screen by ~8 s (question L1–L2 at the latest; the choices may be highlighted
  one by one on question L5, but the row is already visible).
- Never show 6 as the answer, a ✓ on the 6 chip, "15, 30, … 90", "multiple of 15" or "LCM" before sol1-both. The list of
  multiples of 15 first appears on sol1-both L3; the ✓ on chip **6** lands at the end of sol1-both L5 ("Six!").
- Pre-pause scenes (intro, question, asked, try1): no remainder loop, no "every 3", "every 5", no 15 anywhere.
- Never show the variant's answer 8, "multiple of 12", "12 … 96", or the loop lengths 4 / 3 before variant-answer.
  The variant and try2 cards show only the variant question (no choices).
- The answer lines are their own lines: sol1-both L4 lead-in (no number), L5 "6!" big; variant-answer L4 lead-in, L5 "8!".
  Chime at the END of each answer line.
- Shown == said: numbers listed per line are all the NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` if any fraction (none planned),
  never `\tfrac`. No "mod", no "≡", no "!" on equations. Never chain equations (`2×4=8=7+1` → two rows: `2 × 4 = 8`,
  `8 = 7 + 1`).
- Colors: the **7 side** (powers of 2) in primary green `#0cc281`; the **11 side** (powers of 3) in secondary violet
  `#7b61ff`. Traps in error red `#ef4343`; correct in success `#21c45d`.
- Powers on screen as KaTeX `2^{n}-1`, `3^{n}-1`, `2^{100}-1`.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: big KaTeX `2^{100} - 1` center stage, with a "÷ 7 ?" chip to its right. A small "Paz" name tag with a thinking
bubble icon (no avatar art needed: a rounded pill "Paz" + 💭-style bubble drawn in SVG) top-left of the expression. On
"all in her head": a crossed-out calculator icon pops beside the bubble. Numbers: 2, 100, 1, 7.

### question, 5 lines
The expression shrinks up and the full prompt card + choice row (A 3, B 6, C 7, D 20, E 33) appear on L1–L2
(by ~8 s).
- L2: highlight "from 1 to 100" in the prompt. Numbers: 1, 100.
- L3: highlight "2ⁿ − 1 a multiple of 7" (green). Numbers: 2, 1, 7.
- L4: highlight "3ⁿ − 1 a multiple of 11" (violet). Numbers: 3, 1, 11.
- L5: the choice chips pulse once each as read. Numbers: 3, 6, 7, 20, 33.

### asked, 2 lines
- L1: two rule cards side by side, green "Rule 7: 2ⁿ − 1 is a multiple of 7", violet "Rule 11: 3ⁿ − 1 is a multiple of 11",
  joined by a big "AND". Then `2^{100}` unrolls as its real 31-digit value 1267650600228229401496703205376 (small, ~44 px
  mono, may scroll across) with a "31 digits" tag. Numbers: 2, 100, 31.
- L2: the 31-digit number fades; a word chip "only the remainder matters" (no worked example). No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row visible, calm.

### sol1-seven (chapter "Solution 1: watch the remainders"), 7 lines
Left half: a green table with columns n | 2ⁿ | remainder (÷ 7).
- L1: rows n = 1, 2, 3, 4 with 2ⁿ = 2, 4, 8, 16, remainder column empty. Numbers: 2, 4, 8, 16, 7.
- L2: fill remainders 2, 4, 1; next to the 8 row a small row `8 = 7 + 1`. Numbers: 2, 4, 8, 1, 7.
- L3: arrow from one remainder to the next labelled "× 2, take out 7s". No new numbers (2 and 7 already on screen).
- L4: right half: a green **loop ring** of three nodes 2 → 4 → 1 → back to 2; animate a dot moving around it as said:
  `1 × 2 = 2`, `2 × 2 = 4`, `4 × 2 = 8` (8 leaves 1). Fill the 16 row's remainder: 2. Numbers: 1, 2, 4, 8.
- L5: the node "1" glows: tag "remainder 1 → 2ⁿ − 1 is a multiple of 7". Numbers: 2, 1, 7.
- L6: a 1–30 number strip appears under the table; 3, 6, 9 light green as said, then every 3rd cell (12…30) fills in
  green, faint. Tag "multiples of 3". Numbers: 3, 6, 9.
- L7: bring back `2^{100}-1`; row `100 = 99 + 1`; the dot on the loop ring steps to node **2**; red tag "remainder 2 → not
  a multiple". "Paz ✓" pill. Numbers: 100, 99, 1, 2.

### sol1-eleven, 5 lines
Same layout, violet table n | 3ⁿ | remainder (÷ 11), and a violet five-node loop ring.
- L1: rows 3, 9, 27. Numbers: 11, 3, 9, 27.
- L2: remainders 3, 9; row `9 × 3 = 27`, then the tag "27 leaves 5" (no 22 on screen). Numbers: 3, 9, 27, 5.
- L3: rows `5 × 3 = 15` → leaves 4; `4 × 3 = 12` → leaves 1 (big). Numbers: 5, 3, 15, 4, 12, 1.
- L4: violet ring 3 → 9 → 5 → 4 → 1 → back; a "5 long" tag. Numbers: 5, 3, 9, 4, 1.
- L5: same 1–30 strip, now every 5th cell outlined violet (5, 10, … 30), tag "multiples of 5". Numbers: 3, 1, 11, 5.

### sol1-both, 5 lines
- L1: the strip grows to the full **1–100** grid (10 × 10, cells ~56 px, compact on the right half); green fill = multiple
  of 3, violet ring = multiple of 5. Numbers: 3, 5.
- L2: cells with BOTH (green fill + violet ring) pulse; row `3 × 5 = 15`. Numbers: 3, 5, 15.
- L3: chips 15, 30, 45, 60, 75, 90 pop out of the grid one per word; then a ghost 105 outside the grid, red "too big".
  Numbers: 15, 30, 45, 60, 75, 90, 105.
- L4: bracket around the six chips (no count shown). No numbers.
- L5: big "6" (success green), choice chip **B 6** turns green with ✓, strong motion beat, chime at end. Numbers: 6.

### sol2 (chapter "Solution 2: the pair clock"), 6 lines
A horizontal track of 15 columns, n = 1…15; each column shows a pair: green remainder (÷7) on top, violet (÷11) below.
- L1: empty track with two row labels "÷ 7", "÷ 11". No numbers.
- L2: columns n = 1 (2, 3) and n = 2 (4, 9) fill. Numbers: 1, 2, 3, 4, 9.
- L3: columns 3…14 fill quickly, left to right (green repeats 1,2,4 / violet 5,4,1,3,9…). Brackets every 3 (green) and
  every 5 (violet). Numbers: 3, 5 (the cell values are the same remainders already shown; keep them small, 48 px).
  Correct cell values (n=1..15): ÷7: 2,4,1,2,4,1,2,4,1,2,4,1,2,4,1; ÷11: 3,9,5,4,1,3,9,5,4,1,3,9,5,4,1.
- L4: column 15 fills with (1, 1), both glow success green. Numbers: 1, 15.
- L5: the 15-column block copies itself to the right (ghost) with a "repeats every 15" arc. Numbers: 15.
- L6: "When would you pick this one?" card: "short loops → watch them line up". No numbers.

### traps (chapter "Common traps"), 5 lines
Five trap cards in red, one per line, each tied to its choice chip.
- L1: chip **E 33**: only the green rule; strip of multiples of 3 with `33` count. Numbers: 33, 7, 3, 100.
- L2: chip **D 20**: only the violet rule; `20` multiples of 5; then "both!" stamp. Numbers: 20, 11, 5.
- L3: chip **C 7**: list 0, 15, …, 90 with the 0 crossed in red; tag "n starts at 1". Numbers: 7, 0, 15, 1.
- L4: chip **A 3**: rows "loop 6?" "loop 10?" with `7 − 1 = 6`, `11 − 1 = 10`. Numbers: 3, 6, 10, 1, 7, 11.
- L5: `30, 60, 90` (3 of them) in red; then the real rings (3-node green, 5-node violet) slide in. Numbers: 30, 3, 5.

### variant (chapter "Your turn: five and thirteen"), 2 lines
Card: "From 1 to 100: 2ⁿ − 1 a multiple of 5, and 3ⁿ − 1 a multiple of 13. How many n?" (L1 first half, L2 second half).
Numbers: 1, 100, 2, 1, 5 / 3, 1, 13.

### try2 (pause, hold 5)
Variant card + `<Countdown seconds={5}>`.

### variant-answer (chapter "Five and thirteen: the answer"), 5 lines
- L1: green-style ring 2 → 4 → 3 → 1, tag "4 long". Numbers: 2, 4, 3, 1.
- L2: violet ring 3 → 9 → 1 with `27` → leaves 1, tag "3 long". Numbers: 3, 9, 27, 1.
- L3: rows `4 × 3 = 12`; chips 12 … 96 (show only 12 and 96 with "…" between). Numbers: 4, 3, 12, 96.
- L4: lead-in, no number.
- L5: big "8" success green, chime at end. Numbers: 8.

### recap (chapter "Recap"), 3 lines
- L1: the two rings side by side, "remainders of powers loop". No numbers.
- L2: "two rules → least common multiple of the loop lengths" card. No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep looping!" />`. Spoken: "Pick a number tonight and watch its powers
  loop. Until next time, keep looping!"

## Title / thumbnail (5 pairs)
1. "2ⁿ−1 by 7, 3ⁿ−1 by 11: How Many n? | AMC 8 Number Theory" / thumb "No Calculator?" ← **picked**
2. "Powers of 2 and 3, Both Leave 1? | AMC 8 Remainders" / "In Her Head?"
3. "Two Remainder Rules, n Up to 100 | AMC 8 Number Theory" / "Both Rules?"
4. "2 to the n Minus 1, a Multiple of 7? | AMC 8 Number Theory" / "Plus 3ⁿ − 1!"
5. "Paz's Power Test: 7 and 11 | AMC 8 Number Theory" / "Too Big to Check?"
Pick 1: the expressions are what a kid types ("2^n-1 multiple of 7"), and it reads as the puzzle; 2 drops the 7 / 11 search words.

Thumb (`Thumb`, `ThumbFrame`): chip "AMC 8 Practice", hook "No Calculator?" at 96 px, figure = the two rule cards
`2^{n}-1` (green, "÷ 7") and `3^{n}-1` (violet, "÷ 11") big, with a crossed calculator icon. No answer, no choices, no 15.
