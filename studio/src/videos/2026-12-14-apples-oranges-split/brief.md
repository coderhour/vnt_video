# Build brief: 2026-12-14-apples-oranges-split

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-616` (difficulty 5). Answer **19** (choice B,
index 1). Variant (5 apples + 7 oranges, 4 pieces each) answer **18**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus a `captions` map for lines with small numbers. Line numbers below are
1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: keep visuals different.** `2026-11-29-ann-gets-most` (Ann must get the most candy) and
`2026-11-16-candies-one-to-five` (sharing with a cap) are the same topic (sharing identical things with a limit). Don't
reuse their candy-pile or stars-and-bars visuals as is: here the visual language is **fruit trays with 4 slots** and the
"oranges are forced" link. Publish apart from those two.

Bank prompt (verbatim on the question card): "Ann, Ben and Cy share \(6\) identical apples and \(6\) identical oranges
so that each kid gets exactly \(4\) pieces of fruit. In how many ways can the fruit be shared?"
Choices (in this order, lettered A–E): 7, 19, 28, 49, 784.

Hook pattern (CORRECTED, orchestrator override): **real-world setup**: "Ann, Ben and Cy split a bowl of apples and oranges. Count every
fair split!" No comparison with 28 (it would leak that the answer is below choice C). The intro figure shows only the bowl (6 apples +
6 oranges) and three empty trays: no "6 apples alone" panel, no "? ways" comparison. sol2 L8 has NO "which is bigger"/"28 > 19" panel:
it shows the drop from 28 to 19 as the result of the 4-piece rule ("took ways AWAY"). Assigned name "Luca" is not used: the bank prompt already names Ann, Ben and Cy (rule: keep the bank's names).

**Full question card AND the answer-choice row on screen by ~8 s** (bring both in at question L1 "Hi, I'm Vantee.";
the voice reads the choices later, at question L5; highlight each chip as it is spoken there).

No lengths, no to-scale figure: this is a counting video, so the off-scale rule doesn't apply. Fruit drawings only.

## TTS notes
- Digit triples (sol2 L4 "six, zero, zero, or five, one, zero…", traps L4 "four, one, one") must keep every
  digit. If `--check` drops one, give it a noun ("the split six, zero, zero") and list the change.
- "minus one orange" / "minus two oranges": if heard as "one orange", reword to "negative one orange" and list it.
- Never start a line with "Ann" (heard as "and"); keep the bank names Ann, Ben, Cy.

## Global rules
- Never show 19, a ✓ on the B chip, "3 + 4 + 5 + 4 + 3", "28 − 9", "0 to 4", the dividers row, or any per-kid limit
  before the pause (intro, question, asked, try1). The figures there show only fruit and empty trays.
- First appearance: "19" in sol1-list L8 (with the ✓ on chip B, strong motion beat, chime at END of the line).
  The sum row `3 + 4 + 5 + 4 + 3 =` (no result) appears on L7. "28 − 9 =" in sol2 L6, "= 19" in sol2 L7.
- Never show 18, 21, "7 spots", "− 3" or the variant's choices before variant-answer. The variant and try2 cards show only
  the variant question and empty trays (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. Use `\dfrac`, never `\tfrac`.
  No chained false equations (each `=` row must be true as written).
- Answer reveals (sol1-list L8, sol2 L7, variant-answer L5): chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`.
- Negative counts ("−1 orange", "−2 oranges") are shown as a red ghost slot with "−1" / "−2", never as a drawn orange.

## Shared visual: fruit and trays
- **Apple**: circle r≈34 fill `#e2574c` with a small brown stem and a green `#0cc281` leaf. **Orange**: circle r≈34 fill
  `#f59e0b` with a tiny dimple. Keep both shapes (not just colour) so apples never read as trap red.
- **Kid tray**: name label (Ann / Ben / Cy, 52 px, `#333`) above a rounded tray of **4 slots** in a row (slot 96 px,
  gap 12 px, tray ≈ 440 px wide). Apples fill from the left, oranges fill the remaining slots. Under the tray, a small
  count line `apples | oranges` only when a scene says those numbers.
- Three trays side by side at centres x = 420, 960, 1500, y ≈ 560 (full size); scaled 0.6 at the top (y ≈ 170) in the
  solution scenes so the kids are always visible.
- A **fruit bowl** (ellipse) holding the remaining apples/oranges; a fruit moves bowl → slot when handed out.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: two panels side by side. Left panel: 6 apples in a bowl, label "6 apples". Right panel: 6 apples + 6 oranges
in a bowl, label "6 apples + 6 oranges". Each panel has a big "? ways" tag. Between them a "or" chip; on "Guess first"
a pill "Guess first!" pops (one small beat). Three empty trays (Ann, Ben, Cy) small along the bottom (y ≈ 760).
Numbers on screen: 6. Nothing else.

### question, 5 lines
- L1 ("Hi, I'm Vantee."): panels slide away; the full prompt card (top, y ≈ 90–330) and the choice row (A 7, B 19,
  C 28, D 49, E 784; y ≈ 780) both appear now. Trays + bowl (6 apples, 6 oranges) in the middle (scale 0.7).
- L2: highlight "Ann, Ben and Cy"; name labels of the trays pulse.
- L3: highlight "6 identical apples", "6 identical oranges" and "exactly 4 pieces"; the 4 slots in each tray pulse.
- L4: highlight "In how many ways".
- L5: each choice chip lifts as it is spoken: 7, 19, 28, 49, 784.

### asked, 2 lines
Right panel "What we know" (prompt card can shrink to a strip).
- L1: row "Identical → only HOW MANY each kid gets matters". Show two apples swapping places between two trays with an "=
  same share" tag. Numbers: none.
- L2: row `3 × 4 = 12 pieces` and row `6 + 6 = 12` with a "nothing left over" tick. Numbers: 3, 4, 12 (6 + 6 is
  already on the card; OK to show, it is the fruit in the question).

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips still visible, calm. No hints.

### sol1-forced (chapter "Solution 1: list by Ann's apples"), 4 lines
Trays full size, bowl on the left.
- L1: apples (only) move from the bowl into trays: none yet, just the bowl splits into an "apples" pile and an "oranges"
  pile. Numbers: none.
- L2: 1 apple flies into Ann's first slot; her other 3 slots fill with oranges one by one, each with a small "must" lock
  icon. Row `4 − 1 = 3 oranges`. Numbers: 1, 4, 3.
- L3: row `oranges = 4 − apples` (for every kid); an arrow "apples → oranges (forced)" between an apple icon and an
  orange icon. Numbers: 4.
- L4: oranges pile greys out (faded, "fixed"), apples pile highlighted. A small "catch!" pill appears (amber). Numbers:
  none.

### sol1-limit, 2 lines
- L1: Ann's tray: 4 slots hold 4 apples, a 5th apple floats above with no slot; next to the tray a red ghost slot "−1
  orange". Then a red ✗ "impossible". Numbers: 5, −1 (spoken "minus one").
- L2: rule card: `each kid: 0 to 4 apples` and `Ann + Ben + Cy = 6 apples`. Numbers: 0, 4, 3 (as "3 amounts": show
  three small tray icons), 6.

### sol1-list, 8 lines
Left: trays (scale 0.6, top). Right/centre: a table with columns "Ann's apples | left for Ben + Cy | splits | ways".
- L1: table header. Numbers: none.
- L2: row 1: Ann 0 | 6 | (empty) — note "at most 4 each". Numbers: 0, 6, 4.
- L3: row 1 splits fill: chips `2 + 4`, `3 + 3`, `4 + 2` (each as said; Ben's and Cy's trays show the split briefly),
  ways = 3. Numbers: 2, 4, 3.
- L4: row 2: Ann 1 | 5 | `1 + 4 … 4 + 1` | 4. Numbers: 1, 5, 4.
- L5: row 3: Ann 2 | 4 | `0 + 4 … 4 + 0` | 5. Numbers: 2, 4, 0, 5.
- L6: rows 4 and 5: Ann 3 | 3 | — | 4 ; Ann 4 | 2 | — | 3. Numbers: 3, 4, 2.
- L7: the ways column is bracketed; sum row `3 + 4 + 5 + 4 + 3 =` (no result yet). Numbers: those five.
- L8: `= 19` appears big (strong motion beat), chip B turns green with ✓. Chime at line end. Numbers: 19.

### sol2 (chapter "Solution 2: count all, remove the bad ones"), 9 lines
- L1: rule card from sol1-limit shows "0 to 4" struck out (strike only the limit, not a false equation). Numbers: 4.
- L2: a row of 8 spots: 6 apples and 2 purple `#7b61ff` divider bars, example order apple apple | apple apple apple | apple
  (drawn apple shapes, never emoji glyphs), Ann/Ben/Cy labels under the three groups, no group counts (unspoken). Then the bars hop to 2 other spots once (shows "pick two spots"). Label
  "8 spots". Numbers: 6, 2, 8.
- L3: `\binom{8}{2} = \dfrac{8 \times 7}{2}` then a second row `= 28 ways`. Numbers: 8, 2, 7, 28.
- L4: three red rows (Ann, Ben, Cy order): `6, 0, 0`, `5, 1, 0`, `5, 0, 1`, each as said, with Ann's tray overflowing.
  Numbers: 6, 0, 5, 1.
- L5: three small groups "Ann 3, Ben 3, Cy 3"; two trays both holding 5 apples with a red ✗ (no number for their sum).
  Row `3 × 3 = 9`. Numbers: 3, 5, 9 (spoken "two kids": show the two crossed trays).
- L6: row `28 − 9 =` (no result). Numbers: 28, 9.
- L7: `= 19` in green, small check beat, chime at end. Numbers: 19.
- L8: callback to the intro: the two panels return side by side, "6 apples alone: 28 ways" vs "6 apples + 6 oranges,
  4 pieces each: 19 ways", with a big `28 > 19`; a small "4-piece rule" tag points at the drop ("took ways AWAY"). Numbers: 6, 28, 19.
- L9: pill "Long list? Count all, remove the bad ones." Numbers: none.

### traps (chapter "Common traps"), 5 lines
Choice row visible; each trap card is red and the matching chip lifts when its card shows.
- L1: card **28**: Ann's tray with 6 apples spilling over, red ghost slots "−2 oranges". Numbers: 28, 6, −2.
- L2: card **784**: `28 × 28 = 784`, two separate piles "apples 28" and "oranges 28" with no link. Numbers: 784, 28.
- L3: link arrow apples → oranges with a lock: "oranges: no choice left". Numbers: none.
- L4: card **7**: tags "no limit" + "no who-gets-what"; "4, 1, 1" as one split chip; then 3 tray rows show it going
  three ways (Ann 4 / Ben 4 / Cy 4), labelled "different shares!". Numbers: 7, 4, 1.
- L5: card **49**: `7 × 7 = 49` with labels "apple splits" and "orange splits". Numbers: 49, 7.

### variant (chapter "Your turn: five apples, seven oranges"), 2 lines
Three empty trays and a bowl with 5 apples + 7 oranges. Variant card: "Ann, Ben and Cy share 5 identical apples and 7
identical oranges so that each kid gets exactly 4 pieces. In how many ways can the fruit be shared?" No choices.
- L1: bowl fills with 5 apples and 7 oranges. Numbers: 5, 7.
- L2: trays' 4 slots pulse. Numbers: 4.

### try2 (pause, hold 5)
`<Countdown seconds={5}>`, variant card visible, no hints.

### variant-answer (chapter "Five apples: the answer"), 5 lines
- L1: rule card `each kid: 0 to 4 apples`, `Ann + Ben + Cy = 5`. Numbers: 0, 4, 5.
- L2: row of 7 spots (5 apples, 2 bars); `\binom{7}{2} = 21`. Numbers: 5, 2, 7, 21.
- L3: three red rows `5, 0, 0`, `0, 5, 0`, `0, 0, 5`; "3 bad". Numbers: 5, 3 (the zeros are part of the rows; acceptable
  as tray pictures instead if preferred: one tray with 5 apples overflowing, three times).
- L4: `21 − 3 =` (no result). Numbers: 21, 3.
- L5: `= 18` big in green, chime at end. Numbers: 18.

### recap (chapter "Recap"), 3 lines
- L1: card "Every kid's total fixed? Share the first kind. The second kind is forced." with the apple → orange lock icon.
- L2: second row "Check the limit: no kid takes more than their total." Numbers: none.
- L3: `<SignOff start={at(recap, 2, 0.1)} text="Count the apples first. Enjoy your snack!" />`.
  Spoken sign-off: "Packing lunch boxes tomorrow? Count the apples first. Enjoy your snack!"

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px): **"More Fruit, More Ways?"** (no word shared with the title). Figure: the fruit bowl
(6 apples + 6 oranges) big on the right, three trays of 4 slots on the left with a "?" in each. No numbers of ways, no 19,
no choices, no captions.

## Title + thumb pairs (picked #1)
1. "Share 6 Apples and 6 Oranges, 4 Pieces Each | AMC 8 Counting" (60) / "More Fruit, More Ways?"  ← picked
2. "3 Kids, 12 Fruits, 4 Each: How Many Ways? | AMC 8 Counting" (58) / "Oranges Change It?"
3. "Apples AND Oranges: More Ways Than Apples? | AMC 8 Counting" (59) / "Guess First!"
4. "Apples + Oranges, Exactly 4 Each: Ways? | AMC 8 Counting" (56) / "Who Gets What?"
5. "6 Apples, 6 Oranges, 4 Per Kid | AMC 8 Counting" (47) / "How Many Shares?"
#1 beat #2: it names the concrete fruit and numbers a parent would search ("share apples and oranges"), and its thumb
hook carries the which-is-bigger guess; #2 opens with the overused "N things, N things" shape.
