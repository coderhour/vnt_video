# Builder brief: 2026-12-25-up-then-down-ends-seven

Question `amc_practice_amc10_counting_template:c3-016` (AMC 10, level 4, no bank figure).
Prompt: A standard six-sided die with faces numbered \(1\) to \(6\) is rolled \(5\) times in a row, giving outcomes \(a_1, a_2, a_3, a_4, a_5\). How many of the \(6^5\) possible outcome sequences satisfy \(a_1 \le a_2 \le a_3\), \(a_3 \ge a_4 \ge a_5\), and \(a_1 + a_5 = 7\)?

Core trick: fix the middle roll (the top) and the first roll; the last roll is then forced, and rolls 2 and 4 are independent choices.
Choices: A 24 | B 40 | C 56 | D 76 | E 80. Answer **E, 80** (4 + 20 + 56). Variant (ends add to 8) → **46**.
Contract: `narration.json` (60 lines; `caption_digits: true` + `captions` overrides, keep both; if TTS forces a reword, update that line's key in `captions`) and `verify.py` (asserts every number by brute force).
App-first (`"mp4": "pending"`): do NOT render an mp4. Replace the `CHAPTERS` line in `videos/<slug>/meta.json` after step 4.
Hook pattern: **real-world setup** (as assigned): five rolls draw a hiking trail.
Not a duplicate: `2026-12-25-up-up-down-down` (digits, strict, sides fully independent, no end condition) and `2026-11-30-peak-numbers` (different digits, any peak place). Here ties are allowed and the ends are tied together by the sum 7; Solution 2 is a mirror argument.
Line refs L0, L1… are 0-based within each scene.

## Global rules
- 80 appears only as a plain choice (`question` L4) until the END of `sol1-total` L1. Never show 46 before `variant-answer` L6; no preview of 5 / 11 / 14 before their lines.
- 4, 20, 56 (case totals) appear only when spoken: `sol1-four` L5, `sol1-five` L3, `sol1-six` L3.
- Colors all video: the two ends purple `#7b61ff`, the top (middle roll) green `#0cc281`, rolls 2 and 4 amber. Red `#ef4343` only for traps.
- The trail never dips before the middle or rises after it, even mid-animation. Swap trails by fading, never by tweening heights.
- Say and show "never go down" / "never go up", not "go up": equal neighbors are allowed.
- Digits ≥ 48 px, stage above y = 860. Chimes at the END of the answer lines (`sol1-total` L1, `variant-answer` L6).

## Shared drawings
- `Trail`: five block columns standing on the baseline y = 760, one unit = 70 px, column width 130, centers x = 420, 580, 740, 900, 1060. A column of height h spans y = 760 − 70h to 760 (h = 6 → top at y = 340).
  Flat column tops with the die face (or digit) on top of each column; a thin path joins the tops, a flag stands on column 3. Under the columns: "1st 2nd 3rd 4th 5th", and `a_1 … a_5` below that. Keep the unit size the same in every scene, so heights can be compared.
- Main example trail **2, 4, 6, 5, 5** (ends 2 + 5 = 7, has a flat part 5-5). Its mirror is 5, 5, 6, 4, 2.
- `ChoiceSlots`: for columns 2 and 4, faint boxes at every allowed height, with that height's number in the box. Column 2 uses heights a_1..top, column 4 uses a_5..top.
- `CaseTable` (right panel, x 1200–1860): columns "first", "last", "2nd roll", "4th roll", "trails". It fills row by row as spoken.
- `CaseStrip`: three cards "top 4", "top 5", "top 6", with totals that land when spoken.

## Scenes
**intro** (chapter "The question", 2 lines). Frame 0: Trail 2, 4, 6, 5, 5 fully drawn with the flag, as a hill with a small hiker at column 1. L0: hiker steps column to column up to the flag, then down. L1: the block tops turn into die faces 2, 4, 6, 5, 5, tag "trails = ?".

**question** (5). Full prompt card from the scene's first frame, small Trail under it; the choice row is up too, numbers plain. L0 marks "rolled 5 times in a row". L1 marks `a_1 \le a_2 \le a_3` (on "never go down") then `a_3 \ge a_4 \ge a_5`. L2 marks `a_1 + a_5 = 7`. L3–L4 light chips A–E one by one, equal weight.

**asked** (3). L0: name line, Trail stays. L1: faces drop onto the columns to show "roll = height"; the flat 5-5 part gets the tag "equal is OK". L2: ends glow purple, `2 + 5 = 7`; then trail 5, 5, 6, 4, 2 beside it, tag "a different trail".

**try1** pause, `hold: 5`, `<Countdown seconds={5}>`, question and choices visible.

**sol1-top** (chapter "Solution 1: Start at the Top", 4). L0: column 3 green, flag, tag "top". L1: three pairs of end columns with nothing between them: 1 & 6, 2 & 5, 3 & 4, each with a two-way arrow and "= 7". L2: ring the bigger number in each pair (6, 5, 4); note "top ≥ both ends" and "top ≥ 4". L3: CaseStrip, totals blank.

**sol1-four** (6). Trail with column 3 = 4.
L0: a dashed line at height 4; pairs 1 & 6 and 2 & 5 poke above it and fade; 3 & 4 stays. L1: column 1 = 3, column 5 = 4. L2: ChoiceSlots on column 2 at heights 3, 4: "2 choices". L3: column 4 slot at height 4 only: "1 choice".
L4: `2 \times 1 = 2` and the two trails 3,3,4,4,4 and 3,4,4,4,4 as small trails. L5: the picture flips left-right: first 4, last 3, `1 \times 2 = 2` (trails 4,4,4,4,3 and 4,4,4,3,3); table total `2 + 2 = 4` into the strip.

**sol1-five** (4). Column 3 = 5. CaseTable fills.
L0: dashed line at 5; pair 1 & 6 fades, 2 & 5 and 3 & 4 stay. L1: first 2, last 5: column 2 slots 2, 3, 4, 5, column 4 slot 5; row `4 \times 1 = 4`. L2: first 3, last 4: slots 3, 4, 5 and slots 4, 5; row `3 \times 2 = 6`.
L3: rows (4, 3) `2 \times 3 = 6` and (5, 2) `1 \times 4 = 4` appear with a swap arrow; `4 + 6 + 6 + 4 = 20` into the strip.

**sol1-six** (4). Column 3 = 6. L0: dashed line at 6; all three pairs stay. L1: first 1, last 6: slots 1–6 and slot 6; row `6 \times 1 = 6`. L2: first 2, last 5: slots 2–6 (5) and 5, 6 (2), `5 \times 2 = 10`; then first 3, last 4: slots 3–6 (4) and 4–6 (3), `4 \times 3 = 12`.
L3: `6 + 10 + 12 = 28`, then `28 \times 2 = 56`, tag "swap the ends", into the strip.

**sol1-total** (2). L0: `4 + 20 + 56` from the strip, no result. L1: `= 80`, chip E green, chime at the line END (the one strong beat); small hills pop up along the baseline as a mountain range.

**sol2-mirror** (chapter "Solution 2: Use the Mirror", 4). L0: Trail 2, 4, 6, 5, 5 on the left with a dashed mirror line at x = 960, reading arrow right to left. Shrink trails to fit two (unit 45, column width 90). L1: twin 5, 5, 6, 4, 2 appears on the right; `5 + 2 = 7`.
L2: "7 is odd", `a_1 = a_5` crossed out, tag "never its own twin". L3: twins greyed, starts-smaller trails stay; pill "count half, then × 2".

**sol2-count** (6). Three rows by ends, one column per top (4, 5, 6); cells that can't happen show "–".
| ends | top 4 | top 5 | top 6 | sum |
| 1, 6 | – | – | 6×1 | 6 |
| 2, 5 | – | 4×1 | 5×2 | 4 + 10 = 14 |
| 3, 4 | 2×1 | 3×2 | 4×3 | 2 + 6 + 12 = 20 |
L0 row 1; L1 row 2; L2 row 3 tops light, no sum; L3 row 3 products and sum. L4: `6 + 14 + 20 = 40`, `40 \times 2 = 80`, check next to the 80 from Solution 1. L5: pill "flip changes nothing → count half, double".

**traps** (chapter "Common traps", 6). One card at a time, red border, choice chip at the top left.
- B (L0–L1): `6 + 14 + 20 = 40`, stop; L1 the trails 2, 4, 6, 5, 5 and 5, 5, 6, 4, 2 side by side with "≠".
- A (L2–L3): L2 `(top − first) × (top − last)`, sums by top `0 + 4 + 20 = 24`. L3 number line 4, 5, 6: two hops counted, then three dots counted; `6 - 4 = 2`, `6 - 4 + 1 = 3`.
- D (L4): CaseStrip with "top 4" struck out, `20 + 56 = 76`.
- C (L5): only the "top 6" card lit, `56`; then the valid trail 3, 3, 4, 4, 4 with top 4 beside it.

**variant** (chapter "Your turn: a variant", 2). L0: Trail with five "?" faces and rules `a_1 \le a_2 \le a_3`, `a_3 \ge a_4 \ge a_5`. L1: `a_1 + a_5 = 7` crossfades to `a_1 + a_5 = 8`, the 8 highlighted, "sequences = ?".
**try2** pause, `hold: 5`, `<Countdown seconds={5}>`, variant rules visible. Don't list the pairs of ends here.

**variant-answer** (7). Same grid as sol2-count.
| ends | top 4 | top 5 | top 6 | sum |
| 2, 6 | – | – | 5×1 | 5 |
| 3, 5 | – | 3×1 | 4×2 | 3 + 8 = 11 |
| 4, 4 | 1×1 | 2×2 | 3×3 | 1 + 4 + 9 = 14 |
L0: the three pairs. L1: row 1. L2: row 2. L3: `5 + 11 = 16`, `16 \times 2 = 32`. L4: end columns 4 and 4 with a swap arrow, "same ends", "no × 2". L5: row 3. L6: `32 + 14 = 46`, green, chime at the line END.

**recap** (chapter "Recap", 3). L0: Trail 2, 4, 6, 5, 5 with the top flagged. L1: top, then ends lock; columns 2 and 4 show slots, `4th` and `2nd` joined by "×" (here 5 × 2). L2: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.

## Title and Thumb
Pairs considered (title hook / thumb hook):
1. "Roll a Die 5 Times, Build a Mountain" / "How Many Trails?" (chosen)
2. "5 Dice Rolls, Up Then Down: How Many?" / "Ends Add to 7"
3. "How Many Mountains Can 5 Rolls Make?" / "Up, Then Down"
4. "Up, Up, Down, Down With 5 Dice Rolls" / "Ends Make 7"
5. "Think Only 40 Dice Trails Work?" / "Who's Missing?"
1 beats 2: it gives a picture you can see in 36 characters, and the thumb asks the question without repeating a word.

`Thumb` (`ThumbFrame`): chip "AMC 10 Practice", hook 96 px "How Many Trails?" with "Trails?" in red. Figure: Trail 2, 4, 6, 5, 5, big, die faces on the tops, flag on the 6, ends purple. No 80, no choices.
Searches it should match: "AMC 10 counting dice rolls", "dice rolls that rise then fall", "AMC 10 casework counting".
