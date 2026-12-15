# Build brief: 2026-12-15-one-over-n-repeats

AMC 10-style explainer, question `amc_practice_amc10_number_theory_template:c2-057` (difficulty 5). Answer **1519**
(choice D, index 3). Variant (two-digit block, 1/n = 0.ababab…, n ≥ 2) answer **155**.
`narration.json` (46 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and
list every reworded line). `caption_digits` is on, plus a `captions` map for every line with decimals / fractions.
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on 1920×1080 (y down).
Stage above y ≈ 860.

**Near-twins: `2026-11-17-repeating-37` (×1000 / "tails cancel" route, AMC 8) and `2026-12-01-six-digit-repeat-block`
(1/n block length, divisors of 999999, its variant uses divisors of 99). Keep visuals different:** this video's signature
visual is the **long-division ladder with a remainder loop** (sol1-fraction) and the **partner pairs** n × block = 999
(sol1-partners / sol1-factor), and a **4×2 product grid** in sol2. Don't use a "shift the decimal and subtract" stack.
Also related: the formula video `2026-11-19-repeating-decimals`.

**No figure.** The bank has no SVG; nothing is drawn to scale, so there is no off-scale concern.

Bank prompt (verbatim on the question card): "For some integers \(n \ge 2\), the fraction \(\frac{1}{n}\) can be written as
a repeating decimal \(0.\overline{abc}\) for some digits \(a\), \(b\), \(c\). The digits need not be different, and the
block need not be the shortest one; for example, \(\frac{1}{3} = 0.\overline{333}\). What is the sum of all such \(n\)?"
(use `\dfrac{1}{n}`, `\dfrac{1}{3}` on screen.)
Choices (in this order): A 508, B 520, C 1507, D 1519, E 1520.

Hook pattern: **surprise / real-world setup** (assigned trap-first was NOT used: the bank's tempting traps 1520 = E and
1507 = C are the choices right next to the answer D). The hook states a true, checkable fact (1/27 = 0.037037…) and
names no method, no 999, no size claim.

## Letter collision
The digits a, b, c are always **lowercase italic in purple `#7b61ff`** (`0.\overline{\color{#7b61ff}abc}`); the choice
labels are uppercase "A"…"E" in plain dark text on the chips. Never put an uppercase A/B/C next to the overline digits.

## TTS notes
- "zero point a b c, repeating" / "zero point a b, repeating" / "the block a b c": if `--check` hears "ABC" as a word or
  drops a letter, reword minimally ("the digits a, b, c") and list it.
- "needn't" may be heard as "need not": if so, change the script to "need not" (both lines) and list it.
- Digit strings "zero three seven", "three three three", "one one one", "zero zero one", "zero point nine nine nine":
  each digit must be heard; if one drops, add "the block" in front, list it.
- "three cubed" may be heard "three Q": reword to "three to the third" if so.

## Global rules
- **Before sol1 (intro, question, asked, try1): never show 999, 1000, 27 × 37, 37, a divisor list, "remainder", or any
  fraction over 999.** Only numbers on screen pre-pause: 1, 27, 0.037037…, 2 (n ≥ 2), 1/3 = 0.333…, and the choices.
- Never show 1519, a ✓ on the D chip, 76 + 1443, or "seven divisors add to …" before sol1-sum L4. (76 first appears in
  sol1-sum L1, 1443 in L2.) Never show 1520 or 40 × 38 before sol2 L4 (except as choice E on the chip row).
- Never show the variant's answer 155, 156, 13 × 12, or the divisors of 99 before variant-answer.
  The variant and try2 cards show only the variant question (no choices).
- Shown == said: each line's new numbers are exactly the numbers listed per line below; nothing else new appears.
- Every spoken result stays on screen ≥ 2 s (keep rows, don't flash them).
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac`, never `\tfrac`. No chained false
  equations: write `1000 = 27 × 37 + 1` as one row; `40 × 38 = 1520` then a separate row `1520 − 1 = 1519`.
- Answer reveals (sol1-sum L4, variant-answer L4): chime at the END of the line. Trap cards use error red `#ef4343`, the
  correct answer success `#21c45d`.
- **Full question card and the answer-choice row are on screen by ~8 s** (question L2 for the card, chips at L2 too,
  highlighted as read on L5/L6).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: a big calculator-style display (rounded dark panel, mono digits, ~110 px) center stage: top row `1 ÷ 27`,
below it `0.037037037037…` with the three-digit groups `037` alternately tinted purple / green so the block reads.
On "repeats forever" the digits keep sliding left out of the panel (a seamless loop of `037`, deterministic). A small
"Georgina" name tag on the panel corner. Numbers: 1, 27, 037.

### question, 6 lines
Calculator shrinks to the top-left (scale 0.45) and stays as a reminder. Prompt card (center-right, max width ~1250)
appears on L1 ("Hi, I'm Vantee.") so the full question + chip row is up by ~5–8 s. Choice chips row under the card
(`A 508  B 520  C 1507  D 1519  E 1520`) appears with the card.
- L2: highlight "n ≥ 2" and `0.\overline{abc}` (purple a, b, c).
- L3: highlight "need not be different", "need not be the shortest", and `\dfrac13 = 0.\overline{333}`.
- L4: highlight "sum of all such n".
- L5: pulse chips A, B, C as read; L6: pulse D, E.

### asked, 1 line
Right panel "Goal" with two rows: "List every n that works" and "Add them", then a small chip "n ≥ 2". Numbers: 2.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + chip row still visible, calm.

### sol1-fraction (chapter "Solution 1: Georgina's long division"), 4 lines
Signature visual: a vertical long-division ladder on the left (x 160–900), result digits on top `0 . 0 3 7`, and a
**remainder column** on the right of each step in a purple circle.
- L1: write `1 ÷ 27` as a long-division bracket; empty quotient `0 .`. Numbers: 1, 27.
- L2: step 1: `10 ÷ 27 = 0`, remainder circle **10**; quotient digit `0`. Step 2: `100 = 3 × 27 + 19`, remainder circle
  **19**; quotient digit `3`. Numbers: 27, 10, 0, 100, 3, 19. (The "10" remainder appears with step 1 — it's "ten" spoken.)
- L3: step 3: `190 = 7 × 27 + 1`, remainder circle **1**; quotient digit `7`. On "back to one" draw a green curved arrow
  from the remainder 1 back up to the starting 1 (loop), and the quotient continues `037 037 …` faintly. Numbers: 190, 7, 1.
- L4: one row, big, below the ladder: `1000 = 27 × 37 + 1` (the 37 in green = the block, the +1 in purple = the remainder).
  Numbers: 1000, 27, 37, 1.

### sol1-partners, 3 lines
Ladder shrinks to the left (scale 0.55).
- L1: right panel row: "digits start over after 3 steps ⟺ 1000 leaves remainder 1 when divided by n". Numbers: 3, 1000, 1.
- L2: rows `n divides 1000 − 1 = 999` then `\dfrac{1}{n} = \dfrac{\text{block}}{999}` (block in green). Numbers: 1000, 1, 999.
- L3: "partner card": two linked tiles `n = 27` ⟷ `block = 037`, with `\dfrac{1}{27} = \dfrac{37}{999}` above them.
  The leading 0 of `037` drawn in a lighter tint ("padded"). Numbers: 37, 999, 037 (27 already shown).

### sol1-factor, 3 lines
- L1: rows `999 = 27 × 37` and `= 3^3 × 37` (as `999 = 3^3 × 37` on its own row; no chained row mixing both if it doesn't
  fit: two rows). Numbers: 999, 27, 37, 3.
- L2: a 2-row divisor table builds: top row `1  3  9  27` (each popping in as said), left label "× 1"; second row label
  "× 37" with empty slots. Numbers: 1, 3, 9, 27, 37.
- L3: second row fills `37  111  333  999` one by one; then a counter chip "8 divisors". Numbers: 37, 111, 333, 999, 8.
  No partner/block tags on the tiles here (they would be unspoken numbers).

### sol1-check, 3 lines
Divisor table stays (scale 0.7, top). A check panel below/right:
- L1: row `\dfrac19 = \dfrac{111}{999} = 0.\overline{111}` with a green ✓ on the 9 tile. Numbers: 1, 9, 111, 999.
- L2: row `\dfrac{1}{999} = 0.\overline{001}` ✓ on the 999 tile; "zeros are fine digits" chip. Numbers: 1, 999, 001.
- L3: row `\dfrac11 = 1 = 0.\overline{999}`, then the **1 tile is crossed out in red** with a chip "n ≥ 2". Numbers: 1, 999, 2.

### sol1-sum, 4 lines
The 7 remaining tiles (3, 9, 27, 37, 111, 333, 999).
- L1: group bracket under 3, 9, 27, 37: row `3 + 9 + 27 + 37 = 76`. Numbers: 7 (as "the other seven" chip), 3, 9, 27, 37, 76.
- L2: bracket under 111, 333, 999: row `111 + 333 + 999 = 1443`. Numbers: 111, 333, 999, 1443.
- L3: row `76 + 1443 = ?` (question mark only). No answer.
- L4: `?` becomes **1519** (success green), D chip lights up with ✓. Chime at line end. Hold 1.2 s.

### sol2 (chapter "Solution 2: the divisor-sum shortcut"), 5 lines
A 4×2 product grid: column headers `1, 3, 9, 27` (purple), row headers `× 1`, `× 37` (green).
- L1: headers appear. Numbers: 1, 3, 9, 27, 37.
- L2: row `(1 + 3 + 9 + 27) × (1 + 37)`. Numbers: same.
- L3: grid cells fill (8 cells: 1, 3, 9, 27, 37, 111, 333, 999); the cell `9 × 37 = 333` pulses. Numbers: 9, 37, 333.
- L4: rows `40 × 38 = 1520` then (separate row) `1520 − 1 = 1519` (the −1 = the crossed-out n = 1 cell). Numbers: 40,
  38, 1520, 1, 1519.
- L5: chip "Use it when there are many divisors to add". No new numbers.

### traps (chapter "Common traps"), 5 lines
Four red trap cards (E, C, B, A in that order), each with its sum shown:
- L1: card E 1520: "keeps n = 1" — row `1520 = 1519 + 1`, the 1 struck. Numbers: 1520, 1, 2.
- L2: card C 1507: "drops 3 and 9 (shortest blocks: 3, 9 → one digit)". Row `1519 − 3 − 9 = 1507`. Numbers: 1507, 3, 9.
  Note: the row shows 1519, which was already revealed; fine.
- L3: on the same card, `0.\overline{333} = 0.\overline{3}` and `0.\overline{111} = 0.\overline{1}`, with "block may be
  longer than shortest ✓". Numbers: 333, 111.
- L4: card B 520: "leaves out 999", row `1519 − 999 = 520`, and `0.\overline{001}` "three real digits". Numbers: 520, 999, 001.
- L5: card A 508: "what you'd get if you dropped 3, 9 and 999": row `1519 − 3 − 9 − 999 = 508`. Numbers: 508, 3, 9, 999.

### variant (chapter "Your turn: a two-digit block"), 2 lines
Card: "Same rules: n ≥ 2, block need not be shortest. `\dfrac1n = 0.\overline{ab}` (purple a, b). Sum of all such n?"
No choices. Numbers: 1, 2.

### try2 (pause, hold 5)
Pause card with the variant card visible.

### variant-answer, 4 lines
- L1: rows `0.\overline{ab} = \dfrac{ab}{99}`, `n divides 99`, then tiles `1 3 9 11 33 99`. Numbers: 99, 1, 3, 9, 11, 33.
- L2: row `(1 + 3 + 9) × (1 + 11) = 13 × 12 = 156` — split as two rows: `(1 + 3 + 9) × (1 + 11)` and `13 × 12 = 156`.
  Numbers: 1, 3, 9, 11, 13, 12, 156.
- L3: 1 tile crossed out red; row `156 − 1 = ?`.
- L4: `?` → **155** green. Chime at line end.

### recap (chapter "Recap"), 3 lines
- L1: big card `0.\overline{abc} = \dfrac{abc}{999}`. Numbers: 999.
- L2: row `\dfrac1n = 0.\overline{abc} \iff n \mid 999` written as "n divides 999" in words (no ∣ symbol). Numbers: 999.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy dividing!" />`.

## Thumb (SKILL §7)
`ThumbFrame`, chip "AMC 10 Practice". Hook (96 px): **"Three Digits, Forever?"**. Figure: the intro's calculator panel,
big: `1 ÷ n` on top, `0.abcabcabc…` with purple lowercase a, b, c in the groups. No 27, no 999, no answer, no choices.

## Title + thumb-hook pairs (≤ 60 chars)
1. **1/n = 0.abcabc…: Sum of All n? | AMC 10 Repeating Decimals** (57) — thumb "Three Digits, Forever?" ← picked
2. Which 1/n Repeat Every 3 Digits? | AMC 10 Number Theory (55) — thumb "Find Each n"
3. 1/27 = 0.037037…: Which Others? | AMC 10 Repeating Decimals (58) — thumb "Loop of Three?"
4. A 3-Digit Repeat for 1/n: Add Every n | AMC 10 Decimals (55) — thumb "Same Block Again?"
5. One Over n, Three Digits on Repeat | AMC 10 Number Theory (56) — thumb "Add Them All?"
Picked 1 over 3: it states the exact puzzle in the symbols a searcher types ("1/n", "repeating decimals") and doesn't hand
out one of the n's in the title; 3 leaks 27 twice (hook already shows it).
