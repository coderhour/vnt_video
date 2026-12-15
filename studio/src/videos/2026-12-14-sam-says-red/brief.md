# Build brief: 2026-12-14-sam-says-red

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-996` (difficulty 5). Answer **3/5** (Choice C,
index 2). Variant (Pavel: 2 red + 4 blue, draws 3, says at least one is red; chance of exactly one red) answer **3/4**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, with `captions` overrides for every fraction / × line. Line numbers below
are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twin (same idea, different problem): `2026-11-19-conditional-probability` (AMC 10 formula video: "two dice, at least
one six"). Keep visuals different: no dice grid, no 6×6 table here; this video is marbles + piles. Also different from
`2026-11-17-marbles-three-draws` (hint given) and `2026-11-19-red-marble-which-bag`: don't reuse their bag art layout.

Bank prompt (verbatim on the question card): "A bag has \(4\) red and \(6\) blue marbles. Sam draws \(3\) marbles at random
without replacement and says, "At least one of my marbles is red." What is the probability that exactly one of his
marbles is red?"
Choices (in this order, lettered A–E): \(\dfrac{1}{3}\), \(\dfrac{1}{2}\), \(\dfrac{3}{5}\), \(\dfrac{2}{3}\), \(\dfrac{5}{6}\).

Hook pattern: **surprise claim**, "Sam says one true sentence about his marbles, and the odds change." It says no value,
no direction (not "more likely"), no method, so it rules out no choice.

## Global rules
- **Full question card AND the A–E choice row on screen by ~8 s** (both appear on question L1 "Hi, I'm Vantee.", before
  they are read; L2–L5 highlight the parts as they're read).
- Never show 3/5, 60/100, a ✓ or green on the 3/5 chip before sol1-cross L3. Never show 120, 100, 20, 60, 36, 4-groups,
  piles, or any count before the pause (intro, question, asked, try1 show only the bag, Sam, the card and choices).
- Sol2 passes through 1/6, 5/6 and 1/2: those are values of choices E and B. **No choice chip lights up in sol2** (keep the
  choice row hidden or neutral grey there); only the final "3/5 again!" may touch the C chip.
- Never show the variant answer 3/4, 12/16, 12, 16 or "6 blue pairs" before variant-answer. The variant and try2 cards
  show only the variant question (no choices).
- Marbles are coloured discs: red `#ef4343`-ish warm red (use a red distinct from the trap-card red, e.g. `#e5484d` with a
  darker rim) and blue `#3b82f6`. **Never label marbles or piles with the letters R/B** ("B" collides with "Choice B").
  Pile labels are words + discs: "0 red", "1 red", "2 red", "3 red".
- Number each marble 1–10 (small white digits on the discs) from sol1-total L1 on ("give every marble its own number").
  Before that, plain discs.
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. Fractions with `\dfrac`
  (never `\tfrac`). No chained false equations: write `(6 × 5 × 4) ÷ 6 = 20` as one row; "4 × 15 = 60" its own row.
- No figure to scale: nothing here is a length or area. The pile bars in sol1 (heights ∝ 20, 60, 36, 4) appear only after
  the pause, so they can't leak anything.
- Answer reveals (sol1-cross L3, variant-answer L5): soft chime at the END of the line.
- Trap cards use error red `#ef4343`; correct use success `#21c45d`.
- Clean "conditional" wording only: Sam's sentence is TRUE, so no-red groups are out. Never speculate why Sam said it.

## Shared visuals
- **The bag**: a rounded sack (outline `#333`, light fill) holding 4 red + 6 blue discs (~56 px), mixed. Left of stage.
- **Sam**: a simple friendly avatar circle with a speech bubble "At least one of my marbles is red." (bubble text ≥ 44 px).
- **Three drawn marbles**: three discs in Sam's hand, shown as grey with a white "?" until sol1 (we never see his colours).
- **Pile bars** (sol1-piles on): four columns at x ≈ 900–1800, labelled under each: "0 red", "1 red", "2 red", "3 red",
  each column showing a mini group icon (3 discs: BBB, RBB, RRB, RRR as coloured discs, not letters). Bar heights
  proportional to the counts (20 : 60 : 36 : 4; max bar 420 px tall → 140, 420, 252, 28 px). Count label above each bar.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: bag (left), Sam with three "?" marbles, speech bubble pops in at ~0.3 s. A small pill "the odds change?" is NOT
needed; keep it clean. Numbers on screen: none (the bubble has words only). Gentle wobble on the bubble on "true sentence".

### question, 5 lines
- L1 ("Hi, I'm Vantee."): bag + Sam shrink to the left (scale 0.7); the full prompt card (right, ~1000 px wide) and the
  A–E choice row (under the card) appear together. Full question on screen by ~5–8 s.
- L2: highlight "4 red and 6 blue" and "3 marbles … without replacement". Numbers: 4, 6, 3.
- L3: highlight the quote "At least one of my marbles is red."; Sam's bubble pulses.
- L4: highlight "exactly one of his marbles is red".
- L5: choice chips pulse one by one as read: 1/3, 1/2, 3/5, 2/3, 5/6.

### asked, 2 lines
Right panel "What we know":
- L1: row "Sam's sentence is true" with a ✓ (black, not green — not an answer). Then three mini groups appear: 1 red,
  2 reds, 3 reds (disc icons with the label "1 red", "2 reds", "all 3"). Numbers: 1, 2, 3.
- L2: row "Goal: exactly 1 red". The "1 red" mini group gets a purple `#7b61ff` ring; "2 reds" and "all 3" dim a bit.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row visible, calm.

### sol1-total (chapter "Solution 1: sort the groups into piles"), 3 lines
- L1: the 10 marbles line up in a row (4 red then 6 blue), and white digits 1–10 appear on them one after another.
  Numbers: 1–10 (just labels), 3.
- L2: three slots "1st / 2nd / 3rd" under the row; "10", "9", "8" fill in as said; row `10 × 9 × 8 = 720` and a small
  tag "in order". Numbers: 10, 9, 8, 720.
- L3: show one group (say marbles 2, 5, 7) and its 6 orders as small chips (257, 275, 527, 572, 725, 752), stepping in;
  row `3 × 2 × 1 = 6`, then row `720 ÷ 6 = 120 groups`. Numbers: 3, 2, 1, 6, 720, 120.

### sol1-piles, 7 lines
Marble row shrinks to the top. Pile bars area right (empty axes, four labelled slots) appears on L1.
- L1: four empty columns "0 red / 1 red / 2 red / 3 red" with the "120 groups" tag above. Numbers: 120.
- L2: "0 red" column: icon (3 blue discs); row `(6 × 5 × 4) ÷ 6 = 20`; bar grows to 20. Numbers: 3, 6, 5, 4, 20.
- L3: "1 red" column: one red disc ×4 options (show the 4 reds fanned), then row `(6 × 5) ÷ 2 = 15 blue pairs`.
  Numbers: 4, 6, 5, 2, 15.
- L4: row `4 × 15 = 60 groups`; bar grows to 60 (the tallest). Numbers: 4, 15, 60.
- L5: "2 red" column: rows `(4 × 3) ÷ 2 = 6 red pairs` and `6 × 6 = 36` (second 6 = blues); bar grows to 36.
  Numbers: 4, 3, 2, 6, 36.
- L6: "3 red" column: the 4 reds with one greyed out in turn (4 times, stepping, not tweening); bar to 4. Numbers: 4.
- L7: row `20 + 60 + 36 + 4 = 120` under the bars, ✓ (black) "every group has a pile". Numbers: 20, 60, 36, 4, 120.

### sol1-cross, 3 lines
- L1: Sam's speech bubble returns over the bars; a red strike crosses the "0 red" column, its bar fades to a ghost;
  row `120 − 20 = 100 groups left`. Numbers: 120, 20, 100.
- L2: the "1 red" bar glows purple; row `\dfrac{60}{100}` with a bracket "1 red / left". Numbers: 60, 100.
- L3 (strong motion beat): `\dfrac{60}{100} = \dfrac{3}{5}`; choice chip C (3/5) turns green with a ✓. Chime at line end.
  Numbers: 3/5.

### sol2 (chapter "Solution 2: chances in order"), 8 lines
No pile bars; a draw "strip" of three slots (1st, 2nd, 3rd) with a disc dropping into each as the factor is said.
Choice row hidden (see global rule).
- L1: three slots, all to be blue. Numbers: 3.
- L2: blue disc into each slot with factors under them: `\dfrac{6}{10}`, `\dfrac{5}{9}`, `\dfrac{4}{8}`, then row
  `\dfrac{6}{10} × \dfrac{5}{9} × \dfrac{4}{8} = \dfrac{1}{6}`. Numbers: 6/10, 5/9, 4/8, 1/6.
- L3: row `1 − \dfrac{1}{6} = \dfrac{5}{6}` tagged "at least 1 red". Numbers: 1, 1/6, 5/6.
- L4: slots refill: red, blue, blue with `\dfrac{4}{10}`, `\dfrac{6}{9}`, `\dfrac{5}{8}`. Numbers: those.
- L5: row `= \dfrac{1}{6}`; then the red disc hops slot 1 → 2 → 3 (three patterns shown as small strips, red in a new spot
  each, each tagged 1/6; the factors in a new order, same product); row `3 × \dfrac{1}{6} = \dfrac{1}{2}` tagged
  "exactly 1 red". Numbers: 1/6, 3, 1/2.
- L6: a bar of length 1 (whole); the 1/6 "no red" part greyed and struck, the 5/6 part kept, the 1/2 piece shaded purple
  inside it; row `\dfrac{1}{2} ÷ \dfrac{5}{6}`. Numbers: 5/6, 1/2.
- L7: rows `\dfrac{1}{2} × \dfrac{6}{5} = \dfrac{6}{10}` then `\dfrac{6}{10} = \dfrac{3}{5}` (two rows, no chain);
  the C chip may flash green again. Numbers: 1/2, 6/5, 6/10, 3/5.
- L8: two small side-by-side cards: "Counting: whole numbers" (mini pile bars) | "Chances in order: no big count"
  (mini slot strip). No numbers.

### traps (chapter "Common traps"), 7 lines
Choice row visible at top; each trap gets a red card; the mini pile bars (0/1/2/3 red with 20/60/36/4) at right as reference.
- L1: Choice B card: `\dfrac{60}{120} = \dfrac{1}{2}`; on the mini bars the 0-red ghost bar is back in the bottom count
  (all four bars outlined). Numbers: 1/2, 60, 120.
- L2: the 0-red bar gets struck again, "bottom = 100, not 120" (only the word row: "no-red groups leave the bottom").
  No new numbers (keep the card from L1).
- L3: Choice E card: `\dfrac{100}{120} = \dfrac{5}{6}` tagged "AT LEAST 1 red" (the 1, 2, 3-red bars outlined).
  Numbers: 5/6, 100, 120.
- L4: Choice A card: three equal bars "1 red / 2 red / 3 red" each `\dfrac{1}{3}` (a what-if picture, dashed outline).
  Numbers: 1/3, 1, 2, 3.
- L5: the equal bars morph into the real ones: 60, 36, 4. Numbers: 60, 36, 4.
- L6: Choice D card: "AT MOST 1 red" with the 0-red and 1-red bars outlined, out of all four. Numbers: 2/3, 1.
- L7: rows `20 + 60 = 80` then `\dfrac{80}{120} = \dfrac{2}{3}`. Numbers: 20, 60, 80, 120, 2/3.

### variant (chapter "Your turn: a smaller bag"), 2 lines
New bag: 2 red + 4 blue discs; Pavel (a new avatar colour) with three "?" marbles.
- L1: bag + "draws 3, no putting back". Numbers: 2, 4, 3.
- L2: Pavel's bubble "At least one is red." and the goal row "exactly 1 red?". Numbers: 1.

### try2 (pause, hold 5)
Countdown 5, variant card visible, no choices, no piles.

### variant-answer (chapter "Smaller bag: the answer"), 5 lines
Mini pile bars with three columns: "0 red", "1 red", "2 red" (empty at first).
- L1: row `(6 × 5 × 4) ÷ 6 = 20 groups`. Numbers: 6, 5, 4, 20.
- L2: "0 red" bar = 4 (3 of the 4 blues), struck out; row `20 − 4 = 16 left`. Numbers: 3, 4, 16.
- L3: "1 red" column: row `(4 × 3) ÷ 2 = 6 blue pairs`, the 2 reds fanned. Numbers: 2, 4, 3, 6.
- L4: rows `2 × 6 = 12` and `\dfrac{12}{16}`; the "1 red" bar grows to 12 (the "2 red" bar 4 may fill in silently
  beside it to show 12 + 4 = 16, unlabelled). Numbers: 2, 6, 12, 16.
- L5: `\dfrac{12}{16} = \dfrac{3}{4}` big and green. Chime at line end. Numbers: 3/4.

### recap (chapter "Recap"), 3 lines
- L1: card "A true sentence? Cross out every group that doesn't fit." with the struck 0-red pile icon.
- L2: second row "Divide by what's LEFT, not by everything." No fractions here (shown == said): just the two word rows and the struck-pile icon.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Grab a bag of marbles and test it yourself!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 8 Practice"; hook **"Trust Sam's Hint?"** (96 px; "Hint?" in purple). Figure: the bag with 4 red + 6 blue
marbles, Sam's speech bubble "At least 1 red!" (short, ≥ 64 px), three "?" marbles. No fractions, no choices, no answer.

## Title + thumb-hook candidates
1. "At Least One Is Red. Exactly One? | AMC 8 Probability" + "Trust Sam's Hint?" ← picked
2. "Sam Draws 3 Marbles: Exactly One Red? | AMC 8 Probability" + "One True Sentence"
3. "4 Red, 6 Blue, 'At Least One Red' | AMC 8 Probability" + "Exactly One?"
4. "One True Sentence Changes the Odds | AMC 8 Probability" + "Red or Not?"
5. "Draw 3 Marbles, At Least 1 Red: Exactly 1? | AMC 8 Probability" + "His Hint Matters"
Pick 1 beats 2: it puts the condition ("at least one") that makes the problem hard and that parents search for into the
first 40 chars; 2 hides the condition. Thumb hook shares no key word with the title.
Query test: "AMC 8 probability at least one" (title), "conditional probability marbles" and "marble probability
without replacement" (description lines 1 and 4).
