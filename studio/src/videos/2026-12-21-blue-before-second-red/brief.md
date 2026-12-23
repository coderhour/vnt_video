# Build brief: 2026-12-21-blue-before-second-red

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-989` (difficulty 5). Answer **9/14** (choice D,
index 3). Variant (4 red, 3 blue, a blue before the THIRD red) answer **31/35**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (captions read "5 over 14"; on-screen maths uses `\dfrac{5}{14}`).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

**Near-twins (keep visuals different, space them when publishing):** `2026-11-30-red-used-up-second` (AMC 10, which color
runs out second, read-the-draw-backward visuals) and the challenge "3 red, 2 blue, at least one blue in two draws" in
`2026-11-12-probability-complement` (answered in `2026-11-12-combinations`). Don't reuse their bag art or layouts; this
video's signature visuals are the **race track** (intro/asked/sol1-race) and the **row of 8 slots** (sol2).

Bank prompt (verbatim on the question card): "A bag has \(5\) red and \(3\) blue marbles. Marbles are drawn one at a time
without replacement. What is the probability that a blue marble is drawn before the second red marble is drawn?"
Choices (in this order, lettered A–E): \(\dfrac{5}{14}\), \(\dfrac{3}{8}\), \(\dfrac{39}{64}\), \(\dfrac{9}{14}\), \(\dfrac{3}{4}\).

Hook pattern: **mini-mystery** (one odd clue, then the question): "Gloria stopped drawing at her second red marble. Was a blue
already out?" No size claim, no method named, nothing ruled out. Gloria appears only in the intro (the question card is
the bank's, no name).

## Global rules
- **Never show before sol1-tree L7:** 9/14 highlighted, a ✓ on choice D, 36/56, 21/56, 15/56, "settled in two draws"-style
  text, the slots row, or any probability bar. The pre-pause scenes (intro, question, asked, try1) must not hint that only
  the first two draws matter (no "2 draws" label, no greyed-out later marbles).
- **5/14 as a result** first appears in sol2-flip L3 (it's choice A, so never compute it earlier).
- **Never show the variant answer 31/35, 4/35 or 24/210 before variant-answer.** variant/try2 cards show only the
  variant question (no choices).
- **Letter collision:** choice "B" vs blue. Marbles are colour-filled circles only, **never labelled R / B**. Red
  marbles use a warm marble red `#e2574c` and blue marbles `#3b82f6`, both with a soft highlight; keep error red `#ef4343` for trap cards/crosses only so a red marble never reads as "wrong".
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
  Every spoken result stays on screen ≥ 2 s.
- Fractions with `\dfrac`, digits ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Never write chained
  equations like `5/8 × 3/7 = 15/56 + 21/56 = …`: one equation per row.
- Answer reveals (sol1-tree L7, variant-answer L5): chime at the END of the line.
- Trap cards use error red `#ef4343`; correct results success `#21c45d`.

## Shared visuals
- **Bag:** a rounded sack shape at left (x ≈ 140–520, y ≈ 260–760) holding 5 red + 3 blue marbles (r ≈ 34 px) in a loose
  seeded arrangement.
- **Race track** (intro, asked, sol1-race): a horizontal lane at y ≈ 300, from x ≈ 620 to 1800, with a finish flag at the
  right. Two runners: a blue marble token ("any blue") and a token showing **two** red marbles stacked with a "2nd" tag
  ("the second red"). Drawn marbles drop into a **draw tray** below the lane (y ≈ 560), left to right, one cell per draw,
  8 cells, cell width 140 px, starting x ≈ 640.
- **Slots row** (sol2): 8 square slots, 130 px, gap 16 px, centered (x ≈ 316–1604), y ≈ 260, numbered 1–8 underneath (small
  grey labels, ≥ 40 px; the numbers 1 and 2 are spoken in sol2-flip L1 so those two get emphasis there).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: bag + draw tray. Don't show red, red in cells 1–2 (that would show the losing case). Show an **empty tray with
a "STOP" sign at a red marble token tagged "2nd red"**, and a big "?" over the tray
cells before it. A small name tag "Gloria" near the bag. Numbers: none beyond "2nd".
The question card and the choice row come in at question L1 (≈ 4–5 s), so both are up by ~8 s.

### question, 6 lines
Bag shrinks to the left (scale 0.7). Full prompt card (right, x ≈ 620–1860) + the choice row (A–E chips with the five
fractions) both appear on L1 ("Hi, I'm Vantee.").
- L2: highlight "5 red" and "3 blue" in the prompt; the bag's marbles pulse by colour. Numbers: 5, 3.
- L3: highlight "one at a time without replacement".
- L4: highlight "a blue marble is drawn before the second red marble".
- L5: chips A, B, C pulse as read. Numbers: 5/14, 3/8, 39/64.
- L6: chips D, E pulse as read. Numbers: 9/14, 3/4.

### asked, 2 lines
Race track on stage (prompt card collapses to a strip at top with the choice row kept visible at the bottom of stage).
- L1: the two runners appear on the lane: blue token labelled "any blue", red pair token labelled "the 2nd red".
- L2: a marble lifts out of the bag and does not return; label "no putting back". The line speaks no numbers, so show no
  digits.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`: prompt card + choice row visible, calm.

### sol1-race (chapter "Solution 1: play out the first draws"), 5 lines
Race track + tray. Two branches drawn as small "film strips" side by side are fine, but keep it simple:
- L1: tray cell 1 gets a blue marble → blue runner jumps to the flag, green "WIN" tag. Then reset (cell 1 empties).
- L2: tray cell 1 gets a red marble; the red-pair token fills its first half ("1st red"); tag "still racing".
- L3: cell 2 gets a blue → blue runner to the flag, green "WIN". Reset cell 2 (cell 1 stays red).
- L4: cell 2 gets a red → red-pair token completes, reaches the flag, red "LOSE" tag (error red).
- L5: the aha beat: cells 3–8 grey out with a bracket "doesn't matter"; cells 1–2 get a bright bracket "settled here".
  Text: "settled within the first 2 draws". Numbers: 2 (the word "two" is spoken).

### sol1-tree, 7 lines
Probability tree, left to right: root at x ≈ 260, y ≈ 450; level 1 nodes at x ≈ 700 (Blue y ≈ 250, Red y ≈ 650); level 2
under Red at x ≈ 1140 (Blue y ≈ 520, Red y ≈ 780). Branch fractions on the branches. Result column at x ≈ 1450.
- L1: branch root→Blue with `\dfrac{3}{8}`; Blue node green "WIN". Numbers: 3, 8, 3/8.
- L2: branch root→Red with `\dfrac{5}{8}`; beside Red node a mini bag "7 left: 4 red, 3 blue". Numbers: 5/8, 7, 4, 3.
- L3: branch Red→Blue `\dfrac{3}{7}` (WIN), row `\dfrac{5}{8} \times \dfrac{3}{7} = \dfrac{15}{56}`. Also draw Red→Red
  branch faint with "LOSE" (no fraction on it yet). Numbers: 5/8, 3/7, 15/56.
- L4: row `\dfrac{3}{8} = \dfrac{21}{56}` next to the Blue leaf. Numbers: 3/8, 21/56.
- L5: row `\dfrac{21}{56} + \dfrac{15}{56} = \dfrac{36}{56}` (one equation). Numbers: 21, 15, 36, 56.
- L6: row `\dfrac{36 \div 4}{56 \div 4}` (top and bottom by 4). Numbers: 4. No result yet.
- L7: big `= \dfrac{9}{14}` (success green), choice D chip turns green with ✓ (strong motion beat). Chime at line end.
  Numbers: 9/14, D.

### sol2-slots (chapter "Solution 2: count the slots"), 4 lines
- L1: the 8-slot row appears; the tray marbles fly into it as a sample row. Numbers: 8.
- L2: three blue marbles hop between a few different slot choices (step slot-to-slot, never sliding through in-between
  positions), leaving the rest red; label "every arrangement equally likely". Numbers: 3.
- L3: place blues one at a time with counters "8 choices", "7 choices", "6 choices"; row `8 \times 7 \times 6 = 336`.
  Numbers: 8, 7, 6, 336.
- L4: show one set of three blue slots, and the 6 orders of the three blues (give them three light shades of blue, no
  digit tags) collapsing into one plain-blue row; row `336 \div 6 = 56`. Numbers: 6, 336, 56.

### sol2-flip, 5 lines
- L1: slots 1 and 2 turn red with a red outline; label "lose: slots 1 and 2 both red". Numbers: 1, 2.
- L2: brace over slots 3–8 "last 6 slots"; row `\dfrac{6 \times 5 \times 4}{6} = 20`. Numbers: 6, 5, 4, 20.
- L3: row `P(\text{lose}) = \dfrac{20}{56} = \dfrac{5}{14}` (one equation, true). Numbers: 20/56, 5/14.
- L4: row `1 - \dfrac{5}{14} = \dfrac{9}{14}` with a green "same answer" tag. Numbers: 1, 5/14, 9/14.
- L5: tip card: "Losing is easy to spot → count it, subtract from 1". Numbers: 1.

### traps (chapter "Common traps"), 6 lines
Choice row at top; each trap is a red card under its chip.
- L1: card A: `\dfrac{5}{14}` + "two reds first" + "the losing case" (no working: 4/7 isn't spoken). Numbers: 5/14.
- L2: card B: `\dfrac{3}{8}` "first marble blue only" + a small missed path "red, then blue" crossed in. Numbers: 3/8.
- L3: card C: a marble returning to the bag arrow; row `\dfrac{5}{8} \times \dfrac{5}{8} = \dfrac{25}{64}`. Numbers: 5/8, 25/64.
- L4: row `1 - \dfrac{25}{64} = \dfrac{39}{64}`, then a red "no marble goes back" stamp. Numbers: 1, 25/64, 39/64.
- L5: card E: `\dfrac{3}{4}`, "two chances of 3/8 added". Numbers: 3/4, 3/8.
- L6: row `\dfrac{3}{8} + \dfrac{3}{8} = \dfrac{3}{4}`, then the tree path "blue, then blue" highlighted twice (two
  outlines) with "counted twice". Numbers: 3/8, 3/8.

### variant (chapter "Your turn: before the third red"), 2 lines
New bag: 4 red, 3 blue. Card with the variant question. Red-trio token tagged "3rd red".
- L1: numbers 4, 3. L2: "THIRD" emphasised. No choices.

### try2 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>` with the variant card.

### variant-answer (chapter "Before the third red: the answer"), 5 lines
- L1: tray of 7 cells; cells 1–3 bracketed "settled here"; label "lose = red, red, red". Numbers: 3 (spoken "three").
- L2: three red marbles drop into cells 1–3 with `\dfrac{4}{7}`, `\dfrac{3}{6}`, `\dfrac{2}{5}` under them. Numbers: 4/7, 3/6, 2/5.
- L3: row `\dfrac{4 \times 3 \times 2}{7 \times 6 \times 5} = \dfrac{24}{210}`, then row `\dfrac{24}{210} = \dfrac{4}{35}`.
  Numbers: 24/210, 4/35.
- L4: row `1 - \dfrac{4}{35}` (no result). Numbers: 1, 4/35.
- L5: `= \dfrac{31}{35}` big, success green. Chime at line end. Numbers: 31/35.

### recap (chapter "Recap"), 2 lines
- L1: card "When losing is one short story: find its chance, take it away from 1" with the mini tree's LOSE path. Numbers: 1.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Keep your marbles!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"Who Wins the Race?"** (shares no word with the title). Figure: the race lane with the
blue token vs the "2nd red" token heading to a finish flag, and the bag of 5 red + 3 blue beside it. No fractions, no answer.

## Title + thumb-hook candidates
1. **5 Red, 3 Blue: Blue Before the 2nd Red? | AMC 8 Probability** + "Who Wins the Race?" ← picked: numbers from the
   problem + the exact question in 40 chars; the thumb adds the race picture.
2. Blue Before the 2nd Red? 8 Marbles | AMC 8 Probability + "Who Gets Out First?"
3. The Marble Race: Blue vs the Second Red | AMC 8 Probability + "Bet on Blue?" (runner-up: "race" in title wastes the thumb's idea)
4. Draw Until the 2nd Red: Any Blue? | AMC 8 Probability + "Stop at Red #2"
5. Gloria's Marbles: Blue Before Red #2? | AMC 8 Probability + "Out First?"
