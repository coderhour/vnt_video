# Builder brief: 2026-12-25-no-old-neighbors

Question `amc_practice_amc10_counting_template:c1-149` (AMC 10, level 4, no figure in the bank). On-screen text, exact:
"Six friends sit around a round table. They all stand up and sit down again at the same table so that no two people who were neighbors before
are neighbors now. Two seatings are the same if one is a rotation of the other. How many new seatings are possible?"
Choices A 2, B 3, C 6, D 8, E 12. Answer **C, 6**. Variant: five friends → **2**.
Core trick: look at who CAN sit together (a map of two triangles + three bridges), count the loops (3), then two directions each.
`verify.py` (brute force of all orders, both solutions, traps, variant) passes. 59 narration lines (don't add any).
Hook pattern: **trap-first** (choice B). Sign-off: `<SignOff text="Keep exploring!" />`. Line numbers start at 0 within each scene (as in `at(scene, i)`).
Near relatives, not duplicates: `2026-11-15-no-neighbor-digits` (a row, digits), `2026-12-01-reseat-not-next-door` (chairs, not neighbors),
`2026-12-24-nobody-gets-a-neighbor` (pairings).

## Packaging
Title + thumb-hook pairs considered:
1. **"6 Friends Swap Seats: No Old Neighbors | AMC 10 Counting" + "Think It's 3?"** (chosen, 56 chars)
2. "Round Table, No Old Neighbors Allowed | AMC 10 Counting" + "Who Sits Where?"
3. "New Neighbors for Everyone! | AMC 10 Circular Permutations" + "3? Look Again!"
4. "Reseat Six Friends: How Many Ways? | AMC 10 Counting" + "Not Next To Me!"
5. "Can Six Friends All Get New Neighbors? | AMC 10 Counting" + "Only 3 Ways?"
Pair 1 beats pair 2 because the title tells the whole puzzle in 38 characters and the thumb names a real wrong choice.

**Thumb** (`ThumbFrame`): chip "AMC 10 Practice", hook lines "Think" / "It's 3?" (the second line in error red). Figure: round table in the OLD order 1–6 with a red ✗ on
each of the six gaps between neighbors. No new seating, no map, no 6-count: the friend number 6 is a label in the figure, so draw all six discs alike.

## Figures (screen px, y down)
**Table:** centre (600, 450), table disc radius 150 (warm light fill), friends = discs radius 52, number ≥ 52 px, at radius 270. Chairs, clockwise:
top (600, 180), upper right (834, 315), lower right (834, 585), bottom (600, 720), lower left (366, 585), upper left (366, 315).
An empty chair is a dashed grey ring. Right panel x = 1000–1850 for cards and rows.
**Friend colours, whole video:** 1, 3, 5 green `#0cc281`; 2, 4, 6 violet `#7b61ff`; friend 1 has a dark outline so the eye finds it.
**Old order:** 1 top, then 2, 3, 4, 5, 6 clockwise. The new seatings, clockwise from the top (checked in verify.py):

| case | beside friend 1 | clockwise from the top | flipped | bridge skipped |
|---|---|---|---|---|
| 1 | 3 and 4 | 1 3 5 2 6 4 | 1 4 6 2 5 3 | 3–6 |
| 2 | 3 and 5 | 1 3 6 4 2 5 | 1 5 2 4 6 3 | 1–4 |
| 3 | 4 and 5 | 1 4 2 6 3 5 | 1 5 3 6 2 4 | 2–5 |

So the FIRST friend named in each case sits upper right and the second upper left.
**Friend map:** same centre and radius as the table, no table disc. Start: the old order on the hexagon; 9 lines = 1-3, 3-5, 5-1 (green), 2-4, 4-6, 6-2 (violet),
1-4, 3-6, 2-5 (amber bridges). Then friends 2, 4, 6 turn by 180° about the centre while their radius shrinks from 270 to 115, lines attached. (Turn them; do NOT slide them
straight across, or all three meet at the centre.) End: 1 (600, 180), 3 (834, 585), 5 (366, 585) outside; 4 (600, 335), 6 (700, 508), 2 (500, 508) inside.
No lines cross at the end; bridges are the short lines 1–4, 3–6, 5–2. Use radius-44 discs on the map; inner numbers still ≥ 48 px. Scale the whole map up a little if it feels tight.
**Star (variant):** five friends at radius 270, clockwise from the top 1–5: (600, 180), (857, 367), (759, 668), (441, 668), (343, 367). Lines 1-3, 3-5, 5-2, 2-4, 4-1.

## Global rules
- 6 as a COUNT, or any highlight on choice C, not before sol1-answer line 0 (badge + chime at the END of that line). Friend 6's label is fine, always inside a disc.
- No case count "3" before sol1-fix line 3; no "×2" before sol1-answer. The intro's "3" is struck out in red.
- The map does not appear before sol2-map line 0; never show the word "prism".
- Variant: count 2, its star and any seating of five not before variant-answer. The star map not before line 3.
- An old-neighbor clash is always a red ✗ on the gap between two chairs, never on a person. Never leave a finished table on screen with two old neighbors touching.
- Friends hop chair to chair along a small arc; in try-outs only one friend moves at a time.
- Chip "same two neighbors, other direction" (not "different neighbors") whenever a flip is shown.
- Stage above y ≈ 860. Maths ≥ 48 px.

## Scenes
1. **intro** (2 lines, ≤ 8 s). Frame 0: table in the old order. Line 0: red ✗ pops on all six gaps. Line 1: big "3" at right, struck out in red on "wrong".
2. **question** (4 lines). Full question card and choice row from line 0; small old-order table on the right. Line 0: friends stand (discs lift off the chairs) and stay
   lifted. Line 1: highlight "no two people who were neighbors before are neighbors now". Line 2: highlight the rotation sentence. Line 3: choices pulse in order.
3. **asked** (4 lines). Line 0: name line. Line 1: numbers 1 to 6 appear clockwise. Line 2: the gaps 1–2 and 1–6 glow, then get a red ✗. Line 3: the whole ring turns one
   chair and turns back, chip "turned = same seating".
4. **try1** pause, hold 5, `<Countdown seconds={5}>`, question and choices visible.
5. **sol1-fix** (4 lines). Line 0: friend 1 hops to the top chair with a pin icon; the other chairs empty, the other friends wait in a row on the right. Line 1: 2 and 6 fade with ✗;
   3, 4, 5 light up. Line 2: both chairs beside friend 1 pulse. Line 3: three case cards "3 & 4", "3 & 5", "4 & 5".
6. **sol1-a** (5 lines). Line 0: 3 to upper right, 4 to upper left; 2, 5, 6 wait. Line 1: the three empty chairs glow as one arc; link 5–6 with a red ✗; 2 hops to the bottom chair.
   Line 2: link 4–5 with a red ✗; 5 to lower right, 6 to lower left. Line 3: a tracer runs clockwise and lights each friend on its number; every gap gets a green tick.
   Line 4: "1 way" on case card 1.
7. **sol1-b** (3 lines). Line 0: 3 upper right, 5 upper left. Line 1: links 3–4 and 4–5 with ✗; 4 to the bottom. Line 2: link 2–3 with ✗; 2 to lower left, 6 to lower right;
   six ticks; "1 way" on card 2.
8. **sol1-c** (3 lines). Line 0: 4 upper right, 5 upper left. Line 1: link 2–3 with ✗; 6 to the bottom. Line 2: link 3–4 with ✗; 3 to lower left, 2 to lower right; six ticks;
   "1 way" on card 3.
9. **sol1-flip** (4 lines). Line 0: grey "3?" beside the three cards, then case 1's table returns. Line 1: 3 and 4 trade chairs, then 5 and 6 trade; 1 and 2 stay. A faint copy of the
   first table stays at right. Line 2: six green ticks; chip "same two neighbors, other direction". Line 3: both tables side by side (radius about 170), friend 1 on top of each,
   curved arrows in opposite directions running through the same order 1, 3, 5, 2, 6, 4.
10. **sol1-answer** (1 line, hold 1.5). The three cards, each splitting into two mini tables (table rows above + flips); `3 × 2 = 6`; badge "C  6", chime.
11. **sol2-map** (5 lines). Line 0: old order on the hexagon, no table; one sample line draws. Line 1: 1–3, 1–4, 1–5 draw on their numbers, then the other six. Line 2: the spin.
    Line 3: green triangle, violet triangle, then the three amber bridges glow on their words. Line 4: a token walks ONE full loop, 1-3-5-2-6-4-1, and stops at 1.
12. **sol2-bridges** (6 lines, hold 1.5). Line 0: token crosses in over 5–2 and home over 4–1; side counter "crossings: 2". Line 1: chip "0 ✗  1 ✗  2 ✓  3 ✗". Line 2: bridge 1–4 fades to
    dashed grey; on the outside triangle the path comes in at 5, goes to 1 (the corner with no bridge), then leaves at 3. Line 3: inside, in at 6, then 4, then out at 2: the loop
    1-3-6-4-2-5 closes, label "1 loop". Line 4: three small maps, one skipped bridge each (1–4, 3–6, 2–5) with their loops; arrows both ways; `3 × 2 = 6`, soft chime.
    Line 5: tip card "Can't sit together? Map who CAN."
13. **traps** (5 lines), one red card at a time. Line 0: B, `3 loops × 1`, then `3 × 2 = 6`. Line 1: A, one mini map with two arrows, `1 × 2 = 2`, the other two loops greyed in.
    Line 2: D, each bridge with a use / skip switch, `2 × 2 × 2 = 8`. Line 3: the switches on "skip exactly one" ✓; 3 used, 1 used, 0 used ✗. Line 4: E, `6 × 2 = 12` struck out,
    chip "both directions already in".
14. **variant** (3 lines). Table with five friends in the old order; full variant card in text. Line 1: red ✗ on the five gaps. Line 2: highlight "rotations are the same".
15. **try2** pause, hold 5, `<Countdown seconds={5}>`, variant card visible.
16. **variant-answer** (5 lines, hold 1.5). Five chairs at the star's coordinates. Line 0: 1 on top; 2 and 5 with ✗; 3 to the right of the top, 4 to the left. Line 1: link 2–3 with ✗;
    2 to lower left, 5 to lower right. Line 2: gap 5–2 gets a green tick (clockwise 1 3 5 2 4). Line 3: friends go back to the old order and the lines draw a five-pointed star.
    Line 4: arrows both ways round the star, `1 × 2 = 2`, badge, chime.
17. **recap** (3 lines). Line 0: red "can't" links turn into the green map. Line 1: one loop, two arrows, chip "1 loop = 2 seatings". Line 2: SignOff `start={at(scene, 2, 0.1)}`.
