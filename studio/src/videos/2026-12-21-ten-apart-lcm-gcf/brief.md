# Build brief: 2026-12-21-ten-apart-lcm-gcf

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-433` (difficulty 5). Answer **40** (third
choice, index 2; the numbers are 15 and 25). Variant (differ by 4, LCM + GCF = 3 × sum) answer **24** (10 and 14).
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: keep visuals different** from `2026-11-19-lcm-gcf-squared` (c1-430, same g·x / g·y setup, "blocks" and a
list) and `2026-12-15-gcd-lcm-hidden-pairs` (AMC 10; its variant also lands on (x − 2)(y − 2) = 3). Here the look is
**two lockers** + the **rectangle area model** for the factoring trick. No block rows, no Venn diagram.

Bank prompt (verbatim on the question card): "Two positive integers \(a < b\) differ by \(10\). Their least common
multiple plus their greatest common factor is twice their sum. What is \(a + b\)?"
Choices (in this order): 20, 30, 40, 50, 60.

Hook pattern: **real-world setup** (one story line: Walter's two locker numbers are ten apart and hide a strange link;
then the question). No size claim, no method named, no choice ruled out.

## LETTER COLLISION (important)
The prompt uses lowercase a, b; the choices are normally lettered A–E. The narration NEVER says "choice A/B…" and never
says "a" or "b" as variables (it says "the small number", "the numbers", "their sum").
- Choice chips show the five values **without letters** (no A–E labels anywhere).
- Reveals highlight chips by value (the **40** chip).
- In the solution, the variables are **g** (GCF, brand green `#0cc281`), **x** and **y** (cofactors, purple `#7b61ff`),
  italic KaTeX. a and b appear only inside the verbatim prompt card.

## TTS notes
- "g", "x", "x y" are spoken letters. If `--check` hears "gee" wrong or merges "x y" into one word, reword minimally
  ("g times x, times y") and list the change. No line starts with a bare letter (checked).
- "two g x plus two g y" (sol1-setup L4): if it garbles, use "two times g x, plus two times g y".
- Sign-off has no hyphen.

## Global rules
- Never show 40, 15, 25, a ✓ on the 40 chip, "x = 3", "y = 5", "g = 5" or "(x − 2)(y − 2) = 3" before the scene where
  it is said (sol1-rectangle L5 for the product = 3; sol1-answer L3 for x, y; L4 for g; L5 for 15, 25; L7 for 40).
- Pre-pause scenes (intro, question, asked, try1) show no g, x, y, no rectangle, and no worked pair of numbers.
- Never show the variant's answer 24, the pair 10 / 14, g = 2 or "(x − 3)(y − 3) = 8" before variant-answer (the
  variant and try2 cards show only the variant question, no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Every spoken result stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One equation per row; never chain two
  equalities that aren't both true (write `75 + 5 = 80` and `2 × 40 = 80` as two rows). Use `\dfrac` if any fraction,
  never `\tfrac`.
- Answer reveals (sol1-answer L7, variant-answer L7): chime at the END of the line; the answer number has its own line.
- Trap rows use error red `#ef4343`; the correct values success `#21c45d`.

## Off-scale (verify.py checks)
No geometry figure. The only pre-pause visual is two lockers with "?" plates and a "10 apart" arc between them.
**No number line, no 0, no ticks, no scale**: the gap 10 must not work as a ruler. The two lockers are the same size,
side by side (centers x = 760 and x = 1160, y = 470, each 300 × 520), the arc above them labelled "10 apart".
The rectangle in sol1-rectangle is **symbolic**: width 820, height 380 (ratio ≈ 2.2, far from 5 : 3), no grid, no unit
squares, sides labelled only x and y; the cut strips are drawn 90 px wide each (not to scale with anything).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the two lockers (grey-blue doors, vents, a number plate on each showing "?"), "10 apart" arc above.
Small name tag "Walter" over the left locker. On "strange link" a faint dashed link line pulses between the two plates.
Numbers on screen: 10.

### question, 4 lines
Lockers shrink to the top-left (scale 0.45, centred x ≈ 330, y ≈ 230). The full prompt card appears on L1
("Hi, I'm Vantee.") at right/center; the choice chips row (20, 30, 40, 50, 60, no letters) appears with it, so the full
question AND the choice row are on screen by ~5–8 s.
- L2: highlight "differ by 10".
- L3: highlight "least common multiple plus their greatest common factor" and "twice their sum".
- L4: highlight "a + b"; chips pulse one by one as each value is said.

### asked, 2 lines
"What we know" panel.
- L1: two rows: "GCF = biggest number dividing both", "LCM = smallest number both divide". No example numbers.
- L2: big row `LCM + GCF = 2 × (sum)` and a goal pill "Find the sum". Numbers: 2.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`; prompt card + chips still visible, calm.

### sol1-setup (chapter "Solution 1: pull out the GCF"), 5 lines
The two lockers return small at the top-left; their plates now read `g·x` and `g·y`.
- L1: rows `small = g × x`, `big = g × y`, note "x < y". No numbers.
- L2: note "x and y share no factor > 1" (else g isn't the greatest). Numbers: 1.
- L3: row `LCM = g × x × y` (g green, x y purple). No new numbers.
- L4: row `gxy + g = 2gx + 2gy`. Numbers: 2.
- L5: every g glows green, then they fade out together (morph), leaving `xy + 1 = 2x + 2y`. Numbers: 1, 2.

### sol1-rectangle, 5 lines (the aha, strong motion beat on L4–L5)
- L1: morph `xy + 1 = 2x + 2y` → `xy − 2x − 2y = −1` (the 2x, 2y travel left; the 1 travels right as −1). Top row.
- L2: the symbolic rectangle (820 × 380, centred x = 960, y = 560), sides labelled x (bottom) and y (left), area label
  `xy` in the middle.
- L3: two vertical strips (each 90 px wide, on the right edge) slide out and away, labelled `2y` in total; then two
  horizontal strips (top edge) slide out, labelled `2x`. Show the strips overlapping in the top-right corner.
- L4: the top-right 2 × 2 corner flashes red ("cut twice"), and a `+4` tile drops back in. The remaining rectangle
  highlights green with labels `x − 2` (bottom) and `y − 2` (left). Numbers: 2, 4.
- L5: row `xy − 2x − 2y + 4 = −1 + 4` then the next row `(x − 2)(y − 2) = 3` (two rows, not one chain). Numbers: 4, 2, 3.

### sol1-answer, 7 lines
- L1: `3 = 1 × 3` → `x − 2 = 1`, `y − 2 = 3` (x is the smaller). Numbers: 3, 1, 2.
- L2: red row `(−1) × (−3)` → `x = 1, y = −1` struck (negative). Numbers: 1, 3 (and the −1 shown).
- L3: `x = 3`, `y = 5` green; small check "share no factor ✓". Numbers: 3, 5.
- L4: lockers again: plates `g·3` and `g·5`, arc rows, written as two rows `5g − 3g = 2g` and
  `2g = 10` → `g = 5`. Numbers: 5, 3, 2, 10.
- L5: plates flip to 15 and 25: rows `5 × 3 = 15`, `5 × 5 = 25`. Numbers: 5, 3, 15, 25.
- L6: row `15 + 25 = ?` (no answer yet).
- L7: `= 40`, the 40 chip turns green ✓ (chime at end). Numbers: 40.

### sol2 (chapter "Solution 2: test the choices"), 8 lines
A 5-row table, columns: sum | numbers | LCM + GCF | 2 × sum. Rows fill one per line.
- L1: header + the rule row `small = (sum − 10) ÷ 2`, `big = small + 10`. Numbers: 10, 2.
- L2: row 20 | 5, 15 | 15 + 5 = 20 | 40, red ✗. Numbers: 20, 5, 15, 40.
- L3: row 30 | 10, 20 | 20 + 10 = 30 | 60, red ✗.
- L4: row 40 | 15, 25 | 75 + 5 = 80 | 80, green ✓.
- L5: row 50 | 20, 30 | 60 + 10 = 70 | 100, red ✗.
- L6: row 60 | 25, 35 | GCF 5, LCM 175 (fill in the LCM + GCF cell only on L7).
- L7: cell `175 + 5 = 180`, last cell 120, red ✗. Numbers: 180, 120.
- L8: pill "Choices given? Test them. No choices? Solution 1." No new numbers.

### traps (chapter "Common traps"), 3 lines
Red trap cards.
- L1: card "Dropped the word *twice*" with the 20 and 30 chips. Numbers: 20, 30.
- L2: rows `15 + 5 = 20 = sum` → write as `15 + 5 = 20` and "= the sum, not 2 × sum"; same for `20 + 10 = 30`.
  Numbers: 15, 5, 20, 10, 30.
- L3: card "Forgot × g": `3 + 5 = 8` (8 is not a choice), then green `5 × 3 = 15`, `5 × 5 = 25` ghosted back.
  Numbers: 3, 5, 8 (15/25 already shown earlier).

### variant (chapter "Your turn: a variant"), 2 lines
Variant card: "Two positive whole numbers differ by 4. Their LCM plus their GCF is 3 times their sum. What is their
sum?" Two plain lockers with "?" and a "4 apart" arc. Numbers: 4, 3.

### try2 (pause, hold 5)
`<Countdown seconds={5}>` with the variant card.

### variant-answer, 7 lines
- L1: row `xy + 1 = 3x + 3y`. Numbers: 1, 3.
- L2: small symbolic rectangle (same style, 640 × 300), three strips cut each way, the corner tile drops back in
  WITHOUT a number label (9 is not spoken); row `(x − 3)(y − 3) = 8`. Numbers: 3, 8.
- L3: rows `8 = 1 × 8 → x = 4, y = 11` and `8 = 2 × 4 → x = 5, y = 7`. Numbers: 1, 8, 2, 4, 11, 5, 7.
- L4: row `11 − 4 = 7` with "7g = 4? ✗" red; row `7 − 5 = 2`, `2g = 4` → `g = 2` green. Numbers: 11, 4, 7, 5, 2.
- L5: lockers show 10 and 14; rows `70 + 2 = 72` and `72 = 3 × (sum)`. Numbers: 10, 14, 70, 2, 72, 3.
- L6: row `10 + 14 = ?`.
- L7: `= 24` green (chime at end). Numbers: 24.

### recap (chapter "Recap"), 2 lines
- L1: three step pills: "1. Pull out the GCF: g·x, g·y" → "2. Rectangle trick: factor" → "3. The gap gives g".
- L2: `<SignOff start={at(recap, 1, 0.1)} text="Draw that rectangle on your next tough one. See you soon!" />`

## Title + thumb (5 pairs)
1. "10 Apart: LCM + GCF = Twice the Sum? | AMC 8 GCF & LCM" (54) / thumb "Crack the Pair?"  **← picked**
2. "Two Numbers 10 Apart, One Odd Link | AMC 8 GCF and LCM" (54) / "Which Pair Fits?"
3. "LCM + GCF Is Twice the Sum: Find It | AMC 8 Number Theory" (57) / "10 Apart?"
4. "Walter's Locker Numbers: 10 Apart | AMC 8 GCF and LCM" (53) / "Spot the Link?"
5. "10 Apart, LCM + GCF = 2 × Sum? | AMC 8 Number Theory" (52) / "Find Both Lockers"
Pick 1: it states the whole puzzle in search words (LCM, GCF, sum) inside 40 chars; #2 hides the condition.

## Thumb (`Thumb` export, `ThumbFrame`)
Chip "AMC 8 Practice"; hook "Crack the Pair?" at 96 px; figure: the two lockers big with "?" plates, the "10 apart"
arc, and under them the row `LCM + GCF = 2 × sum`. No answer, no choices, no 15/25/40.
