# Builder brief: 2026-11-30-climbing-die-rolls

Question: amc_practice_amc10_counting_template:c5-103. Answer **B = 117649/46656 = (7/6)^6 ≈ 2.52**.
Hook pattern: trap-first (trap = choice E, "+1 for the stopping roll"). Sign-off: "You have got this!"
57 narration lines (line numbers L0… are 0-based within each scene). verify.py asserts every number below.

Choices (show as KaTeX chips, \dfrac, ≥ 48 px): A 16807/7776, B 117649/46656, C 1957/720, D 823543/279936, E 164305/46656.
Decimals (on screen only, never spoken): 2.16, 2.52, 2.72, 2.94, 3.52.

Shared visuals
- **Die faces**: rounded squares (~110 px) with pips. A "game strip" = dice in a row, each one a step higher than the last
  (staircase), drawn left to right; a roll that is NOT greater gets a red outline + small red "stop" tag; dice in the strip are
  numbered "roll 1, roll 2, …" underneath.
- **Roll-tally panel** (used from `tally` to `add`): a vertical list "roll 1 … roll 7, roll 8" on the right, each with its
  chance filled in as it is found. Final state:
  roll 1: 1 · roll 2: 1 · roll 3: 15/36 · roll 4: 20/216 · roll 5: 15/1296 · roll 6: 6/7776 · roll 7: 1/46656 · roll 8: 0 (struck/grey).
- **Grid** (scene `grid`, reused in `traps`): 6×6, cell 100 px, top-left at (260, 200) → spans x 260–860, y 200–800.
  Columns = roll 1 = 1..6 left→right (labels under the grid). Rows = roll 2 with **6 at the TOP, 1 at the BOTTOM** (labels at
  left), so the cells where roll 2 > roll 1 sit ABOVE the bottom-left→top-right diagonal. This orientation is required for
  "above the diagonal" to be true on screen. Diagonal cells (ties) grey; below-diagonal cells pale red; above-diagonal green.

Scenes
1. **intro** (figure from frame 0): game strip 2, 5, 6, 3 with the 3 outlined red. L0: a ghost dashed die labelled "+1?"
   slides in after the 3 (red, the trap). L1: the ghost gets a red X and fades; the 3 pulses and the counter under the strip
   reads "4 rolls" (roll 1–4 labels light up, the 3 included).
2. **question**: full question card by ~8 s (prompt text + choice row A–E). L4: choice row pops/highlights (voice does not
   read the fractions; they are on screen).
3. **asked**: Mark-highlight "expected number of rolls" (L0, with a small "= average over many games"); L1 strip 2, 5, 6, 3
   with "4 rolls" (stopper counted, outlined); L2 second strip 4, 4 with the second 4 red "tie → stop", "2 rolls".
4. **try1**: PauseCard, Countdown seconds=5, question still visible.
5. **tally** (chapter "Count roll by roll"): L1 show 5 short game strips stacked, left-aligned in columns:
   2-5-6-3, 4-4, 1-3-2, 3-6-1, 1-2-4-3 (lengths 4, 2, 3, 3, 4; each is a valid game, stopper outlined red).
   A column highlight sweeps "all first rolls" (5), "all second rolls" (5), "third rolls" (4), "fourth rolls" (2);
   counts under the columns: 5 + 5 + 4 + 2 = 16 = 4 + 2 + 3 + 3 + 4 total rolls. L2 the tally panel appears:
   "average = P(roll 1) + P(roll 2) + P(roll 3) + …". L3 roll 1: 1 and roll 2: 1 fill in.
6. **grid**: L0 "roll 2 > roll 1" label. L1 draw the grid (spec above), 36 cells. L2 diagonal greys, then the
   above-diagonal cells fill column by column with counts 5, 4, 3, 2, 1 under the columns, in step with the words
   (roll 1 = 1 has 5 green cells, roll 1 = 5 has 1, roll 1 = 6 has 0). L3 "= 15" and the tally panel's roll 3 gets 15/36.
7. **choose**: L0 strip of three dice climbing with "<" between them. L1 a set card {2, 4, 5} → six orders shown small
   (2-4-5, 2-5-4, 4-2-5, 4-5-2, 5-2-4, 5-4-2), only 2-4-5 green, the rest grey; plus "{4,4,5}: has a tie, never climbs".
   L2 \binom{6}{3} = 20, 6^3 = 216 → roll 4: 20/216. L3 roll 5: \binom{6}{4}=15, 6^4 = 1296. L4 roll 6: \binom{6}{5}=6,
   6^5 = 7776. L5 strip 1-2-3-4-5-6 → roll 7: 1/46656 (6^6). L6 roll 8: 0, "nothing beats 6".
8. **add**: L0 every tally entry rewritten over 46656. L1 tops 46656, 46656, 19440; L2 tops 4320, 540, 36, 1.
   L3 sum of tops = 117649 (one row, nowrap). L4 average = 117649/46656. L5 ≈ 2.52 → highlight choice **B**
   (Answer badge, chime at the END of L5).
9. **pascal** (chapter "The Pascal shortcut"): L0 highlight tops of the original fractions 1, 6, 15, 20, 15, 6, 1.
   L1 Pascal's triangle rows 0–6 with row 6 highlighted; bottoms 1, 6, 36, …, 46656 tagged 6^0 … 6^6.
   L2 \sum \binom{6}{k}\left(\tfrac16\right)^k (use \dfrac in final). L3 = \left(1+\dfrac16\right)^6. L4 = \left(\dfrac76\right)^6.
   L5 7^6 = 117649 → \dfrac{7^6}{6^6} = \dfrac{117649}{46656}. L6 B again. L7 tip card "choose number ÷ power → binomial theorem".
10. **traps** (chapter "Common traps"), one red trap card per choice:
    - E (L0–L1): 164305/46656 = 117649/46656 **+ 1**; the intro strip 2,5,6,3 with the 3 already inside the count "4 rolls".
    - C (L2–L4): 1957/720 = 1 + 1 + 1/2! + 1/3! + 1/4! + 1/5! + 1/6!. L3 grid comes back with the 6 grey tie cells pulsing.
      L4 cards: "1/2! = 18/36" (red) vs "(36 − 6 ties) ÷ 2 = 15 → 15/36" (green).
    - A (L5): 16807/7776 = (7/6)^5. D (L6): 823543/279936 = (7/6)^7. Show both beside the correct (7/6)^6 with the
      exponent 6 circled.
11. **variant** (chapter "Your turn: a variant"): 4-sided die (draw as a d4 triangle with numbers 1–4, or a square tile
    labelled "faces 1–4"). Text: "Fair 4-sided die, faces 1–4. Same rule. Expected number of rolls?"
12. **try2**: PauseCard, Countdown seconds=5, variant still visible.
13. **variant-sol**: L0 chances 1, 1, 6/16, 4/64, 1/256. L1 Pascal row 4 (1, 4, 6, 4, 1) highlighted → (1 + 1/4)^4 = (5/4)^4.
    L2 = 625/256 ≈ 2.44 (green Answer, chime at line end).
14. **recap** (chapter "Recap"): two rule cards: "Average count = sum of the chances each step happens" and
    "k climbing rolls = a choice of k different faces: \binom{6}{k}". Last line: `<SignOff text="You have got this!" />`.

Spoken/shown notes
- Choices are NOT read aloud (question L4 says they are on screen); keep the choice row visible during that line.
- Never show "2.52"/B/117649 before `add` L3–L5.
- "seven over six, to the sixth power" = \left(\dfrac76\right)^6.

Thumb (`Thumb`, ThumbFrame): chip "AMC 10 Practice"; hook **"Add One More?"** in red, 96 px; figure = big staircase of dice
2, 5, 6 climbing, then a red-outlined 3, then a dashed ghost die with a red "+1?" — no fractions, no answer.
Title: "Keep Rolling While It Climbs | AMC 10 Expected Value" (thumb shares no title word).
