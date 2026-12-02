# Build brief: 2026-12-01-yara-raffle-tickets

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-445` (difficulty 5). Answer **75** (second choice,
index 1). Variant (1 to 210, no common factor with 42, not a square) answer **56**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No geometric figure.** Number-theory/counting video: raffle tickets, a 1–30 number grid that gets crossed out, a strip of
ten equal blocks for 1–300, and equation rows. Nothing is a ruler: all ten blocks are drawn equal width (they are equal),
so there is no off-scale concern (checked: verify.py notes it).

Bank prompt (verbatim on the question card): "How many whole numbers from \(1\) to \(300\) have no common factor with
\(30\) other than \(1\) and are not perfect squares?"
Choices (in this order, lettered A–E): 70, 75, 76, 80, 90.

Hook pattern: **real-world setup** (Yara's raffle, one story line, then "Which ones can win?"). No size claim, no method,
no choice ruled out. The bank prompt names nobody, so "Yara" is ours; her rule = the bank question.

## Global rules
- **Full question card AND the choice row on screen by ~8 s** (they appear at the start of `question`, ≈ 4 s in).
- Never show 75, a ✓ on the 75 chip, "80 − 5", or the five squares 1/49/121/169/289 before sol1-squares L4/L5 and
  sol1-answer L2 as listed below. "8 per block" first appears in sol1-block L3, "80" in sol1-repeat L4.
- Pre-pause scenes (intro, question, asked, try1) show no 8, 80, 17, block grid, crossed-out numbers or squares list.
- Never show the variant's answer 56, its "60", "4 squares" or roots 1/5/11/13 before variant-answer. The variant and try2
  cards show only the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Fractions with `\dfrac` (never `\tfrac`).
- No chained equations: write `300 ÷ 30 = 10` and `10 × 8 = 80` as two rows, never `300 ÷ 30 = 10 × 8 = 80`.
- No "gcd", "φ", "mod", "≡". Use "×", "÷", "−", "=", words. "No common factor" may show as "shares nothing with 30".
- Answer reveals (sol1-answer L2, variant-answer L6): chime at the END of the line; the answer number is alone on its line.
- Trap cards use error red `#ef4343`; correct counts success `#21c45d`.

## Shared visuals
- **Raffle ticket**: rounded ticket shape (notched sides), Vantee green `#0cc281` border, ticket number big in the middle.
- **The 1–30 grid**: 6 columns × 5 rows of number cells (1–6 / 7–12 / … / 25–30), cells ~110 px, at x ≈ 260–920,
  y ≈ 200–760. Cross-outs: evens get a grey slash, multiples of 3 a purple `#7b61ff` slash, multiples of 5 an amber slash
  (one color per test; a number already crossed is not crossed again). Survivors get a green ring.
- **The 300 strip**: a long bar at y ≈ 560 from x = 140 to 1780, split into 10 equal blocks (164 px each) labelled
  "1–30", "31–60", … "271–300" in 28 px under the bar; each block shows a small "8" badge when filled.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: a fanned stack of raffle tickets, center, the top ones reading 1, 2, 3, … 300 (show tickets "1", "2", "3" and
"300", a "…" between). A small "Yara" name tag on the stack. A "Which ones win?" pill pops on "Which ones can win?".
Numbers: 1, 300.

### question, 5 lines
At line 1 ("Hi, I'm Vantee.") the tickets shrink to the top-right corner and the full prompt card + the 5 choice chips
appear at once (by ~4–5 s, well before 8 s).
- L2: a small "Yara's winning rule" label above the card. No numbers.
- L3: highlight "from 1 to 300" and "no common factor with 30 other than 1". Numbers: 1, 300, 30.
- L4: highlight "not perfect squares".
- L5: the chips pulse one by one as read: 70, 75, 76, 80, 90.

### asked, 2 lines
Right panel "What we know".
- L1: row `30 = 2 × 3 × 5`, then three red "✗ multiple of 2 / 3 / 5" tags. Numbers: 30, 2, 3, 5.
- L2: row "✗ perfect square". No example squares (they'd add unsaid numbers).

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips visible, calm.

### sol1-block (chapter "Solution 1: blocks of thirty"), 3 lines
- L1: the 1–30 grid draws in, header "Block 1: 1 to 30". Numbers: 1, 30 (the grid's numbers are the list being made).
- L2: cross-outs in three waves, timed to "evens" / "multiples of three" / "multiples of five" (grey, purple, amber).
  Numbers: 3, 5.
- L3: survivors ring green one by one as spoken: 1, 7, 11, 13, 17, 19, 23, 29; then a badge "8 numbers". Numbers: those, 8.

### sol1-repeat, 4 lines
- L1: the grid slides left and fades to a mini; a second row of cells 31…60 appears with 31, 37, 41 ringing green
  (show 31–41 only, each lined up under 1, 7, 11 with a "+30" arrow). Numbers: 30, 31, 37, 41.
- L2: row `n + 30`: three test chips "÷2 same", "÷3 same", "÷5 same". Numbers: 30, 2, 3, 5.
- L3: the 300 strip; the 10 blocks fill left to right, each with its "8" badge; rows `300 ÷ 30 = 10` and `10 × 8`.
  Numbers: 300, 10, 30, 8.
- L4: `10 × 8 = 80` completes; label "share nothing with 30". Numbers: 80, 30.

### sol1-squares, 5 lines
- L1: header "Squares"; rule chip "square shares a factor with 30 ⇔ its root does". Numbers: 30.
- L2: row `7 × 7 = 49`, with chips "no 2, 3, 5" under the 7 and under the 49. Numbers: 7, 2, 3, 5, 49.
- L3: rows `17² = 289 ≤ 300` (green) and `18² = 324 > 300` (red). Numbers: 17, 289, 18, 324 (300 already on screen).
- L4: the block-1 survivor list again (1, 7, 11, 13, 17, 19, 23, 29) with 19, 23, 29 dimmed (past 17); 1, 7, 11, 13, 17
  get a gold outline; badge "5 squares". Numbers: 1, 7, 11, 13, 17, 5.
- L5: under each root its square drops in: 1, 49, 121, 169, 289. Optionally pin them on the 300 strip as small gold ticks
  (blocks 1, 2, 5, 6, 10). Numbers: 1, 49, 121, 169, 289.

### sol1-answer, 2 lines
- L1: row `80 − 5` (no "="). Numbers: 80, 5.
- L2: `= 75` completes; the 75 chip turns green ✓ (strong motion beat), chime at line end. Numbers: 75.

### sol2 (chapter "Solution 2: keep a fraction"), 6 lines
A vertical funnel of rows:
- L1: title "Keep a fraction". No numbers.
- L2: `300 × \dfrac{1}{2} = 150` with tag "odd". Numbers: 300, 150 (the "1/2" is "half").
- L3: `150 × \dfrac{2}{3} = 100` with tag "not ÷3". Numbers: 1, 3, 2/3, 100.
- L4: `100 × \dfrac{4}{5} = 80` with tag "not ÷5". Numbers: 1, 5, 4/5, 80.
- L5: `80 − 5 = 75` (green, answer already known). Numbers: 5, 75.
- L6: "When to use it" pill: "the range is whole blocks of 30". Numbers: 30.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by its value; the voiced card full opacity, others dimmed.
- L1–L2 (76): `1 × 1 = 1` with the 1 ticket circled gold "a square!"; then `80 − 4 = 76` struck red.
  Numbers L1: 76, 1. L2: 4, 80, 76.
- L3 (80): `80` with the five gold squares 1, 49, … faded beside it and tag "squares still inside". Numbers: 80, 1, 49.
- L4–L5 (70): the 300 strip with a red "−1" over each of the 10 blocks; row `80 − 10 = 70` (bank gives no story for 70:
  narration says "That's what you'd get if…", keep the card wording hypothetical). L5: the "−1" marks drop off the
  blocks with no such square (61–90 highlighted; ideally all of blocks 3, 4, 7, 8, 9 grey out), leaving 5 gold ticks;
  strike the `80 − 10 = 70` row. Numbers L4: 70, 30, 80, 10. L5: 61, 90.
- L6 (90): `90 > 80` with tag "more than pass the factor test". Numbers: 90, 80.

### variant (chapter "Your turn: blocks of forty-two"), 2 lines
Variant card: "How many whole numbers from 1 to 210 have no common factor with 42 other than 1, and are not perfect
squares?" Highlight "1 to 210" and "42" on L1, "not perfect squares" on L2. Numbers: 1, 210, 42. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Blocks of forty-two: the answer"), 6 lines
- L1: rows `42 = 2 × 3 × 7` and `210 ÷ 42 = 5`. Numbers: 42, 2, 3, 7, 210, 5.
- L2: funnel `210 × \dfrac{1}{2} = 105`, `105 × \dfrac{2}{3} = 70`, `70 × \dfrac{6}{7} = 60`, one per phrase.
  Numbers: 105, 2/3, 70, 6/7, 60.
- L3: `14² = 196 ≤ 210` green, `15² = 225 > 210` red. Numbers: 14, 196, 15, 225.
- L4: roots 1, 5, 11, 13 in gold, tag "no 2, 3, 7", badge "4 squares". Numbers: 14, 2, 3, 7, 1, 5, 11, 13, 4.
- L5: `60 − 4` (no "="). Numbers: 60, 4.
- L6: `= 56` green, chime at line end. Numbers: 56.

### recap (chapter "Recap"), 3 lines
- L1: card "Count one block × number of blocks". L2: second row "− special cases (like squares)".
- L3: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next draw!" />`.
  Sign-off line (exact): "Number some raffle tickets of your own, and test the rule. See you at the next draw!"

## Title / thumbnail (5 pairs)
1. "No Common Factor With 30, No Squares | AMC 8 Number Theory" — thumb "Lucky Tickets?" ← **picked**
2. "Yara's 300 Raffle Tickets: Which Win? | AMC 8 Number Theory" — thumb "Share Nothing!"
3. "Share Nothing With 30, Not a Square? | AMC 8 Number Theory" — thumb "Which Tickets Win?"
4. "1 to 300: Coprime to 30, No Squares | AMC 8 Number Theory" — thumb "Lucky Numbers?"
5. "How Many to 300 Dodge 2, 3 and 5? | AMC 8 Number Theory" — thumb "Squares Sneak In!"
Pick 1 over 2: it carries the search words a parent types ("no common factor with 30", "squares") while the story hook
moves to the thumbnail. Query test: "AMC 8 relatively prime problem", "numbers with no common factor with 30" → title
+ description line 3 ("relatively prime").

**Thumb** (`Thumb` on `ThumbFrame`): chip "AMC 8 Practice", hook "Lucky Tickets?" (96 px), figure = the fanned raffle
ticket stack big on the right (tickets "1", "2", "3", "300"; no 7, 49 or other hint numbers). No answer, no choices.
