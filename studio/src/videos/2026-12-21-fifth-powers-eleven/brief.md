# Build brief: 2026-12-21-fifth-powers-eleven

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-474` (difficulty 5). Answer **0**
(choice A, index 0). Variant (1³ + 2³ + … + 14³ divided by 13) answer **1**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twin / neighbours (keep visuals different): `2026-10-30-powers-of-two-remainder` (remainder cycle of 2ⁿ mod 7, cycle
strips), this batch's `2026-12-21-seventy-digit-sum` (3¹⁰⁰ + 5¹⁰⁰ mod 7, "remainder strips in laps"), the Core Formula
`2026-11-12-modular-arithmetic`. Do NOT use a repeating remainder strip/lap visual here. This video's look = ten base tiles
joined by partner ARCS, and a two-colour remainder board.

**No figure.** The bank has no SVG. Nothing is drawn to scale, so there is no off-scale concern.

Bank prompt (verbatim on the question card): "What is the remainder when \(1^5 + 2^5 + 3^5 + \cdots + 10^5\) is divided
by \(11\)?"
Choices (in this order, lettered A–E): 0, 1, 5, 6, 10.

Hook pattern: **trap-first** with the trap 10 (choice E, far from the answer 0, so it doesn't narrow toward A). Felipe is
the assigned name. The hook names no method and makes no size claim.

## Global rules
- Never show 0 as the answer, a ✓ on choice A, or "multiple of 11" for the WHOLE sum before sol1-answer L1 (0 itself: L3).
  Pair results (100001 = 11 × 9091, 59081 = 11 × 5371) first appear in sol1-pairs L4 / L6.
- Never show "220825", "ends in 5", "8850", "120825" before the traps scene.
- Never show the variant's answer 1 (or "14³ leaves 1", "6 pairs") before variant-answer. The variant and try2 cards show only
  the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
  Every spoken result stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. Use `\dfrac` if any fraction
  (none needed). Never `\tfrac`. Never chain equations (`1+10^5 = 100001 = 11×9091` → two rows: `1⁵ + 10⁵ = 100001` and
  `100001 = 11 × 9091`).
- No "mod", no "≡" on screen. Write "leaves 10", "×", "+", "−".
- Answer reveals (sol1-answer L3, variant-answer L5): chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct answer uses success `#21c45d`.
- Full question card AND the choice row on screen by ~8 s (question L2–L4; the choice row lands at the latest on L4).

## Shared visual: the partner tiles
Ten rounded tiles in a row, centred, each ~120 px wide, labelled 1⁵, 2⁵, …, 10⁵ (base big, exponent small but ≥ 40 px).
Partner arcs (drawn ABOVE the row, nested like a rainbow): 1–10 outermost, 2–9, 3–8, 4–7, 5–6 innermost, each arc a
different tint of primary `#0cc281` / secondary `#7b61ff`, with a small "= 11" bubble at the arc's top once said.
Reused small (scale 0.55, top of stage, y ≈ 110) in sol1-why, sol1-answer, sol2 and traps.
Variant tiles: 1³ … 14³ (14 tiles, ~100 px), arcs 1–12 … 6–7; 13³ and 14³ sit to the right, un-arced.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the ten tiles row (no arcs) under a big "÷ 11" chip, plus a notebook-style card at the right: "Felipe: 10" with
a hand-drawn circle around 10 (draws on "circled ten"). On "slip" a small red "?" wobbles beside it.
Numbers: 10, 11 (the 1⁵…10⁵ tiles are the problem itself). No arcs, no remainders.

### question, 4 lines
Tiles shrink up (scale 0.7, y ≈ 180); the full prompt card appears under them on L1 ("Hi, I'm Vantee.").
- L2: highlight "1⁵ + 2⁵ + 3⁵ + ⋯" in the prompt. Numbers: 1, 2, 5.
- L3: highlight "10⁵" and "divided by 11". Numbers: 10, 11.
- L4: choice row slides in, chips "A 0", "B 1", "C 5", "D 6", "E 10", each lit as it's said.

### asked, 3 lines
Right panel "What we know".
- L1: row `2⁵ = 2 × 2 × 2 × 2 × 2` then a second row `2⁵ = 32` (the five 2s light one by one). Numbers: 2, 5, 32.
- L2: row "remainder = what's left after taking out all the 11s". Example: 25 dots in rows of 11 → two full rows of 11
  (22) boxed, 3 dots left over, label "25 leaves 3". Numbers: 25, 3 (11 is the divisor, 22 implied by the boxed rows: do
  NOT write 22 as a number).
- L3: row `10⁵ = 100000` with a big stack/odometer feel; a "slow!" stamp. Numbers: 10, 5, 100000.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice row still visible, calm.

### sol1-pairs (chapter "Solution 1: pair the partners"), 6 lines
Tiles at full width, y ≈ 420.
- L1: title pill "Strategy: pair up the terms".
- L2: arcs draw one by one on "one with ten", "two with nine", "three with eight", then 4–7 and 5–6 draw quickly at the end
  of the line; on "adds to eleven" each arc gets its "= 11" bubble. Numbers: 1, 10, 2, 9, 3, 8, 11 (4,7,5,6 shown as tiles
  only; their bubbles say 11).
- L3: arc 1–10 glows; below: row `1⁵ + 10⁵ = 100001`. Numbers: 1, 10, 5, 100001.
- L4: row `100001 = 11 × 9091`, then a green "remainder 0 for this pair" tag on the arc (small, on the ARC, not on the
  answer row; it's this pair only). Numbers: 100001, 11, 9091.
- L5: arc 2–9 glows; rows `2⁵ = 32`, `9⁵ = 59049`. Numbers: 2, 9, 5, 32, 59049.
- L6: rows `32 + 59049 = 59081` and `59081 = 11 × 5371` (separate rows), green tag on arc 2–9. Numbers: 59081, 11, 5371.

### sol1-why, 6 lines
Small tiles at top; arc 2–9 highlighted. Main stage = algebra rows.
- L1: "Lucky?" pill, then row `9 = 11 − 2`. Numbers: 9, 11, 2.
- L2: row `9⁵ = (11 − 2)(11 − 2)(11 − 2)(11 − 2)(11 − 2)`. Numbers: 9, 5, 11, 2.
- L3: show the expansion idea: from each bracket pick 11 or −2; most picks (shown as a few sample products, all containing
  an 11 in `#7b61ff`) fade into a block labelled "multiple of 11"; the one pick of −2 from every bracket stays:
  `(−2)(−2)(−2)(−2)(−2)` in red. Numbers: 11, 2, 5.
- L4: row `(−2)⁵ = −32` (five minus signs → one minus), then `9⁵ = (multiple of 11) − 32`. Numbers: 5, 32, 9, 11.
- L5: row `9⁵ + 2⁵ = (multiple of 11) − 32 + 32`; the −32 and +32 strike out together; result row
  `9⁵ + 2⁵ = multiple of 11`. Numbers: 2, 5, 32, 11.
- L6: all five arcs pulse once; side note "works because 5 is odd". Numbers: 5.

### sol1-answer, 3 lines
- L1: tiles with all five arcs green; "5 pairs × (multiple of 11)" → "whole sum = multiple of 11". Numbers: 5, 11.
- L2: row "sum ÷ 11 leaves …" with an empty box. Numbers: 11. (Lead-in: no 0 shown.)
- L3: 0 drops into the box (success green), choice chip A lights with ✓, chime at line end. Numbers: 0.

### sol2 (chapter "Solution 2: remainders only"), 8 lines
A 2×5 remainder board: columns = the five partner pairs (top row k = 1..5, bottom row its partner 10..6), each cell shows
k⁵ and, once computed, a remainder badge. Badges: remainder 1 = primary `#0cc281`, remainder 10 = secondary `#7b61ff`.
- L1: title pill "Keep only the remainders".
- L2: cell 2⁵: `32`, then 32 dots → two boxed rows of 11 (row label `22`) + 10 left → badge "10". Numbers: 2, 5, 32, 22, 10.
- L3: cell 3⁵: `243 = 22 × 11 + 1` shown as two rows: `243` and `22 × 11 = 242`, then badge "1". Numbers: 3, 5, 243, 22,
  11, 242, 1. (Do not chain `243 = 242 + 1 = …`.)
- L4: remaining badges fill in quickly (1⁵→1, 4⁵→1, 5⁵→1, 6⁵→10, 7⁵→10, 8⁵→10, 9⁵→1, 10⁵→10), then a tally "1 × 5,
  10 × 5". Numbers: the badges 1 and 10, 5.
- L5: column 3/8 highlighted: 3⁵ badge "1", 8⁵ badge "10"; every column turns out "1 + 10". Numbers: 3, 1, 8, 10.
- L6: row `5 × 1 + 5 × 10 = 55`. Numbers: 5, 1, 10, 55.
- L7: row `55 = 5 × 11` and "leaves 0", "Same answer!" pill (0 is already revealed). Numbers: 55, 5, 11.
- L8: "When to use it?" pill: "no partners to pair up → list the remainders". No new numbers.

### traps (chapter "Common traps"), 6 lines
Choice chips B–E as four trap cards in red, one per pair of lines; the small tile row stays at top.
- L1–L2: card "E 10". L1: row "every 5th power leaves 1?" (assumption, struck later). L2: ten "1" badges → `= 10`, then
  the real board from sol2 flashes: half the badges are 10 → red ✗. Numbers L1: 10, 5, 1; L2: 10, 1, 10.
- L3: card "B 1": tiles 1⁵…9⁵ only (10⁵ tile greyed out, struck), row `1⁵ + ⋯ + 9⁵ leaves 1` (do not show the
  unspoken total 120825). Numbers: 1, 9, 5, 1.
- L4: card "C 5": row `1⁵ + ⋯ + 10⁵ = 220825` with the last digit 5 circled, and "÷ 10 → leaves 5". Numbers: 10, 5.
  (220825 is unspoken: show it smaller than the circled 5, as the thing "ends in a five" points at; it's the only
  unspoken number allowed, and only from traps L4 on.)
- L5: card "D 6": partner arcs with "same remainder?" in red (wrong idea). Numbers: 6.
- L6: row `2 × (1⁵ + 2⁵ + 3⁵ + 4⁵ + 5⁵) = 8850`, then `8850 leaves 6`. Numbers: 8850, 6 (the first five terms are tiles).

### variant (chapter "Your turn: a variant"), 2 lines
Variant card: "What is the remainder when 1³ + 2³ + 3³ + ⋯ + 14³ is divided by 13?" with the 14 variant tiles (no arcs).
- L1: tiles appear. Numbers: 1, 2, 14, 3.
- L2: "÷ 13" chip. Numbers: 13.

### try2 (pause, hold 5)
Variant card still visible, `<Countdown seconds={5}>`. No answer anywhere.

### variant-answer, 5 lines
- L1: arcs 1–12, 2–11, … 6–7 draw, each "= 13". Numbers: 1, 12, 2, 11, 13.
- L2: "power 3 is odd" note; all six arcs turn green "multiple of 13"; tile 13³ turns green too. Numbers: 3, 13.
- L3: tile 14³ alone in red outline: row `14 = 13 + 1` → "14³ leaves what 1³ leaves". Numbers: 14, 13, 1.
- L4: row "sum ÷ 13 leaves …" empty box (no answer). Numbers: 13.
- L5: 1 drops into the box, success green, confetti-light; chime at the END of the line. Numbers: 1.

### recap (chapter "Recap"), 2 lines
- L1: rule card: "Odd power + two bases adding to the divisor → the divisor divides the sum of their powers", with a tiny
  example `1⁵ + 10⁵ = 11 × 9091`. (Exact rule; don't say "always" beyond this.)
- L2: `<SignOff start={at('recap', 1, 0.1)} text="Hunt for partners before you multiply anything. Happy pairing!" />`

## Thumb (`Thumb` export, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px, red trap): **"Felipe Says 10?"**. Figure: the big sum `1⁵ + 2⁵ + ⋯ + 10⁵` with "÷ 11"
and two or three partner arcs (no "= 11" bubbles, no remainders). No answer, no choice row, no captions.

## Title / thumb pairs (picked #1)
1. "1⁵ + 2⁵ + … + 10⁵ ÷ 11: Remainder? | AMC 8 Number Theory" / "Felipe Says 10?"  ← picked: the sum itself is the
   strongest search+curiosity hook and the thumb adds the trap in other words.
2. "Felipe Says 10: Fifth Powers ÷ 11 | AMC 8 Number Theory" / "Find the Slip" (runner-up: the name means nothing in search)
3. "Add Up to 10⁵, Divide by 11: What's Left? | AMC 8 Remainders" / "Ten Big Powers"
4. "Sum of Fifth Powers Divided by 11 | AMC 8 Remainders" / "No Calculator Needed"
5. "Ten Fifth Powers, One Remainder | AMC 8 Number Theory" / "Felipe Circled 10"
