# Build brief: 2026-12-15-clean-card-pairs

AMC 10-style explainer, question `amc_practice_amc10_counting_template:c3-006` (difficulty 5). Answer **71/20**
(choice C, index 2). Variant (same six cards, expected number of clean pairs that include card 1) answer **29/20**.
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twin: `2026-11-30-random-pairs-gaps` (random pairing, expected gaps) is the same TOPIC only (expected value over a
random arrangement). Keep visuals different: no points-on-a-line / arcs here; this video is playing cards in a row.
Also `2026-11-30-unbreakable-card-orders` uses six cards and the word "clean break": use a different card style
(see below) and never say "break".

Bank prompt (verbatim on the question card): "Six cards numbered \(1, 2, 3, 4, 5, 6\) are shuffled and laid in a row in
random order, with all \(6!\) orders equally likely. An ordered pair of cards \((a, b)\) is called clean if \(a < b\),
card \(a\) lies to the left of card \(b\), and every card strictly between them in the row has a number strictly between
\(a\) and \(b\). (If \(a\) and \(b\) are right next to each other with \(a\) just left of \(b\), they are automatically
clean.) What is the expected number of clean pairs?"
Choices (in order, lettered A–E): 5/2, 61/20, 71/20, 81/20, 71/10 (render with `\dfrac`).

Hook pattern: **surprise claim** (true and checkable: P(1,6 clean) = 1/2, verify.py). Character: Emil. It gives one
term of the sum only, names no method, rules out no choice.

## Global rules
- Never show 71/20, a ✓ on choice C, 213/60, or the sum of the five terms before sol1-answer L3. The terms 5/6, 4/5, 3/4,
  2/3 first appear in sol1-table L4–L5; "1/(cards left)" first in sol1-table L1.
- Never show the variant answer 29/20 or 87/60 before variant-answer L3/L4 (87/60 on L3, 29/20 on L4). The variant and
  try2 cards show only the variant question (no choices).
- Pre-pause scenes (intro, question, asked, try1) show no probabilities except the intro's "1/2" for the pair 1 & 6, and
  never the words "ignore", "glue", "linearity".
- Shown == said: numbers listed per line are the full set of NEW numbers for that line. Every spoken result stays on screen ≥ 2 s.
- Reveal lines get their own line: sol1-answer L3 ("Seventy-one over twenty, choice C!") and variant-answer L4. Chime at
  the START of the reveal line (the lead-in ends with "simplifies to…").
- Math ≥ 48 px; fractions with `\dfrac`, never `\tfrac`. No Σ, no "!" factorial sign (write 4 × 3 × 2 × 1 = 24, one
  equation per row, no chained equalities like `6/24 = 1/4 = ...` beyond two sides: write `6/24 = 1/4` only).
- Trap cards use error red `#ef4343`; the correct answer success `#21c45d`. Clean pair arcs = primary `#0cc281`, blocked
  pair arcs = red `#ef4343`, "ignored" cards = grey at 30% opacity with a dashed outline.
- Answer choice row + full question card on screen by ~8 s (question L2 at the latest: card and choice row both fade in on
  L2, even before the choices are read on L6–L7).

## Shared visual: the card row
Six playing-card tiles, 150×210 px, white with a 4 px `#7b61ff` border and rounded corners 18 px, the number centered at
110 px Nunito bold `#333333`. Gap 30 px. Full-size row width = 6·150 + 5·30 = 1050 px, centered at x = 960 (x from 435 to
1485), top y = 330. Reduced (scale 0.6) at the top of the stage (y ≈ 110) in solution scenes.
A **pair arc**: a curved bracket above the row from the center-top of card a to card b (height 60 px + 25 px per card
spanned), with a small label chip. Clean = green, blocked = red. No lengths anywhere, so there is no scale concern.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: row **5 1 3 4 6 2** at full size, with a green arc from card 1 to card 6 (cards 3 and 4 between them both fit).
A small "Emil" name pill top-left of the row. On "half the time" a chip "1/2" pops above the arc. Numbers: 1, 6, 1/2.
No other arcs. The figure is on screen at frame 0 (a gentle 0.6 s wiggle that lands on the same row is fine).

### question, 7 lines
Row shrinks to the top (scale 0.6). Question card (verbatim prompt) appears on L1–L2 and the choice row A–E right under it
on L2, so both are visible by ~8 s.
- L2: highlight "Six cards numbered 1, 2, 3, 4, 5, 6 … random order". Numbers: 6, 1, 6.
- L3: highlight "\(a < b\), card \(a\) lies to the left of card \(b\)".
- L4: highlight "every card strictly between them … strictly between \(a\) and \(b\)".
- L5: highlight the parenthesis (neighbors) and "expected number of clean pairs".
- L6: chips A 5/2, B 61/20, C 71/20 pulse as read. L7: D 81/20, E 71/10.

### asked, 3 lines
Question card fades; the card row returns to full size with row **3 1 4 2 6 5**.
- L1: the six cards flip in left to right as they're read. Numbers: 3, 1, 4, 2, 6, 5.
- L2: green arc 1 → 6. Cards 4 and 2 (between) glow green with tiny chips "1 < 4 < 6", "1 < 2 < 6" under them. Label "clean ✓".
- L3: red arc 3 → 4; card 1 between them glows red with chip "1 < 3" (too small). Label "blocked ✗". Numbers: 3, 4, 1.
Do NOT count the row's clean pairs (never show a total for this row).

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, question card + choice row visible.

### sol1-split (chapter "Solution 1: One pair at a time"), 3 lines
- L1: a ghost stack of cards labelled "720 orders" (no text beyond that). Numbers: 720.
- L2: a 5×3 grid of 15 small pair chips (1–2, 1–3, …, 5–6). Then the row `E = P(1–2 clean) + P(1–3 clean) + … + P(5–6 clean)`
  (one row, KaTeX ≥ 56 px, fits before x ≈ 1880; use "P(pair clean)" summed as "+ … +"). Numbers: 15.
- L3: a small note "works even when the pairs depend on each other".

### sol1-glue, 5 lines
Row of six cards in the order **6 3 2 4 5 1** (2 and 5 not adjacent, 4 sits between them). Highlight cards 2 and 5 in
purple.
- L1: cards 3 and 4 turn grey/dashed ("ignore"). Numbers: 2, 5, 3, 4.
- L2: grey cards fly out; the remaining four close up to `6 2 5 1`; a caption chip "2 right before 5?". Numbers: 1, 2, 5, 6.
- L3: equation `4 × 3 × 2 × 1 = 24` (orders of 4 cards). Numbers: 4, 3, 2, 1, 24.
- L4: 2 and 5 snap together into one double-wide block `[2 5]`; three pieces: `[2 5]`, 1, 6. Equation `3 × 2 × 1 = 6`.
  Numbers: 3, 2, 1, 6.
- L5: `\dfrac{6}{24} = \dfrac{1}{4}`. Numbers: 6, 24, 1/4.

### sol1-table, 5 lines
A table with 4 columns: "apart" | "pairs" | "cards left" | "chance". Rows appear only as their numbers are spoken:
- L1: header + the rule chip "chance = 1 / (cards left)". Numbers: 1.
- L2: rows 1, 2, 3 apart with "cards left" 6, 5, 4, then a "…" row. Numbers: 1, 6, 2, 5, 3, 4.
- L3: "pairs" 5 (row 1) and 4 (row 2); a new row "5 apart" with pairs 1 and the chip "1–6". Numbers: 5, 4, 1, 6.
- L4: "chance" 5/6, 4/5, 3/4 (row 3's pairs cell fills 3 here). Numbers: 5/6, 4/5, 3/4.
- L5: row "4 apart" appears (pairs 2, cards left 3, chance 2/3); row 5's cards left 2 and chance 1/2. The 1/2 cell
  flashes and the intro's "Emil" pill + "1/2" chip fly onto it. Numbers: 2/3, 1/2.

### sol1-answer, 3 lines (hold 1.0)
- L1: `\dfrac{50 + 48 + 45 + 40 + 30}{60}` each numerator sliding out of its table row. Numbers: 60, 50, 48, 45, 40, 30.
- L2: `= \dfrac{213}{60}` (write as its own row: `\dfrac{213}{60}`). Numbers: 213/60.
- L3: big `\dfrac{71}{20}` in success green, choice C chip ✓ (one strong motion beat, shotcraft card). Numbers: 71/20.

### sol2-neighbor (chapter "Solution 2: Who sits next?"), 3 lines
Four cards 1, 2, 5, 6 (the kept cards from sol1-glue) with card 2 highlighted. Four slots drawn under them.
- L1: Numbers: 1/4, 1, 2, 5, 6.
- L2: card 2 slides through slots 1–3 (not last) → chip `3/4`; then a "→ ?" arrow to its right neighbor slot, which cycles
  through 1, 5, 6 → chip "1 of 3". Numbers: 3/4, 3.
- L3: `\dfrac{3}{4} \times \dfrac{1}{3} = \dfrac{1}{4}`. Numbers: 3/4, 1/3, 1/4.

### sol2-check, 3 lines (hold 1.0)
- L1: `\dfrac{2}{3} + \dfrac{1}{2} = \dfrac{7}{6}` (predicted, purple). Numbers: 3, 2/3, 1/2, 7/6.
- L2: all six orders of cards 1, 2, 3 in a 3×2 grid of mini rows, with their clean-pair arcs drawn and a count under each:
  `1 2 3` → 3 (1–2, 2–3, 1–3); `1 3 2` → 1 (1–3); `2 1 3` → 1 (1–3); `2 3 1` → 1 (2–3); `3 1 2` → 1 (1–2); `3 2 1` → 0.
  Counts appear in that order as spoken: 3, 1, 1, 1, 1, 0. Numbers: 6, 3, 1, 1, 1, 1, 0.
- L3: total `7`, then `\dfrac{7}{6}` green next to the prediction with a ✓, and a small chip "tiny case = quick formula
  check" (this is the "when to use it" beat). Numbers: 7, 6, 7/6.

### traps (chapter "Common traps"), 6 lines
One trap card per choice, red header.
- L1–L2 (A 5/2): the six-card row with the 5 neighbor gaps marked; each gap gets "1/2", total `5 × \dfrac{1}{2} = \dfrac{5}{2}`.
  On L2's "But…", the green arc 1 → 6 from the asked row (3 1 4 2 6 5) reappears with cards between. Numbers: 5/2, 5, 1/2.
- L3 (B 61/20): the sol1 table with the "1–6 · 1/2" row struck through in red, and a red `\dfrac{61}{20}`. Numbers:
  61/20, 1, 6, 1/2.
- L4–L5 (D 81/20): the struck row's 1/2 is replaced by a red "1" chip, then red `\dfrac{81}{20}`. L5: mini row `6 … 1`
  with a red arc and "6 before 1: not clean". Numbers: 81/20, 1, 6.
- L6 (E 71/10): mini row with cards 2 and 5 and arrows both directions (2 → 5 and 5 → 2), a "× 2 each chance" chip and red
  `\dfrac{71}{10}`. Numbers: 71/10.

### variant (chapter "Your turn: a variant"), 2 lines
Fresh card row 1–6 (unshuffled, face up, card 1 purple). Question card: "Same six shuffled cards. Expected number of clean
pairs that include card 1?" Numbers: 6, 1. No choices.

### try2 (pause, hold 5)

### variant-answer, 4 lines (hold 1.0)
- L1: five arcs from card 1 to 2, 3, 4, 5, 6 (grey). Numbers: 1, 2, 3, 4, 5, 6.
- L2: chips under the arcs: 1/6, 1/5, 1/4, 1/3, 1/2.
- L3: `\dfrac{87}{60}` only (the numerators 10, 12, 15, 20, 30 are not spoken, so never shown). Numbers: 60, 87/60.
- L4: big green `\dfrac{29}{20}`. Numbers: 29/20.

### recap (chapter "Recap"), 2 lines (hold 1.5)
- L1: summary card: "Expected count = add each pair's chance" / "Ignore cards that can't matter, glue the pair".
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Happy shuffling!" />`. Sign-off line spoken: "Next time you shuffle a deck,
  look for a clean pair or two. Happy shuffling!"

## Thumb (`Thumb` export, `lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 10 Practice". Hook (96 px): **"Blocked or Not?"** ("Not?" in red). Figure: the asked row 3 1 4 2 6 5 big, green
arc 1 → 6, red arc 3 → 4. No answer, no choices, no captions.

## Title + thumb options
1. "6 Shuffled Cards: Expected Clean Pairs? | AMC 10 Probability" + "Blocked or Not?"  ← picked
2. "Cards 1 and 6 Are Clean Half the Time | AMC 10 Probability" + "What About the Rest?"
3. "Clean Pairs in a Shuffled Row of 6 | AMC 10 Expected Value" + "Who Blocks Whom?"
4. "Shuffle 1 to 6: Count the Clean Pairs | AMC 10 Probability" + "Average Count?"
5. "A Random Row of 6 Cards: Clean Pairs? | AMC 10 Probability" + "Guess the Average"
Picked 1 over 2: 2 repeats the spoken hook and spends the title on one term; 1 carries the search words "expected",
"shuffled cards", "AMC 10 Probability".
