# Builder brief: 2026-12-25-longest-piece-six-of-ten

Question `amc_practice_amc10_counting_template:c1-969` (AMC 10, level 4).
Prompt: A stick of length \(10\) is cut at two points chosen independently and uniformly at random along it, making three pieces. What is the probability that the longest piece is at least \(6\) long?
Choices A 4/25, B 8/25, C 9/25, **D 12/25** (correct), E 16/25.
Core trick: check each piece on its own (4/25 each), then add, because two pieces can't both be 6 or more.
Variant: stick of 12, probability that every piece is shorter than 8 → 1 − 3 × 1/9 = **2/3**.
`verify.py` asserts every number below (exact area count + seeded simulation).
Duplicate check: not a duplicate. Nearest: `2026-12-22-stick-nine-tiny-piece` (shortest < 1 AND longest < 5) uses "three corners don't overlap" as one
substep on a triangle map. Here solution 1 needs no map at all (piece by piece + the trade), and the map is the full square, not a half.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. Replace the `CHAPTERS` line in meta.json with the lines from tts.py.
Hook pattern: **trap-first** (as assigned). Line numbers (L0…) are 0-based within a scene.
`narration.json` has `caption_digits` plus a `captions` map keyed by line text: if TTS forces a reword, change the key too.

## Packaging
Title "2 Random Cuts: Is a Piece of 6 Left? | AMC 10 Probability" (57 chars). Thumb hook **"Long Enough?"** ("Enough?" in red `#ef4343`; never put 8/25 on the thumb, it rules the trap out).
Pairs considered (title hook / thumb hook):
1. "2 Random Cuts: Is a Piece of 6 Left?" / "Long Enough?" (chosen)
2. "Can a Stick of 10 Keep a Piece of 6?" / "Not 8/25!"
3. "Two Random Cuts, One Long Piece" / "Think It's 8/25?"
4. "Cut a Stick Twice: How Long Is the Longest?" / "6 or More?"
5. "Which Piece Did You Forget?" / "8/25? Nope"
1 beats 2: "random cuts" are the search words and they come first in the mobile feed.
**Thumb** (`ThumbFrame`, chip "AMC 10 Practice"): figure = Stick S cut at 2.5 and 7 (pieces 2.5, 4.5, 3), pieces pulled apart by 40 px gaps, scissors above
each gap, label "10" on a bracket under the whole stick. No lengths on the pieces, no map, no 12/25, no choice row.

## Global rules
- Never show 12/25, "3 × 4/25", 48 or a ✓ on choice D before sol1-answer L1 (chime at the END of that line). The neutral choice row is the only exception.
  Never show the variant's 2/3 before variant-sol L5 (chime at the END). No counters that pass through values.
- Before sol1-middle L0, never point at the middle piece as the forgotten one (intro shows only a "?").
- Piece colors everywhere: left purple `#7b61ff`, middle orange `#f59e0b`, right blue `#3b82f6`. Win tag green `#21c45d`, lose / wrong red `#ef4343`.
- Cuts are fixed marks that pop in. Never slide a cut across a win/lose border.
- Math ≥ 48 px with `\dfrac`; stage above y ≈ 860; rows end before x ≈ 1880; every spoken number is on screen on its line.

## Figures
**Stick S** (length 10): screen x = 260 + 140p for position p, from 260 to 1660, bar height 70, y ≈ 420. Ticks at whole numbers, labels 0, 4, 6, 10
under the stick ≥ 48 px (all of 0–10 is too crowded). Mark 4 = x 820, mark 6 = x 1100. The two end zones (0–4 and 6–10) are EQUAL; the gap 4–6 is half as wide.
**Stick T** (variant, length 12): x = 260 + (1400/12)p. Mark 4 = x 727, mark 8 = x 1193. Zones 0–4 and 8–12, each one third of the stick.
**Map M** (sol 2): cut 1 across, cut 2 UP. X = 200 + 60a, Y = 780 − 60b (square X 200–800, Y 180–780). Axis labels 0, 4, 6, 10, "first cut", "second cut".
Light unit grid (10 × 10). Regions, all exact, in map coordinates:
- left piece: square (6,6)–(10,10), top right, purple. Right piece: square (0,0)–(4,4), bottom left, blue.
- middle piece: triangle (0,6), (0,10), (4,10), top left; twin (6,0), (10,0), (10,4), bottom right; both orange.
Squares and triangles don't touch each other. Equations sit in a right panel, x ≥ 900.

## Scenes
**intro** (L0–L1): Stick S from frame 0, unlabelled zones, two scissors. L0 "8/25" lands big with the word "tempting". L1 it gets a red ✗ and a "?" pops up beside the stick.

**question**: full question card + choice row up from the scene's first frame (must be readable by ~8 s), small Stick S under it. L1 underline "length 10",
two cut marks (2.5 and 7), "three pieces". L2 underline "independently and uniformly at random". L3 underline "longest piece is at least 6".

**asked**: L0 Stick S cut at 2 and 9, pieces labelled 2, 7, 1; the 7 ringed, `7 ≥ 6` ✓, tag "wins". L1 second stick below, cut at 3 and 7, labels 3, 4, 3;
`4 < 6` ✗, tag "loses".

**try1**: PauseCard, question and choices visible, `Countdown seconds={5}`.

**sol1-ends**:
- L0 Stick S, bracket "left piece". L1 purple bar over 0–6 with "no cut here". L2 shade 6–10 green, "4 units"; drop cuts at 7 and 9 there, left piece = 7.
- L3 `\dfrac{4}{10}` beside each cut. L4 `\dfrac{4}{10} × \dfrac{4}{10} = \dfrac{16}{100}`. L5 `\dfrac{16}{100} = \dfrac{4}{25}` with ÷4 arrows; badge "left 4/25" stays.
- L6 mirror the picture: blue bar over 4–10, shade 0–4, cuts at 1 and 3; badge "right 4/25".

**sol1-middle**:
- L0 middle bracket in orange, a third badge "middle ?". Stick cut at 1 and 8 (pieces 1, 7, 2), row "left + right ≤ 4" (1 + 2 = 3).
- L1 shade both end zones, one cut in each. L2 two mini sticks: "cut 1 left, cut 2 right" and "cut 2 left, cut 1 right", each `4/25`; sum `4/25 + 4/25 = 8/25`.
- L3 stick cut at 3 and 7: pieces 3, 4, 3, red "middle only 4". The 8/25 row gets "not all of these win".

**sol1-trade**: a two-row slider panel, "left end" and "right end", each a 0–4 track (100 px per unit).
- L0 title "left + right ≤ 4 ?" and the word "trade". L1 track labels 0 and 4; formula card "length → 4 − length".
- L2 left column: ends 1 and 2, `1 + 2 = 3` green "wins". Arrow "trade". Right column: ends 3 and 2, `3 + 2 = 5` red "loses" (`4−1 = 3`, `4−2 = 2` shown small).
  Draw each trade as the track flipping end to end (rotate about its centre), the dot riding along; don't slide the dot.
- L3 `3 + 5 = 8`; then "below 4 ↔ above 4". L4 the two columns get equal-size boxes, "equally likely". L5 note "exactly 4: probability 0"; bar split 1/2 | 1/2.
- L6 `\dfrac12 × \dfrac{8}{25} = \dfrac{4}{25}`; the third badge becomes "middle 4/25". All three badges line up.

**sol1-answer**: L0 two 6-long bars end to end over Stick S, sticking out past 10: `6 + 6 = 12 > 10`. L1 `3 × \dfrac{4}{25} = \dfrac{12}{25}`, Answer badge "D) 12/25", chime at the end.

**sol2-map**: L0 Map M draws: first cut across, second cut up. L1 a few dots (e.g. (2,9), (7,3), (3,7)); one dot links to a small stick cut at 2 and 9. "area = 10 × 10 = 100".
L2 purple square, `4 × 4 = 16`. L3 blue square, `4 × 4 = 16`.

**sol2-corners**: L0 pulse the top left corner, "at least 6 apart". L1 on the line a = 0, thick segment from (0,6) to (0,10), labels 6 and 10.
L2 on a = 4, a single dot at (4,10); then fill the triangle. L3 `\dfrac12 × 4 × 4 = 8`; then the twin triangle, `8`. L4 `8 + 8 = 16`; panel left 16, right 16, middle 16.
L5 `16 + 16 + 16 = 48`, `\dfrac{48}{100} = \dfrac{12}{25}` ✓. L6 card "Map: see that nothing overlaps", all regions pulse once.

**traps** (choice row on top, current one lit, sums in red):
- L0 A: one badge `4/25`, two hollow badges. L1 B: `4/25 + 4/25 = 8/25`, middle badge hollow with "forgot me!".
- L2 C: `\dfrac{6}{10} × \dfrac{6}{10} = \dfrac{9}{25}`; stick with the long piece 0–6 covered, zone 6–10 = "4 units, not 6".
- L3 E: both end zones shaded, `\dfrac{8}{10} × \dfrac{8}{10} = \dfrac{16}{25}`. L4 "4 + 4 = 8 of 10 units"; cuts at 3 and 7, pieces 3, 4, 3, red "loses".

**variant**: Stick T with label 12; card "Every piece shorter than 8: probability?". L1 stress "EVERY" and `< 8`. No choices.
**try2**: PauseCard with the variant card, `Countdown seconds={5}`.
**variant-sol**: L0 flip card "every piece < 8" ↔ "some piece ≥ 8". L1 Stick T, bar over 0–8, shade 8–12, `\dfrac{4}{12} = \dfrac13`. L2 `\dfrac13 × \dfrac13 = \dfrac19`.
L3 three badges 1/9; `8 + 8 = 16 > 12`. L4 `3 × \dfrac19 = \dfrac13`. L5 `1 − \dfrac13 = \dfrac23`, Answer badge "2/3", chime at the end.

**recap**: L0 stick with three colored pieces, a check mark on each in turn, the middle last. L1 "more than half → only one can be long", then "add the three chances"
(no new numbers). L2 `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.
