# Builder brief: 2026-12-25-ten-kids-two-taller

Question id: `amc_practice_amc10_counting_template:c5-144` (AMC 10, level 4, no figure in the bank)
Prompt: Ten kids of different heights stand in a line, one behind another. For every kid, at most \(2\) of the kids in front of them are taller than them. How many orders of the ten kids are possible?
Choices A 13122, B 19683, C 39366, D 59049, E 3628800. Answer **A, 13122** (= 2 · 3^8). Variant (6 kids, at most 3 taller in front) → **384** (= 1 · 2 · 3 · 4^3).
Core trick: insert the kids from tallest to shortest, so "at most 2 taller in front" becomes 1, 2, 3, 3, ... choices of spot.
`verify.py` (exhaustive search, both solutions, traps, variant, every line drawn, figure fit, caption lengths; `-v` prints every caption) passes. 58 lines (limit 60).
Hook pattern: **real-world setup** (assigned): a line of kids at a magic show. Sign-off `<SignOff text="Keep that pencil moving!" />`. Line numbers (L0…) start at 0 within each scene, as in `at(scene, i)`.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. In meta.json replace the line `CHAPTERS` with the chapter lines from tts.py.
Near relative, not a duplicate: `2026-12-22-taller-neighbor-row` (rule about neighbours, mountain shape). Don't publish next to each other.

## Packaging
Title + thumb-hook pairs considered:
1. **"10 Kids, One Line: Can They All See? | AMC 10 Counting" + "Who's Blocked?"** (chosen, 54 chars)
2. "At Most 2 Taller Kids in Front: How Many Lines? | AMC 10" + "Can Everyone See?" (runner-up)
3. "Line Up 10 Kids So Nobody Is Blocked | AMC 10 Counting" + "How Many Ways?"
4. "Can You Count This Lineup of 10 Kids? | AMC 10 Counting" + "Who Can See?"
5. "10 Heights, 1 Rule: How Many Orders? | AMC 10 Counting" + "Two Taller, Max!"
Pair 1 beats pair 2 because its hook reads whole in 36 characters and the thumb is a small puzzle you can solve by looking.
Searches: "AMC 10 counting problem", "arrangements by height in a line", "permutations of kids in a line".
**Thumb** (`ThumbFrame`): chip "AMC 10 Practice", hook lines "Who's" / "Blocked?" (last word error red). Figure: the FRONT sign and ten bars in the order 7 10 8 9 2 4 6 1 5 3, all one neutral colour, simple faces, NO numbers and no highlight. Exactly one kid (5, ninth spot) is blocked, so the hook has one true answer; don't mark it. No factors, no spot arrows.

## Shared pieces
- **Kid bar** = rounded bar, 110 px wide, standing on the floor y = 700, height of kid k = 440 − 34·(k − 1) px (kid 1 = 440, kid 10 = 134). Simple smile near the top, number k in white, 48 px, at the bottom of the bar (y ≈ 665). Number 1 = TALLEST, always. Neutral blue-grey; the kid being talked about violet `#7b61ff`; a blocked kid red.
- **FRONT is always on the LEFT.** Everyone faces left. A small stage with the sign "FRONT" sits at x = 60–230 in every line scene. "In front" = further left, "behind" = further right.
- **Ten-line layout:** centres x = 330 + 140·i (i = 0…9), right edge 1645. Top strip y = 90–230 for a chip or equation row, factors under the bars at y ≈ 770.
- **Build layout** (sol1, variant-answer): n kids in line at x_i = 700 + 190·(i − (n − 1)/2). The spot "behind s kids" is x = 700 + 190·(s − n/2), shown as a small arrow on the floor, label s ("0 in front", "1", "2") at y ≈ 770. For n = 4 the bars run 415…985, the spots 320…1080. The new kid waits on a dashed pad at x = 1200. Tally panel x = 1330–1860.
- Good spot = green arrow with ✓, blocked spot = red arrow with ✗.
- **Demo build** (checked): 1 → 2 1 → 2 1 3 → 2 4 1 3 → 2 4 5 1 3 → … → **7 10 8 9 2 4 6 5 1 3**. Kids 6–10 stand behind 2, 0, 1, 2, 1 kids. Solution 2 ends in this same line on purpose.

## Global rules
- 13122 as a result, or any highlight on choice A, not before sol1-answer L4, after its pause. 6561 not before sol1-answer L3. The plain choices row is fine.
- Adding from the tallest down is the insight: no spot arrows, tally or "1, 2, 3" ways before sol1. In intro and question the bars carry no numbers (numbers arrive in asked L1).
- "Blocked" means exactly "3 or more taller kids in front". Tag it in asked L3. The magic show is only a story; never draw real sight lines over heads, just thin arrows from a kid to each taller kid in front.
- Kids move whole: the line opens a gap, then the kid steps in. A try at a blocked spot always gets a red ✗ and the kid steps back out.
- "Ways" (sol1) = spots for the new kid. "Choices" (sol2) = kids for the spot. Keep the two words apart on screen as well.
- Variant numbers 4^3, 6, 64, 384 not before their lines.
- Stage above y ≈ 860. Maths ≥ 48 px.

## Scenes
1. **intro** (2 lines, ≤ 8 s). Frame 0: FRONT stage and ten unnumbered bars in the order 7 10 8 9 2 4 6 1 5 3. L0: a small bounce goes down the line. L1: the ninth bar (kid 5) turns red and thin arrows go to its three taller kids in front (2, 4, 1); then "How many lineups work?" pill.
2. **question** (3 lines). Full question card (exact prompt) + choices row from L0, with a small unnumbered line at half scale, order 7 10 8 9 2 4 6 5 1 3 (a good one). L0: Mark "different heights". L1: Mark "at most 2 of the kids in front of them are taller". L2: Mark "How many orders".
3. **asked** (6 lines). L0: name line, no wordmark. L1: ten bars in height order 1…10 from the left; numbers pop in; tags "1 = tallest", "10 = shortest". L2: chips `0 ✓  1 ✓  2 ✓  3 ✗` "taller kids in front". L3: only bars 1 2 3 4 (build layout, front left); kid 4 red, three arrows to 1, 2, 3; tag "blocked = 3 or more taller in front".
   L4: kids 4 and 3 trade places: 1 2 4 3; kid 4 shows "2 taller", kid 3 shows "2 taller", both ✓ (kid 4 is in front of kid 3 but shorter, no arrow). L5: goal pill "Count the lines of 10 with nobody blocked".
4. **try1** pause, `<Countdown seconds={5}>`, question and choices visible.
5. **sol1-tallest** (6 lines). L0: empty floor, kids 1…10 as small number chips in the top strip, chip 1 lit. L1: a sketch with bars 1, 2, 3 standing and kid 4 on the pad; a level dashed line from the top of kid 4 crosses all three bars ("all taller"). L2: chips "behind 0, 1 or 2". L3: clear; kid 1 steps in; tally row `kid 1: 1 way`.
   L4: kid 2 tries behind (1 2 ✓), then in front (2 1 ✓); tally `kid 2: 2 ways`. L5: line stays 2 1; three green arrows with labels 0, 1, 2; tally `kid 3: 3 ways`.
6. **sol1-rest** (6 lines). L0: kid 3 steps in at the back, 2 1 3; kid 4 on the pad; four grey spot arrows. L1: arrows 0, 1, 2 turn green in turn, the last turns red ✗ (kid 4 tries it, three arrows to 2, 1, 3, steps out); tally `kid 4: 3 ways`. L2: kid 4 steps in behind kid 2: 2 4 1 3; kids 1 and 3 get a "?".
   L3 (key moment): dashed level line at kid 4's height passes across bars 1 and 3, both taller; "shorter: doesn't count"; the "?" turn to ✓. L4: kid 5 on the pad, five arrows, first three green, last two red; tally `kid 5: 3 ways`. L5: switch to the ten-line layout; kids 5…10 join fast by the demo build and it ends as 7 10 8 9 2 4 6 5 1 3; tally `kids 6–10: 3 ways each`.
7. **sol1-answer** (5 lines, hold 1.5). Finished line small on the left, sums on the right. L0: `1 · 2 · 3 · 3 · 3 · 3 · 3 · 3 · 3 · 3`, brace over the eight 3s "8 kids". L1: from the finished line, 10, 9, 8, 7… step out one by one and each leaves a ghost number showing how many kids it stood behind (10 → 1, 9 → 2, 8 → 1, 7 → 0); tag "1 line = 1 way to build it".
   L2: `3^8 = 3^4 · 3^4 = 81 · 81`. L3: `= 6561`. L4: `2 · 6561`, then after the pause `= 13122`; badge "A  13122", chime at line end.
8. **sol2-back** (6 lines). Ten-line layout with ten empty dashed slots, FRONT sign left; number chips 1–10 at y ≈ 180. L0: the last slot (x = 1590) glows, "back". L1: brace over the other nine slots "9 kids in front". L2: chips 1, 2, 3 go green; chip 4 shakes red with arrows to 1, 2, 3; chips 5–10 grey; factor `3` under the last slot. L3: chip 3 becomes a bar in the last slot; the slot dims.
   L4: next slot (x = 1450) glows; brace "9 kids left". L5: chips 1, 2, 4 go green; factor `3`.
9. **sol2-finish** (5 lines, hold 1). L0: fill toward the front with 1, 5, 6, 4, 2, 9 (green chips before each pick: 1 2 4 | 2 4 5 | 2 4 6 | 2 4 7 | 2 7 8 | 7 8 9), a `3` under each slot. L1: slot for kid 8 (green chips 7 8 10) gets the eighth `3`; brace under the eight 3s "8 times", ends labelled "10 left" and "3 left". L2: chips 7 and 10 green, kid 10 goes in, factor `2`; kid 7 goes to the front, factor `1`.
   L3: `3^8 · 2 · 1 = 13122`, tick, soft chime at line end; "same line as before" is NOT said, so don't add it as text. L4: two small cards: "Solution 1: add kids, tallest first", "Solution 2: fill spots, back first".
10. **traps** (6 lines, hold 0.5), one red card at a time, order D, C, B, E. L0 D: `3 · 3 · 3 · … · 3 = 3^10 = 59049`. L1: the first two 3s are struck and corrected to 1 and 2. L2 C: `2 · 3 · 3 · … · 3 = 2 · 3^9 = 39366`, first factors 2 and 3 tagged "should be 1" and "should be 2".
    L3 B: `1 · 3 · 3 · … · 3 = 3^9 = 19683`, the second factor red. L4: bar 1 in line, kid 2 on the pad, arrows 0 ✓ and 1 ✓; a third dashed spot "behind 2?" ✗ "only 1 kid here"; the factor becomes 2. L5 E: `10 · 9 · 8 · … · 1 = 3628800`, "no rule used", with the blocked line 1 2 3 4 5 6 7 8 9 10 marked ✗.
11. **variant** (2 lines). Card: "Six kids of different heights stand in a line, one behind another. For every kid, at most 3 of the kids in front of them are taller than them. How many orders of the six kids are possible?" Mark "Six" and "at most 3" (both changed). Six unnumbered bars in the order 3 5 2 6 1 4 (a good line). No choices row.
12. **try2** pause, `<Countdown seconds={5}>`, variant card visible.
13. **variant-answer** (5 lines, hold 1.5). Build layout. L0: kids 1, 2, 3 build 2 1 3 again; `1 · 2 · 3`. L1: kid 4 on the pad, four green arrows 0, 1, 2, 3; `· 4`. L2: kid 4 steps in behind kid 2 (2 4 1 3), kid 5 on the pad, five arrows, the last red ✗; `· 4 · 4`. L3: `1 · 2 · 3 = 6`, `4 · 4 · 4 = 64`. L4: `6 · 64`, after the pause `= 384`, badge, chime at line end.
14. **recap** (4 lines, hold 1.5). L0: chip "Taller in front? Add the tallest first." with 1, 2, 3 stepping in. L1: arrows 0, 1, 2 → "3 ways", `×`. L2: `1 · 2 · 3 · 3 · …`, Mark on the `1 · 2`. L3: `<SignOff start={at('recap', 3, 0.1)} text="Keep that pencil moving!" />`.
