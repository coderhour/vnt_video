# Builder brief: 2026-12-25-biggest-beats-double

Question id: `amc_practice_amc10_counting_template:c5-018` (AMC 10, level 4, no bank figure).
Prompt (question card, exact wording): Four fair six-sided dice are rolled. What is the probability that the largest number is more than twice the smallest number?
Choices A 7/27 / B 7/12 / **C 20/27** (correct_index 2) / D 5/6 / E 25/27.
Core trick: count the complement (largest at most twice smallest) by fixing the smallest; or three windows {1,2}, {2,3,4}, {3,4,5,6} minus overlaps.
Losing rolls by smallest number 1..6: 15 + 65 + 175 + 65 + 15 + 1 = 336 of 1296. Variant (three dice, more than THREE times the smallest): 72/216 = **1/3**.
Contract: `narration.json` (`caption_digits: true` + `captions` overrides; if a line is reworded, change its key too) + `verify.py` (runs from anywhere, brute-forces every number).
Hook pattern: **trap-first** (as assigned): an exact double (6 vs 3) looks like a win and isn't. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.
App-first: `"mp4": "pending"`, so NO mp4 is rendered. Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the list from `tts.py`.
Duplicate check: none. Nearest: `2026-12-24-dice-highest-5-lowest-2` (four dice, largest exactly 5 AND smallest exactly 2, a Venn picture). Here the range moves with the smallest number, so keep the look different: number strip and sliding windows, no Venn circles, no chest.

## Packaging
Title (57 chars): **3, 3, 4, 6: Does This Roll Win? | AMC 10 Dice Probability**. Thumb hook: **"More Than Double?"**.
Pairs considered: (1, chosen); (2) "4 Dice: Will the Biggest Beat Double? | AMC 10 Probability" / "3, 3, 4, 6?" (runner-up); (3) "Roll 4 Dice: Three Windows, One Answer | AMC 10 Dice" / "Who Fits?"; (4) "The Exact Double Trap With 4 Dice | AMC 10 Probability" / "Is 6 Enough?"; (5) "Can You Solve 4 Dice in 60 Seconds? | AMC 10 Probability" / "Big vs Small".
(1) beats (2): it is a yes/no puzzle anyone can try on sight, and the hook reads whole in 31 characters.
Thumb (`ThumbFrame`): chip "AMC 10 Practice"; hook lines "More Than", "Double?" ("Double?" red `#ef4343`, 96 px). Figure: four big dice in a 2 × 2 block, 3, 3 / 4, 6 (each ≥ 190 px, pips), purple ring on the 6, green rings on both 3s. No tick, cross, windows, fractions or choices.

## Shared figures
Colours: smallest = green `#0cc281`, largest = purple `#7b61ff`, windows = amber `#f59e0b` tint. Red `#ef4343` for "loses" marks and trap cards. Always add the words "wins" / "loses", so colour is never the only cue.
- **Dice**: white rounded squares with standard PIPS, 4 px `#333` border. A roll of four: 140 px, gap 40, centred at x = 690, 870, 1050, 1230. Fixed final faces, no random tumbling.
- **Number strip**: six tiles 1 to 6 in a row (digits 72 px, tiles 120 px), full-width centres x = 510 + 180(k − 1), k = 1..6, y = 260. A window = one rounded amber frame around neighbouring tiles; its first tile is green.
  Left-panel strip for sol1 (rows on the right, x 1000 to 1860): tiles 110 px, centres x = 150 + 140(k − 1), y = 260.
- **Case table** (sol1, builds up; stays on screen from `sol1-one` to `sol1-total`): six slots along the bottom, centres x = 285 + 270(m − 1), y = 720 (label "smallest m", 48 px) and y = 800 (count, 60 px). Empty until its case is done.
- Three sol2 windows drawn on three separate rows under the strip, so frames never overlap: y = 400 {1,2}, y = 520 {2,3,4}, y = 640 {3,4,5,6}. Copies of the tiles stay in the strip's columns, so a shared number lines up vertically. Counts sit right of the rows, x = 1560.

## Scenes (line indices 0-based)
- **intro** (0-1): from frame 0, dice 3, 3, 4, 6. Line 0: purple ring + "largest 6" on "six", green ring on both 3s + "smallest 3" on "three", then "more than twice?". Line 1: "2 × 3 = 6" and "6 > 6" with a red cross.
- **question** (0-2): full card with choices A to E at once. Line 1: highlight "largest", "more than twice", "smallest". Line 2 = shared name line.
- **asked** (0-2): line 0: rule card "wins: largest > 2 × smallest". Line 1: dice 2, 2, 4, 5, "2 × 2 = 4", "5 > 4", "wins". Line 2: dice 3, 3, 4, 6, "2 × 3 = 6", "6 = 6", "loses".
- **try1**: pause card, `<Countdown seconds={5}>`, question and choices visible.
- **sol1-plan** (0-3): line 0: four dice slots with "6" under each. Line 1: "6 × 6 × 6 × 6 = 1296". Line 2: two chips, "win: many shapes" / "lose: all ≤ 2 × smallest". Line 3: "1296 − losing = winning", then the empty case table with "smallest 1 … 6".
- **sol1-one** (0-2): strip; line 0: "2 × 1 = 2", window over 1 and 2, tiles 3 to 6 dim. Line 1: "2 × 2 × 2 × 2 = 16". Line 2: dice 2, 2, 2, 2 with "smallest is 2, not 1", then "16 − 1 = 15"; 15 drops into the table.
- **sol1-two** (0-3): line 0: "2 × 2 = 4", window 2 to 4. Line 1: "3 × 3 × 3 × 3 = 3⁴ = 81". Line 2: the 2 tile dims inside the window, "only 3, 4: 2⁴ = 16". Line 3: "81 − 16 = 65"; 65 into the table.
- **sol1-three** (0-2): line 0: "2 × 3 = 6", window 3 to 6. Line 1: "4⁴ = 256", then the 3 tile dims, "only 4, 5, 6: 3⁴ = 81" (same 81 as before: show "3 choices, 4 times"). Line 2: "256 − 81 = 175"; 175 into the table.
- **sol1-rest** (0-2): line 0: "2 × 4 = 8", window 4 to 6 stopping at the strip's end with a small "no 7 or 8". Line 1: "3⁴ − 2⁴ = 81 − 16 = 65". Line 2: window 5 to 6, "2⁴ − 1 = 15"; then tile 6 alone, dice 6, 6, 6, 6, "1".
- **sol1-total** (0-2): line 0: table counts pulse left to right, "15 + 65 + 175 + 65 + 15 + 1 = 336". Line 1: "1296 − 336 = 960". Line 2: "960/1296", arrows "÷ 48" top and bottom, "= 20/27"; Answer badge, choice C, chime at the END.
- **sol2-windows** (0-4): new stage, table gone. Line 0: strip and an empty amber frame. Line 1: the three windows land on their rows on "one to two", "two to four", "three to six" (step from start to start, no smooth slide through invalid windows), each with a "×2" arrow from first to last tile. Line 2: dice 2, 4, 3, 3 drop into the middle window, "largest ≤ 2 × smallest", "loses". Line 3: starts 4, 5, 6 as thin dashed frames (4-6, 5-6, 6), one after another, inside the last window, then fade. Line 4: the three rows pulse in turn.
- **sol2-count** (0-4): line 0: "2⁴ = 16", "3⁴ = 81", "4⁴ = 256" beside their rows on the words. Line 1: "16 + 81 + 256 = 353" (y 780). Line 2: the 2s in rows 1 and 2 light up and link vertically, dice 2, 2, 2, 2, "1 roll twice". Line 3: the 3s and 4s in rows 2 and 3 light up, "2⁴ = 16 rolls twice". Line 4: rows 1 and 3 light, "nothing shared".
- **sol2-total** (0-2): line 0: "353 − 1 − 16 = 336" with a tick. Line 1: "1296 − 336 = 960", "960/1296 = 20/27", chime at the END. Line 2: tip card "Ranges with small overlaps? Use windows."
- **traps** (0-4): one red card per choice. Line 0: A "336/1296 = 7/27: loses", then "1 − 7/27". Line 1: B three dice, "126/216 = 7/12". Line 2: D "1296 × 1/6 = 216 losing rolls". Line 3: window 3 to 6 with "256 > 216". Line 4: E the case row "15 + ~~65~~ + ~~175~~ + 65 + 15 + 1 = 96" (struck terms greyed out, so it reads 15 + 65 + 15 + 1 = 96), then "1 − 96/1296 = 25/27".
- **variant** (0-1): card "Three fair six-sided dice are rolled. What is the probability that the largest number is more than three times the smallest number?" with "three dice" and "three times" highlighted.
- **try2**: pause card, `<Countdown seconds={5}>`, variant card visible.
- **variant-sol** (0-6): strip plus two window rows (y 400, 520). Line 0: "6 × 6 × 6 = 216". Line 1: "3 × 1 = 3", window 1 to 3, "3³ = 27". Line 2: "3 × 2 = 6", window 2 to 6; starts 3, 4, 5, 6 as thin dashed frames inside it, then fade. Line 3: "5³ = 125". Line 4: the 2s and 3s in both rows light up, "2³ = 8 twice". Line 5: "27 + 125 − 8 = 144". Line 6: "216 − 144 = 72", "72/216 = 1/3", Answer badge, chime at the END.
- **recap** (0-2): line 0: strip with the green smallest tile fixed and its window stretching to the double. Line 1: "all − losing = winning". Line 2: SignOff card.

## Global rules
- Never mark C, or show 20/27 outside the neutral choice row, before `sol1-total` line 2. Never show 336 or 960 before `sol1-total` lines 0 and 1.
- Never show a case count before its line; no counters ticking through values. In `sol2-count`, 336 stays hidden until `sol2-total` line 0.
- Never show 1/3, 72 or 144 before their `variant-sol` lines; never show the variant's windows on its pause card.
- 7/27 is always labelled "loses". Wrong-choice stories are "what you'd get if…", never a claim about what students do.
- Dice in a roll are ordered (die 1 to die 4), so do not re-sort them on screen.
- Everything above y 860, maths ≥ 48 px (`\dfrac`), rows end before x 1880.
- Chapters: The question / Solution 1: sort by the smallest / Solution 2: three windows / Common traps / Your turn: a variant / Recap (each ≥ 10 s).
