# Build brief: 2026-12-15-nines-fall-short

AMC 10-style explainer, question `amc_practice_amc10_number_theory_template:c4-105` (difficulty 5). Answer **44** (choice B,
index 1). Variant (digit sum 150, divisible by 11, first two digits) answer **33**.
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, with a few `captions` overrides. Line numbers are 1-based within each scene
(`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twin (same topic, different problem): `2026-11-30-eleven-digit-sum-13` (counts six-digit numbers, digit sum 13, divisible
by 11; it numbered places from the LEFT with a table). Keep visuals different: here places are numbered from the RIGHT, and the
core visual is a long "strip of nines" with red "shortfall" dents. Space the two apart when publishing.

Bank prompt (verbatim on the question card): "Let \(N\) be the smallest positive integer whose digits add up to \(2024\) and
that is divisible by \(11\). What two-digit number is formed by the first two digits of \(N\)?"
Choices (A–E): 17, 44, 49, 89, 98.

Hook pattern: **trap-first** (the bank's tempting trap 89 = choice D, not adjacent to the answer B). Intro names Tobias's
start 8, 9 and that 11 doesn't divide it; it names no method and no size claim.

## Global rules
- **Full question card AND the A–E choice row on screen by ~8 s** (from question L2 at the latest; build the card + choice row
  in during "Hi, I'm Vantee." if needed). Choice values highlight as L5 reads them.
- Never show 44 (as a number, as two 4 tiles side by side, or a ✓ on chip B) before sol1-front L4 "Forty-four!".
  Only the FIRST tile may show 4 before that (sol1-front L1, where "four" is spoken); the second tile stays an unresolved
  red "9 − 5" until L4. Never show "5 and 5" / "a = b" before sol1-226 L4.
- Never show the variant's answer 33 (or two 3 tiles), "6 and 6", or "18 digits works" before variant-answer L5/L7
  (6 and 6 on L5; 33 and any 3 tile only on L7).
  The variant + try2 cards show only the variant question (no choices).
- Pre-pause scenes (intro..try1) show no 225/226, no "shortfall", no alternating-sum rule.
- Shown == said: each line's NEW numbers are listed below; nothing else new appears. Every spoken result stays on screen ≥ 2 s.
- Numbers ≥ 48 px; KaTeX rows ≥ 56 px; use `\dfrac` if any fraction (none needed), never `\tfrac`. One equation per row;
  never chain false equalities.
- No "mod", no "≡". Answer reveals (sol1-front L4, variant-answer L6): chime at the END of the line.
- Colors: nines in neutral dark; shortfall / losses in red `#ef4343`; odd places teal `#0cc281`, even places violet `#7b61ff`
  (place-number chips under tiles in those colors); correct result green `#21c45d`.
- No figure to scale: there is no geometry. The long numbers are drawn as a strip of ~14 digit tiles with an ellipsis tile
  "…" and a brace label (e.g. "224 nines"), never 225 real tiles.

## Shared visual: the digit strip
A horizontal row of digit tiles (~90 px wide), right-aligned so the ones digit is at the right end, x ≈ 1700. Under each
visible tile a small place chip ("1", "2", "3", … from the right; "225"/"226" under the leftmost tile), teal for odd, violet
for even. Middle collapsed into an "…" tile with a brace above: "224 nines" (or whatever the line says).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: Tobias's strip `8 9 9 … 9 9` big, center, brace "all nines" over the tail, a small name tag "Tobias". Right of it,
a chip "÷ 11" that shakes and gets a red ✗ on "eleven won't divide it". Numbers: 8, 9, 11. Nothing else.

### question, 5 lines
Strip shrinks to the top (y ≈ 150, scale 0.6). Prompt card + choice row (A 17 · B 44 · C 49 · D 89 · E 98, KaTeX-free chips)
appear on L1 so both are up by ~8 s.
- L2: highlight "smallest positive integer". L3: highlight "digits add up to 2024" and "divisible by 11". Numbers: 2024, 11.
- L4: highlight "first two digits". L5: chips pulse one by one as read.

### asked, 1 line
Two rows on a "What we know" panel: "fewer digits → smaller number"; "same length → smaller front digits win" (example
pictograms with blank tiles only, no numbers).

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row visible.

### sol1-length (chapter "Solution 1: count the shortfall"), 3 lines
- L1: row `224 × 9 = 2016`; a strip "9 9 … 9" with brace "224 nines". Numbers: 9, 224, 2016.
- L2: one more tile slides in at the left → brace "225 digits"; row `225 × 9 = 2025`. Numbers: 225, 2025.
- L3: row `2025 − 2024 = 1` ("1 too many"); one tile dents red and becomes 8 (position unknown: it hops between a few spots,
  with a "?" chip). Numbers: 1, 225, 8, 9.

### sol1-test, 3 lines
Right panel rule card.
- L1: place chips 1, 2, 3, … appear under a generic strip from the right, odd teal, even violet. Rule text "add odd places;
  add even places". Number: 11.
- L2: rule text "difference = odd sum − even sum; 11 divides N exactly when 11 divides the difference" (0 counts). Number: 11.
- L3: example `121`: tiles 1 2 1 with chips 3 2 1; row `1 + 1 − 2 = 0`, then `121 = 11 × 11`. Numbers: 121, 1, 2, 0, 11.

### sol1-225, 3 lines
- L1: 225-digit strip, place chips; two counters "odd: 113", "even: 112". Numbers: 225, 113, 112.
- L2: all nines: row `113 × 9 − 112 × 9 = 9` (write "odd − even = 9", keep it one row). Then the 8 drops onto a TEAL
  (odd) tile: row `9 − 1 = 8`. Numbers: 9, 8 (1 is the "one too many" already on screen; if you want it shown, show it).
- L3: the 8 moves to a VIOLET (even) tile: row `9 + 1 = 10`. Then "8 ✗, 10 ✗: not multiples of 11", and a "+1 digit" tag.
  Numbers: 10, 11.

### sol1-226, 4 lines
- L1: strip grows to 226 (brace "226 digits"), row `226 × 9 = 2034`, then `2034 − 2024 = 10` labelled "shortfall".
  Numbers: 226, 2034, 2024, 10.
- L2: counters "odd: 113", "even: 113", row "all nines: difference 0". Numbers: 113, 0.
- L3: two red buckets: "odd loss" (teal border) and "even loss" (violet border), with "odd loss + even loss = 10" and
  "difference = even loss − odd loss". Number: 10.
- L4: a slider of splits (0+10, 1+9, …) shows differences −10…10, all inside a band that never reaches ±11; it lands on
  5 | 5 (green). Rows: "differ by at most 10", `5 + 5 = 10`. Numbers: 10, 11, 5. (Don't show any other split's numbers as
  big text, only as the small slider ticks.)

### sol1-front, 4 lines
Strip: leftmost tile (chip "226", violet) and the next (chip "225", teal), then "…" with brace "224 nines".
- L1: leftmost tile: `9 − 5 = 4`. Numbers: 9, 5, 4.
- L2: second tile gets a red dent labelled `9 − 5` (NOT resolved to 4 yet); tail glows "nines". Numbers: 5.
- L3: brace over the first two tiles. No new numbers.
- L4: the second tile resolves to 4, then big "44"; chip B turns green ✓; chime at line end. Under the strip, small checks: "digit sum 4 + 4 + 224 × 9 = 2024"
  and "difference 0 ✓" (silent support; keep it small or omit it, since it isn't spoken: omit if in doubt).

### sol2 (chapter "Solution 2: start from all nines"), 6 lines
- L1: 226 nines strip; brackets group the tiles in pairs "99 | 99 | … | 99"; row `99 = 11 × 9`. Numbers: 226, 99, 11, 9.
- L2: column subtraction: `999…9` minus `D` equals `N` (D's tiles red). Number: 11.
- L3: D's tiles show each digit as "9 − N's digit"; row "digits of D add to 10". Numbers: 9, 10.
- L4: two rows: "11 divides N ⇔ 11 divides D" (write it in words: "N works exactly when D works") and "smallest N ⇔
  biggest D". No numbers.
- L5: D's strip becomes `5 5 0 0 … 0` (5 on the violet 226 tile, 5 on the teal 225 tile). Numbers: 11, 10, 5.
- L6: subtraction completes: `9 − 5 = 4` twice → "44" (green). Then a pill "Use it when the digits are almost all nines".
  Numbers: 9, 5, 44.

### traps (chapter "Common traps"), 6 lines
One red card per wrong choice, headed by its letter + value; voiced card full opacity, others dimmed.
- L1 (D 89): Tobias's strip `8 9 9 … 9` (225 digits), row "digit sum 2024 ✓", "difference 8 ✗". Numbers: 89, 8.
- L2 (E 98): strip `9 8 9 … 9` (225 digits), 8 on a violet tile, "difference 10 ✗". Numbers: 98, 8, 10.
- L3 (A 17): 226-digit strip `1 7 9 … 9`, a red "10" shortfall bracket over the first two tiles. Numbers: 17, 226, 10.
- L4: losses red: 8 under the 1, 2 under the 7; rows `9 − 1 = 8`, `9 − 7 = 2`; "8 and 2 ≠ 5 and 5"; "11 ✗". Numbers: 1, 8, 7, 2, 5, 11.
- L5 (C 49): strip `4 9 … 9 4` (226 digits, the second 4 at the ones place, teal). Numbers: 49, 5.
- L6: "11 ✓" but a comparison `49…94 > 44…9` with the second tile 9 vs 4 highlighted. Numbers: 11, 4.

### variant (chapter "Your turn: digit sum 150"), 2 lines
Card: "Digits add up to 150. Smallest such number divisible by 11? First two digits?" Numbers: 150, 11. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Digit sum 150: the answer"), 7 lines
- L1: rows `16 × 9 = 144` ("too few"), `17 × 9 = 153` ("3 too many"). Numbers: 16, 144, 17, 153, 3.
- L2: 17-digit strip, counters "odd: 9", "even: 8", "difference 9". Numbers: 17, 9, 8.
- L3: row of four chips 6, 8, 10, 12, each ✗. Numbers: 3, 6, 8, 10, 12, 11.
- L4: `18 × 9 = 162`, `162 − 150 = 12`. Numbers: 18, 162, 150, 12.
- L5: a split slider (0|12 … 12|0) whose differences are even ticks from −12 to 12; "even, at most 12"; only 0 lights up;
  then pills "6 | 6". Numbers: 12, 0, 6.
- L6: first two tiles get red dents labelled `9 − 6` (unresolved, no 3 shown). Numbers: 9, 6.
- L7: both tiles resolve to 3, big "33" green, chime at line end. Number: 33.

### recap (chapter "Recap"), 2 lines
- L1: the strip of nines with red dents, labels "nines − shortfall" and "the 11 test splits it: odd | even".
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Have fun testing!" />`.

## Thumb (`Thumb`, lib/Thumb.tsx ThumbFrame)
Chip "AMC 10 Practice". Hook (red, 96 px): **"Why Not 89?"**. Figure: Tobias's strip `8 9 9 9 … 9` big with a brace
"digit sum 2024" and a "÷ 11 ✗" chip. No answer, no choice row.

## Title + thumb options (picked: 1)
1. "Smallest Number: Digits Add to 2024 | AMC 10 Number Theory" + "Why Not 89?"
2. "Why Does 8999…9 Fail? | AMC 10 Number Theory" + "Fix Tobias's Number"
3. "2024 From Digits, Divisible by 11 | AMC 10 Number Theory" + "Shortest Is Wrong?"
4. "Smallest Multiple of 11 With Digit Sum 2024 | AMC 10 Number Theory" (too long) + "All Nines?"
5. "226 Digits, but Which Ones? | AMC 10 Number Theory" (leaks the length) + "Nines Fall Short"
