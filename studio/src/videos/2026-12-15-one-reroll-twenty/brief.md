# Build brief: 2026-12-15-one-reroll-twenty

AMC 10-style explainer, question `amc_practice_amc10_mixed_template:c2-031` (difficulty 5, probability). Answer
**55/108** (choice E, index 4). Variant (same game, product at least 24) answer **43/108**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920x1080 frame (y down). Stage above y ~ 860.

Near-twin (topic only, NOT the same problem): `2026-11-19-die-vs-larger-of-two` (dice probability on a 6x6 grid). Keep
visuals different: that video used plain shaded grids per number; here the grid is colored by MOVE (4 colors, legend) and
the second solution scores points. Different hook. Space them apart when publishing.

**No bank figure.** Visuals: two big dice (pips, not digits), a 6x6 roll grid, chance chips, equation rows.
Nothing is a length/area ruler, so no off-scale concern; the grid is a discrete count and may be drawn exactly.

Bank prompt (verbatim on the question card): "Ana rolls two fair six-sided dice. After seeing them, she may reroll one die,
both dice, or neither, but only once. She wins if the product of her final two numbers is at least \(20\). If she always
makes the choice that gives her the best chance, what is the probability that she wins?"
Choices (in order, lettered A-E): \(\dfrac{2}{9}\), \(\dfrac{32}{81}\), \(\dfrac{49}{108}\), \(\dfrac{1}{2}\), \(\dfrac{55}{108}\).
Narration line question L4 paraphrases the last sentence ("If she always makes the best choice, what's the probability she
wins?"): the CARD keeps the bank wording verbatim.

Hook pattern: **guess-first** (a number guess: "Guess her best chance!"). The bank names Ana, so Ana is kept (assigned name
Warren unused). The hook makes no size claim, names no method and rules out no choice.

## Global rules
- Full question card AND the answer-choice row on screen by ~8 s (question L1-L2). Intro figure on screen from frame 0.
- Never show 55/108, 55/3, a check on choice E, 330 or 648 before sol1-total L4 (55/3 first appears on sol1-total L3,
  55/108 on L4). sol2's 330 / 648 only on their lines.
- Before the pause (intro, question, asked, try1): no move colors on the grid, no 1/2, 1/3, 2/9, 8, 28, 12, 7, 9 counts,
  no "keep the bigger die" hints. The grid may not appear yet at all (dice only).
- Never show the variant's answer 43/108, 43/3, its counts (6, 8, 16 rolls) or its move chances before variant-answer.
  The variant and try2 cards show only the variant question (no choices).
- Shown == said: numbers on screen per line are the numbers spoken on that line (plus ones already on screen).
- Every spoken result stays on screen >= 2 s.
- Fractions always `\dfrac` (never `\tfrac`), math >= 48 px, KaTeX rows >= 56 px, longest row ends before x ~ 1880.
  No chained equations: `12 x 1/2 = 6` and `7 x 1/3 = 7/3` are separate rows; `16 + 7/3 = 55/3` and `55/3 / 36 = 55/108`
  (write the latter as `\dfrac{55}{3} \div 36 = \dfrac{55}{108}`) are separate rows.
- Answer reveals (sol1-total L4, variant-answer L5): their own line, chime at the END of the line, strong motion beat.
- Trap cards use error red `#ef4343`; the correct answer uses success `#21c45d`.

## Shared visuals
**Dice**: two big white rounded dice with dark pips (~180 px), labelled "die 1" / "die 2" in small grey text.
A reroll is shown as the die tumbling (spin + blur, 0.5 s) and landing on a new face; a KEPT die gets a purple ring.

**Roll grid** (from sol1 on): 6x6 cells, 80 px each, rows = die 1 (1-6 top to bottom), columns = die 2 (1-6 left to right),
row/column headers as small die faces or digits. Each cell shows the product in small grey text. Move colors (legend on
the right, one row per color, added as each move is introduced):
- already wins: success green `#21c45d` ("keep both")
- keep the 5 or 6: purple `#7b61ff` ("keep 5 or 6: 1/2")
- keep the 4: amber `#f5a524` ("keep 4: 1/3")
- reroll both: slate `#64748b` ("reroll both: 2/9")
Cell counts per color: 8 green, 12 purple, 7 amber, 9 slate (verify.py checks). Green cells: (4,5),(5,4),(4,6),(6,4),
(5,5),(5,6),(6,5),(6,6). Amber: (4,1..4) and (1..3,4). Purple: (5,1..3),(1..3,5),(6,1..3),(1..3,6). Slate: both <= 3.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the two dice center stage showing 4 and 3 (a non-winning roll), a chip "product >= 20?" right of them, and a
small "1 reroll" token with a circular arrow. On "Guess her best chance!" a "Guess!" pill pops (one bounce).
Numbers on screen: 20, 4, 3 (pips), 1.

### question, 5 lines
Dice shrink to the top-left (scale 0.5); the full prompt card appears on L1 and the choice row (A-E, five \dfrac chips)
slides in by the end of L2 (~8 s).
- L1: highlight "two fair six-sided dice".
- L2: highlight "reroll one die, both dice, or neither, but only once"; the small dice animate the three options as
  three tiny icons (keep both / one tumbling / both tumbling).
- L3: highlight "product ... at least 20".
- L4: highlight "best chance" and "probability"; pulse the choice row once on "Here are the choices".
- L5 ("Hi, I'm Vantee."): nothing new; card stays.

### asked, 2 lines
Right panel "What we know":
- L1: three move cards side by side: "keep both", "reroll one", "reroll both" (icons as in question L2). "She looks first"
  eye icon. No numbers.
- L2: row "best move for each roll -> overall chance". No numbers.

### try1 (pause, hold 5)
`<PauseCard>` with `<Countdown seconds={5}>`, the prompt card + choice row still visible, calm.

### sol1-wins (chapter "Solution 1: the best move for each roll"), 2 lines
Roll grid appears center-left (empty cells with products in grey).
- L1: nothing colored yet; title "Already a win?" Numbers: none new.
- L2: as each product is said, its cell(s) turn green: 4x5 -> (4,5); 4x6; 5x5; 5x6; 6x6; then on "In both orders" the
  mirror cells (5,4),(6,4),(6,5) fill in green; counter "8 rolls" with legend row "keep both". Numbers: 4, 5, 6, 8.

### sol1-moves, 5 lines
Grid moves left (x ~ 80-560, scale 0.75); a "move tester" on the right: one die kept (purple ring) + one die tumbling.
- L1: counter "36 - 8 = 28 rolls left" (one row). Kept die shows 6. Numbers: 28, 6.
- L2: the tumbling die's six faces fan out in a row; 4, 5, 6 turn green, 1-3 grey. Row `3 of 6 = \dfrac{1}{2}`.
  Numbers: 4, 5, 6, 3, 1/2.
- L3: kept die -> 5: faces 4, 5, 6 green, chip `\dfrac{1}{2}`; then kept die -> 4: faces 5, 6 green, chip
  `\dfrac{1}{3}`. Numbers: 5, 4, 6, 1/2, 1/3.
- L4: kept die -> 3: all faces grey, row `3 x 6 = 18` with "18 < 20" tag (no strike). Chip `0`. Numbers: 3, 6, 18.
- L5: both dice tumble; row `8 of 36 = \dfrac{2}{9}`. Numbers: 8, 36, 2/9.

### sol1-compare, 1 line
A ranked strip of four chips: `\dfrac{1}{2}` > `\dfrac{1}{3} = \dfrac{3}{9}` > `\dfrac{2}{9}` > `0`. Under 1/2 and 1/3:
"keep 4, 5 or 6"; under 2/9: "smaller dice: reroll both". Numbers: 1/3, 3/9, 2/9, 4, 5, 6.

### sol1-groups, 4 lines
Back to the grid (center-left, scale 1). Cells fill by color as each group is said; legend rows appear with them.
- L1: purple fills (6,1..3) and (1..3,6); counter "6 rolls". Numbers: 6, 1, 2, 3.
- L2: purple fills (5,1..3) and (1..3,5); counter "6 + 6 = 12 rolls, each 1/2". Numbers: 5, 6, 12, 1/2.
- L3: amber fills (4,1..4) and (1..3,4); "7 rolls, each 1/3". The (4,4) cell pulses once (16 < 20). Numbers: 4, 1, 2, 3, 7, 1/3.
- L4: slate fills the 3x3 top-left block; row `3 x 3 = 9 rolls, each 2/9`. Numbers: 3, 9, 2/9.

### sol1-total, 4 lines (hold 1.2)
Grid stays small at left (with all four colors); equation rows on the right, one per line item.
- L1: `8` (green) then `12 x \dfrac{1}{2} = 6` (purple). Numbers: 8, 12, 1/2, 6.
- L2: `7 x \dfrac{1}{3} = \dfrac{7}{3}` (amber), `9 x \dfrac{2}{9} = 2` (slate). Numbers: 7, 1/3, 7/3, 9, 2/9, 2.
- L3: `8 + 6 + 2 + \dfrac{7}{3} = \dfrac{55}{3}` then a second row `\dfrac{55}{3} \div 36` (no result yet). Numbers: 55/3, 36.
- L4: `= \dfrac{55}{108}` lands; choice E turns green with a check (strong beat). Chime at line end. Numbers: 55/108.

### sol2 (chapter "Solution 2: score the grid"), 7 lines
Full grid big (center-left), each cell gets a points number in place of the product.
- L1: title "points out of 18". Numbers: 6, 18.
- L2: green cells show 18; purple cells show 9. Row `\dfrac{1}{2} \text{ of } 18 = 9`. Numbers: 18, 9.
- L3: amber cells show 6, slate cells show 4. Rows `\dfrac{1}{3} \text{ of } 18 = 6`, `\dfrac{2}{9} \text{ of } 18 = 4`.
  Numbers: 6, 2/9, 18, 4.
- L4: show `8 x 18`, `12 x 9`, `7 x 6`, `9 x 4` stacked (one per color), then a row `total = 330 points`.
  Do NOT show 144 / 108 / 42 / 36 (not spoken). Numbers: 8, 18, 12, 9, 7, 6, 4, 330.
- L5: `36 x 18 = 648` (an all-green ghost grid flashes). Numbers: 36, 18, 648.
- L6: `\dfrac{330}{648} = \dfrac{55}{108}`, green. Numbers: 330, 648, 55/108.
- L7: tip card "Pick the grid: whole numbers, not fractions". No numbers.

### traps (chapter "Common traps"), 6 lines
One red card per wrong choice, choice row at top with the discussed chip highlighted.
- L1: chip A `\dfrac{2}{9}`; mini-grid with only the 8 green cells lit, rest blank; `\dfrac{8}{36} = \dfrac{2}{9}`.
  Numbers: 2/9, 8.
- L2: chip B `\dfrac{32}{81}`; caption tag "reroll both after every miss". Numbers: 32/81.
- L3: `\dfrac{2}{9} + \dfrac{7}{9} x \dfrac{2}{9} = \dfrac{32}{81}`; then a purple 6 die and a purple 5 die tumble away
  with a red cross over "throw away". Numbers: 2/9, 7/9, 32/81, 5, 6 (pips).
- L4: chip C `\dfrac{49}{108}`; tag "always keep the bigger die". Numbers: 49/108.
- L5: the 3x3 slate block turns red with "0" in each cell; row "9 rolls -> 0". Numbers: 3, 20, 9, 0.
- L6: chip D `\dfrac{1}{2}`; row `\dfrac{1}{2} = \dfrac{54}{108}`, then `\dfrac{55}{108}` beside it in green with a tiny
  "+1" tag. Numbers: 1/2, 54/108.

### variant (chapter "Your turn: a variant"), 1 line
Question card: "Same game: two dice, one reroll (one, both or neither). Now Ana wins if the product is at least 24. What is
her best chance?" Two dice icon, chip "product >= 24?". No choices. Numbers: 24.

### try2 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the variant card still visible.

### variant-answer (chapter "Variant: the answer"), 5 lines (hold 1.2)
A fresh grid (products in grey) with the same color legend idea.
- L1: 6 green cells (4,6),(6,4),(5,5),(5,6),(6,5),(6,6); chip "keep a 6: 4, 5 or 6 -> 1/2". Numbers: 6, 4, 1/2.
- L2: chips "keep a 5: 5 or 6 -> 1/3", "keep a 4 -> 1/6", "reroll both -> 6/36 = 1/6". Numbers: 5, 6, 1/3, 4, 1/6.
- L3: fill: purple = keep the 6 (6 cells: a 6 with 1-3, both orders), teal `#0cc281` = keep the 5 (8 cells: a 5 with
  1-4, both orders), slate = one sixth (16 cells: both dice <= 4; 4 x 4 = 16 doesn't win). Counters 6, 8, 16. Numbers: 6, 8, 16, 1/6.
- L4: rows `6 + 3 + \dfrac{8}{3} + \dfrac{8}{3} = \dfrac{43}{3}`, then `\dfrac{43}{3} \div 36` (no result yet). Numbers: 6, 3, 8/3, 43/3, 36.
- L5: `= \dfrac{43}{108}` lands in green (chime at line end). Numbers: 43/108.

### recap (chapter "Recap"), 3 lines
- L1: card "For each roll: pick the move with the best chance."
- L2: card "Then add the chances, weighted by how many rolls start that way." Mini grid with the 4 colors beside it.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Look before you reroll!" />`.
  Spoken: "Look before you reroll, and catch you at the next puzzle!"

## Thumb (`Thumb` export, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"Keep or Toss?"** (title words not repeated). Figure: the two big dice showing
6 and 2, die 6 with a purple "keep?" ring, die 2 with a red tumbling arrow, and a chip "product >= 20". No answer, no
choices, no fractions.

## Title + thumb pairs (picked #1)
1. "One Reroll for a Dice Product of 20 | AMC 10 Probability" + "Keep or Toss?"  <- picked
2. "Ana Gets One Reroll. Best Chance? | AMC 10 Probability" + "Roll for 20"
3. "Reroll One, Both or Neither? | AMC 10 Probability" + "Need 20+"
4. "Dice Product of 20 With One Reroll | AMC 10 Probability" + "Keep the Six?"
5. "Product of 20, One Reroll | AMC 10 Probability" + "Smart Reroll?"
#1 beats #2: it carries the search words "dice", "product", "reroll" and the number 20, and the thumb adds the decision
the video is about without repeating any title word.
