# 2026-12-24-palindromes-by-forty-five (amc_practice_amc8_mock_test_template:c2-124)
**Answer:** 11, choice C (index 2). **Variant** (multiples of 15): 33.

**Prompt (verbatim):** How many five-digit palindromes are multiples of \(45\)?
**Choices:** A 9, B 10, C 11, D 20, E 22

**Borrow from:** 2026-12-21-palindromes-by-nine (NEAR: any first digit, only the nine test): its five-tile palindrome strip and "top up the middle" motion.
Its variant is this very count, so don't show both videos back to back. (Nearest by wording, 2026-12-14-sixes-not-four-nine, is not used.)
Colours: outside 5s green #0cc281, second and fourth digit violet #7b61ff, middle digit orange, traps red #ef4343. Line numbers start at 0.

## Not on screen before
- The count 11 (except the choices row), or choice C lit: sol1-answer:1. No numbered list, no running counter.
- Before the pause: no locked 5s, no digit sums, no palindrome that 45 divides. The example is 12321.
- Variant 33: variant-answer:5.

## Scenes
- intro:0 a five-tile strip "? ? ? ? ?" with a mirror line through the middle, tag "÷ 45".
- question:0 full prompt card + choices row at once, name line; :1 mark "five-digit palindromes" and "multiples of 45"; :2 choices pulse.
- asked:0 strip 1 2 3 2 1, arrows both ways; :1 arcs join tiles 1 & 5 and 2 & 4, the middle tile glows.
- try1:0 pause card, 5 s, prompt + choices visible.
- sol1-split:0 45 = 5 × 9; :1 two chips "÷ 5", "÷ 9"; :2 last tile "0 or 5", copied to the first tile; :3 0 struck, strip 5 _ _ _ 5.
- sol1-nine (table: second digit | so far | middle):0 "digit sum ÷ 9"; :1 "5 + 5 = 10", "10 + 2 × second + middle"; :2 row 0: 10, 8, strip 5 0 8 0 5, sum 18;
  :3 rows 1: 12, 6; 2: 14, 4; 3: 16, 2.
- sol1-four:0 row 4: 10 + 4 + 4 = 18, lit; :1 middles 0 and 9, strips 54045 and 54945; :2 rows 5: 20, 7; 6: 22, 5; 7: 24, 3; 8: 26, 1; :3 row 9: 28, 8, sum 36;
  :4 "0 and 9" tag on row 4 only.
- sol1-answer:0 10 + 1 = ?; :1 reveal 11, badge C (strong beat). The 11 strips may line up now: 50805 51615 52425 53235 54045 54945 55755 56565 57375 58185 59895.
- sol2:0 total bar: 5 + 5 = 10, plus 9 + 9 + 9 = 27; :1 bar from 10 to 37, marks 18, 27, 36; :2 "2 × second + middle = 8"; :3 middles 0, 2, 4, 6, 8;
  :4 second digits 4, 3, 2, 1, 0, "5"; :5 "= 17", middles 1, 3, 5, 7, 9 with second digits 8, 7, 6, 5, 4, "5"; :6 "= 26", 9 + 9 + 8, below it 8 + 8 + 9 = 25 struck, "1";
  :7 5 + 5 + 1 = 11, tick, tip card.
- traps:0 card B, row 4 with one middle, 54945 blinking; :1 card A, 54045 and 54945 both missing; :2 card D, 10 × 2 = 20, row 0's second middle struck;
  :3 card E, 11 × 2 = 22, 52425 with arrows both ways; :4 the two copies merge, "same number".
- variant:0 mirror strip, tag "÷ 15". No choices. try2:0 pause card, 5 s.
- variant-answer:0 15 = 5 × 3, strip 5 _ _ _ 5; :1 rows 1: 12, 4: 18, 7: 24; :2 middles 0, 3, 6, 9, 3 × 4 = 12; :3 rows 0, 2, 3, 5, 6, 8, 9, row 0: 10, middles 2, 5, 8;
  :4 7 × 3 = 21, 12 + 21 = ?; :5 reveal 33.
- recap:0 strip with locked 5s, inside tiles glow; :1 "0 works? check 9"; :2 SignOff "Catch you later!".

## Traps (bank notes)
- A 9: both palindromes with second digit 4 are left out. B 10: only one middle digit for second digit 4.
- D 20: two middles for every second digit. E 22: double the count.

**Thumb:** chip "AMC 8 Practice", hook "Which Ones Fit?" (last word red; "Same Both Ways?" is taken by palindromes-by-nine). Figure: strip "? ? ? ? ?" with the mirror line, tag "÷ 45". No 5s, no count.

## As built (Composition.tsx)
- Table (y | so far | z) is a card on the right in sol1-nine/four/answer; left column = strip + legend "y: second digit · z: middle" + equations. Sol1-answer: table fades at line 1, the 11 palindromes list in two columns, badge "11" + chip C ✓.
- Sol2: total bar 0..37 (green 5 + 5 = 10, amber 9 + 9 + 9 = 27, marks 18/27/36), then z/y chip rows per target sum; right-hand tally chips "18 → 5 ways", "27 → 5 ways", "36 → 1 way" stay to the end of the scene.
- Traps order B, A, D, E; E merges two copies of 52425 ("same number"). Variant: right column 3 × 4 = 12, 7 × 3 = 21, 12 + 21 = 33 + badge.
- After review: asked shows the question card, choices and strip together; tiles keep their role colours (green / violet / amber) after the pause; 8 + 8 + 9 = 25 is tagged "too small", not struck;
  variant sums are written out (10 + 1 + 1 = 12) and the 2, 5, 8 block stays to the end of the scene.
