# Build brief: 2026-12-01-group-tickets-81

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c1-295` (difficulty 5, concept percentages).
Answer **4** (choice D, index 3). Variant (adults $20, children $12, 25% off for 12+, paid $141) answer **2**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No bank figure.** Word problem: visuals are two price tags, a group of person tokens, a receipt, equation rows and a
list table. Nothing is a ruler, so there is no to-scale concern; just never show a group of 10/11/12/13 people or a
count of four rows before the reveal (see global rules).

Bank prompt (verbatim on the question card): "Adult tickets cost \(12\) dollars and child tickets cost \(8\) dollars. A
group of \(10\) or more people gets \(25\%\) off the total. A group of adults and children paid exactly \(81\) dollars.
How many different numbers of adults are possible?"
Choices (in this order, lettered A–E): 1, 2, 3, 4, 5.

Hook pattern: **real-world setup with a person** (Coach Lena; a name not used elsewhere this batch). It makes no size
claim, names no method (never says "odd", "even" or "discount was used" before the pause) and rules out no choice.
**Full question card AND the A–E choice row must be on screen by ~8 s** (question L1–L2 at the latest; the
choices row can be there from question L1 and simply highlight on L5).

## Notation on screen
Use **a** = number of adults and **c** = number of children (italic, adults in primary `#0cc281`, children in secondary
`#7b61ff`) with a small legend "a = adults, c = children" the first time (sol1-full L3). The voice says "the adults" /
"the children"; equations show `12a + 8c = 108` etc. Never write chained equations (`81 ÷ 3 = 27 × 4 = 108` is
forbidden: two rows `81 ÷ 3 = 27` and `27 × 4 = 108`). Fractions: `\dfrac{3}{4}` (never `\tfrac`), ≥ 48 px.

## TTS notes
- "Choice E, five," / "Choice C, three," / "Choice A, one," / "choice B, two,": keep the commas; if `--check` hears
  "Choice A one" wrong, reword minimally (e.g. "Choice A, the answer one,") and list it.
- "Coach Lena's": if heard as "Lina"/"Leena" it's fine only if the transcript normalizes; otherwise swap to "Coach Rosa's".
- "three over four" (not "three quarters"), "twenty-five percent" (caption shows 25 percent / put 25% on screen).
- The sign-off line has no hyphen; keep it that way.

## Global rules
- Never show 4 as an answer, a ✓ on choice D, "4 groups", or the final list {1, 3, 5, 7} with a count before
  sol1-check L4. Rows for a = 1, 3, 5, 7, 9 appear in sol1-list as they're said; group sizes appear only in sol1-check L1.
- Pre-pause scenes (intro, question, asked, try1): no "odd", "even", "108", "27", "9 and 6" or any list of groups.
- Never show the variant's answer 2, its pairs, 15/9 prices, 47 or the group sizes before variant-answer. The variant
  and try2 cards show only the variant question (no choices).
- Shown == said: the numbers per line below are the full set of NEW numbers for that line.
- Trap cards in error red `#ef4343`; correct things in success `#21c45d`.
- Answer reveals (sol1-check L4, variant-answer L6): chime at the END of the line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880.

## Shared visuals
- **Price tags**: two tags "Adult $12" (person icon, primary green) and "Child $8" (smaller person icon, purple).
- **Group strip**: a row of simple person tokens (adult = tall green circle-head figure, child = short purple), max 13
  tokens; used in sol1-check and sol2. Token count must always equal the number being said.
- **Receipt**: a small paper receipt card "Total: $81" (from intro onward, top-right corner of the solution scenes).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the two price tags left, a receipt "Paid: $81" right, and a cluster of ~6 grey silhouette tokens with "?" marks
in the middle (no specific count meaning; keep them grey and unnumbered). "Who could be in it?" pops a "?" pill.
Numbers: 81 (tags 12 / 8 may already show, they're part of the figure).

### question, 5 lines
Prompt card slides in on L1 (by ~5 s), price tags shrink to the top; the A–E choice row (1, 2, 3, 4, 5) is visible under
the card by ~8 s.
- L2: highlight "\(12\) dollars" and "\(8\) dollars". Numbers: 12, 8.
- L3: highlight "\(10\) or more" and "\(25\%\) off the total". Numbers: 10, 25.
- L4: highlight "exactly \(81\) dollars". Numbers: 81.
- L5: highlight the question sentence; choices pulse one by one as said: 1, 2, 3, 4, 5.

### asked, 1 line
Small "What we want" pill: "every possible number of adults". No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>` over the question card + choices, calm.

### sol1-parity (chapter "Solution 1: odd or even?"), 3 lines
- L1: a switch-style pill "discount?" with "?" ; rows `full price: 12 per adult, 8 per child`. Numbers: 12, 8.
- L2: tag the 12 and 8 "even" (green); a row "even + even + … = even"; then the receipt's 81 tagged "odd" in red with
  a small shake. Numbers: 81.
- L3: the "discount?" pill flips to "discount: YES" (green) and a pill "10 or more people". Numbers: 10.
  (The "aha" motion beat of the parity step.)

### sol1-full, 4 lines
- L1: row `pay = \dfrac{3}{4} × full price` (with "25% off" crossed into "3/4 left": show a bar split in 4 with one part
  greyed). Numbers: 25, 3, 4.
- L2: rows `81 ÷ 3 = 27`, then `27 × 4 = 108`; label "full price $108". Numbers: 81, 3, 27, 4, 108.
- L3: legend "a = adults, c = children", row `12a + 8c = 108`. Numbers: 12, 8, 108.
- L4: row `3a + 2c = 27` under it, with a "÷ 4" arrow between the rows. Numbers: 4, 3, 2, 27.

### sol1-list, 5 lines
`3a + 2c = 27` stays pinned at the top. Below, a table with columns `a` | `27 − 3a` | `c`.
- L1: `2c` tagged "even", `27` tagged "odd" → `3a` tagged "odd". Numbers: 2, 27, 3.
- L2: pill "a is odd, a ≤ 9"; the table header appears. Numbers: 9.
- L3: rows `1 | 24 | 12` and `3 | 18 | 9`, each as it's said. Numbers: 1, 24, 12, 3, 18, 9.
- L4: rows `5 | 12 | 6` and `7 | 6 | 3`. Numbers: 5, 12, 6, 7, 6, 3.
- L5: row `9 | 0 | 0`. Numbers: 9, 0.

### sol1-check, 4 lines
Table stays; add a 4th column "people = a + c".
- L1: pill "10 or more people"; fill the column 13, 12, 11, 10, 9 one by one. Numbers: 10, 13, 12, 11, 10, 9.
- L2: the `9 | 0 | 0 | 9` row turns red and is struck (it's a list row, not an equation: strike is fine), tags
  "9 < 10" and "no children". Numbers: 9.
- L3: the four surviving rows glow green; their a values 1, 3, 5, 7 fly into a row of chips. Numbers: 1, 3, 5, 7.
- L4: big "4" badge, choice D (4) turns green with ✓. Strong motion beat, chime at line end. Numbers: 4.

### sol2 (chapter "Solution 2: trade adults for children"), 6 lines
- L1: price tags update: `12 → 9` and `8 → 6` (`\dfrac{3}{4}` of each). Numbers: 25, 9, 6.
- L2: group strip of 9 adult tokens, row `9 × 9 = 81`. Then a swap arrow "2 adults → 3 children". Numbers: 9, 81, 2, 3.
- L3: rows `2 × 9 = 18` and `3 × 6 = 18`; animate 2 adult tokens leaving and 3 child tokens entering; a "+1 person" tag.
  Numbers: 2, 9, 18, 3, 6, 1.
- L4: step the strip through each trade, one step at a time (no smooth tween through invalid groups): adults
  9 → 7 → 5 → 3 → 1 with group size readout 9 → 10 → 11 → 12 → 13 (each step lands as the voice says the adult number;
  sizes all visible at the end). Numbers: 9, 7, 5, 3, 1, 13.
- L5: row `9a + 6c = 81` with the note "6c must be a multiple of 9 → c = 0, 3, 6, 9, 12". Short; no new spoken
  number except "threes" (3): show "c comes in 3s". Keep the note small.
- L6: "When to use it" pill: "discounted prices are whole numbers". No numbers.

### traps (chapter "Common traps"), 5 lines
One red trap card per wrong choice, headed by letter + value; voiced card full opacity, others dimmed.
- L1–L2 (E, 5): card with the list 9, 7, 5, 3, 1 adults (five chips), the 9-adult chip tagged "9 people, 0 children".
  L2: tag "9 < 10: no discount" and a row "full price is even ≠ 81". Numbers L1: 5, 9. L2: 9.
- L3 (C, 3): a number line of group sizes 10–13; "more than 10" shading starts after 10 (red), then 10 lights green
  with "10 or more includes 10". Numbers: 3, 10.
- L4 (A, 1): only the 10-person group (7 adults, 3 children) shown, then the 11, 12, 13 groups light up green
  "bigger groups count too". Numbers: 1, 10.
- L5 (B, 2): card "2 < 4: we found four groups", the four valid rows each with `= $81`. Numbers: 2, 4, 81.

### variant (chapter "Your turn: a bigger group"), 2 lines
Variant card: tags "Adult $20", "Child $12", "12 or more: 25% off", receipt "Paid: $141", then "How many different
numbers of adults?". Numbers L1: 20, 12, 12, 25. L2: 141. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "A bigger group: the answer"), 6 lines
- L1: 20, 12 tagged even, 141 tagged odd → "discount: YES"; tags update `20 → 15`, `12 → 9`. Numbers: 141, 15, 9.
- L2: row `15a + 9c = 141`. Numbers: 15, 9, 141.
- L3: row `5a + 3c = 47` with "÷ 3" arrow. Numbers: 3, 5, 47.
- L4: table `a | 47 − 5a | c`: rows `1 | 42 | 14`, `4 | 27 | 9`, `7 | 12 | 4`. Numbers: 1, 42, 14, 4, 9, 7.
- L5: people column 15, 13, 11; the 11 row turns red and is struck, tag "11 < 12". Numbers: 15, 13, 11.
- L6: green "2" badge "a = 1 or 4" (chime at line end). Numbers: 2.

### recap (chapter "Recap"), 3 lines
- L1: card "Even prices + odd total → the discount was used". No numbers.
- L2: card "Full price → whole-number pairs → check the group size". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Enjoy the show!" />`.

## Title / thumb pairs
1. Group Paid Exactly $81: How Many Adults? | AMC 8 Percent Problem (64, too long) / Who Came Along?
2. $12 Adults, $8 Kids, $81 Paid: How Many Adults? | AMC 8 Percents (64, too long) / Odd Total?
3. $81 for Tickets: Who Is in the Group? | AMC 8 Percent Problem (61) / Adults or Kids?
4. 25% Off for 10+ People, $81 Paid | AMC 8 Percent Problem (56) / Who's Inside?
5. **Exactly $81 for Tickets: How Many Adults? | AMC 8 Percents (58) / Who Came Along?**
Picked 5: fits 60 chars with "tickets" (the parent's search word) and the puzzle's number; #3 is vaguer ("who") and
over 60. (#2's "Odd Total?" thumb would leak the method.)

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Who Came Along?"**. Figure: the two price tags ($12 adult, $8 child), a
receipt "$81", and a row of grey "?" person silhouettes (6–8, no meaningful count). Never 4, no choice row, no "odd",
no "25% off" text needed.
