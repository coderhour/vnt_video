# Build brief: 2026-12-21-two-power-plus-n

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-227` (difficulty 5). Answer **10** (choice B,
index 1). Variant (7ⁿ + n a multiple of 10, n from 1 to 60) answer **6**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins (keep visuals different):** `2026-12-14-two-power-tests` (2ⁿ−1 by 7 and 3ⁿ−1 by 11: remainder-loop
tables and a "pair clock"), `2026-11-12-modular-arithmetic` ex3 (3ⁿ + n³ by 5, two rows over n = 1..20) and
`2026-12-14-self-powers-end-six`. Don't reuse a remainder table / pair clock / two stacked rows look. This video's
look is **last-digit tiles and a 1–100 number grid** (see below).
Twin call: the formula video's ex3 uses the same "one block of 20, times 5" method as our Solution 2, but it is a
different problem (3ⁿ + n³ by 5, no parity step) inside a Core Formula video; our Solution 1 (parity + last-digit
matching, two cases) is a different route. Judged NEAR, flagged to the orchestrator.

## TTS notes
- "two to the n, plus n": if `--check` hears "and" / "end" for the bare n, reword to "plus n itself" and list the change.
- "two to the sixty-sixth" must be heard as "sixty-sixth" (not "sixty-six"); re-roll if it blurs.

**No figure.** Number theory: a big-number intro row, a last-digit loop wheel, a 10×10 grid of 1–100, and equation rows.
Nothing is to scale, so there is no off-scale concern.

Bank prompt (verbatim on the question card): "For how many whole numbers \(n\) from 1 to 100 is \(2^n + n\) a multiple
of \(10\)?" Choices (in this order, lettered A–E): 5, 10, 20, 25, 50.

Hook pattern: **surprise claim** ("Kendra wears number sixty-six. Two to the sixty-sixth, plus sixty-six, ends in zero!"):
a true, checkable fact. It gives one working n but no count and no method name, so it narrows no choice.

## Global rules
- The answer 10 is also the modulus. "multiple of 10" may appear anywhere. The COUNT 10 (a "10" badge, a ✓ on chip B,
  "5 + 5", "2 × 5") must not appear before sol1-six L4. Before the pause (intro, question, asked, try1) don't show any
  n list, "even", the loop 2, 4, 8, 6, "20" as a period, or any count.
- Never show the variant's answer 6, its lists (13, 33, 53 / 7, 27, 47) or "3 + 3" before variant-answer L6 (lists appear
  on their own lines L3/L4; the 6 badge only on L6). The variant and try2 cards show only the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Every spoken result stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. No "mod", no "≡".
  Write powers as KaTeX `2^n`, `7^n`, `2^{66}`. No chained equations (`16 + 4 = 20` is one row; never `16+4=20=…`).
- Answer reveals (sol1-six L4, variant-answer L6): chime at the END of the line; these are the strong motion beats.
- Trap cards use error red `#ef4343`; correct counts use success `#21c45d`. Hits = green, misses = soft red/grey.
- Answer-choice row (A 5, B 10, C 20, D 25, E 50) must be on screen with the full question card by ~8 s.

## Shared visuals
- **Last-digit tile**: a number written in grey with its LAST digit in a bold coloured tile (power digits in `#7b61ff`,
  n's digit in `#0cc281`, the sum's last digit green if 0, red otherwise).
- **Loop wheel**: four slots on a circle, clockwise: 2, 4, 8, 6 (slot labels "1st, 2nd, 3rd, 4th spot"), arrow cycling
  round. Purple.
- **Hundred grid**: 10×10 grid of 1–100 (cells ~64 px, top-left x ≈ 1080, y ≈ 160). Cells light up as numbers are spoken.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: a small jersey/number badge "66" top-left (purple, Kendra's name under it), and centered three rows, right-aligned:
`2^{66} = 73,786,976,294,838,206,464`, `+ 66`, a rule, `73,786,976,294,838,206,530`. On "ends in zero" the final 0
gets a green tile + glow. Numbers: 66, 2⁶⁶, 0. Deliberate exception to shown == said: the two 20-digit numbers are the
figure itself (unsaid); don't label their size.

### question, 4 lines
The intro rows shrink to the top (y ≈ 110, scale 0.5). Full prompt card appears on L1 ("Hi, I'm Vantee.") so the
question is on screen by ~5–7 s.
- L2: highlight `2^n` and `+ n` in the prompt (power of 2 + its own exponent).
- L3: highlight "from 1 to 100" and "multiple of 10".
- L4: the choice row A 5, B 10, C 20, D 25, E 50 slides in, chip by chip as each is said.

### asked, 2 lines
"What we know" panel.
- L1: row "multiple of 10 = ends in 0" with a tiny example tile `…0`. Numbers: 10, 0.
- L2: column addition in last-digit tiles with NO digits: `…▢ + …▢ = …▢`, the two addend tiles and the sum tile linked
  by a bracket "only these decide this" (shown == said: no example digits). No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choices still visible, calm.

### sol1-loop (chapter "Solution 1: match the last digits"), 3 lines
- L1: header row "powers of 2 → last digit". Numbers: 2.
- L2: a column of rows `2^1 = 2`, `2^2 = 4`, `2^3 = 8`, `2^4 = 16`, `2^5 = 32`, last digits in purple tiles (16 → 6, 32 → 2).
  Numbers: 2, 4, 8, 16, 6, 32, 2.
- L3: rows `6 × 2 = 12 → 2` style mini-steps are NOT shown (unsaid numbers); instead the purple tiles 2, 4, 8, 6 fly
  onto the loop wheel, the arrow goes round once and returns to 2. Numbers: 2, 4, 8, 6.

### sol1-even, 4 lines
- L1: rows "2ⁿ: even" and "even + n ends in 0 → n even". Numbers: 0.
- L2: next to the wheel, two pills "n ÷ 4 leaves 2" and "n ÷ 4 leaves 0". Numbers: 4, 2, 0.
- L3: pill "leaves 2" links to the wheel's 2nd slot (4 glows): row "2ⁿ ends in 4". Numbers: 2, 4.
- L4: pill "leaves 0" links to the 4th slot (6 glows): row "2ⁿ ends in 6". Numbers: 0, 6.

### sol1-four, 4 lines
Hundred grid appears on the right; the wheel shrinks to the top-left.
- L1: row `4 + 6 = 10` in tiles (purple 4, green 6, sum tile 0 green) under "Case 1: 2ⁿ ends in 4". Numbers: 1, 4, 6, 10.
- L2: grid: the whole column of numbers ending in 6 gets a faint outline; cell 6 turns green with "6 = 4 + 2". Numbers: 6, 4, 2.
- L3: cell 16 gets a grey cross-out tag "multiple of 4"; 26 green; 36 grey. Numbers: 16, 4, 26, 36.
- L4: 46, 66, 86 green too; row "6, 26, 46, 66, 86"; cell 66 gets a little "66" jersey badge pop. Numbers: 6, 26, 46, 66, 86.

### sol1-six, 4 lines
- L1: header "Case 2: 2ⁿ ends in 6 → n ends in 4, multiple of 4". Numbers: 2, 6, 4.
- L2: grid cells 4, 24, 44, 64, 84 turn green (second green shade or teal, same hue family), 14 grey with tag
  "leaves 2". Numbers: 4, 24, 44, 64, 84, 14, 2.
- L3: two group brackets "5" beside each list. Numbers: 5. (No "+", no total yet.)
- L4: the ten green cells pulse once each, a big "10" badge, choice B turns green with ✓. Chime at line end. Numbers: 10.

### sol2 (chapter "Solution 2: one block of twenty"), 8 lines
Reuse the hundred grid (cleared of Solution 1's colours) on the right; equation rows on the left. No strip of stacked
digit rows (that is the formula video's look).
- L1: small loop wheel (2, 4, 8, 6) with a badge "every 4". Numbers: 2ⁿ, 4.
- L2: on the hundred grid, the last-digit column structure: badge "every 10" on the grid's row width; then a bracket
  "every 20" around the grid's top two rows (1–20). Numbers: 10, 20.
- L3: the top two rows (1–20) stay bright, the rest dims; odd cells in them dim too. Row "test n = 1 to 20". Numbers: 1, 20.
- L4: grid cell 4 turns green; row `16 + 4 = 20`, sum tile 0 green, tag "hit". Numbers: 4, 16, 20.
- L5: cell 6 green; row `64 + 6 = 70`. Numbers: 6, 64, 70.
- L6: cells 2, 8, 10, 12, 14, 16, 18, 20 marked miss one by one, each with a small red tile of its sum's last digit:
  6, 4, 4, 8, 8, 2, 2, 6. Numbers: those.
- L7: the two green cells stamp down in steps of 20 (24, 26 / 44, 46 / … / 84, 86), rows 1–20, 21–40, …, 81–100 bracketed
  as 5 blocks; row `2 × 5` with an arrow to the existing green "10" badge from Solution 1 (the voice says "the same count",
  not "ten"). Numbers: 2, 5, 20, 1, 100.
- L8: "When to use it" pill: "two patterns, different speeds → test one shared cycle". Numbers: 2.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by its letter and value; voiced card full opacity, others dimmed.
- L1–L2 (E, 50): row "every even n → 50"; L2 row `2^2 + 2 = 4 + 2 = 6` is chained: write as two rows `2^2 = 4` and
  `4 + 2 = 6`, last-digit tile 6 red. Numbers L1: 50. L2: 2, 4, 6, 0.
- L3 (C, 20): range bar "1 → 200" in red over "1 → 100" in green. Numbers: 20, 1, 200, 100.
- L4 (A, 5): one green list only (6, 26, 46, 66, 86 faint) with the other case greyed. Numbers: 5, 2. (Lists are not said:
  keep them faint and unlabelled, or show just the two case headers "Case 1 ✓ / Case 2 missing".) Prefer the case headers.
- L5–L6 (D, 25): row "multiples of 4 up to 100: 25"; L6: the grid's multiples of 4 shown, only 4, 24, 44, 64, 84 stay lit,
  badge "5". Numbers L5: 25, 4, 2ⁿ, 6. L6: 4, 5, 100.

### variant (chapter "Your turn: seven to the n"), 1 line
Card: "For how many whole numbers n from 1 to 60 is 7ⁿ + n a multiple of 10?" Numbers: 1, 60, 7, 10. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Seven to the n: the answer"), 6 lines
A new loop wheel, purple, slots 7, 9, 3, 1, and a 6×10 grid of 1–60.
- L1: wheel fills 7, 9, 3, 1. Numbers: 7, 9, 3, 1.
- L2: rows "7ⁿ: odd → n odd" and pills "n ÷ 4 leaves 1" / "leaves 3". Numbers: 4, 1, 3.
- L3: slot 1 (7) glows; tiles purple 7 + green 3 (no sum shown); cells 13, 33, 53 green. Numbers: 1, 7, 3, 13, 33, 53.
- L4: slot 3 (3) glows; cells 7, 27, 47 green. Numbers: 3, 7, 27, 47.
- L5: the six green cells pulse. No number.
- L6: big "6" badge (green). Chime at line end. Numbers: 6.

### recap (chapter "Recap"), 3 lines
- L1: card "Find where every pattern repeats at once → count the cycles in the range." No numbers.
- L2: card "Multiple of 10? Only last digits matter." Numbers: 10.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep chasing those last digits!" />`.

## Titles (title + thumb-hook pairs)
1. `When Does 2ⁿ + n End in 0? | AMC 8 Number Theory` / "Count Them All" ← **picked**
2. `2⁶⁶ + 66 Ends in 0. Which Other n Do? | AMC 8 Number Theory` / "Count Them All"
3. `Add n to 2ⁿ: How Often Does It End in 0? | AMC 8 Number Theory` / "Up to 100?"
4. `A 20-Digit Power Plus 66 Ends in 0 | AMC 8 Number Theory` / "Which n Work?"
5. `2ⁿ + n for n Up to 100: How Many End in 0? | AMC 8 Number Theory` / "Giant Sums"
Picked 1 over 2: shortest (48 chars), the hook reads alone and holds the search words "2ⁿ + n"; 2 is 59 chars and the
hook only makes sense after the intro.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Count Them All"**. Figure: big KaTeX `2^n + n` above a long grey number
`…,294,838,206,53` with a glowing green `0` tile at the end and a "?" badge, plus a faint 1–100 grid behind. Never 10, no
choice row, no lists of n.

## meta.json
Written to `videos/2026-12-21-two-power-plus-n/meta.json` (the builder adds chapter lines to the description).
