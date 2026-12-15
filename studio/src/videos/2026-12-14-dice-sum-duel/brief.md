# Build brief: 2026-12-14-dice-sum-duel

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-956` (difficulty 5, probability). Answer
**73/648** (choice C, index 2). Variant (two spinners numbered 1–5 per player) answer **17/125**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus `captions` overrides for fraction lines (keep them in sync if you reword).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

**Near-twins (keep visuals different):**
- `2026-11-30-four-dice-equal-pairs` (AMC 10). Its Solution 2 does this exact computation: square each count and get 146, and its choice A is 73/648.
- `2026-11-19-die-vs-larger-of-two`, which uses 6×6 square grids.

So: **no 6×6 grid** anywhere. Solution 1 uses a "mountain" bar chart of counts with dice-pair chips, and Solution 2 uses dots and sticks.

**No measured figure.** Dice, bars and dot rows are counts, not lengths, so the off-scale rule doesn't apply. Bars appear
only after the pause.

Bank prompt (verbatim on the question card): "Ann rolls two fair six-sided dice and Bo rolls two fair six-sided dice.
What is the probability that Ann's sum equals Bo's sum?"
Choices (in this order, as `\dfrac`): A 1/36, B 1/11, C 73/648, D 1/8, E 1/6.

Hook pattern: **guess-first / which is bigger**. "Equal sums, or one roll totaling five? Guess which is more likely!"
The benchmark is one roll of two dice totaling 5 (4/36 = 144/1296), which is not a choice. The answer is 146/1296, so matching wins by 2. The hook
makes no size claim and rules out no choice.

## Global rules
- Never show 146, 55, 1296, squared labels or the bar "mountain" before sol1-count. Never highlight or tick the 73/648
  chip before sol1-answer L2.
- 144/1296 first appears in sol1-answer L4, and 4/36 in sol1-answer L3.
- 286, 35 and 140 appear only in sol2 scenes, on the line that says them.
- Never show the variant's 85, 625, 30, its mountain or 17/125 before the variant-answer line that says it (17/125 only on L5).
  The variant and try2 cards show only the variant question (no choices).
- Shown == said. The numbers listed per line are the NEW numbers for that line. The one allowed exception is the bar chart's x-axis
  labels 2–12 (variant: 2–10), small grey, which appear with the axis.
- Dice are pip faces (white rounded squares, dark pips), never numerals. **Ann's dice have a green #0cc281 outline and
  Bo's a violet #7b61ff outline**, everywhere, so the kid always knows whose die it is.
- Fractions use `\dfrac`, never `\tfrac`, with digits ≥ 48 px. Keep one equation per row and never chain equations (write `146 ÷ 2 = 73` and
  `1296 ÷ 2 = 648` as separate rows). The longest row ends before x ≈ 1880.
- Trap cards use error red #ef4343, and the correct answer uses success #21c45d. Answer reveals (sol1-answer L2, variant-answer L5) get a soft chime
  at the END of the line.
- Choice lines are spoken "Choice A: …". The chips show the letter + value.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0, a two-panel "which is likelier?" card:
- Left panel: Ann's two dice (green) and Bo's two dice (violet) side by side, with a big "=" and "?" between the two pairs. Label it
  "Ann's sum = Bo's sum". Show any pips, e.g. Ann 3+5 and Bo 6+2. Put no totals and no other numerals.
- Right panel: one pair of grey-outlined dice showing 1 and 4, label "total = 5".
- "or" in the middle, and a "Guess first!" pill on "Guess".
- Numbers on screen: 5 only.

### question, 6 lines
At L1 ("Hi, I'm Vantee.") the intro card shrinks to the top-right corner. The full prompt card AND the five choice chips
appear together at the start of the scene, so the whole question and the choice row are up by ~6–8 s.
- L2–L3: highlight "two fair six-sided dice" (twice), then "Ann's sum equals Bo's sum".
- L4–L6: pulse each chip as it's read (A 1/36, B 1/11 on L4; C 73/648 on L5; D 1/8, E 1/6 on L6). Pulse only, no tick.

### asked, 2 lines
- L1: under Ann's dice put a green box "Ann's total", under Bo's dice a violet box "Bo's total", and a "=" between them. Numbers: 2.
- L2: the example. Ann's dice show 4 and 2 → "6". Bo's dice show 5 and 1 → "6". Then a green check and "match!". Numbers: 4, 2, 5, 1, 6.

### try1 (pause, hold 5)
`PauseCard` / `<Countdown seconds={5}>`, with the prompt card and choice chips still visible.

### sol1-count (chapter "Solution 1: count each total"), 5 lines
- L1: one dice pair per player, each with the row `6 × 6 = 36` under it. Numbers: 6, 36.
- L2: a row `36 × 36 = 1296` with the label "outcomes". It stays as a small chip top-right for the rest of solution 1.
- L3: the bar chart appears: x-axis "total" with grey labels 2…12, and no y-axis numbers. The bar at total 2 grows with a tiny
  dice-pair chip (1,1) and the count "1" above it. Numbers: 2, 1.
- L4: the bar at 3 grows, with chips (1,2) and (2,1) and count "2". Numbers: 3, 1, 2.
- L5: the remaining bars grow left to right, each count label popping in as it's said: 3, 4, 5 (totals 4–6), then 6 at 7
  (highlight the peak), then 5, 4, 3, 2, 1 on the way down. The mountain shape is the visual. Numbers: 1–6, 7.

### sol1-square, 4 lines
- L1: highlight the total-4 bar. Beside it, two short columns: Ann's 3 rolls (1,3)(2,2)(3,1) in green chips and Bo's 3
  rolls in violet chips. Numbers: 4, 3.
- L2: lines join every Ann chip to every Bo chip, making 3 × 3 = 9 links (no grid). Row `3 × 3 = 9`. The total-4 bar's label
  morphs from 3 to 9 (a `²` badge flashes). Then a rule chip: "match count = (count)²". Numbers: 3, 9, 11 (show "11 totals" in the
  rule chip).
- L3: the left-side labels morph to squares in order (1, 4, 9, 16, 25) as each is said. Row `1 + 4 + 9 + 16 + 25 = 55`, with a
  green bracket under the bars at totals 2–6. Numbers: 1, 4, 9, 16, 25, 55.
- L4: the right-side labels morph to the mirror squares and a second bracket shows "55". The peak label morphs 6 → 36 with
  `6 × 6 = 36`. Row `55 + 55 + 36 = 146`. Numbers: 55, 7, 6, 36, 146.

### sol1-answer, 4 lines
- L1: a big fraction `\dfrac{146}{1296}` with "÷ 2" arrows on top and bottom (no 73 or 648 yet). Numbers: 146, 1296, 2.
- L2: the arrows land: reveal `\dfrac{73}{648}` big in green, the C chip gets a green check, chime at the END of the line.
- L3: bring back the intro's right panel (dice 1 and 4, "total = 5") with `\dfrac{4}{36}`. Numbers: 4, 36, 5.
- L4: a row `\dfrac{4}{36} = \dfrac{144}{1296}` with a "×36" arrow over top and bottom. Then two horizontal bars: "match: 146" (green)
  vs "total 5: 144" (grey), with a "+2" tag and a small trophy or check on match. Numbers: 1296, 144, 2.

### sol2-swap (chapter "Solution 2: the seven-minus swap"), 3 lines
- L1: Bo's two violet dice, with a swap table under them: 1↔6, 2↔5, 3↔4 (written as "x → 7 − x"). Numbers: 7 (the table digits 1–6 are
  face values, allowed).
- L2: Bo's dice show 4 and 5, then flip (a 3D flip or a card turn) to 3 and 2. Caption chip "still fair: every face once". Numbers: 4, 5, 3, 2.
- L3: rows `4 + 5 = 9` → `3 + 2 = 5` and `5 = 14 − 9`. Then a full row of four dice: Ann's two (green, e.g. 4 and 5, total 9)
  + Bo's two swapped (violet, 3 and 2) = **14**, with a check and a big "all 4 numbers add to 14" banner. Numbers: 9, 5, 14, 4.

### sol2-sticks, 3 lines
- L1: four boxes (dice 1–4, green, green, violet, violet), each with 1 grey dot already inside. Row `14 − 4 = 10` and
  "extra dots". Numbers: 1, 14, 4, 10.
- L2: a single row of 10 dots and 3 sticks (13 slots). Animate one sample arrangement, ●●|●●●●|●●●|●, and show the dots
  flowing into the four boxes (no numerals on the boxes). Label "13 spots". Then the 3 sticks lift and drop into other
  slots once, showing that choosing stick spots = one arrangement. Numbers: 10, 3, 13.
- L3: the row `\dfrac{13 × 12 × 11}{3 × 2 × 1} = 286`. Numbers: 13, 12, 11, 3, 2, 1, 286.

### sol2-fix, 6 lines
- L1: one box overflowing: 1 + 6 extra dots, with a red ✗ and the label "past 6!". Then "give one die 6 extra first": that box fills with 6
  dots, outlined red ("greedy"). Numbers: 6.
- L2: the leftover row: 4 dots and 3 sticks, "7 spots", then `choose 3 of 7 = 35`. Numbers: 4, 3, 7, 35.
- L3: the greedy red outline hops across the four boxes in turn. Row `4 × 35 = 140`. Numbers: 4, 35, 140.
- L4: two boxes both red, with "12 dots needed > 10 dots", so it can't happen. Then the chip "Now subtract". Numbers: 12.
- L5: row `286 − 140 = 146`, a green check, and a callback chip "same as Solution 1". Numbers: 286, 140, 146.
- L6: tip card: "Swap → two equal totals become one fixed total". Numbers: 2.

### traps (chapter "Common traps"), 4 lines, one red card each
- L1, A, `\dfrac{1}{36}`: Ann's dice (2,4) and Bo's dice (4,2), equal totals but not a copy. The card reads "exact copy only = 1 in 36". Numbers: 1, 36.
- L2, B, `\dfrac{1}{11}`: 11 flat ghost bars (equal heights, red, dashed) over the real mountain. Label the 7 bar "6" and the 2 bar
  "1". Numbers: 1, 11, 7, 6, 2.
- L3, D, `\dfrac{1}{8} = \dfrac{81}{648}`: two bars, 81 (red) taller than 73 (green). Card: "close, but too big". Numbers: 1, 8, 81,
  648. (73 is shown on the green bar: it was revealed earlier.)
- L4, E, `\dfrac{1}{6}`: only the total-7 bar lit, `\dfrac{6}{36} = \dfrac{1}{6}`, and the label "only Bo's chance of a 7". Numbers: 1, 6, 7
  (36 is on screen too and is already known).

### variant (chapter "Your turn: a variant"), 1 line
Two spinners per player (5 equal sectors numbered 1–5; Ann's green, Bo's violet). Question card: "Ann and Bo each spin two
spinners numbered 1 to 5. What's the probability the totals match?" No choices.

### try2 (pause, hold 5)
`PauseCard` with the variant card visible.

### variant-answer, 5 lines
- L1: `5 × 5 = 25` per player, then a mountain chart, totals 2–10, with counts 1, 2, 3, 4, 5, 4, 3, 2, 1 popping in as said. Numbers: 5, 25,
  1–5.
- L2: the left labels morph to squares, `1 + 4 + 9 + 16 = 30`.
- L3: a right bracket "30" and the peak 5 → 25, then `30 + 30 + 25 = 85`.
- L4: `25 × 25 = 625`, `\dfrac{85}{625}` and "÷ 5" arrows on top and bottom (no 17 or 125 yet). Numbers: 25, 625, 5.
- L5: reveal `\dfrac{17}{125}` big in green (the arrows land on 17 and 125), chime at the END of the line.

### recap (chapter "Recap"), 2 lines
- L1: rule card with three steps and icons: "count each total" → "square each count, add" → "divide by all outcomes".
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Duel a friend with four dice tonight, and count your matches. Bye for now!" />`

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 8 Practice". Hook **"Same Total?"** at 96 px (2 words; it doesn't repeat the title's words). Figure: Ann's two green-outlined dice
and Bo's two violet-outlined dice, big, with a large "=" with "?" between them. No fractions, no answer, no bars.

## Title + thumb options
1. "4 Dice, 2 Players: Will the Sums Match? | AMC 8 Probability" (59) + thumb "Same Total?"  ← **picked**
2. "Ann's Two Dice vs Bo's: Same Sum? | AMC 8 Probability" (53) + thumb "Match or Not?"
3. "Two Players, Two Dice Each: Equal Sums? | AMC 8 Probability" (59) + thumb "Twin Totals?"
4. "Equal Dice Sums or a Roll of 5? | AMC 8 Probability" (51) + thumb "Which Is Likelier?"
5. "Matching Dice Totals: What Are the Odds? | AMC 8 Probability" (60) + thumb "Ann = Bo?"

#1 beat #2 because "4 Dice, 2 Players" puts numbers from the problem first, and it carries the search words dice, sums,
match and probability. #4 is a good hook but leans on the benchmark rather than the question.
Query test: "AMC 8 dice probability" (title), "probability two dice sums equal" (title + description line 1), "two people
roll two dice same sum" (description line 1).
