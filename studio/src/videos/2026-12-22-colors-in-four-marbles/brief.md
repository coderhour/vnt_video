# Builder brief: 2026-12-22-colors-in-four-marbles

Question `amc_practice_amc10_counting_template:c5-080` (AMC 10, level 4, expected value). Answer **85/33 = choice C** (index 2).
Variant (3 red, 3 white, 3 blue, draw 3): **16/7**.
Choices on screen: A 65/27, B 5/2, C 85/33, D 8/3, E 11/4.
Contract: `narration.json` (59 lines, `caption_digits: true` + a `captions` map for fractions/×) and `verify.py` (brute force over all
495 hands and all 11880 ordered draws, with-replacement 81 strings, the variant's 84 hands; asserts every number below).
Hook pattern: **surprise** (assigned; fits: a color is missing in 207 of 495 hands = 23/55 ≈ 42%, "over forty percent").
Sign-off: "See you at the next one!" (recap L2).
Related, not duplicate: `2026-12-22-candies-empty-hands` (indicator sum, stars and bars) and `2026-12-01-numbers-before-six`
(expected distinct numbers on a die). Different look here: a bag of marbles and a 4-slot hand tray.

Title: "Draw 4 Marbles: How Many Colors? | AMC 10 Expected Value" (56 chars) · **Thumb hook: "All Three Show?"**
Pairs considered: (1) chosen + "All Three Show?"; (2) "4 Red, 4 White, 4 Blue: How Many Colors? | AMC 10 Probability" (61, too long)
+ "Draw 4. Expect?"; (3) "Pick 4 Marbles: How Many Colors Show Up? | AMC 10 Probability" (61) + "Missing a Color?"; (4) "A Color Goes
Missing 42% of the Time | AMC 10 Probability" + "Draw 4?" (runner-up: the surprise, but no number/object from the problem and
42% is rounded); (5) "12 Marbles, 3 Colors, Draw 4: Expected Colors? | AMC 10" + "One Vanishes?" (no topic words).
(1) won: object + number from the problem + the question, and "Expected Value" is what a parent searches.
meta.json description has a `CHAPTERS` placeholder line: replace it with tts.py's chapter lines.

## Colors / look
- Marbles: red `#e5484d`, white `#f4f4f5` with a `#9ca3af` outline (must read on the light background), blue `#3b82f6`. Big glossy
  circles, r ≈ 30 px in the bag. Keep trap cards (`#ef4343` border) visually distinct from red marbles (cards are panels, not circles).
- Bag (left, used in most scenes): a rounded sack shape, center (430, 450), about 420 wide × 440 tall, 12 marbles inside at fixed
  (seeded) spots, colors mixed (not in rows by color), exactly 4 of each. Hand tray: 4 round slots in a row, right of the bag,
  centered (1300, 300), slot spacing 110 px.
- Fractions in KaTeX `\dfrac`, ≥ 48 px. Stage above y ≈ 860 (captions own the bottom). Longest KaTeX row ends before x ≈ 1880.
- Indicator chips for Solution 2: three small badges "red?", "white?", "blue?" each showing 1 (green) or 0 (grey).

## Global rules
- Never show 85/33, 1275, "C" highlighted, or 2.58 before sol1-avg L4 ("1275/495 is 85/33"), except as the plain choice chips.
- 14/99, 70/495, 85/99 never before sol2 L4–L7. 288 never before sol1-cases L5.
- Intro: the pill says "a color goes missing over 40% of the time" (true: 207 of 495 hands, 23/55 ≈ 42%); no other numbers in the intro.
- Variant answer (16/7, 16/21, 5/21, 20, 84) never before variant-answer.
- Hands are drawn as 4 marbles in the tray; never animate a marble passing back into the bag (without replacement).
- Counts of hands: show small sample hands, never pop all 204 / 288 hands in.

## Scenes
**intro** (chapter "The question", 2 lines). Frame 0: bag with 12 marbles + empty tray. L0: four marbles hop out into the tray one
by one: R, R, W, R (blue missing: dashed empty "blue" badge under the tray); then quick flashes of 2 more sample hands each with a
color missing (W W B B: no red; R B B R: no white). Pill: "a color goes missing over 40% of the time". L1: tray shows a hand
R W B B with three color badges lit; big "? colors" label.

**question** (6 lines). Full question card by ~8 s (left two-thirds; bag small at right). L4–L5: choice chips
A 65/27, B 5/2, C 85/33, D 8/3, E 11/4 (no highlight). L3 "Hi, I'm Vantee." no visual change.

**asked** (2). L0: highlight "without replacement"; a marble leaves the bag into the tray and the bag count drops 12 → 11 (it does
not go back). L1: highlight "expected number of different colors"; goal pill "average # of colors in the hand".

**try1** pause, `hold: 5`, `<Countdown seconds={5}>`, question still visible.

**sol1-total** (chapter "Solution 1: Sort the Hands", 2). L0: the 12 marbles get small labels R1–R4, W1–W4, B1–B4. L1: `\binom{12}{4} = 495`
big; 495 then pins top-right for sol1. A 3-row table appears on the right: "# colors | hands" with rows 1, 2, 3 (empty values).

**sol1-cases** (9).
- L0: row "1 color": three tiny hands RRRR, WWWW, BBBB → value 3.
- L1: row "2 colors": three pair chips "R+W", "R+B", "W+B".
- L2: highlight the R+W chip; the 8 red and white marbles glow in the bag, blues dim. `\binom{8}{4} = 70`.
- L3: two of those hands shown and crossed: RRRR and WWWW (one color only). `70 - 2 = 68`.
- L4: `3 \times 68 = 204` → row 2: 204.
- L5: `495 - 3 - 204 = 288` → row 3: 288.
- L6: "Double-check": hand R R W B with the two reds circled ("one color twice").
- L7: four labels under the slots: "3 (which color)", "\binom{4}{2} = 6 (its pair)", "4", "4".
- L8: `3 \times 6 \times 4 \times 4 = 288` with a green check next to row 3.

**sol1-avg** (5). Add a third column "colors × hands" to the table. L1: `1 \times 3`, `2 \times 204`, `3 \times 288`. L2: 3, 408, 864;
sum `3 + 408 + 864 = 1275`. L3: `\dfrac{1275}{495}` with `15 \times 85` over `15 \times 33` under it. L4: `= \dfrac{85}{33}`; chip C lights
green, chime at line END.

**sol2** (chapter "Solution 2: One Color at a Time", 13).
- L0: three indicator badges appear above the tray: "red?", "white?", "blue?". L1: on hand R R W B the badges show 1, 1, 1 → "3 colors";
  then on hand W W B B they show 0, 1, 1 → "2 colors" (the points add to the color count).
- L2: `E = P(\text{red}) + P(\text{white}) + P(\text{blue})`.
- L3: the 4 reds in the bag fade/cross out; "8 non-reds" label. L4: `P(\text{no red}) = \dfrac{\binom{8}{4}}{\binom{12}{4}} = \dfrac{70}{495}`.
  L5: `= \dfrac{14}{99}`.
- L6: a second row: `\dfrac{8}{12} \cdot \dfrac{7}{11} \cdot \dfrac{6}{10} \cdot \dfrac{5}{9} = \dfrac{14}{99}` (show each fraction as one
  non-red marble leaves the bag, bag count 12 → 11 → 10 → 9 under the denominators).
- L7: `P(\text{red shows}) = 1 - \dfrac{14}{99} = \dfrac{85}{99}`. L8: the same `\dfrac{85}{99}` tag over the white and blue badges.
- L9: `3 \times \dfrac{85}{99} = \dfrac{85}{33}` green ("same answer" check, C chip pulses).
- L10: "linked" note: with no red, the hand is 4 of the 8 whites/blues, so a white almost surely shows (`\dfrac{69}{70}`, small grey
  note; optional). L11: pill "adding chances works even when linked".
- L12: pill "expected count → one item at a time".

**traps** (chapter "Common traps", 9). Red-bordered cards, one per choice. Right side: a "missing-color chance" ladder that fills in:
each choice = `3 \times (1 - \text{miss chance})`:
- A (L0–L2): `\dfrac{65}{27} = 3\left(1 - \left(\dfrac{2}{3}\right)^4\right)`; L0 shows a marble going back into a bag drawn with a "put back"
  arrow (clearly labelled "if put back", crossed by L2). L1: `\left(\dfrac{2}{3}\right)^4 = \dfrac{16}{81}`. L2: compare
  `\dfrac{14}{99} < \dfrac{16}{81}`: "without putting back, a color goes missing less often".
- B (L3–L5): `\dfrac{5}{2}` on a number line 1–3, exactly halfway between 2 and 3. L5: bars 288 (3 colors) vs 204 (2 colors) from the
  sol1 table: 3 colors wins.
- D (L6): `\dfrac{8}{3} = 3\left(1 - \dfrac{1}{9}\right)`. E (L7): `\dfrac{11}{4} = 3\left(1 - \dfrac{1}{12}\right)`.
  L8: `\dfrac{1}{12} < \dfrac{1}{9} < \dfrac{14}{99}`, D and E crossed "too big".

**variant** (chapter "Your turn: a variant", 2): new card "3 red, 3 white, 3 blue. Draw 3 without replacement. Expected # of different
colors?" with a smaller bag of 9 marbles. **try2** pause `hold: 5`, `<Countdown seconds={5}>`.

**variant-answer** (4): L0: the 3 reds fade, "6 non-reds". L1: `\dfrac{\binom{6}{3}}{\binom{9}{3}} = \dfrac{20}{84} = \dfrac{5}{21}`.
L2: `1 - \dfrac{5}{21} = \dfrac{16}{21}`. L3: `3 \times \dfrac{16}{21} = \dfrac{16}{7}` green, chime at line END.

**recap** (chapter "Recap", 3): L0: `E[\text{count}] = \text{sum of the yes-chances}` with the three badges. L1: `P(\text{yes}) = 1 - P(\text{no})`.
L2: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook 96 px: "All Three Show?" ("Three" in purple `#7b61ff`). Figure: the bag with its 12 marbles (4 of each color)
on the left, an arrow to a big 4-slot tray on the right holding R, W, W and a 4th slot with a big "?". No 85/33, no choices, no captions.
Hook shares no word with the title.
