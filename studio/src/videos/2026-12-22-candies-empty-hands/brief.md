# Builder brief: 2026-12-22-candies-empty-hands

Question `amc_practice_amc10_counting_template:c1-284` (AMC 10, level 4). Answer **D, 12/13**. Variant answer **3/5**.
`verify.py` asserts every number below. Hook pattern: **surprise** (202 of the 286 ways leave some kid empty, > half).
58 lines. Kids on screen: **Ben, Kai, Leo, Zoe** (left to right, 4 coloured circles with a name under each and a candy pile/tray
above). Only "Ben" is ever spoken; he is always the LEFTMOST kid and always the one highlighted in Solution 2 / variant.

Thumb hook (chosen): **"How Many Empty-Handed?"** (shares no word with the title "10 Candies, 4 Kids: Who Gets None?").
Title pairs considered: (1) "10 Candies, 4 Kids: Who Gets None? | AMC 10 Expected Value" + "How Many Empty-Handed?" (chosen:
numbers from the problem + the puzzle, search words "expected value"); (2) "Most Ways Leave a Kid Empty | AMC 10 Expected Value"
+ "4 Kids, 10 Candies" (runner-up: the surprise, but less concrete); (3) "How Many Kids Get Zero Candies? | AMC 10 Probability"
+ "Empty Hands?"; (4) "Expected Empty-Handed Kids | AMC 10 Probability" + "10 Candies?"; (5) "Share 10 Candies, Count the
Losers | AMC 10 Expected Value" + "Zero for Who?" (too long / negative).

## Global rules
- Never show 12/13, 264, "D" highlighted, or a value equal to a choice before sol1-avg line 4 ("264/286 is 12/13"), except as the
  plain choice chips. 66, 3/13 never before sol2 (66 first appears sol2 line 2-3). 202 never before traps line 1.
- Never show the variant answer (3/5, 1/5, 9, 45) before variant-answer.
- Stars and bars: candies = round candy icons (stars), bars = tall purple `#7b61ff` dividers. Always exactly 10 candies + 3 bars
  in the main problem (13 slots), 10 + 2 = 12 slots for "Ben gets none", 8 + 2 = 10 for the variant. Never animate a candy
  sliding through a bar (invalid in-between states): bars jump slot to slot.
- Fractions in KaTeX `\dfrac`, ≥ 48 px. Captions own the bottom: stage above y ≈ 860.
- Table colours: 0 empty = grey, 1 empty = primary `#0cc281`, 2 empty = secondary `#7b61ff`, 3 empty = orange. Empty kid's
  pile = dashed outline with "0".

## Scenes
**intro** (2 lines, chapter "The question"). From frame 0: 10 candies in a row above the 4 kids. L0: candies drop into piles
for one sample way, e.g. Ben 3, Kai 0, Leo 5, Zoe 2 (Kai's tray dashed "0"). L1 ("Surprise: most…"): a few quick sample ways
flash (each sums to 10, each with at least one 0: (4,0,6,0), (0,10,0,0), (2,3,0,5)); a pill "most ways: someone gets 0". No numbers 202/286.

**question** (6 lines). Full question card by ~8 s (left half), kids figure right. L4-5: choice chips A 3/13, B 101/143,
C 10/13, D 12/13, E 12/11 (no highlight). L3 "Hi, I'm Vantee." no visual change.

**asked** (2). L0: highlight "identical" → show (3,0,5,2) as counts only. L1: highlight "expected number" and "no candies";
goal pill "average # of kids with 0".

**try1** pause, `hold: 5`, `<Countdown seconds={5}>`, question still visible.

**sol1-bars** (chapter "Solution 1: Count Every Way", 5 lines). L1: 10 candies in a row, 3 bars appear. L2: bars placed as
★★★ | | ★★★★★ | ★★ with labels under groups: Ben 3, Kai 0, Leo 5, Zoe 2 (two bars touching = 0). L3: 13 numbered slots
under the row; 3 bar slots glow (slots 4, 5, 11). L4: `\binom{13}{3} = 286` big; 286 stays pinned top-right for the scene rest.

**sol1-table** (10 lines). Build a 4-row table on the right: "# empty kids | ways".
- L1: row "0 empty": each kid gets 1 candy (4 candies hop onto the 4 trays), 6 remain. L2: 6 stars + 3 bars = 9 slots,
  `\binom{9}{3} = 84` → row 0: 84.
- L3: row "1 empty": one kid dashed (cycle the dashed kid through all 4: ×4 counter). L4: other 3 get 1 each, 7 left, 7 stars + 2 bars,
  `\binom{9}{2} = 36`. L5: `4 \times 36 = 144` → row 1: 144.
- L6: row "2 empty": `\binom{4}{2} = 6` pairs (show the 6 pairs as small chips: BK, BL, BZ, KL, KZ, LZ). L7: other two get 1 each,
  8 left, splits 0+8 … 8+0 = 9 ways; `6 \times 9 = 54` → row 2: 54.
- L8: row "3 empty": one kid has all 10, 4 choices → row 3: 4.
- L9: total line `84 + 144 + 54 + 4 = 286` with a green check against the pinned 286.

**sol1-avg** (5). Add a third column "empty kids counted" to the table. L1: `1 \times 144`, `2 \times 54`, `3 \times 4` (row 0 gives 0).
L2: 144 + 108 + 12 = 264. L3: `\dfrac{264}{286}` with `22 \times 12` over `22 \times 13` under it. L4: `= \dfrac{12}{13}`; chip D
lights green, chime at line end.

**sol2** (chapter "Solution 2: Add Up the Chances", 10 lines). L0: Ben highlighted, others dim. L1: Ben's tray dashed "0", the 10
candies go to Kai/Leo/Zoe. L2: 10 stars + 2 bars, 12 slots, `\binom{12}{2} = 66`. L3: `P(\text{Ben gets 0}) = \dfrac{66}{286} = \dfrac{3}{13}`.
L4: the same 3/13 tag appears over each of the 4 kids. L5: `E = \dfrac{3}{13}+\dfrac{3}{13}+\dfrac{3}{13}+\dfrac{3}{13} = 4 \times \dfrac{3}{13}`.
L6: `= \dfrac{12}{13}`. L7: `4 \times 66 = 264` next to the table's 264 (bring back the small table, its 264 glows). L8: one sample
way, (0,10,0,0), with its 3 dashed kids: it adds 3 to the table's "empty kids counted" and 1 to each of Ben's, Leo's and Zoe's
66-counts (3 ticks), so both totals count it 3 times. L9: pill "expected count → add the chances".

**traps** (chapter "Common traps", 7 lines). Red `#ef4343` cards, one per choice:
- A (L0): `\dfrac{3}{13}` = Ben's chance only; arrow "× 4 kids" → 12/13.
- B (L1-3): `\dfrac{101}{143} = \dfrac{202}{286}`; L2: 202 = 286 − 84 (all rows except "0 empty": 144 + 54 + 4 = 202) and a link
  back to the intro pill. L3: way (0,10,0,0) with 3 dashed kids: B counts it once, the expected number counts it 3 times.
- C (L4): `\dfrac{10}{13} = 1 - \dfrac{3}{13}`: Ben gets SOME (220 of 286 ways).
- E (L5-6): `\dfrac{12}{11} = 4 \times \dfrac{3}{11}`, crossed: each kid's chance is `\dfrac{3}{13}`, not `\dfrac{3}{11}`.

**variant** (chapter "Your turn: a variant", 2 lines): new card "8 candies, 3 kids (Ben, Kai, Leo), every way equally likely.
Expected # of kids with 0?" **try2** pause `hold: 5`, `<Countdown seconds={5}>`.

**variant-answer** (4): L0: 8 stars + 2 bars, 10 slots, `\binom{10}{2} = 45`. L1: Ben dashed, Kai + Leo split 8: 0+8 … 8+0, 9 ways.
L2: `\dfrac{9}{45} = \dfrac{1}{5}`. L3: `3 \times \dfrac{1}{5} = \dfrac{3}{5}` green, chime at line end.

**recap** (chapter "Recap", 3): L0: `E[\text{count}] = \text{sum of the chances}`; L1: "same chance for all → n × one chance"
(4 × 3/13 small example). L2: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook 96 px: "How Many Empty-Handed?" (with "Empty-Handed?" in red). Figure: 10 big candies on the left,
an arrow to the 4 kid circles (Ben, Kai, Leo, Zoe) with trays, two of the trays dashed and holding a big "?". No numbers like
12/13, no choices, no captions.
