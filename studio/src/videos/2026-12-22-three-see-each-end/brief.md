# Builder brief: 2026-12-22-three-see-each-end

Question `amc_practice_amc10_mock_test_template:c2-151` (AMC 10, level 5). Answer **C = 17/168** (510 of 5040 orders).
Variant: 6 people, exactly 2 see each end → **5/36** (100 of 720). `verify.py` brute-forces everything below.
Hook pattern: which is bigger / guess first ("more than one in ten, or less?"; 17/168 vs 17/170, a hair MORE).
Sign-off: `<SignOff text="Keep exploring!" />` on the last recap line. 60 lines.
Related (not a duplicate): `2026-12-21-three-records-of-seven` is the one-sided version (29/90 = trap E here); its "records" are this video's "left-end viewers". This one's idea is the split at the tallest.

Packaging: title "7 in a Row: Exactly 3 See Each End | AMC 10 Probability"; **thumb hook "Over 1 in 10?"** (no shared word with the title).
Pairs considered: (1) "Who Sees Both Ends of the Row?" / "3 Each Side?"; (2) chosen; (3) "Split the Row at the Tallest" / "7 Heights, 2 Ends" (gives the method away);
(4) "Seven Heights, Two Ends, One Trap" / "Over 1 in 10?" (adjective-ish, no puzzle); (5) "Is It 29/90 Squared? No!" / "Two Ends, One Row" (leads with a trap only a solver knows).
(2) beat (1): numbers from the problem + the exact condition, and the thumb's guess question is a different promise-angle in different words.

## Global visual language
- People = vertical bars (rounded rects) of distinct heights standing on one floor line, each labelled with its height rank 1..7 (7 = tallest) at ≥ 48 px under the bar. 
  Main row: 7 bars, slot centres x = 300, 480, 660, 840, 1020, 1200, 1380 (floor y = 720, bar width 110, height = 90 + 60·rank px, so rank 7 = 510 px → top y = 210). Right panel x ≥ 1480 for counts/maths.
- Left-end viewer = green-ish left arrow badge "◀ sees" above the bar (primary #0cc281); right-end viewer = purple "sees ▶" badge (#7b61ff). A blocked view = a faint dashed sight line from the person's head toward the end that stops at the taller bar (red #ef4343 tick at the stop).
- Example order for the intro/question (exactly 3 and 3, verified): **3 1 5 7 2 6 4** → left viewers 3, 5, 7; right viewers 7, 6, 4. Use this one row; it does NOT show the answer.
- "Spot" = position 1..7 counted from the left; draw spot numbers small (≥ 48 px, grey) above the floor when spots are discussed.
- Never show 17/168, 510, or "more than 1 in 10" verdict before sol1-sum line 6 (the "Divide top and bottom by thirty" line). Never show 5/36 before variant-answer line 4.

## Scenes
**intro** (figure from frame 0): the example row 3 1 5 7 2 6 4 with ◀ badges on 3,5,7 and ▶ badges on 7,6,4. L1: big question "> 1/10 or < 1/10 ?" pill on the right (two pills "MORE" / "LESS", neither highlighted). L2: pills pulse; caption.
**question**: question card (text) on top half with the row shrunk below (keep stage above y ≈ 860). L2: sight lines to the left from 3, 1, 5, 7 (1 blocked by 3). L3: same to the right. L4: highlight the two end people (3 and 4) "always sees". L5: goal row "exactly 3 ◀ and exactly 3 ▶". L6–L9: choice chips A–E as `<Tex>` (\dfrac), each lit on its line: A 1/252, B 31/5040 (L6), C 17/168 (L7), D 841/8100 (L8), E 29/90 (L9). L10 "Hi, I'm Vantee." no new visual.
**asked**: L1 animate one sight line being blocked by a taller bar (red tick). L2: "7! = 7·6·5·4·3·2·1 = 5040 orders" row + target "3 ◀ and 3 ▶".
**try1**: pause card, `Countdown seconds={5}`, question + choices visible.

**sol1-tallest** (chapter): row again, bar 7 highlighted gold.
- L1: from 7, both sight lines run to both ends unblocked; both badges on 7.
- L2: a person left of 7 (e.g. 5) tries to look right: sight line stops at 7 (red tick).
- L3: shade the left part (spots left of 7) light green "◀ viewers live here", the right part light purple "▶ viewers live here".
- L4: equation chips: "3 ◀ = 7 + 2 more on the left", "3 ▶ = 7 + 2 more on the right".
- L5: 7 turns into a wall icon / thick divider; the two sides separate slightly.
**sol1-small**: right panel title "exactly 2 ◀ viewers in a small group". Use small bar groups (ranks inside the group 1..m).
- L2: two bars "1 2" (short then tall), ✓ "1 order"; show "2 1" crossed (only 1 viewer).
- L3–L4: list all 6 orders of 1,2,3; tick 132, 213, 231 as each is said (badges on their viewers), dim 123 (3 viewers), 312, 321 (1 viewer). Count "3".
- L5: four bars, bar 4 highlighted. L6: bar 4 gets a badge; bracket over the people in front: "their tallest first".
- L7: 4 in spot 2: _ 4 _ _ → "3 × 1 × 2 = 6". L8: 4 in spot 3: _ _ 4 _ → "3 × 1 × 1 = 3" (pick 2 of 3 = 3, taller first). L9: 4 in spot 4: _ _ _ 4 → "1 × 2 = 2" (their tallest first, then 2 orders).
- L10: "6 + 3 + 2 = 11". Leave a small table on screen for later: size 2 → 1, size 3 → 3, size 4 → 11.
**sol1-sum**: big row of 7 spot slots, tallest placed by a step (spot to spot, no tween through slots).
- L1: spots 1, 2, 6, 7 get a red ✗ ("a side with 0 or 1 people"); spots 3, 4, 5 stay.
- L2: tallest in spot 3: row "C(6,2) × 1 × 11 = 15 × 1 × 11 = 165" (left 2 people → 1, right 4 people → 11, taken from the small table).
- L3: spot 4: "C(6,3) × 3 × 3 = 20 × 9 = 180". L4: spot 5: "15 × 11 × 1 = 165" (mirror arrow).
- L5: "165 + 180 + 165 = 510", then "510 / 5040".
- L6: "\dfrac{510}{5040} = \dfrac{17}{168}" (÷30 noted), choice C chip lights green, chime at line END. 
**sol2** (chapter): seven spots each labelled "1/7" on L1. L2: a left group of 3 shuffles names (different people, same order pattern): "only the order matters".
- L3: "2 on left: 1/2". L4: "3 on left: 3/6 = 1/2" (reuse the list). L5: "4 on left: 11/24". Keep these three as a small table.
**sol2-sum**: L1 "spot 3: 1/2 × 11/24 = 11/48". L2 "spot 4: 1/2 × 1/2 = 12/48" (show 1/4 = 12/48). L3 "spot 5: 11/24 × 1/2 = 11/48".
- L4: "11/48 + 12/48 + 11/48 = 34/48", "× 1/7 = 17/168" (chime at END).
- L5: compare "1/10 = 17/170" vs "17/168": same top, smaller bottom → bigger; MORE pill from the intro lights green.
- L6: side note "big groups → small fractions".
**traps** (chapter): one red trap card per line, sum on the card:
- E: "29/90 = 1624/5040: left end only" (✗ right end missing).
- D: "(29/90)² = 841/8100": both ends share bar 7, so not independent (draw both badges pointing at the same bar 7).
- B: "(1·11 + 3·3 + 11·1)/5040 = 31/5040" with the missing "C(6,i)" choose-the-left-group factors shown faded in red.
- A: "3 extra per side: tallest in spot 4, left side rising, right side falling: 20 orders → 20/5040 = 1/252".
**variant** (chapter): card "6 people, exactly 2 ◀ and exactly 2 ▶" with six unlabelled bars in a neutral order and NO badges (don't show a solved example).
**try2**: pause card, `Countdown seconds={5}`.
**variant-answer**: L1: split at tallest; each side "1 more viewer = its tallest stands first". L2: "group of size m: chance 1/m". 
- L3: table by spot of the tallest: spot 2: 1 × 1/4 = 1/4; spot 3: 1/2 × 1/3 = 1/6; spot 4: 1/3 × 1/2 = 1/6; spot 5: 1/4 × 1 = 1/4 (spots 1 and 6 ✗).
- L4: "1/4 + 1/6 + 1/6 + 1/4 = 5/6", "× 1/6 = 5/36" (chime at END).
**recap** (chapter): the row with bar 7 as the wall, left and right halves shaded; key sentence card "Split the row at the tallest: each side gets its own small job". L2: SignOff "Keep exploring!".

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook at 96 px: **"Over 1 in 10?"** ("1 in 10" may be red). Figure: the 7-bar row 3 1 5 7 2 6 4 big, ◀ badges on 3, 5, 7 and ▶ on 7, 6, 4, with eye/sight lines. No fraction, no answer, no choices.
