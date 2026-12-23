# Build brief: 2026-12-21-seventy-digit-sum

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-217` (difficulty 5). Answer **6** (choice E,
index 4). Variant (remainder of 2^100 + 5^100 divided by 9) answer **2**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-11-15-power-tower-mod-7`** (power tower 2^(2^2026) mod 7; its variant shows the mod-7 cycle of 3 and
"81 = 77 + 4"), and the Core Formula `2026-11-12-modular-arithmetic` end challenge (2^2026 + 3^2026 mod 5, answered in 3
lines in `2026-11-12-divisibility-3-9-11`). Keep visuals different: no vertical power table, no tower, no "≡ / mod"
notation. Our signature visual is two horizontal **remainder strips** (beads on a track) that loop like a running lap.

**No figure** (no bank SVG). Number theory: the visuals are the big expression, two remainder strips, a lap track and
equation rows. Nothing is drawn to scale, so there is no off-scale concern.

Bank prompt (verbatim on the question card): "What is the remainder when \(3^{100} + 5^{100}\) is divided by \(7\)?"
Choices (in this order, lettered A–E): 1, 2, 4, 5, 6.

Hook pattern: **surprise claim** with the assigned name Abby: "Abby's number is seventy digits long. She found its
remainder on a sticky note." (true: 3^100 + 5^100 has exactly 70 digits, checked in verify.py). It makes no size claim
about the answer, names no method (no "cycle", "pattern", "laps") and rules out no choice.

## Global rules
- Never show 6 as the answer, a ✓ on the E chip, the strips, "3^6", "laps", "96", or the 4th-spot remainders (4 and 2)
  before sol1. The pre-pause scenes (intro, question, asked, try1) show only the expression, the 70-digit number, "÷ 7",
  the prompt card and the choice row.
- The answer chip E (6) turns green only on sol1-laps L7 ("Six! That's choice E.").
- Never show the variant's answer 2, its strips, or "11" before variant-answer. The variant and try2 cards show only the
  variant question (no choices).
- Shown == said: numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
  Every spoken result stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. Never chain equations
  (`3 × 6 = 18`, then a separate row `18 → leaves 4`, never `3×6=18=14+4`). Write "leaves 4" in words, no "mod" or "≡".
- Exponents in KaTeX: `3^{100}`, `5^{100}`. No `\tfrac`.
- Answer reveals (sol1-laps L7, variant-answer L5): chime at the END of the reveal line; the lead-in line before it shows
  only `4 + 2 = ?` / `7 + 4 = 11` then `11 − 9 = ?`.
- Trap cards use error red `#ef4343`; the correct answer uses success `#21c45d`. Threes strip in primary `#0cc281`,
  fives strip in secondary `#7b61ff`, everywhere.

## Shared visual: remainder strips
A strip = a horizontal track of 6 round beads (~110 px, 24 px gap), each labelled with the power above it (`3^1` … `3^6`)
and its remainder inside the bead. A curved return arrow from bead 6 back over to bead 1 (the "lap"). Threes strip
y ≈ 300, fives strip y ≈ 560, left x ≈ 260. Beads fill one at a time, exactly when their remainder is said.
Threes: 3, 2, 6, 4, 5, 1. Fives: 5, 4, 6, 2, 3, 1. Bead 6 (the 1) gets a gold ring in both strips.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the big expression `3^{100} + 5^{100}` (KaTeX ~110 px) center, with a "÷ 7" chip to its right; under it, the
70-digit number scrolls in on two rows (mono font ~38 px is allowed here as decoration, it isn't read):
`78886090522101180541178010303485943` / `08063100812219995668975491414162626`, with a small counter "70 digits".
On "sticky note", a yellow sticky note (rotated −4°) slides in at the bottom right with a hand-drawn "?" only.
Numbers: 70 (the counter). No choices yet.

### question, 4 lines (full question card + choice row on screen by ~8 s)
- L1 "Hi, I'm Vantee.": the prompt card AND all five choice chips A–E (1, 2, 4, 5, 6) slide in together during this line,
  so both are fully on screen by ~8 s; the expression stays.
- L2: the prompt card is up; highlight `3^{100} + 5^{100}`. Numbers: 3, 100, 5.
- L3: highlight "divided by 7". Numbers: 7.
- L4: each choice chip pulses as its value is read: 1, 2, 4, 5, 6. Keep them visible through try1.

### asked, 2 lines
Right panel "What we know".
- L1: row `3^{100} = 3 × 3 × 3 × ⋯ × 3` with a brace "100 threes"; a "too big to write" stamp. Numbers: 3, 100.
- L2: a 0–6 number strip (seven boxes 0…6) labelled "remainder after ÷ 7". Numbers: 7, 0, 6.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice chips still visible, calm.

### sol1-three (chapter "Solution 1: remainder strips"), 5 lines
- L1: the empty threes strip (6 empty beads, power labels `3^1`…`3^6`) builds in. Numbers: 3, 7.
- L2: bead 1 fills: 3. A small rule tag under the strip: "next = last × 3, keep the leftover after ÷ 7". Numbers: 3.
- L3: side rows `3 × 3 = 9` → bead 2 = 2 (a "−7" chip flicks off the 9); then `2 × 3 = 6` → bead 3 = 6. Numbers: 3, 9, 2, 6.
- L4: `6 × 3 = 18` → bead 4 = 4; `4 × 3 = 12` → bead 5 = 5. Numbers: 6, 18, 4, 12, 5.
- L5: `5 × 3 = 15` → bead 6 = 1, gold ring + a small "3^6 leaves 1" tag. Numbers: 5, 15, 1, 6.

### sol1-five, 4 lines
Threes strip slides up (y ≈ 300, scale 0.85); the fives strip builds at y ≈ 560.
- L1: bead 1 = 5; `5 × 5 = 25` → bead 2 = 4. Numbers: 5, 25, 4.
- L2: `4 × 5 = 20` → bead 3 = 6; `6 × 5 = 30` → bead 4 = 2. Numbers: 20, 6, 30, 2.
- L3: `2 × 5 = 10` → bead 5 = 3; `3 × 5 = 15` → bead 6 = 1 (gold ring). Numbers: 10, 3, 15, 1.
- L4: both return arrows draw (bead 6 → bead 1), and a ghost bead 7 shows `1 × 3 = 3` / `1 × 5 = 5` landing back on bead 1.
  Tag "repeats every 6 steps". Numbers: 1, 3, 5, 6.

### sol1-laps, 8 lines
- L1: a running-track graphic: 16 lap tokens (small rings) drop in a row, a counter `16 × 6 = 96`, then a row
  `100 = 96 + 4` with "4 steps left". Numbers: 100, 6, 16, 96, 4.
- L2: each lap token shows "× 1"; a pointer walks 4 beads along both strips and stops on bead 4 (glow). No new numbers
  besides 1 and 4 (the bead index).
- L3: row `3^4 = 81`, then row `81 = 77 + 4`, bead 4 of the threes strip pulses: 4. Numbers: 3, 4, 81, 77. No other note.
- L4: row `5^4 = 625`. Numbers: 5, 4, 625.
- L5: row `625 = 623 + 2`, bead 4 of the fives strip pulses: 2. Numbers: 623, 2. No other note.
- L6: row `4 + 2 = ?`. Numbers: 4, 2.
- L7 "Six! That's choice E.": the `?` becomes `6`; chip E (6) turns green with ✓ (strong motion beat, chime at end). Numbers: 6.
- L8: small row `6 < 7 ✓ already a remainder`. Numbers: 6, 7.

### sol2 (chapter "Solution 2: one short of seven"), 8 lines
Short number-line segments with multiples of 7 as tall ticks; LABEL only the spoken multiples (28, 126, 35), other
ticks unlabelled.
- L1: row `3^3 = 27`; on a number line segment 21…28, a dot at 27 one step left of the 28 tick, label "28 − 1". Numbers: 3, 27, 28, 1.
- L2: row `5^3 = 125`; segment 119…126, dot at 125, "126 − 1". Then a pill "one short of a multiple of 7". Numbers: 5, 125, 126, 1, 7.
- L3: row `6 × 6 = 36`; segment 35…42 with a dot at 36, "35 + 1" ("one over"). Numbers: 6, 36, 35, 1.
- L4: two pills: "pair → one over (leaves 1)", "odd count → one short". Numbers: 1.
- L5: row `3^{99} = 27 × 27 × ⋯ × 27` with a brace "33 of them" and an "odd" tag; result pill "leaves 6". Numbers: 3, 99, 27, 33, 6.
- L6: row `6 × 3 = 18` and pill "leaves 4" (threes color). Numbers: 6, 3, 18, 4.
- L7: row `6 × 5 = 30` and pill "leaves 2" (fives color); then `4 + 2 = 6` green. Numbers: 5, 30, 2, 4, 6.
- L8: "When to use it" pill: "a small power lands right next to a multiple of 7". Numbers: 7.

### traps (chapter "Common traps"), 5 lines
One red trap card per wrong choice, headed by its letter and value; the voiced card is full opacity, the others dimmed.
- L1 (C, 4): card `3^{100} → leaves 4`, with `+ 5^{100}` greyed out and a "left out!" tag. Numbers: 4, 3, 100, 5.
- L2 (B, 2): card `5^{100} → leaves 2`, `3^{100}` greyed out. Numbers: 2, 5, 100, 3.
- L3 (A, 1): card with an "add the bases first" tag over `3^{100} + 5^{100}`, an arrow to `8^{100} → leaves 1`, then a red
  "≠" between `8^{100}` and `3^{100} + 5^{100}` (an inequality is correct, not a strike of a true equation). Numbers: 1, 8, 100.
- L4 (D, 5): mini strips with bead 3 (6 and 6) circled red and bead 4 circled green. Numbers: 5, 3, 4.
- L5: rows `6 + 6 = 12`, `12 → leaves 5`, then "4 steps left → spot 4" green. Numbers: 6, 12, 5, 4.

### variant (chapter "Your turn: a variant"), 1 line
Variant card: "What is the remainder when \(2^{100} + 5^{100}\) is divided by \(9\)?" big, center. No choices, no hints.
Numbers: 2, 100, 5, 9.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Variant: the answer"), 5 lines
Two fresh strips (same bead style, divisor tag "÷ 9"):
- L1: twos strip fills bead by bead: 2, 4, 8, 7, 5, 1 (gold ring on the 1). Numbers: 9, 2, 4, 8, 7, 5, 1.
- L2: fives strip: 5, 7, 8, 4, 2, 1 (gold ring); tag "6 steps". Numbers: 5, 7, 8, 4, 2, 1, 6.
- L3: row `100 = 16 laps + 4 steps`, bead 4 glows in both: 7 and 4. Numbers: 100, 16, 4, 7.
- L4: row `7 + 4 = 11`, then `11 > 9`, then `11 − 9 = ?`. Numbers: 7, 4, 11, 9.
- L5 "Two!": `?` → `2`, green badge "remainder 2" (chime at end). Numbers: 2.

### recap (chapter "Recap"), 3 lines
- L1: card "Remainders of powers go in laps. Look for the power that leaves 1: the strip restarts there." (both strips mini, gold beads). Numbers: 1.
- L2: card "Skip full laps → use the steps left over → add the small remainders." (no numbers)
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Catch you on the next lap!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"70 Digits Long!"**. Figure: the big expression `3^{100} + 5^{100}` with a
"÷ 7" badge, and the 70-digit number as a faint ribbon behind it, plus the yellow sticky note with a "?". Never 6, no
strips, no choice row.

## Title + thumb options (picked #1)
1. `3¹⁰⁰ + 5¹⁰⁰ Divided by 7: Remainder? | AMC 8 Number Theory` (58) + thumb "70 Digits Long!"
2. `A 70-Digit Sum Divided by 7 | AMC 8 Remainders` + "Sticky Note Math?"
3. `Remainder of 3^100 + 5^100 by 7 | AMC 8 Number Theory` + "Too Big to Write?"
4. `Two Giant Powers, One Small Leftover | AMC 8 Remainders` + "70 Digits Long!"
5. `What's Left When 3¹⁰⁰ + 5¹⁰⁰ Meets 7? | AMC 8 Number Theory` + "Sticky Note Only?"
#1 beats #3: the expression is what a parent or kid would type ("3^100 + 5^100 remainder 7"), and the superscripts read
cleanly on phones; the thumb carries the surprise claim from the hook, with no shared words.

## Query test
"3^100 + 5^100 divided by 7", "AMC 8 remainder of powers", "remainder of large powers" → title has the expression,
"Divided by 7", "Remainder", "AMC 8"; description line 3 has "remainders of powers".
