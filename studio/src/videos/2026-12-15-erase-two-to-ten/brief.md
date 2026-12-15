# Build brief: 2026-12-15-erase-two-to-ten

AMC 10-style explainer (app-first), question `amc_practice_amc10_algebra_template:c6-089` (difficulty 5). Answer
**28/27** (choice D, index 3). Variant (board 3, 4, 5, 6, 7, 8, same rule, five moves) answer **11/13**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins: keep visuals different.** `2026-10-30-star-operation` (AMC 8 L4: same operation a⋆b = (a+b)/(1+ab) on a
chain of fractions, used the score (1+x)/(1−x)) and `2026-11-29-last-number-standing` (board, erase two, write the
difference, parity invariant). Here: a chalkboard/whiteboard of number TILES that merge, the score is
(1−x)/(1+x) (negative for numbers > 1, the twist of this problem), no step-by-step chain of a⋆b rows, no number line.

**No figure.** The bank has no SVG; nothing has a length, so there is no to-scale issue. Main visual = a board.

Bank prompt (verbatim on the question card): "The numbers \(2,3,4,\ldots,10\) are written on a board. In each move, two
numbers \(a\) and \(b\) are erased and the number \(\dfrac{a+b}{1+ab}\) is written in their place. After \(8\) moves one
number is left. What is it?"
Choices (in this order): A 27/28, B 54/55, C 55/54, D 28/27, E 10/9 (all as `\dfrac`, ≥ 56 px).

Hook pattern: **surprise claim** ("Valeria can merge the pairs in any order, and the last number never changes!"). True and
implied by the question; names no method, no size, rules out no choice. Valeria is the bank prompt's unnamed person.

## Global rules
- Never show 28/27, 56/54, "54x = 56", a ✓ on choice D, or −1/55 before the line that says it (sol1-product L4 for −1/55;
  sol1-solve L3 for 54x = 56; sol1-solve L4 for 28/27). The reveal line sol1-solve L3 ends "The last number is…" with no
  number on screen yet; 28/27 pops in on L4 (chime at the END of L4).
- The pre-pause scenes (intro, question, asked, try1) show no score, no "1 − x", no product, no fraction other than the
  rule and the five choices.
- Variant: never show 11/13, 1/12, "13x = 11" or any choice row for the variant before variant-answer. variant and try2
  show only the new board 3…8 and the rule. 11/13 pops in on variant-answer L5 (chime at end of line).
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing unsaid appears. Every spoken
  result stays on screen ≥ 2 s.
- Never write chained equations that are false as a chain (e.g. not `2/7 ÷ 12/7 = 2/12 = −1/3·−2/4`; write two rows).
- Fractions with `\dfrac` (never `\tfrac`), KaTeX ≥ 56 px, longest row ends before x ≈ 1880. Minus signs as `-` in
  KaTeX (renders −). Variables a, b, x italic in secondary `#7b61ff`.
- Trap cards red `#ef4343`; correct `#21c45d`. Scores shown in a small rounded "score" tag under each tile, primary
  `#0cc281` outline.
- Answer reveals (sol1-solve L4, variant-answer L5): chime at the END of the line.

## TTS notes
- "a b" (= ab) in sol1-why L1: if `--check` hears "a bee"/"abby", reword minimally to "a times b" and list it.
- "a and b" in question L3 must not lose the letters; if it does, say "the letter a and the letter b".
- "minus one over fifty-five" must keep "minus" every time (the trap is the sign).
- The sign-off line has no hyphen.

## Shared visual: the board
A dark-green chalkboard panel (or light board with a thin dark frame, your call, brand-consistent) holding number tiles
in one row: `2 3 4 5 6 7 8 9 10` (nine tiles, ~150 px wide each at full scale, centered; scale 0.65 at the top of the
stage, y ≈ 150, in solution scenes). A merge = two tiles slide together, fade, and one new tile with the fraction
appears where the left one was. A small rule card `a, b → \dfrac{a+b}{1+ab}` sits right of / under the board in every
scene through sol1.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the board with all nine tiles + the rule card. On "any order": two random tiles (e.g. 4 and 9) lift and glow,
then drop back, then two others (2 and 7) glow (no merge happens: no new number may appear). On "never changes": a
single empty tile slot with a "?" under the board, pulsing. Numbers on screen: 2–10 only.

### question, 6 lines
Full question card (prompt) appears at the START of this scene (≈ 5 s) beside/below the shrunken board, and the five
choice chips row is on screen by ≈ 8 s (fade it in with the card on L1, then highlight each chip as it is read on
L5–L6). So the full question and choices are up by ~8 s.
- L1 "Hi, I'm Vantee.": card + choice row fade in.
- L2: highlight "2, 3, 4, …, 10" on the card; small "AMC 10-style" chip. Numbers: 2, 10.
- L3: highlight the rule; animate one example merge? NO (it would show an unsaid number). Just pulse the rule card.
- L4: highlight "After 8 moves". Numbers: 8.
- L5–L6: highlight chips A, B, C (L5) then D, E (L6) as said.

### asked, 1 line
"Any pair can go first" → two pairs of tiles glow in turn (no merge), "just one answer" → the "?" slot under the board
with the label "1 answer".

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, card + choices still visible, calm.

### sol1-score (chapter "Solution 1: a score that multiplies"), 5 lines
Board at top (scale 0.65). Work area below.
- L1: the definition row `\text{score}(x) = \dfrac{1-x}{1+x}` center. Numbers: 1.
- L2: under tile 2: `\dfrac{1-2}{1+2} = -\dfrac{1}{3}`; under tile 3: `\dfrac{1-3}{1+3} = -\dfrac{2}{4}` (keep −2/4, do
  NOT reduce; the telescoping needs it). Score tags appear under tiles 2 and 3. Numbers: 2, 1, 3, 3, 2, 4.
- L3: tiles 2 and 3 merge into tile 5/7 with the working row `\dfrac{2+3}{1+6} = \dfrac{5}{7}` (show `2·3 = 6` small
  above "6"). Numbers: 2, 3, 5, 1, 6, 7.
- L4: score of 5/7: row 1 `1-\dfrac57 = \dfrac27`, `1+\dfrac57=\dfrac{12}{7}`; row 2
  `\dfrac{2}{7} \div \dfrac{12}{7} = \dfrac{2}{12}`. Score tag `2/12` under the new tile. Numbers: 2, 7, 12.
- L5: the row `-\dfrac13 \times -\dfrac24 = \dfrac{2}{12}` with a green check; the "aha" beat (one motion beat: the two
  old score tags fly into the product). Label "scores multiply!". Numbers: 1, 3, 2, 4, 12.

### sol1-why, 4 lines (algebra, rows morph term by term)
- L1: `1 - \dfrac{a+b}{1+ab} = \dfrac{1+ab-a-b}{1+ab}`. Numbers: 1.
- L2: numerator morphs to `(1-a)(1-b)`; a small side row `(1-a)(1-b) = 1 - a - b + ab` (the "multiply it out" check).
- L3: second row `1 + \dfrac{a+b}{1+ab} = \dfrac{(1+a)(1+b)}{1+ab}`.
- L4: divide: `\dfrac{(1-a)(1-b)}{(1+a)(1+b)}` with both `1+ab` struck (`\cancel` on BOTH), then the row
  `\text{new score} = \text{score}(a)\times\text{score}(b)` boxed.

### sol1-product, 4 lines
- L1: back to the board: all nine tiles with their score tags hidden, a big "× of all scores = same after every move"
  banner. Show one quick merge (any pair) with the banner pulsing (no new number values shown: the merged tile shows
  "?" — do not compute a value that isn't spoken).
- L2: the nine scores appear under the nine tiles, left to right, as a product row:
  `-\dfrac13\cdot-\dfrac24\cdot-\dfrac35\cdots-\dfrac9{11}` (show all nine factors if they fit at ≥ 48 px in two rows;
  else first three, "⋯", last two: −8/10, −9/11). Spoken: −1/3, −2/4, −9/11.
- L3: nine minus signs collect into one `−` (count chip "9 minus signs → −"). Then cancel arrows: each bottom (3, 4, …, 9)
  struck together with the matching top two factors later (draw the strikes one pair at a time, fast). Numbers: 9.
- L4: left over: `-\dfrac{1\cdot2}{10\cdot11} = -\dfrac{1}{55}` (two rows if needed). Numbers: 1, 2, 10, 11, 55.

### sol1-solve, 4 lines
- L1: a single empty tile with "x" and its score tag `-\dfrac1{55}`; row `\dfrac{1-x}{1+x} = -\dfrac{1}{55}`. Numbers: 1, 55.
- L2: `55 - 55x = -1 - x`. Numbers: 55, 1.
- L3: `54x = 56` (on "fifty-four x equals fifty-six"), then on "divide, cut both by two" only a "÷ 54, then ÷ 2" hint
  chip. Do NOT show `x = 56/54` here (it would reveal the answer before L4). Numbers: 54, 56, 2.
- L4: the tile shows `\dfrac{28}{27}` (success green, pop), choice D chip gets ✓. Hold 1.2 s. Chime at end of line.

### sol2 (chapter "Solution 2: shrink the board"), 6 lines
Left column = growing mini boards, right column = results; a "sum" column.
- L1: title "Smaller boards". 
- L2: row `2, 3 → \dfrac57`; row `2, 3, 4 → \dfrac{11}{9}`. Numbers: 2, 3, 5, 7, 4, 11, 9.
- L3: row `2, 3, 4, 5 → \dfrac{14}{16}` (unreduced on purpose); then a "sum" column fills: 5, 9, 14. Numbers: 5, 14, 16, 9.
- L4: in each row, color the sum (5, 9, 14) and the sum + 2 (7, 11, 16); arrows show bigger on bottom, top, bottom.
  Numbers: 2.
- L5: row `2, 3, \ldots, 10`: sum chip `54`, "9 numbers: odd, like 2, 3, 4" → bigger on top. Numbers: 2, 10, 54, 9, 3, 4.
- L6: `\dfrac{56}{54} = \dfrac{28}{27}` with a ✓ linking to Solution 1's tile; small note "pattern = a check, not a
  proof". Numbers: 56, 54.

### traps (chapter "Common traps"), 6 lines
A "score test" table: each wrong choice chip (red outline) with its score next to it, filled line by line.
- L1: A `\dfrac{27}{28}` → story tag "dropped the minus sign: (1−x)/(1+x) = +1/55" → score `+\dfrac1{55}`. Numbers: 27,
  28, 1, 55.
- L2: B `\dfrac{54}{55}` → tag `1 - \dfrac1{55} = \dfrac{54}{55}`. Numbers: 54, 55, 1.
- L3: C `\dfrac{55}{54}` → tag "sum + 1: (54 + 1)/54". Numbers: 55, 54, 1.
- L4: E `\dfrac{10}{9}` → tag "last number ÷ the one before: 10/9". Numbers: 10, 9.
- L5: scores fill in: B `\dfrac1{109}`, C `-\dfrac1{109}`, E `-\dfrac1{19}`. Numbers: 1, 109, 19.
- L6: D `\dfrac{28}{27}` row in green with score `-\dfrac1{55}` ✓. Numbers: 1, 55.

### variant (chapter "Your turn: a new board"), 2 lines
New board with six tiles `3 4 5 6 7 8` (tiles appear one per spoken number) + the same rule card. L2: "5 moves" chip.
No choices.

### try2 (pause, hold 5)
PauseCard + countdown 5, the new board visible.

### variant-answer, 5 lines
- L1: score tags under the tiles; product row `-\dfrac24 \cdots -\dfrac79` (first and last spoken; show all six if they fit).
  Numbers: 2, 4, 7, 9.
- L2: "6 minus signs → +", strikes, then `\dfrac{2\cdot3}{8\cdot9} = \dfrac{1}{12}` (two rows if needed). Numbers: 6, 2, 3, 8, 9, 1, 12.
- L3: `\dfrac{1-x}{1+x} = \dfrac{1}{12}`, then `12 - 12x = 1 + x`. Numbers: 12, 1.
- L4: "solve for x" chip only (no `13x = 11` row: it would give the answer before the reveal).
- L5: tile `\dfrac{11}{13}` pops (green), chime at end. Small note "below 1 this time".  Numbers: 11, 13.

### recap (chapter "Recap"), 2 lines
- L1: one card: "Merge rule? Find a score that multiplies. Its product stays fixed." with the score definition
  `\dfrac{1-x}{1+x}` below.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Invent a board puzzle with a secret score!" />`
  (spoken: "Invent a board puzzle with a secret score of your own, and see you next time!").

## Thumb (`<slug>-thumb`, SKILL §7)
`ThumbFrame`, chip "AMC 10 Practice", hook **"Pick Any Pair?"** (96 px; shares no key word with the title). Figure: the
board with tiles 2…10 big, two tiles (e.g. 4 and 9) glowing with an arrow to a "?" tile, and the rule
`\dfrac{a+b}{1+ab}` large. No answer, no choices, no scores.

## Title + thumb-hook pairs (picked #1)
1. "Erase Two, Write (a+b)/(1+ab): Last One? | AMC 10 Algebra" + "Pick Any Pair?"  ← picked: the rule itself is the search
   hook (people search the formula) and "Erase Two" is the classic board-problem wording; the thumb adds the twist (any order).
2. "Board of 2 to 10: Which Number Survives? | AMC 10 Algebra" + "Any Order Works?"
3. "Nine Numbers Merge Into One Fraction | AMC 10 Algebra" + "Same Every Time?"
4. "Any Order, Same Last Number?! | AMC 10 Algebra" + "Erase Two, Write One"
5. "Merge 2 Through 10 Down to One Number | AMC 10 Algebra" + "Which Fraction Stays?"
Runner-up #2 lost: "Survives" is vaguer than the rule, and the rule in the title matches searches like "(a+b)/(1+ab) board".
