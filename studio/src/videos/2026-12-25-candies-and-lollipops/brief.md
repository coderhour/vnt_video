# Builder brief: 2026-12-25-candies-and-lollipops

Question `amc_practice_amc10_counting_template:c5-133` (AMC 10, level 4, no figure in the bank). On-screen text, exact:
"Six identical candies and three identical lollipops are given to three different kids so that every kid gets at least one item. In how many ways can this be done?"
Choices A 10, B 193, C 196, D 199, E 280. Answer **D, 199**. Variant: 5 candies, 2 lollipops → **75**.
Core trick: count all shares of two item types (28 × 10), subtract the ones where a kid gets nothing, add back the ones removed twice.
`verify.py` (brute force of both solutions, traps, variant, the circle-map coordinates) passes. 55 narration lines.
Hook pattern: **trap-first** (choice C, 196). Sign-off: `<SignOff text="Keep exploring!" />`. Line numbers (L0…) start at 0 within each scene, as in `at(scene, i)`.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. In meta.json replace the line `CHAPTERS` with the chapter lines from tts.py.
Near relatives, not duplicates: `2026-12-14-candy-empty-pile` (one item type, asks for at least one empty; its dot triangle can be reused),
`2026-12-14-apples-oranges-split` (exactly 4 pieces each), `2026-12-22-candies-empty-hands` (expected value).

## Packaging
Title + thumb-hook pairs considered:
1. **"6 Candies, 3 Lollipops, 0 Empty Hands | AMC 10 Counting" + "Think It's 196?"** (chosen, 55 chars)
2. "Share 6 Candies and 3 Lollipops, 3 Kids | AMC 10 Counting" + "Nobody Left Out!" (runner-up)
3. "3 Kids, 9 Treats: Not 196 Ways! | AMC 10 Counting" + "Nobody Left Out!"
4. "Two Kinds of Candy, Three Kids | AMC 10 Inclusion-Exclusion" + "196? Not Quite!"
5. "Every Kid Gets a Treat: How Many Ways? | AMC 10 Counting" + "6 + 3 = ?"
Pair 1 beats pair 2 because its title states the rule as well as the numbers, and the thumb names the real trap.
**Thumb** (`ThumbFrame`): chip "AMC 10 Practice", hook lines "Think" / "It's 196?" (second line error red). Figure on the right: three kid discs in a row, all alike
in size, no names; above them a loose pile of exactly 6 candies and 3 lollipops; dashed empty hands under each kid. No answer, no choices.

## Shared pieces
- **Kids** = discs with a simple smile, always in the order Mia, Leo, Sam, left to right: Mia green `#0cc281`, Leo violet `#7b61ff`, Sam blue `#2f8fe0`. Name label ≥ 40 px under the disc.
- **Candy** = pink `#f06ba8` wrapped-candy shape, about 44 px. **Lollipop** = amber `#f59e0b` disc on a stick, about 44 px wide. All candies identical, all lollipops identical, never numbered.
- **Kids' table layout:** kids at (520, 620), (960, 620), (1400, 620), disc radius 70; each has a hand tray above, centred at y = 470, 340 wide (up to 9 items in two rows); the pile sits at y ≈ 200.
- **Split triangle** (sol1-all): row m = Mia's candies (0 at the top to 6 at the bottom), left-aligned, dot l = Leo's candies (0 … 6 − m), Sam gets the rest. Dot (m, l) at
  x = 330 + 85·l, y = 170 + 95·m (last row y = 740), radius 24. Row labels "Mia 0" … "Mia 6" at x = 170; row counts 7, 6, 5, 4, 3, 2, 1 at x = 960. Equations at x = 1080–1860.
- **Circle map** (sol1-remove, sol1-twice): three "gets nothing" circles, radius 230, Mia (790, 330), Leo (1130, 330), Sam (960, 610), soft fills in the kids' colours, labels
  "Mia: nothing", "Leo: nothing", "Sam: nothing" OUTSIDE the circles (x ≤ 540 for Mia, x ≥ 1370 for Leo, right of Sam's circle at about (1300, 760)). Overlap spots (checked in verify.py):
  Mia∩Leo only (960, 285) = "Sam gets all"; Mia∩Sam only (865, 476) = "Leo gets all"; Leo∩Sam only (1055, 476) = "Mia gets all"; all three (960, 415) = impossible.
  One dot (radius 18) per overlap spot, in the colour of the kid who gets everything. Equations run down the far right (x = 1400–1860, y = 380–700) or far left (x = 60–520, y = 450–760).

## Global rules
- 199, or any highlight on choice D, not before sol1-answer L0 (badge + chime at the END of the line). The plain choices row is fine.
- Before sol1-twice, never hint that 196 needs +3 (the intro strikes 196 out in red, with no number beside it). In sol1-remove draw the circle map WITHOUT dots in the overlaps.
- Never print "28" inside a circle as if it were only the non-overlap part: tag it on the circle's outside label ("Mia: nothing, 28 ways").
- The two 28s are different things: candy splits (7 + 6 + … + 1) and Mia's bad ways (7 × 4). Never morph one into the other.
- Variant: 21, 6, 126, 18, 54, 72, 75 not before their lines in variant-answer.
- On-screen word for a way that breaks the rule = "bad way". Don't put C(8, 2) or "stars and bars" on screen, since the voice never explains them.
- Item counts must always be exact: 6 candies and 3 lollipops on screen in every full share (variant 5 and 2).
- Stage above y ≈ 860. Maths ≥ 48 px.

## Scenes
1. **intro** (≤ 8 s). Frame 0: kids' table layout, pile of 6 candies and 3 lollipops, empty trays. L0: pile pulses candies, lollipops, kids in turn. L1: big "196" at the upper right, struck out in red on "wrong".
2. **question** (3 lines). Full question card + choices row from L0, small pile and kids below. L0: Mark "Six identical candies", "three identical lollipops", "three different kids" as read. L1: Mark
   "every kid gets at least one item". L2: Mark "In how many ways", choices pulse once.
3. **asked** (4 lines). Kids' table. L0: name line, no wordmark. L1: names appear under the discs on their words; two candies swap places in the pile, tag "same". L2: items fly to the trays:
   Mia 4 candies; Leo 2 candies + 1 lollipop; Sam 0 candies + 2 lollipops (the pile ends empty). L3: green ticks on all three; then a small side card with an empty tray and a red ✗.
4. **try1** pause, `<Countdown seconds={5}>`, question and choices visible.
5. **sol1-all** (6 lines). L0: rule text "every kid gets at least one item" goes grey, tag "later". L1: row "Mia 0" fills dot by dot; Leo's number 0 … 6 above the dots, one sample tag "Leo 2, Sam 4" on
   the third dot. L2: "7" at the row's end, then row "Mia 1" with six dots, "6". L3: remaining rows drop in; `7 + 6 + 5 + 4 + 3 + 2 + 1 = 28` with a candy icon. L4: a small amber triangle with rows 4, 3, 2, 1
   (placed at the right, spacing 55, radius 16); `4 + 3 + 2 + 1 = 10` with a lollipop icon. L5: one candy dot links to all ten lollipop dots, then `28 × 10 = 280`, tag "all ways".
6. **sol1-remove** (5 lines). Split view: left the kids with Mia's tray empty (red dashed), right the working. L1: chips "Leo's candies 0 1 2 3 4 5 6 → 7", "Leo's lollipops 0 1 2 3 → 4", tag "Sam gets the rest".
   L2: `7 × 4 = 28`, tag "bad ways: Mia gets nothing"; tiny note "(not the candy splits)". L3: circle map draws, Mia, Leo, Sam, each label with "28 ways"; `3 × 28 = 84`. L4: `280 − 84 = 196`, then an amber "wait…" pill.
7. **sol1-twice** (5 lines). Circle map; the mini kids' row appears at the far left. L0: all 9 items fly to Sam; Mia and Leo trays red dashed. L1: Sam-coloured dot lands at (960, 285); Mia's circle then Leo's
   circle pulses; tag "−1 −1". L2: tag becomes `−1 − 1 + 1 = −1`, "removed once". L3: dots land at (1055, 476) for "Mia gets all" and (865, 476) for "Leo gets all"; "+3". L4: the middle spot (960, 415) gets a red ✗, "nobody holds the candies?".
8. **sol1-answer** (1 line, hold 1.5). `280 − 84 + 3`, in-between row `196 + 3`, then `= 199`; badge "D  199", chime at line end.
9. **sol2-a** (3 lines). Kids' table; three case cards at the right with lollipop patterns "1 1 1", "2 1 0", "3 0 0" (counts blank). L0: only the lollipops move out of the pile; candies stay dimmed.
   L1: one lollipop per kid, three ticks; six candies wiggle free. L2: small copy of the split triangle, `1 × 28 = 28` on card 1.
10. **sol2-b** (4 lines). L0: Mia 2, Leo 1, Sam 0 as the sample (tag "example"). L1: "3 choices × 2 choices = 6". L2: Sam's empty tray glows red, one candy flies to it, tick; pile shows 5 candies. L3: rows 6, 5, 4, 3, 2, 1:
    `6 + 5 + 4 + 3 + 2 + 1 = 21`, then `6 × 21 = 126` on card 2.
11. **sol2-c** (3 lines). L0: Mia 3, Leo 0, Sam 0; "3 choices". L1: one candy each to Leo and Sam; pile shows 4. L2: `5 + 4 + 3 + 2 + 1 = 15`, `3 × 15 = 45` on card 3.
12. **sol2-answer** (2 lines, hold 1). L0: `28 + 126 + 45 = 199`, tick, soft chime at line end. L1: tip card "One small pile? Hand it out first." (keep the three case cards visible).
13. **traps** (5 lines), one red card at a time, order C, B, E, A. L0 C: `280 − 84 = 196`, "+3 missing". L1 B: `196 − 3 = 193` struck, then `196 + 3 = 199`. L2 E: `28 × 10 = 280`, a tray left empty.
    L3 A: "candy AND lollipop" with OR written back in green. L4 (still A): each tray gets 1 candy + 1 lollipop, 3 candies left, `4 + 3 + 2 + 1 = 10`.
14. **variant** (2 lines). Card: "Five identical candies and two identical lollipops are given to three different kids so that every kid gets at least one item. In how many ways can this be done?" with a pile of 5 + 2. No choices.
15. **try2** pause, `<Countdown seconds={5}>`, variant card visible.
16. **variant-answer** (5 lines, hold 1.5). L0: `6 + 5 + 4 + 3 + 2 + 1 = 21`. L1: `3 + 2 + 1 = 6`, `21 × 6 = 126`. L2: Mia's tray empty; chips "Leo's candies 0–5 → 6", "Leo's lollipops 0–2 → 3", `6 × 3 = 18`.
    L3: `3 × 18 = 54`, `126 − 54 = 72`. L4: small circle map with its three dots, `72 + 3 = 75`, badge, chime at line end.
17. **recap** (3 lines, hold 1.5). L0: three chips on their words: "count all", "− left-out ways", "+ removed twice"; circle map small beside them. L1: lollipops go out first, then one candy to each empty tray.
    L2: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.
