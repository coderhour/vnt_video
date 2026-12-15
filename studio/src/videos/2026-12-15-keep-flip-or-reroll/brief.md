# Build brief: 2026-12-15-keep-flip-or-reroll

AMC 10-style explainer, question `amc_practice_amc10_mock_test_template:c2-142` (difficulty 5). Answer **50/81**
(choice E, index 4). Variant (same game, but Bob may only keep or turn over, no re-roll) answer **2/3**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-topic (not a twin): `2026-12-01-stop-while-ahead` (AMC 10 coin game, also "work backwards" optimal play) and
`2026-11-19-die-vs-larger-of-two` (dice probability). Keep visuals different: no coin rows, no 6×6 grid here.

**No bank figure.** Visuals: two dice (Alice's purple `#7b61ff`, Bob's green `#0cc281`), three move icons, a
"Bob's best move" table, an "Alice's choice" table, and KaTeX rows. Nothing is a length or area, so there is no
to-scale concern; the only rule is that no fraction appears before the line that says it.

Bank prompt (verbatim on the question card): "Alice rolls a fair six-sided die. She then does one of three things: keeps
her number, turns the die over so the opposite face (\(7\) minus her number) is on top and keeps that, or rolls once more
and keeps the new number. Then Bob, who sees Alice's final number, rolls his own die and has the same three choices. Bob
wins if his final number is bigger than Alice's; otherwise Alice wins. Both play to win as often as they can. What is the
probability that Alice wins?"
Choices (A–E, in this order): 31/81, 37/81, 16/27, 49/81, 50/81 (render with `\dfrac`).

Hook pattern: **direct challenge** ("Can you outsmart Bob?"). No size claim, names no method, rules out no choice.

## Global rules
- **Full question card AND the A–E choice row on screen by ~8 s** (by question L2 at the latest).
- Never show 50/81 highlighted, a ✓ on choice E, 100/27 or 100/162 before sol1-total L2/L3 (100/27 on L2; 50/81 and the
  ✓ on E on L3, chime at the END of L3).
- Before the pause (intro, question, asked, try1): no tables, no fractions except the choice row, no "work backwards".
- Bob's table values appear only on the line that says them: 0 for 3 (and 1, 2) on sol1-bob L4, 7/9 & 2/9 on
  sol1-four-five L3, 4/9 & 5/9 on L5, 1 for a six on L6. 8/27 first on sol1-alice L2.
- Variant: never show 2/3, 12/18, or any variant table value before variant-answer. The variant and try2 cards show
  only the variant question (no choices). "Two thirds!" (variant-answer L6) is the reveal: chime at the end.
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Every spoken result stays on screen ≥ 2 s.
- Never label the players "A"/"B" (collides with choice letters): always "Alice" / "Bob", in their colours.
- Numbers ≥ 48 px, KaTeX ≥ 56 px, `\dfrac` for fractions (never `\tfrac`). No chained equalities like
  `4/6 + 2/6·2/6 = 7/9 = …`: one equation per row.
- Traps use error red `#ef4343`; correct answer / best move success `#21c45d`.

## Shared visuals
- **Die**: 180 px rounded square, pips (not digits) for the face, plus a small digit label under it. Alice's die purple
  outline, Bob's green.
- **Turn over**: a quick 3D flip (rotateY) that lands on the opposite face; show "7 − n" chip next to it the first time
  (question L3: e.g. 2 → 5, chip "7 − 2 = 5").
- **Three move chips** (reuse everywhere): "Keep" (✓ icon), "Turn over" (flip arrows), "Roll again" (circular arrow).
- **Bob table** (built in sol1, kept as a compact strip at the top of stage from sol1-alice on): header row
  "Alice ends on" 1 2 3 4 5 6; row "Alice's chance" filled cell by cell: 0 0 0 2/9 5/9 1.
- **Alice table** (sol1-alice): rows = first roll 1…6, columns Keep / Turn over / Roll again, best cell in green.
  Values: 1: 0 / 1 / 8/27; 2: 0 / 5/9 / 8/27; 3: 0 / 2/9 / 8/27; 4: 2/9 / 0 / 8/27; 5: 5/9 / 0 / 8/27; 6: 1 / 0 / 8/27.
  Fill only what the lines say (see below); greyed cells can be shown as "–" until filled.

## Scenes

### intro (chapter "The question" at 0:00), 1 line, ≤ 5 s
Frame 0: Alice's purple die (showing 3) left, Bob's green die (showing "?") right, "vs" between. The three move chips
pop in one by one on "Keep it", "turn it over", "roll again". "Can you outsmart Bob?" pill on the last words.
No numbers except the die face.

### question, 5 lines
L1 ("Hi, I'm Vantee."): dice shrink to the top-left; the full prompt card + A–E choice row appear (by ~8 s).
L2: highlight "keeps / turns over / rolls once more" in the card with the three chips. L3: a pips-only demo die flips to its opposite face (no digit labels: the line says no specific number),
with a "7 − n" chip. L4: highlight Bob's sentence and
"bigger". L5: highlight the question sentence.

### asked, 1 line
Two chips: "Tie → Alice" and "Bob moves last, sees Alice's number" (eye icon over Bob's die).

### try1 (pause, hold 5): `<Countdown seconds={5}>`, question card + choice row still visible, calm.

### sol1-bob (chapter "Solution 1: Bob's move first"), 4 lines
L1: big arrow "work backwards": Bob's die highlighted, Alice's greyed. Bob table frame appears (empty).
L2: Alice's final = 3 (purple die). Bob's six faces in a row; 4, 5, 6 turn green with "Keep" chip.
L3: faces 1, 2, 3 flip to 6, 5, 4 (green) with "Turn over" chip. "Bob wins anyway" stamp.
L4: table cells for 3, 2, 1 fill with 0 (say: "against a three, or anything lower").

### sol1-four-five, 6 lines
L1: Alice's die = 4. Bob faces 5, 6 green (keep); 1, 2 flip to 6, 5 green. L2: 3, 4 (flip to 4, 3: still not bigger)
marked "Roll again" with "2 in 6" (faces 5, 6 lit on a mini die strip). L3: rows `\dfrac46 + \dfrac26\times\dfrac26 = \dfrac79`
(Bob) then `1 - \dfrac79 = \dfrac29` (Alice) on the next row; cell 4 → 2/9.
L4: Alice's die = 5. Bob face 6 green (keep), 1 → 6 green (turn). L5: faces 2–5 "Roll again, need a 6";
rows `\dfrac26 + \dfrac46\times\dfrac16 = \dfrac49` and `1 - \dfrac49 = \dfrac59`; cell 5 → 5/9. L6: cell 6 → 1.
End: full Bob table 0 0 0 2/9 5/9 1, held ≥ 2 s.

### sol1-alice, 6 lines
Bob table shrinks to a strip at the top (y ≈ 130). L1: "Roll again = ?" chip, average bracket over the strip.
L2: `\dfrac{0+0+0+\dfrac29+\dfrac59+1}{6}` → row 2: `\dfrac{16}{9}\div 6 = \dfrac{8}{27}`. Fill the whole "Roll again"
column with 8/27 (grey). L3: rows 5, 6: Keep cells 5/9, 1 in green. L4: rows 1, 2: Turn-over cells 1, 5/9 in green.
L5: rows 3, 4 glow amber ("sneaky"); their Keep/Turn cells (0, 2/9 / 2/9, 0) fill, max 2/9 outlined.
L6: `\dfrac29 = \dfrac{6}{27} < \dfrac{8}{27}` ; the 8/27 cells on rows 3, 4 turn green.

### sol1-total, 3 lines
L1: the six green values slide into a sum row: `1 + \dfrac59 + \dfrac{8}{27} + \dfrac{8}{27} + \dfrac59 + 1`.
L2: `= \dfrac{100}{27}` on the next row, then `\dfrac{100}{27} \div 6`. L3: `= \dfrac{50}{81}` big, choice E ✓ green,
strong motion beat + chime at the end.

### sol2 (chapter "Solution 2: pair the opposite faces"), 6 lines
New visual: three pair cards {1, 6}, {2, 5}, {3, 4} (dice drawn as opposite-face pairs, linked by a curved arrow).
L2: cards labelled "→ 6", "→ 5", "roll again". L3: each card gets "1/3" and its value 1, 5/9, 8/27.
L4: values rewritten over 27: 27/27, 15/27, 8/27, sum row `27 + 15 + 8 = 50`. L5: `\dfrac13 \times \dfrac{50}{27} = \dfrac{50}{81}` ✓.
L6: chip "Use it when two starts lead to the same choices".

### traps (chapter "Common traps"), 4 lines
Choice row with A–D cards turning red one per line, a one-line reason under each:
A "Bob's chance: 1 − 50/81" (show `1 - \dfrac{50}{81} = \dfrac{31}{81}`); B "never turns over" (rows 1, 2 switch to
8/27); C "never rolls again" (rows 3, 4 switch to 2/9); D "turns a 3 into a 4" (row 3: 2/9 instead of 8/27).
D's line says "worth only two ninths": show 2/9 in red beside 8/27.

### variant (chapter "Your turn: Bob can't reroll"), 1 line + try2 (pause hold 5, `<Countdown seconds={5}>`)
Card: "Same game, but Bob can only Keep or Turn over." Bob's "Roll again" chip crossed out in red. No choices.

### variant-answer (chapter "Bob can't reroll: the answer"), 6 lines
Fresh Bob table (sixths): L1 cells 1–3 → 0. L2: cell 4 → 2/6 (Bob wins on 1, 2, 5, 6 lit). L3: cell 5 → 4/6, cell 6 → 1.
L4: fresh roll `= \dfrac26` with "= ending on 4" chip. L5: pair cards again:
`\dfrac13\left(\dfrac66 + \dfrac46 + \dfrac26\right)` then next row `= \dfrac{12}{18}`. L6: `\dfrac23` big, chime at end.

### recap (chapter "Recap"), 2 lines
L1: key-idea card: "Games in turns: solve the last player's move first, then work backwards." with the two tables as
small icons (Bob → Alice arrow). L2: `<SignOff start={at(scene, 1, 0.1)} text="Challenge someone at home to this dice game tonight. Good luck, and roll well!" />`

## Thumbnail (`Thumb`, `ThumbFrame`)
Chip "AMC 10 Practice"; hook "Flip It or Roll It?" (96 px; "Roll It?" in purple). Figure: big purple die (3) and
green die ("?") with "vs", the three move icons under them. No fraction, no choices, no answer.

## Titles considered (title / thumb hook)
1. Alice vs Bob: The Smartest Dice Move | AMC 10 Probability / Flip It or Roll It?  ← picked (first idea "Keep, Flip, or Reroll?" dropped: 2026-12-15-one-reroll-twenty uses "Keep or Toss?")
2. Keep, Flip or Roll Again? A Dice Duel | AMC 10 Probability / Outsmart Bob?
3. One Die, Three Moves: Can Alice Win? | AMC 10 Probability / Flip or Reroll?
4. Turn the Die Over or Roll Again? | AMC 10 Probability / Alice vs Bob
5. A Dice Game Where Bob Sees Your Roll | AMC 10 Probability / Your Move First
#1 beat #2: names both players (a duel reads fast in the feed) and leaves the three moves to the thumbnail, so title
and thumb don't repeat words.
