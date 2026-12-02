# Build brief: 2026-12-01-flipped-decimal-twins

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c1-137` (difficulty 5). Answer **8** (fourth
choice, index 3). Variant (0.ABAB… + 0.BABA… = 1.333…) answer **7**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, with `captions` overrides for every decimal line (0.ABAB…, 0.777…).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

**No figure.** The bank has no SVG. Visuals are decimal strips (digit tiles), fraction rows and pair lists. Nothing is a
length/area, so there is no off-scale concern. Do NOT show any digit-pair example that is a solution before the pause
(the asked scene's examples 1,2 / 2,1 and 0.0303… are deliberately non-solutions, checked in verify.py).

Bank prompt (verbatim on the question card; render the overlines with KaTeX `0.\overline{ab}`):
"The digits \(a\) and \(b\) satisfy \(0.\overline{ab} + 0.\overline{ba} = 0.\overline{7}\). How many ordered pairs
\((a, b)\) are possible? (The digits may be \(0\).)"
Choices (in this order): 4, 6, 7, 8, 16.

Hook pattern: **real-world setup** (a person, Noor, then the question in two words: "Which digits?"). No size claim, no
choice ruled out, no method named.

## LETTER COLLISION (most important rule)
The puzzle's digits are a, b; choices are normally lettered A–E. The narration NEVER says "choice B" etc.
- Choice row: five value chips **without letters** (no A–E labels anywhere).
- The reveal (sol1-list L6) highlights the **8** chip by value.
- On screen after the question card, write the digits as capital A and B (the narration says "A" and "B"), italic, in
  `#7b61ff` everywhere, so they read as "the hidden digits". The question card itself keeps the bank's lowercase.

## TTS notes
- "zero point A, B, repeating" is read with commas on purpose. If `--check` hears "a" / "be" / "ab", reword minimally
  (e.g. "the digit A") and list the change. "the number A B" (sol1 L4, sol1-add L1) must read as two letters, not "ab".
- "N" in sol1-fraction L2–L3 is a letter (en): if it's misheard, use "the number N".

## Global rules
- Before the pause (intro, question, asked, try1) never show "A + B", "7/9", "99", "ninths", any pair list, or a ✓.
- Never show 8, "8 pairs", a ✓ on the 8 chip, or a count of the list before sol1-list L6 (the list rows appear one by
  one; no running counter, no row numbers).
- "A + B = 7" first appears at sol1-add L5 ("the digits add up to seven!") — the aha beat.
- Never show the variant's 7, "12 ninths", "A + B = 12" or its list before variant-answer. The variant and try2 cards show
  only the variant question (no choices).
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Fractions with `\dfrac` (never `\tfrac`).
  Write repeating decimals with an overline in equations (`0.\overline{AB}`), or as "0.ABAB…" in strips.
- Never chain equations that are false in the middle. One equality per row, or a true chain.
- Answer reveals (sol1-list L6, variant-answer L6): chime at the END of the line. Each answer line is its own short line:
  the lead-in line (L5) must not show the number.
- Trap cards: error red `#ef4343`; correct count / answer: success `#21c45d`.

## Shared visual: decimal strips
A strip = "0." followed by 8 digit tiles (~90 px each) then "…". Top strip `0.ABABABAB…`, bottom strip `0.BABABABA…`
aligned column by column, with a "+" to the left of the bottom strip and a rule under it, then the sum strip
`0.77777777…`. A tiles purple `#7b61ff`, B tiles teal `#0cc281` (so the columns show one of each), 7s in dark text.
Reuse it small at the top of solution scenes (scale ~0.55, y ≈ 110).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the two strips stacked (top 0.ABAB…, bottom 0.BABA…), a curved "flip" arrow between the first A B and B A
pairs, and the sum strip of 7s. A small name tag "Noor". On "all sevens" the 7s pulse once; on "Which digits?" a big "?"
appears over the A/B tiles. Numbers on screen: 7.

### question, 4 lines (full card + choice row by ~8 s)
- L1 ("Hi, I'm Vantee."): strips shrink to the top (y ≈ 130, scale 0.6); the full prompt card fades in under them.
- L2: highlight "digits a and b".
- L3: highlight the equation `0.\overline{ab} + 0.\overline{ba} = 0.\overline{7}` term by term as read. Numbers: 7.
- L4: highlight "ordered pairs"; the five choice chips slide in, one per value as said: 4, 6, 7, 8, 16. Make L4's chips
  appear by ~8 s (if the timeline lands later, bring the chip row in at L2 and only pulse each on L4).

### asked, 2 lines
Right panel "What we know".
- L1: two little pair cards `(A, B) = (1, 2)` and `(2, 1)` with a "≠" between them, tag "order matters". Numbers: 1, 2.
- L2: row "either digit may be 0" + the strip `0.0303…` (A = 0, B = 3). Numbers: 0, 3.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice chips still visible, calm.

### sol1-fraction (chapter "Solution 1: turn them into fractions"), 4 lines
- L1: title row "repeating decimal → fraction". No numbers.
- L2: rows `N = 0.252525…` then `100N = 25.252525…` (align the decimal points so the tails line up). Numbers: 25, 100.
- L3: subtract: the two tails get a strike-through/fade ("cancel"), row `99N = 25`, then row `N = \dfrac{25}{99}`.
  Numbers: 99, 25.
- L4: general row `0.\overline{AB} = \dfrac{AB}{99}` with "AB" in a purple/teal two-digit box (a two-digit number, not
  A×B). Numbers: 99.

### sol1-add, 5 lines
- L1: rows `AB = 10A + B` and `BA = 10B + A` (the AB/BA boxes from L4). Numbers: 10.
- L2: row `(10A + B) + (10B + A) = 11A + 11B`, then row `11A + 11B = 11(A + B)`, then the left side becomes
  `\dfrac{11(A + B)}{99}`. Numbers: 11, 99.
- L3: right side: `0.\overline{7} = \dfrac{7}{9}` (small side note "×10 trick": `10N = 7.777…`, `9N = 7`). Numbers: 7, 9, 10.
- L4: `\dfrac{7}{9} = \dfrac{77}{99}` with "×11" arrows on top and bottom. Numbers: 7, 9, 77, 99. (The ×11 arrow shows
  11, which was said in L2.)
- L5: row `11(A + B) = 77`, then "÷ 11" and a big green row `A + B = 7` (strong motion beat on "add up to seven!").
  Numbers: 11, 77, 7.

### sol1-list, 6 lines
A two-column table "A | B" on the left; each row appears exactly when it's said (no row numbers, no counter).
- L1: rows (0, 7), (1, 6), (2, 5), (3, 4). Numbers: 0, 7, 1, 6, 2, 5, 3, 4.
- L2: rows (4, 3), (5, 2), (6, 1), (7, 0).
- L3: a faded row `(8, −1)` in red with tag "not a digit", then it's struck. Numbers: 8, −1 (said "minus one").
- L4: on the right, the (2, 5) row lights; rows `25 + 52 = 77` and a small ✓ ("It works!"). Numbers: 25, 52, 77.
- L5: the eight rows pulse one after another (no number shown).
- L6: big "8" (green) beside the table, and the 8 chip in the choice row turns green with a ✓. Chime at line end.

### sol2 (chapter "Solution 2: look down the columns"), 6 lines
Full-size stacked strips (top 0.ABAB…, bottom 0.BABA…).
- L1: vertical boxes around each column, each holding one purple A and one teal B. No numbers.
- L2: the A tiles lift out into their own strip `0.AAAAAAAA…` → row `A × 0.111…`. Numbers: none new besides 0.111… (said).
- L3: same for the B tiles → `B × 0.111…`; combine: `(A + B) × 0.111…`.
- L4: `0.111… = \dfrac{1}{9}` then `sum = \dfrac{A + B}{9}`. Numbers: 1, 9.
- L5: `0.777… = \dfrac{7}{9}` next to it, so `A + B = 7` (green, links back to sol1). Numbers: 7, 9.
- L6: "When to use it" pill: "flipped digits line up → add down the columns". No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its value chip; the voiced card full opacity, others dimmed.
- L1–L2 (4): four unordered pairs {0,7}, {1,6}, {2,5}, {3,4}; L2: `(2, 5)` and `(5, 2)` split apart, each with its own
  decimal strip `0.2525…` / `0.5252…` and "different!". Numbers L1: 4, 0, 7, 1, 6, 2, 5, 3. L2: 2, 5.
- L3–L4 (6): the list of 8 with (0, 7) and (7, 0) struck in red, tag "zeros banned?"; L4: rows `0.0707…` + `0.7070…` =
  `0.7777…` in column form, green ✓, and the strikes are removed. Numbers L3: 6, 0, 7. L4: 0, 7.
- L5 (7): the list with only (0, 7) struck, tag "A ≠ 0?"; then a green note "either digit may be 0" and the strike goes.
  Numbers: 7, 0.
- L6–L7 (16): row `2 × 8 = 16` labelled "flip every pair again?" (L6, numbers 16, 8). L7: (3, 4) flips into (4, 3),
  which is already in the list (highlight both rows); strike the `2 × 8 = 16` row. Numbers: 8, 3, 4.

### variant (chapter "Your turn: a sum bigger than one"), 2 lines
Strips again, sum strip now `1.3333…`. L1: the two A/B strips; L2: the sum strip + "How many ordered pairs?".
Numbers: 1, 3. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Bigger than one: the answer"), 6 lines
- L1: row `sum = \dfrac{A + B}{9}`. Numbers: 9.
- L2: rows `1.333… = 1 + \dfrac{3}{9}`, then `\dfrac{9}{9} + \dfrac{3}{9} = \dfrac{12}{9}`. Numbers: 1, 3, 9, 12.
- L3: green row `A + B = 12`; a note "digits ≤ 9" → "A from 3 to 9". Numbers: 12, 9, 3.
- L4: table rows (3, 9), (4, 8), (5, 7), (6, 6), (7, 5), (8, 4), (9, 3), one per spoken pair.
- L5: (6, 6) row glows with tag "repeats OK". No new numbers.
- L6: big green "7". Chime at line end.

### recap (chapter "Recap"), 3 lines
- L1: two rows: `0.\overline{AB} = \dfrac{AB}{99}` and `0.\overline{7} = \dfrac{7}{9}`. Numbers: 2, 99, 1, 9 (show
  "2 digits → 99", "1 digit → 9").
- L2: row `0.\overline{AB} + 0.\overline{BA} = \dfrac{A + B}{9}`. Numbers: 9.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Flip it, add it, catch you next time!" />`
  (line text: "Try flipping a repeating decimal of your own, then add the two. Catch you next time!").

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 8 Practice"; hook **"Which Digits Work?"** (96 px); figure = the two stacked strips `0.ABAB…` / `0.BABA…`
(purple A, teal B) with "+" and the sum strip `0.7777…`, the A/B tiles marked "?". No answer, no choice row.

## Title + thumb-hook pairs
1. "Flip 0.ABAB… and Add: All Sevens? | AMC 8 Repeating Decimals" (60) + "Which Digits Work?"  ← picked
2. "0.ABAB… + 0.BABA… = 0.777…: How Many? | AMC 8 Decimals" (54) + "Flip and Add?"
3. "Flipped Repeating Decimals Sum to 0.777… | AMC 8 Decimals" (57) + "How Many Pairs?"
4. "AB + BA Repeating = 0.777…: How Many? | AMC 8 Decimals" (54) + "Guess the Digits!"
5. "Two Repeating Decimals Make 0.777… | AMC 8 Repeating Decimals" (61, too long) + "Which A and B?"
Why 1 beat 2: it carries the search words "repeating decimals" and the intro's hook ("all sevens"); 2 is pure symbols
and drops "repeating".
