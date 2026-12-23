# Build brief: 2026-12-21-different-dice-even-total

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-952` (difficulty 5). Answer **5/18**
(Choice C, index 2). Variant (three dice, all different, total a multiple of 3) answer **2/9**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No figure.** The bank has no SVG. Visuals are number cards, set cards, order fans, flip pairs and fraction rows. Nothing
is a length or area, so the off-scale rule does not apply.

**Near-twins (same topic, different problems): keep visuals different.**
- `2026-12-21-dice-product-by-four` (this batch, three dice): face bins by factors of two, ×2 chips, an 8-cell bar.
- `2026-12-14-odd-sum-even-product` (three dice, parity): an O/E parity table of 8 patterns, O/E tiles.
- `2026-12-03-dice-triangle-odds`: sets sorted by the biggest number.
So here: **NO O/E parity table, NO 8-pattern bar, NO face bins, NO 6×6 grid.** The lead visual is **set cards** (a
rounded card holding three number tiles, written small to big), then a **fan of 6 orders**, then **flip pairs**.

Bank prompt (verbatim on the question card): "Three fair six-sided dice are rolled. What is the probability that the three
numbers are all different and their sum is even?"
Choices (in this order, as `\dfrac`): A 1/6, B 1/4, C 5/18, D 1/3, E 5/9. Show them with letters A–E.
Carmen exists only in the narration (and a small "Carmen's bonus" tag in the intro); the card keeps the bank wording.

Hook pattern: **real-world setup** (one story line, then the question). It makes no size claim, names no method and
rules out no choice.

## Colors
- Odd numbers: violet `#7b61ff` tiles (white digit). Even numbers: green `#0cc281` tiles (white digit). Use this coding on
  every number tile in the video (it IS the parity cue; no separate O/E labels).
- Traps: error `#ef4343`. Correct result: success `#21c45d`. Text `#333333`, light background.

## Global rules
- Never show 5/18 highlighted, a ✓ on Choice C, "10 sets", "60" or "× 6 orders" before the line that says it
  (10 sets: sol1-sets L7; 60: sol1-orders L4; 5/18 as the result: sol1-orders L6).
- Pre-pause scenes (intro, question, asked, try1): no "half", no flip/opposite-faces visual, no set list, no "0 or 2 odd".
- Never show the variant's answer 2/9, "8 sets" or "48" before variant-answer L5/L6. The variant + try2 cards show only the
  variant question (no choices).
- Shown == said: numbers listed per line are the NEW numbers of that line; nothing else new appears. Every spoken result
  stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, `\dfrac` (never `\tfrac`), longest row ends before x ≈ 1880. One idea per row.
  Write 60/216 and its simplification as **two separate rows** (`\dfrac{60}{216}` then `\dfrac{60 \div 12}{216 \div 12} = \dfrac{5}{18}`),
  never one chained row.
- Answer reveals (sol1-orders L6, variant-answer L7): soft chime at the END of the line; the reveal line's caption is the
  answer alone.
- Captions: full sentences only, ≤ 95 chars (already checked by verify.py).

## Scenes

### intro (chapter "The question"), 1 line
Frame 0: three big dice drawn as rounded white squares with pips, tilted slightly, showing **2, 3, 5** (all different, even
total 10: a winning example; do NOT show the total). A small pill "Carmen's bonus roll" above them. Under the dice, two
checkbox chips appear on the words: "all different" and "even total" (unticked). Keep it calm: one roll-in motion.
- L1 numbers: 3 ("three"). No other numbers.

### question, 4 lines
By ~5 s the dice shrink to the top-left (y ≈ 140) and the full prompt card + the A–E choice row are on screen. **Both the
full question card and the choice row must be up by ~8 s** (they appear at the START of this scene, before "Hi, I'm Vantee.").
- L1 "Hi, I'm Vantee.": no change.
- L2: highlight "Three fair six-sided dice". Numbers: 3, 6 (implied by "six-sided", fine).
- L3: highlight "all different" and "sum is even" (Mark sweeps, one after the other).
- L4: the five choice chips pulse in turn as read.

### asked, 2 lines
Card shrinks; two rule cards side by side: "Rule 1: no repeats", "Rule 2: even total".
- L1: the two rule cards appear. No numbers.
- L2: row `6 \times 6 \times 6 = 216` and the label "equally likely rolls". Numbers: 6, 6, 6, 216. Keep `216` pinned as a
  small "out of 216" chip at the top-right for the rest of sol1.

### try1, pause (hold 5, `<Countdown seconds={5}>`)
Question card + choice row visible, countdown ring.

### sol1-sets (chapter "Solution 1: list the sets"), 7 lines
Lead visual: a "parity meter" = a small running total pill "total: even/odd" next to a row of three empty number slots.
- L1: drop an odd tile (3, violet) into slot 1: the pill flips even→odd; drop a second odd (5): flips back to even.
  Words on screen: "odd flips the total". No new numbers beyond the tiles.
- L2: drop an even tile (2, green) into slot 3: the pill does not flip ("even: no change"). Then text row:
  "0 odd or 2 odd". Numbers: 3 ("three dice"), 0, 2.
- L3: first set card (left column, x ≈ 160–520, y ≈ 260): tiles **2 4 6**, all green; label "0 odd". Chip "1 set".
  Numbers: 2, 4, 6, 1.
- L4: on the right, a header row of three violet pairs: **1 3**, **1 5**, **3 5** (the 3 ways). Numbers: 1, 3, 5, 3.
- L5: a header column of three green tiles **2**, **4**, **6** to the left of a 3×3 grid. Numbers: 2, 4, 6, 3.
- L6: the 3×3 grid of set cards fills in (row by row, quick stagger): each cell = the odd pair + that even, written small
  to big (e.g. 1 2 3, 1 3 4, 1 3 6 / 1 2 5, 1 4 5, 1 5 6 / 2 3 5, 3 4 5, 3 5 6). Highlight cells **1 2 3** and **3 5 6** as
  they are spoken. Row `3 \times 3 = 9`. Numbers: 3, 3, 9, 1, 2, 3, 3, 5, 6.
- L7: row `1 + 9 = 10` and a pill "10 sets". Numbers: 1, 9, 10.

### sol1-orders, 6 lines
The 10 set cards shrink into a compact strip at the top (y ≈ 130).
- L1: the **2 4 6** card lifts out and moves to center-left. No numbers.
- L2: three die slots labelled "1st", "2nd", "3rd"; above slot 1 the three tiles 2, 4, 6 (3 choices), then one drops in and
  slot 2 shows the 2 remaining, then slot 3 the last 1. Small count chips "3", "2", "1" under the slots.
  Numbers: 2, 4, 6, 3, 2, 1.
- L3: the card **fans** into 6 small rows (246, 264, 426, 462, 624, 642) with a ×6 counter; row `3 \times 2 \times 1 = 6`.
  Then a "×6" chip appears on every card in the top strip. Numbers: 3, 2, 1, 6, 6.
- L4: row `10 \times 6 = 60` and "out of 216": row `\dfrac{60}{216}`. Numbers: 10, 6, 60, 216.
- L5: second row `\dfrac{60 \div 12}{216 \div 12}` (the result side still hidden). Numbers: 12. No 5/18 yet.
- L6: the row completes `= \dfrac{5}{18}` in success green; the C chip in the choice row (small, top-right) gets a ✓.
  Chime at line end. Numbers: 5/18, C.

### sol2 (chapter "Solution 2: flip every die"), 9 lines
Visual: real-looking dice with pips. NOT the O/E table.
- L1: one large die drawn as a 3D cube (top face + two side faces visible). Text "opposite faces add to 7". Numbers: 7.
- L2: three pair chips: `1 + 6`, `2 + 5`, `3 + 4` (each pair in one violet + one green tile, since each pair is one odd,
  one even). Numbers: 1, 6, 2, 5, 3, 4.
- L3: example roll **2 3 5** (an even-total roll). The three dice flip (scaleY squash) to **5 4 2**. Label
  "new = 7 − old". Numbers: 7.
- L4: tiles recolor live: 2 (green)→5 (violet), 3 (violet)→4 (green), 5 (violet)→2 (green). Text "odd ↔ even",
  "different stays different". No new numbers.
- L5: row `\text{new total} = 21 - \text{old total}`, then a chip "21 is odd" and arrows "even → odd". Do NOT write
  the example's totals (10, 11) as rows: they are not spoken. Numbers: 21, 21.
- L6: two columns of roll cards, "even total" (left) and "odd total" (right), ~5 pairs each joined by thin connector lines
  (e.g. 2 3 5 ↔ 5 4 2, 1 3 6 ↔ 6 4 1, 2 4 6 ↔ 5 3 1, 1 2 3 ↔ 6 5 4, 3 4 5 ↔ 4 3 2), a "=" sign between the columns.
  Text "same size". No new numbers beyond the tiles.
- L7: row `6 \times 5 \times 4 = 120`, then a second row `120 \div 2 = 60`. Numbers: 6, 5, 4, 120, 60.
- L8: row `\dfrac{60}{216} = \dfrac{5}{18}` in green with "again". Numbers: 60, 216, 5/18.
- L9: card "Pick it when: a flip swaps the two groups". No numbers.

### traps (chapter "Common traps"), 6 lines
Two trap cards then a "size check" card. All in error red with a ✗; the correct 10-set pill in green.
- L1: trap card E: `\dfrac{5}{9} = \dfrac{120}{216}`. Numbers: 5/9, 120, 216, E.
- L2: under it, the "all different" chip ticked and the "even total" chip unticked ("never checked"). No new numbers.
- L3: trap card B: `\dfrac{1}{4} = \dfrac{54}{216}`. Numbers: 1/4, 54, 216, B.
- L4: the 3×3 grid of nine set cards (small) with the **2 4 6** card shown greyed / dashed (missing). Label "forgot 2 4 6".
  Numbers: 2, 4, 6.
- L5: two chips: "A: 1/6 = 36 rolls = 6 sets" and "D: 1/3 = 72 rolls = 12 sets" as separate rows
  (`\dfrac{1}{6} = \dfrac{36}{216}` then "6 sets"; `\dfrac{1}{3} = \dfrac{72}{216}` then "12 sets"). Numbers: 36, 6, 72, 12, A, D.
- L6: the green "10 sets" pill next to both red chips with ✗. Numbers: 10.

### variant (chapter "Your turn: a variant"), 2 lines
Card: three dice showing **? ? ?** with the text "Carmen's new rule: all
different, total a multiple of 3". No choices, no answer.
- L1: "all different" chip. L2: "total a multiple of 3" chip. Numbers: 3.

### try2, pause (hold 5, `<Countdown seconds={5}>`)
Variant card + countdown.

### variant-answer, 7 lines
Not bins (the twin's look): three **rows** labelled by remainder, like shelves:
- L1: header "remainder after ÷ 3". Numbers: 3.
- L2: three shelves fill: "remainder 0: 3 6", "remainder 1: 1 4", "remainder 2: 2 5" (tiles keep odd/even colors).
  Numbers: 3, 6, 0, 1, 4, 1, 2, 5, 2.
- L3: try to put three tiles from shelf "0": the third slot is empty, red ✗ "only 2 faces". Numbers: 2 (in "two faces").
- L4: a red ✗ example "two from one shelf + one from another": tiles 3 6 + 1 → remainder shown as a red "leftover".
  Then a green bracket picking one tile from each shelf. No new spoken numbers (keep the example tiles small).
- L5: row `2 \times 2 \times 2 = 8` and pill "8 sets". Numbers: 2, 2, 2, 8.
- L6: row `8 \times 6 = 48` and `\dfrac{48}{216}`, then a second row `\dfrac{48 \div 24}{216 \div 24}` (result hidden).
  Numbers: 6, 48, 24 (and 216, already known).
- L7: the second row completes `= \dfrac{2}{9}` in green. Chime at line end. Numbers: 2/9.

### recap (chapter "Recap"), 2 lines
- L1: two-step card: "1. list the sets that pass every rule" (set card icon), "2. × each set's orders" (×6 fan icon).
- L2: `<SignOff start={at(scene, 1, 0.1)} text="At your next game night, roll three dice and test Carmen's rule. Happy puzzling!" />`

## Thumb (`Thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook text: **"Earn the Bonus?"** (2–3 words, not in the title). Figure: three big pip dice showing
2, 3, 5 with the two unticked rule chips "all different" + "even total". No answer, no fractions, no "half".

## Title + thumb-hook candidates
1. No Repeats, Even Total: 3 Dice Odds | AMC 8 Probability (55) / "Earn the Bonus?"  ← picked
2. 3 Different Dice, an Even Total? | AMC 8 Probability (52) / "Bonus Roll?"
3. Carmen's Bonus Roll: 3 Dice, No Repeats | AMC 8 Probability (59) / "Even Total?"
4. Think It's 5/9? Three Different Dice | AMC 8 Probability (56) / "Two Rules at Once"
5. All Different AND Even? 3 Dice | AMC 8 Probability (50) / "Pass Both Rules?"
Picked 1: both rules in plain search words up front ("dice", "even total", "probability"), and it avoids the trap-number
shape just used by `dice-product-by-four` ("7/8 Is a Trap"); 2 was close but reads vaguer without "odds".
