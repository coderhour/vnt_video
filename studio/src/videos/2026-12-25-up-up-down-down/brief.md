# Builder brief: 2026-12-25-up-up-down-down

Question `amc_practice_amc10_counting_template:c5-099` (AMC 10, level 4, no bank figure).
Prompt: How many five-digit positive integers \(\overline{abcde}\) have digits with \(a < b < c\) and \(c > d > e\)?

Core trick: fix the middle digit; each side is a pair of smaller digits with forced order (0 allowed only on the right).
Choices: A 1596 | B 1890 | C 2142 | D 2520 | E 2891. Answer **C, 2142**. Variant (four digits, a < b and b > c > d) → **750**.
Contract: `narration.json` (`caption_digits: true` + 4 `captions` overrides; keep both) and `verify.py` (asserts every number below by brute force).
App-first (`"mp4": "pending"`): do NOT render an mp4. Replace the `CHAPTERS` line in `videos/<slug>/meta.json` after step 4.
Hook pattern: **trap-first** (assigned; 1596, choice A). Sign-off: "Now go try the variant again without me!".
Not a duplicate: `2026-11-30-peak-numbers` needs five DIFFERENT digits with the peak in any inner place, solved by left/right splits of one digit set. Here the peak is fixed in the middle, digits may repeat across the sides, and the trick is casework on the middle digit.
Line refs L0, L1… are 0-based within each scene.

## Title + thumb hook pairs
1. **"Up, Up, Down, Down: 5-Digit Numbers | AMC 10 Counting" + "Think It's 1596?"** (chosen)
2. "Digits That Rise, Then Fall | AMC 10 Counting" + "Mind the Zero"
3. "a < b < c > d > e: How Many? | AMC 10 Counting" + "Not 1596!"
4. "Numbers Shaped Like a Roof | AMC 10 Counting" + "Zero Goes Where?"
5. "Fix the Middle Digit First | AMC 10 Counting" + "1596? Nope!"

Pair 1 beats the runner-up (3): the title shows the pattern in plain words you can hear, with no symbols to decode, and the thumb adds the trap.

## Visual language
- **Digit roof** (main figure): five 120 × 120 rounded tiles, centers x = 480, 720, 960, 1200, 1440 (it may shift or scale as one group). Tiles are placed by RANK, not by digit value:
  bottoms on three levels: outer tiles lowest, inner tiles 90 px higher, middle tile 180 px higher. Put `<` `<` `>` `>` between neighbours. Always symmetric: it shows the up/down pattern only, so never call the heights "to scale".
- Colours: left side (a, b) green `#0cc281`, middle (c) dark `#333333`, right side (d, e) purple `#7b61ff`. Zero is always drawn with an amber ring. Good `#21c45d`, bad `#ef4343`.
- **Pair chip**: a small rounded chip with two digits, already in the forced order (left chips rise "1 2", right chips fall "2 1").
- **Case table** (from sol1-middle on): columns "middle", "left pairs", "right pairs", "numbers", one row per middle digit 3–9, digits 48 px. Rows must fit between y ≈ 130 and 850 (about 80 px each plus header).
- Maths ≥ 48 px, everything above y ≈ 860, captions 2 lines. Change example numbers by crossfade; no tween through invalid digits.

## Scenes
**intro**: roof from frame 0 with tiles `? ? ? ? ?` and the signs `< < > >`. L0: `1596` pill, struck red on "wrong". L1: the red pill shakes gently; one tile on the roof blinks. Do not show which digit it is (no 0).

**question**: full question card from L0 in the bank's words (KaTeX), roof with letters a b c d e under it. L0 labels light left to right. L1 lights `a < b < c`, then `c > d > e`. L2 marks "How many". L3 `Choices` row, each lit as read, none favoured. L4 name line, card stays.

**asked**: L0 roof with 3 7 9 7 2, signs `3 < 7 < 9`, `9 > 7 > 2`, green check. L1 both 7s pulse; label "left side" / "right side"; no link line that looks like a comparison. L2 crossfade to 3 7 7 2 1, `7 < 7` in red with a cross.

**try1** (pause, hold 5): question card + choices, `<Countdown seconds={5}>`.

**sol1-middle**: L0 middle tile glows, the other four read "smaller". L1 middle = 2; left slots; available digits `0 1`, the 0 struck red in front slot, one slot left empty; red cross.
L2 middle = 3; left chip `1 2`. L3 right digits `0 1 2`, chips `1 0`, `2 0`, `2 1`; full numbers 12310, 12320, 12321; table row `3 | 1 | 3 | 3`.

**sol1-order**: L0 loose digits 1 and 3 swap: `1 3` green check, `3 1` red cross ("must go up"). L1 left chip with an up arrow, right chip with a down arrow; plan pill "count pairs".

**sol1-four**: middle = 4. L0 left digits `1 2 3`, chips `1 2`, `1 3`, `2 3`. L1 right digits `0 1 2 3`, `4 × 3 ÷ 2 = 6`, chips `1 0`, `2 0`, `3 0`, `2 1`, `3 1`, `3 2`.
L2 3 × 6 grid (left chips as rows, right chips as columns), cells fill; `3 × 6 = 18`; table row. L3 left pair "0 and 2" sorts to `0 2`, 0 lands in the front tile: `0 2 4 …` red cross.

**sol1-table**: L0 row `5 | 6 | 10 | 60` with the digit lists `1 2 3 4` and `0 1 2 3 4` beside it.
L1 strip "digits → pairs": 5 → 10, 6 → 15 (+5), 7 → 21 (+6), 8 → 28 (+7), 9 → 36 (+8); show the `+` steps, and five lines from the new sixth digit to the five old ones. Then note that each row's right count is the next row's left count (arrow 10 → 10).
L2 rows `6 | 10 | 15 | 150`, `7 | 15 | 21 | 315`. L3 rows `8 | 21 | 28 | 588`, `9 | 28 | 36 | 1008`.

**sol1-add**: table's last column with a running total beside it, TOP DOWN only. L0 `3 + 18 + 60 = 81`, `81 + 150 = 231`. L1 `231 + 315 = 546`, `546 + 588 = 1134`. L2 `1134 + 1008 =` empty slot, then `2142` after the pause (`Answer`, choice C green, chime at the END of the line).

**sol2-five**: five empty group boxes on the right: "5 different, no 0", "5 different, with 0", "4 different, no 0", "4 different, with 0", "3 different".
L0 headers 5 / 4 / 3 with examples 1 4 9 6 2, 3 7 9 7 2, 1 2 3 2 1 (each on a mini roof). L1 set 1 2 4 6 9: 9 to the middle, then the six left pairs `1 2, 1 4, 1 6, 2 4, 2 6, 4 6`.
L2 `(9 · 8 · 7 · 6) / (4 · 3 · 2 · 1) = 126`, "leave out 4", then `126 × 6 = 756` into box 1. L3 set 0 1 4 6 9: 0 (amber) goes right; a free slot beside it. L4 the three small digits 1, 4, 6 take that slot in turn (3 ways); `126 × 3 = 378` into box 2.

**sol2-four**: L0 set 2 3 7 9, 9 in the middle; twin candidates 2, 3, 7, then the 7 splits into two 7s, one per side. L1 2 and 3 go to opposite sides, then swap: 3 7 9 7 2 and 2 7 9 7 3; `3 × 2 = 6`, `126 × 6 = 756` into box 3.
L2 set 0 2 7 9, `(9 · 8 · 7) / (3 · 2 · 1) = 84`; 0 goes right, "0 as twin" red cross. L3 the two numbers 2 7 9 7 0 and 2 7 9 2 0; `84 × 2 = 168` into box 4.

**sol2-three**: L0 1 2 3 2 1 on the roof, mirror line through the middle; `84` into box 5 (same `84 sets`, one number each). L1 one row, all terms at once: `756 + 378 + 756 + 168 + 84 = 2142`, green check. L2 tip card "Pick this when repeated digits matter."

**traps** (one red card per choice):
- L0 A 1596: right side digits with 0 struck out. L1 middle 4: `3 × 3 = 9`, not `3 × 6 = 18`; then 1 3 4 2 0 on the roof, green check. Small row `1² + 3² + 6² + 10² + 15² + 21² + 28² = 1596`.
- L2 E 2891: both sides use 0; small row `3² + 6² + 10² + 15² + 21² + 28² + 36² = 2891`. L3 0 1 4 2 1 on the roof, front 0 red, "= 1421".
- L4 B 1890: the five boxes, 168 and 84 dashed red; `2142 − 168 − 84 = 1890`.
- L5 D 2520: box 2 with 0 on the left (red). L6 `126 × 6 = 756`, not `126 × 3 = 378`; `2142 + 378 = 2520`.

**variant**: card "How many four-digit positive integers \(\overline{abcd}\) have digits with \(a < b\) and \(b > c > d\)?" L0 lights `a < b`, L1 lights `b > c > d`. Four-tile roof, second tile highest, signs `< > >`, all `?`.
**try2** (pause, hold 5): card visible, `<Countdown seconds={5}>`. Don't highlight the second digit.

**variant-answer**: table "second digit | left | right pairs | numbers".
L0 second tile glows, left "not 0", right "0 is allowed". L1 `2 | 1 | 1 | 1`, number 1210. L2 `3 | 2 | 3 | 6`, `4 | 3 | 6 | 18`, `5 | 4 | 10 | 40`. L3 `6 | 5 | 15 | 75`, `7 | 6 | 21 | 126`. L4 `8 | 7 | 28 | 196`, `9 | 8 | 36 | 288`.
L5 `1 + 6 + 18 + 40 + 75 + 126 + 196 + 288 =` empty slot, then `750` after the pause, chime at the end of the line.

**recap**: L0 roof with the middle glowing, then a pair chip dropping onto each side. L1 amber 0: check on the right side, cross at the front. L2 `<SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />`.

## Global rules
- Before sol1-add L2 (after the pause), 2142 only in the choice row; never tint C earlier.
- Never add the table bottom-up: `1008 + 588 = 1596` is choice A. Never show a running total in Solution 2: `756 + 378 + 756 = 1890` is choice B.
- The role of zero is not shown before sol1-middle L1 (it is the intro's teaser and the pause question's trap).
- 750 and any variant row never before variant-answer. No partial totals there.
- Every example on a roof with a green check must pass verify.py's `ok()`; never improvise examples.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice", hook **"Think It's 1596?"** at 96 px, 1596 in red `#ef4343`.
Figure: the digit roof, big, with 3 7 9 7 2 and the signs `< < > >`, left tiles green, right tiles purple. No answer, no choice row, no caption.
