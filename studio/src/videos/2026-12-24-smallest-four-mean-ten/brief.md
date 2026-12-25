# Build brief: 2026-12-24-smallest-four-mean-ten
AMC 8-style, `amc_practice_amc8_mock_test_template:c3-115` (Level 4). Answer **14** (index 1, choice B). Variant answer **25**.
Nearest video: 2026-12-14-drop-any-number (NEAR: also a mean and a largest number, but another condition and the opposite goal; nothing reused).

Prompt (verbatim): "Six different whole numbers have a mean of \(10\). The smallest is \(4\). What is the smallest possible value of the largest number?"
Choices: 13, 14, 15, 17, 20.

## Global rules
- `narration.json` + `verify.py` are the contract; line numbers below are 1-based within each scene. `caption_digits` is on; some lines have `captions` overrides.
- NEAR video: new scenes, no parent scene is reused. Shown == said: numbers appear on the line that says them, and each list grows item by item.
- All five choice chips stay neutral until the traps scene: no tick, no colour. Traps in error red, the right chip in success green.
- question: the full prompt card and the five chips are on screen from line 1 ("Hi, I'm Vantee."); later lines only highlight.
- try1 / try2: pause card with a 5 s countdown; prompt (and chips for try1) stay visible.
- Reveal lines get the one strong motion beat plus a chime at the end of the line.

## Shared visual
Six equal-size tiles in a row, smallest to largest: 4, ?, ?, ?, ?, and the top tile with a purple ring. Never size or height a tile by its value before the pause. Solution 2: a number line centred on 10 with a balance arm, distances below in purple and above in green.

## Scenes
- intro: six "?" tiles, chip "mean 10", a down arrow over the top tile. No 4 yet.
- question: L2 "mean 10"; L3 the first tile becomes 4 and the top tile rings; L4 the chips pulse in order.
- asked: L1 "sum ÷ 6 = mean". L2 tags "4", "no repeats", "top: as small as possible".
- sol1-total: L1 6 × 10 = 60. L2 60 − 4 = 56, bracket over the other five tiles. L4 labels under the tiles: "4 less, 3 less, 2 less, 1 less, top".
- sol1-test: L1 the tiles fill 9, 10, 11, 12, 13. L2 5 × 11 = 55. L3 "55, need 56", red "1 short". L4 top tile back to "?", "more than 13". L5 reveal 14. L6 9 + 10 + 11 + 12 + 14 = 56. L7 + 4 = 60, green.
- sol2: L2 4 hangs "6 below". L3 "need 6 above". L4 dots at 9, 10, 11, 12, 13 labelled −1, 0, +1, +2, +3. L5 −1 and +1 cancel, "5 above". L6 the top dot slides 13 → 14 (+4), "6 above", the arm levels.
- traps:
  - 13: 9 to 13 plus the 4 makes 59, one short of 60. L1
  - 15: possible, 4, 8, 10, 11, 12, 15, but not the smallest. L2
  - 17: possible, 4, 8, 9, 10, 12, 17, but not the smallest. L3
  - 20: possible, 4, 6, 8, 10, 12, 20, but not the smallest. L4
  - L5: the three top tiles beside a green 14.
- variant: five tiles, the first is 8, chip "mean 20", top tile ringed "?".
- variant-answer: L1 5 × 20 = 100, 100 − 8 = 92. L2 21, 22, 23, 24 add up to 90, "2 short". L4 reveal 25. L5 21, 22, 24, 25 add up to 92.
- recap: L1 mean → total, tiles packing under the top one; L2 "short? raise the top"; L3 SignOff "See you soon!".

## Not on screen early
- 60, 56 or any filled middle tile before sol1-total. The 14 outside its choice chip before sol1-test L5.
- 100, 92 or 25 before the variant-answer line that says it.

## Thumb
Hook "How Low Can It Go?". Figure: tiles 4, ?, ?, ?, ?, and a ringed "?" with a down arrow, chip "average 10". Not the list 9 to 13 and not 14.
