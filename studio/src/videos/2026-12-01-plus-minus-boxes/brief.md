# Build brief: 2026-12-01-plus-minus-boxes

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c1-784` (difficulty 5). Answer **26** (choice B,
index 1). Variant (1 □ 2 □ 3 □ 4 □ 5, a + or − in each of the 4 boxes) answer **13**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, with caption overrides for the lines that need ± / □ / −26.
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

**No figure.** The bank has no SVG. Visuals: the sign row (tiles), equation rows, a "sums" number line (0..27) and a
"results" number line (even ticks −26..28). Number lines are just tick rows, so there is no to-scale issue; space ticks
evenly.

Bank prompt (verbatim on the question card): "A \(+\) or a \(-\) sign is put in each box of
\(1 \;\square\; 2 \;\square\; 3 \;\square\; 4 \;\square\; 5 \;\square\; 6 \;\square\; 7\), and the result is worked out.
How many different results are possible?" (In JS strings double the backslashes: `\\;\\square\\;`.)
Choices (in this order): A 14, B 26, C 27, D 28, E 64.

Hook pattern: **real-world setup + question** ("Mina fills six boxes with pluses and minuses. How many different totals
can appear?"). No size claim, no method, rules out no choice.

## THE 26 / 13 COLLISION (most important rule)
The unreachable SUM 26 (and the unreachable RESULT 26) share the number with the ANSWER 26; in the variant the missing sum
13 equals the variant answer 13. So:
- **Before sol1-count L4, the glyph "26" never appears anywhere** (sums line, rows, chips' highlight, anything). On the sums
  number line, the slot for the missing big sum is an **unlabelled red ✗ gap** (draw the tick with a red ✗ and no number).
  The choice row chip "26" is visible from the question scene on as a plain unhighlighted chip (that's fine).
- sol1-mirror L4 may show the row `27 − 1` (no "= 26") with the red ✗; nothing more.
- After the reveal: the answer is always a **green badge "26 results"**; an impossible value is always **red and struck**
  ("result 26 ✗" on the results line in sol2). Never the same style for both.
- Variant: **before variant-answer L6, the glyph "13" never appears.** The missing mirror sum is an unlabelled red ✗ gap
  (the row `14 − 1` may show, no "= 13"). L6: green badge "13 results".

## Global rules
- `□` may not exist in Nunito: if it renders as tofu, draw a box (or use ▢) on the card and in captions.
- Never show 26 (see above), a ✓ on the 26 chip, or "28 − 2" before sol1-count L4.
- Never show the variant's answer 13 before variant-answer L6. The variant and try2 cards show only the variant question.
- Pre-pause scenes (intro, question, asked, try1): no "28", no "twice", no number line, no "even".
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. No `\tfrac`.
- No chained false equations (`28 − 10 = 18 = …` is forbidden; one equation per row).
- Answer reveals (sol1-count L4, variant-answer L6): chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct answer uses success `#21c45d`.
- Full question card AND the 5-choice row on screen by ~8 s (both appear on question L1 "Hi, I'm Vantee.", ~5 s in).

## Shared visual: the sign row
Seven number tiles `1 2 3 4 5 6 7` (dark text on light grey, ~110 px) with six box tiles between them (~90 px, dashed
outline, `#7b61ff`). A box shows "+" (teal `#0cc281`) or "−" (red-ish `#ef4343`) or "?" (purple). Centered; reuse it at
scale ~0.6, top of stage (y ≈ 130), in every solution scene. Variant row: `1 □ 2 □ 3 □ 4 □ 5` (4 boxes).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the sign row, big (scale 1), center stage, the six boxes showing "?" and slowly flickering through + / −
(each box flips on its own rhythm). A small "How many totals?" pill fades in on "How many". Numbers: 6 (a small
"6 boxes" tag under the boxes on "six boxes"; the tiles 1–7 are the board, fine).

### question, 3 lines
L1 ("Hi, I'm Vantee."): row slides up to y ≈ 180 (scale 0.75); the full prompt card + the 5 choice chips
(A 14 · B 26 · C 27 · D 28 · E 64) appear under it at once.
- L2: highlight "a + or a − sign … each box" in the prompt. Numbers: 1, 7 (the row).
- L3: each chip pulses as its value is read: 14, 26, 27, 28, 64.

### asked, 1 line
Right panel "What we know": row "6 boxes → 6 signs to choose" (box tiles glow one by one); row "the 1 in front has no
box → always added" (the 1 tile gets a green "+" badge in front of it, outside the boxes). Numbers: 6, 1.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + chips still visible, calm.

### sol1-start (chapter "Solution 1: start from all plus"), 4 lines
- L1: all boxes turn "+"; row `1 + 2 + 3 + 4 + 5 + 6 + 7 = 28`. Numbers: 1, 2, 7, 28 (the middle terms are the board).
- L2: the box before 5 flips to "−" (the 5 tile tinted red). Two small tags under the 5: "−5 (lost)" and "−5 (taken away)".
  Numbers: 5.
- L3: row `drop = 2 × 5 = 10` (no `28 − 10` row: 18 is unsaid), then a rule card
  "switch numbers → total drops by 2 × (their sum)". Numbers: 10, 5, 2 (the "twice" factor).
- L4: rule card becomes "result = 28 − 2 × (switched sum)"; the tiles 2..7 glow purple ("can switch"), the 1 tile dims
  with a lock. A question pill "which switched sums?" Numbers: 2, 7, 28 (from the rule card).

### sol1-sums, 5 lines
Build the **sums number line** across the middle (y ≈ 520): ticks 0..27, evenly spaced (~62 px), labels only as each
sum is said; a filled teal dot = makeable.
- L1: dot on 0 ("switch nothing"); the tick at 1 gets a red ✗ **with label 1**; tag "smallest switch: 2". Numbers: 0, 1, 2.
- L2: dots + labels 2, 3, 4, 5, 6, 7 one by one (each tile 2..7 pings as its dot appears). Numbers: 2–7.
- L3: dots 8, 9, 10 with small pair chips under them: `2 + 6`, `2 + 7`, `3 + 7`. Numbers: 8, 2, 6, 9, 7, 10, 3.
- L4: dots 11, 12, 13 with chips `4 + 7`, `5 + 7`, `6 + 7`. Numbers: 11, 4, 7, 12, 5, 13, 6.
- L5: bracket over 0..13 "all work, except 1". Numbers: 0, 13, 1.

### sol1-mirror, 4 lines
Same number line. Ticks 14..27 still unlabelled (grey).
- L1: row `2 + 3 + 4 + 5 + 6 + 7 = 27`; label 27 at the right end. Numbers: 2, 3, 4, 5, 6, 7, 27.
- L2: demo on the sign row: tiles {2, 6} glow purple (switched), then the glow swaps to the OTHER tiles {3, 4, 5, 7};
  row `new sum = 27 − old sum`. Numbers: 27 (no 8/19 numbers: keep the demo unlabelled).
- L3: mirror arcs: 0 ↔ 27 and 13 ↔ 14 (labels 14 appears; dots on 27 and 14). Then the other arcs fill in quickly and
  their dots appear on 15..25 **without labels** (just dots), so the right half is filled. Numbers: 0, 27, 13, 14.
- L4: an arc from the red ✗ at 1 to the tick at the 26-slot: that tick gets a red ✗ with **NO label**; a small row
  `27 − 1` under it (no "="). Tag "Impossible!". Numbers: 1, 27.

### sol1-count, 4 lines
- L1: arrows from the dots down to a "results" strip, one unlabelled slot per dot, all distinct.
  Text: "different sums → different results". No new numbers (don't label any result: their values are unsaid).
- L2: row `0 to 27 → 28 sums`; the two red ✗ ticks pulse; row "both gaps ✗". Numbers: 0, 27, 28.
- L3: (lead-in) the row "28 sums − both gaps = ?" with a "?" box. No new numbers.
- L4: "?" becomes **26**; green badge "26 results"; chip B (26) turns green with ✓ (strong motion beat). Chime at line end.
  Now the unlabelled ✗ tick may get its label 26 in red. Numbers: 26.

### sol2 (chapter "Solution 2: the even window"), 8 lines
The **results number line** (y ≈ 560): even ticks from −26 to 28 (28 ticks, ~62 px apart, centered); label only the ticks
as said.
- L1: sign row all "+"; label 28 on the right end (teal dot). Numbers: 28.
- L2: sign row all "−" (except the lone 1); row `1 − 2 − 3 − 4 − 5 − 6 − 7 = −26`; label −26 on the left end. Numbers: 1,
  2, 3, 4, 5, 6, 7, −26.
- L3: row "switch n → total moves by 2 × n → always even". Ticks light up as "even only". No new numbers (2 × n is the
  "twice" said earlier; keep the letter n out if preferred: "switch → moves by twice a number").
- L4: bracket over the whole line: `−26 to 28 → 28 even numbers`. Numbers: −26, 28.
- L5: the tick next to the top gets label 26 in RED with a ✗ and tag "needs a switch of 1, the 1 has no box".
  Numbers: 26, 2, 1.
- L6: the tick next to the bottom gets label −24 in RED with ✗, tag "needs a 1 to switch back". Numbers: −24, 2, 1.
- L7: all the other ticks fill with teal dots (a quick sweep); row "28 even numbers − both ✗", then the green
  "26 results" badge. Numbers: 26 (28 is already on screen).
- L8: "When to use it" pill: "numbers in a row → no gaps in the middle". No numbers.

### traps (chapter "Common traps"), 5 lines
One red trap card per wrong choice, headed by its choice value; the voiced card full opacity, others dimmed.
- L1 (64): row `2 × 2 × 2 × 2 × 2 × 2 = 64` with "6 boxes, 2 choices each". Numbers: 64, 2, 6.
- L2 (64, cont.): two sign rows stacked: one with the boxes before 2 and 5 as "−", one with 3 and 4 as "−"; a tag
  "drop 14" under each and a "same result!" link (no sums of 7, no result value: unsaid). Numbers: 2, 5, 3, 4, 14.
  Then strike the `= 64` row (a trap total, so the strike is right).
- L3 (28): the sums line in miniature, 0..27 all dotted, the two ✗ ticks (labels 1 and 26 in red) pulse.
  Row `0 to 27 → 28` struck. Numbers: 28, 0, 27.
- L4 (27): row `28 − 1 = 27`: only the ✗ at 1 marked, the mirror ✗ circled with "missed". Numbers: 27, 1.
- L5 (14): results line in miniature: ticks 0..28 lit EXCEPT the red ✗ at 26 (so 14 lit), the negative half greyed, row "results ≥ 0 → 14"; then the
  negative half lights up with tag "count too!". Numbers: 14, 0.

### variant (chapter "Your turn: one to five"), 2 lines
Variant row `1 □ 2 □ 3 □ 4 □ 5` big, center, boxes "?". L1: tag "4 boxes". L2: "How many results?" pill.
Numbers: 1, 5, 4. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "One to five: the answer"), 6 lines
- L1: row `1 + 2 + 3 + 4 + 5 = 15`; rule "drop = 2 × (switched sum)". Numbers: 15.
- L2: row `2 + 3 + 4 + 5 = 14`; sums line 0..14 (ticks, ~100 px apart), labels 0 and 14. Numbers: 2, 3, 4, 5, 14, 0.
- L3: dots 2–5 labelled ("singles"), dots 6–9 labelled ("pairs"), then mirror arcs fill dots 10, 11, 12 and 14
  **unlabelled** (14's label is already there; the 13-slot stays EMPTY and unlabelled). Numbers: 2, 5, 6, 9.
- L4: red ✗ at 1 (label 1) and a red ✗ at the 13-slot with NO label; row `14 − 1` (no "="). Numbers: 1.
- L5: row "15 sums − both gaps = ?". Numbers: 15.
- L6: "?" → **13**; green badge "13 results" (chime at line end). Now the ✗ slot may get its red label 13. Numbers: 13.

### recap (chapter "Recap"), 3 lines
- L1: card "Plus → minus: the total drops by TWICE that number." No numbers.
- L2: card "List the sums you can switch. Hunt for the gaps near the ends." No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy flipping!" />`.

## Title + thumb pairs (thumb hook must share no key word with the title)
1. "Plus or Minus, 1 to 7: How Many Results? | AMC 8 Counting" (57) + thumb "Pick Your Signs!"  ← **picked**
2. "Signs Between 1 and 7: How Many Totals? | AMC 8 Counting" (56) + thumb "+ or −, Six Times"
3. "Plus/Minus From 1 to 7: How Many Answers? | AMC 8 Counting" (58) + thumb "Flip Any Sign!"
4. "6 Boxes, + or −: How Many Different Results? | AMC 8 Counting" (61, too long) + thumb "Mina's Signs"
5. "1 □ 2 □ … □ 7 With + or −: How Many Results? | AMC 8 Counting" (61, too long) + thumb "Pick Your Signs!"
Pick 1 over 2: "plus or minus" is what a parent or kid types ("plus or minus signs how many results"), and "Results"
matches the question; 2's "Signs" would then clash with the best thumb word.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Pick Your Signs!"**. Figure: the sign row `1 □ 2 □ 3 □ 4 □ 5 □ 6 □ 7` big,
boxes showing a mix of "+" (teal) and "−" (red) and two "?" (purple), with "= ?" at the end. Never 26, no choice row,
no number line.
