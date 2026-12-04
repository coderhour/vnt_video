# Build brief: 2026-12-03-dice-triangle-odds

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-407` (difficulty 5). Answer **37/72** (choice D,
index 3). Variant (three four-sided dice, faces 1–4) answer **17/32**. App-first: no mp4, no poster render.
`narration.json` (53 lines) and `verify.py` are the contract. Line numbers below are 1-based within each scene (`at()` is 0-based).
Coordinates are px on 1920×1080 (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Three fair six-sided dice are rolled. What is the probability that the three
numbers rolled can be the side lengths of a triangle?"
Choices in order, lettered A–E: 1/4, 17/36, 1/2, 37/72, 5/9 (KaTeX `\dfrac`, ≥ 56 px).

Hook pattern: **guess-first** ("Guess first: could three dice rolls be the sides of a triangle?"). No size claim.

Die drawing: copy the `Die` component (pips, rounded square) from `studio/src/videos/2026-10-30-middle-die/Composition.tsx`
into this Composition (don't import across videos). Sticks = thick rounded bars, 1 unit = 70 px, colours: shorter sticks
primary `#0cc281` / secondary `#7b61ff`, longest stick text colour `#333`.

## Global rules
- Never show 111, 37/72, a ✓ on chip D before sol1-weights L5 (111) / L8 (37/72). The 37/72 + chip-D ✓ appear on sol1-weights L8
  (chime at the END of that line).
- Never show the variant's 64, 10, 30, 34, 17/32 before the variant-answer line that says them. The variant and try2 cards
  show only the variant question (three d4 dice + text), no choices.
- Shown == said: every number appears on the line that speaks it, keyed with words.json (`wd(scene, line, 'word')`).
- Captions are in narration.json (`captions` overrides fractions as 1/2 etc.); don't edit them.
- Trap cards: strike the wrong CHOICE chip / the wrong idea ("count shapes"), never a true equation like 1/2 × 216 = 108.
- Rule rows in WORDS, never letters a/b/c (the voice never says them, and traps say "Choice C"): "short + short > long", "long ≥ short + short".
- Choice row (with A–E letters) visible by frame ≤ 240 (question L2 at the latest).

## Scenes

### intro (chapter "The question"), 1 line
Frame 0: three white dice showing 3, 4, 6 at left-centre; to their right three sticks of lengths 3, 4, 6 lying side by side,
then on "triangle" the 3 and 4 sticks hinge up from the ends of the 6 stick and meet (apex for base 6, sides 3 and 4:
x = (36 + 9 − 16)/12 ≈ 2.42 from the left end, height ≈ 1.78 units), with a soft "?" above. (3, 4, 6 does make a triangle; it's
just an example; no ✓, no counting).

### question, 3 lines
L1 ("Hi, I'm Vantee."): dice + triangle shrink to the top-left; the full prompt card (≥ 48 px) appears; choice row A–E
underneath fades in by L2. L3: the card stays; "side lengths of a triangle" underlined in primary.

### asked, 2 lines
L1: one die morphs into a ruler of sticks 1..6 (six bars of length 1..6 units, labelled 1–6). L2: a box
"how often?  good rolls ÷ all rolls" (words, no numbers).

### try1 (pause, hold 5)
`PauseCard` with the prompt, the choice row (≥ 48 px) and the three dice small. `<Countdown seconds={5}>`.

### sol1-rule (chapter "Solution 1: list the shapes"), 3 lines
L1: rule row "short + short > long" (words, not letters). L2: sticks 2, 3, 4 to scale (base 4; apex
x = 11/8 = 1.375, height ≈ 1.45 units): the 2 and 3 sticks swing up and meet; row `2 + 3 = 5 > 4` ✓ green.
L3: sticks 2, 3, 5: the 2 and 3 swing up but can only lie flat on the 5 (draw them collinear on top of the base); row
`2 + 3 = 5`, "not more than 5" ✗ red (strike the word "triangle" or show ✗, not the equation).

### sol1-shapes, 9 lines
L1: three dice 5, 2, 2 slide into sorted order 2, 2, 5 → a "shape" chip `2 2 5` (shape = sorted triple chip, ≥ 48 px).
Layout: three panels titled "all the same", "a pair + one", "all different"; panels may replace one another, but keep a running
tally strip at the top: "same 6 ✓ · pair ? · different ?".
L2: six chips 111 … 666, all green ✓. Tally "same: 6".
L3: 6 × 5 grid of pair chips (rows = pair 1..6, columns = the five other numbers in increasing order), "6 × 5 = 30".
L4: rule text: "third smaller → works ✓", "third ≥ 2 × pair → fails ✗" (never the word "odd": kids read it as 1, 3, 5).
L5: row pair 1 (112, 113, 114, 115, 116) turns red. L6: 224, 225, 226 red, then 336 red (key to "threes").
L7: "30 − 9 = 21" ✓ (the 6 pair shapes with a bigger third that still work, 223 334 335 445 446 556, turn green too); tally "pair: 21".
L8–L9: new panel: the 20 different-number triples grouped in columns by the biggest number (biggest 3: 123; 4: 124 134 234;
5: 125 135 145 235 245 345; 6: 126 136 146 156 236 246 256 346 356 456), "20 shapes" on "twenty"; then the 7 that work turn green, with the spoken check "1 + 3 = 4 ✗" on L9 ("One, three, four fails…"):
234 | 245 345 | 256 346 356 456 (others fade grey). Tally "different: 7".

### sol1-weights, 8 lines
L1: tally becomes `6 + 21 + 7 = 34` good shapes; "not equally likely!" in red.
L2: 5 5 5 → one row of dice "1 way"; then 2 2 3 → three dice rows 223, 232, 322 "3 ways".
L3: 2 3 4 → six rows (all orders), "3 × 2 × 1 = 6 ways".
L4: Tex `6 \times 1 + 21 \times 3 + 7 \times 6`. L5: `= 6 + 63 + 42 = 111` (111 on "one hundred eleven").
L6: `6 \times 6 \times 6 = 216`, then `\dfrac{111}{216}`. L7: "÷ 3" arrows on top and bottom only (no result yet).
L8: `= \dfrac{37}{72}` big in success green, chip D gets ✓, chime at the END of the line.

### sol2 (chapter "Solution 2: count the fails"), 11 lines
L1: row "long ≥ short + short" → "fail". L2: "long ≥ short + short, so long > each short" → "only one die can be that big".
L3: big die = 6 (a die showing 6, highlighted), row "other two add to ≤ 6". L4: "order matters": `1 + 2`, `2 + 1` for sum 3. L5: small table sum 2 | 3 | 4 | 5 | 6 → pairs 1 | 2 | 3 | 4 | 5,
total "15" on "fifteen". L6: big 5 → 1 + 2 + 3 + 4 = 10. L7: big 4 → 6, 3 → 3, 2 → 1, each number on its word.
L8: `15 + 10 + 6 + 3 + 1 = 35`; then three die slots with the big die moving to each slot ("any of the 3 dice").
L9: `3 \times 35 = 105` fails (red). L10: `216 - 105 = 111` ✓ "same answer!". L11: tip card "fails easier to list? count the fails".

### traps (chapter "Common traps"), 5 lines
L1: "count shapes" trap card: `6 + 30 + 20 = 56` shapes. L2: `\dfrac{34}{56} = \dfrac{17}{28}`, red "not a choice!",
plus a mini side note: 555 = 1 way vs 234 = 6 ways.
L3: chip C (1/2) with a coin icon, struck; `\dfrac12 \times 216 = 108`, "3 short of 111".
L4: chip B (17/36) → "102 rolls, too few"; then chip E (5/9) → "120 rolls, too many" (each on its words). L5: chip A (1/4) → "54 rolls, way too few".

### variant (chapter "Your turn: four-sided dice"), 1 line
Card: three four-sided dice (draw as triangles/tetrahedra with a number 1–4 on each, e.g. 1, 3, 4) + the question
"Roll three four-sided dice (1 to 4). What is the probability the three numbers make a triangle?". No choices, no answer.

### try2 (pause, hold 5)
PauseCard with the variant question and dice. `<Countdown seconds={5}>`.

### variant-answer, 5 lines
L1: `4 \times 4 \times 4 = 64`. L2: big 4 → 6, big 3 → 3, big 2 → 1, "= 10". L3: `3 \times 10 = 30` fails, `64 - 30 = 34`.
L4: `\dfrac{34}{64} =` (no result). L5: `\dfrac{17}{32}` big green, chime at the END.

### recap (chapter "Recap"), 3 lines
L1: rule card "short + short > long" with "MORE" emphasised. L2: "count rolls, not shapes" (555: 1 way, 234: 6 ways mini row).
L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy rolling!" />`.

## Thumb (`<slug>-thumb`, lib/Thumb.tsx ThumbFrame)
Chip "AMC 8 Practice", hook "Sides That Fit?" (96 px; shares no word with the title "Can 3 Dice Make a Triangle?"),
figure: three big dice (3, 4, 6) with three coloured sticks forming a triangle beside them, and a "?". No answer, no choices.

## Titles considered
1. Can 3 Dice Make a Triangle? | AMC 8 Probability / Sides That Fit? ← picked: problem's number + the exact search words (dice, triangle, probability), 47 chars.
2. Roll 3 Dice: What Are the Triangle Odds? | AMC 8 Probability / Close the Triangle? (61 chars, too long)
3. Three Dice as Triangle Sides? | AMC 8 Probability / Will It Close? (weaker hook)
4. Dice Sticks: Triangle or Flat? | AMC 8 Probability / Shapes or Rolls? (thumb leaks the method)
5. 216 Rolls, How Many Triangles? | AMC 8 Probability / Guess the Odds! (216 hints the method)
