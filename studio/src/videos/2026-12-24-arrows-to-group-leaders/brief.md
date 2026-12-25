# Builder brief: 2026-12-24-arrows-to-group-leaders

Question `amc_practice_amc10_mock_test_template:c1-667` (AMC 10, level 4). Answer **52 (choice C)**. Variant ({1..6}) answer **203**.
Choices: A 32, B 42, C 52, D 120, E 196. Hook pattern: **trap-first** (120). Contract: `narration.json` + `verify.py` (asserts every number and example below).
Related older video `2026-12-01-arrows-to-homes` (only f(f(x)) = f(x), answer 196, pentagon of "homes"). Not a duplicate: here f(x) ≤ x fixes
each leader, so we count splits. Do NOT reuse its pentagon; use the number line below. Line numbers are 0-based (L0 = first line).

## Global figure: number line with arcs
- Five discs, r = 46, numbers 56 px, centres y = 560, x = 180, 370, 560, 750, 940 (numbers 1..5, left to right). Right panel x 1060-1880 for maths (KaTeX >= 48 px).
- Arrow x -> f(x): a curved arc ABOVE the discs from the top of x to the top of f(x), arrowhead at f(x), arc height about 0.45 x distance
  (longest 5 -> 1 peaks near y = 170). Arrow to itself: small loop on top of the disc. Exactly ONE outgoing arrow per disc.
- Leader = disc with a self-loop: filled #0cc281, white number, small crown/star. Others: white fill, grey stroke, arc #7b61ff.
- Group = soft coloured tint shared by its members (disc ring colour + a chip such as "{2, 4, 5}" under the line, y about 720).
  Do not draw hulls around members on the line: groups interleave and hulls would swallow non-members.
- **Example E** (use everywhere): f = 1,2,1,2,2, i.e. 1->1, 2->2, 3->1, 4->2, 5->2. Leaders 1 and 2; groups {1,3} and {2,4,5}.
- Six-disc version (variant): r = 42, x = 150 + 165(k-1).
- Stage above y = 860. Captions use digits (`caption_digits: true`).

## Never show X before Y
- 52 as a total or a highlighted choice: not before sol1-list L8 (on the choice row it is one plain chip among five).
- The words "group"/"leader", the crown and group tints: not before sol1-key L2 (leader) and sol1-groups L0 (groups). Before that, all discs neutral.
- Table row 5 (1, 15, 25, 10, 1): not before variant-ans L0. In sol2-last show only the products. 203 not before variant-ans L3.
- No rule-breaking arrow picture except on the red trap cards (D and E).

## Scenes
- **intro** (frame 0 = five neutral discs, no arrows, and both rules `f(x) \le x`, `f(f(x)) = f(x)` as two chips at the right).
  L0: `1\times2\times3\times4\times5 = 120` with "?" types in, red "120?". L1: red strike through 120; the second rule chip pulses. Whole scene <= 8 s.
- **question**: full prompt card up at once: "How many functions f from {1,2,3,4,5} to {1,2,3,4,5} satisfy both f(x) ≤ x and f(f(x)) = f(x) for every x?"
  L1: Mark sweep on each rule as it is read. L2-L3: choice chips A-E as read. L4: name line, no new visual.
- **asked**: L0 input/output table, x: 1 2 3 4 5, f(x): five "?" boxes; "one output each". L1 chip 1 `f(x) \le x` = "output never bigger than input".
  L2 chip 2 `f(f(x)) = f(x)` = "twice = once". Goal pill "Count the functions".
- **try1**: pause card, `<Countdown seconds={5}>`, question visible.
- **sol1-arrows**: L0 draw example E's five arrows one by one, neutral colours, with small `f(3)=1`, `f(4)=2` tags. L1 arcs glow "left", loops glow "or itself"; a faint
  right-going stub with a red cross is fine only as a tiny icon in the panel ("→ ✗"), not on the figure.
- **sol1-key**: figure shows only 2 and 4 bright, others dimmed. L0 arc 4->2, panel `f(4) = 2`. L1 rows `f(f(4)) = f(2)` then `f(f(4)) = f(4) = 2`.
  L2 `f(2) = 2`: self-loop draws on 2, disc turns green, crown pops (**the aha beat**), label "leader". L3 all of E returns; 1 is also green; every arrowhead glows on 1 or 2.
  General row: `f(x) = y \Rightarrow f(y) = y`.
- **sol1-groups**: L0 tints + chips "{1, 3}" and "{2, 4, 5}". L1 smallest member of each chip circled: 1 and 2. L2 clear the arrows; new split chips {1}, {2, 4}, {3, 5}.
  L3 crowns drop on 1, 2, 3, then arcs 4->2 and 5->3 draw themselves (f = 1,2,3,2,3; the arcs cross, colour them by group). L4 "1 split ↔ 1 function", goal pill changes to "Count the splits".
- **sol1-list**: table at right: sizes | how | ways; at left one small dot-group example per row (chips, no arrows needed).
  L0 5 | all together | 1, {1,2,3,4,5}. L1 4+1 | pick who's alone | 5, {1,2,3,4},{5}. L2 3+2 | `5\times4\div2` | 10, {1,2,3},{4,5}.
  L3 3+1+1 | pick the 2 alone, `5\times4\div2` | 10, {1,2,3},{4},{5}. L4 2+2+1 | "5 x ?", {5} set aside. L5 "5 x 3 = 15" and the three pairings of the other four:
  12|34, 13|24, 14|23. L6 2+1+1+1 | pick the pair | 10, {1,2},{3},{4},{5}; then 1+1+1+1+1 | 1.
  L7 `1+5+10+10+15+10+1` (terms light up as said). L8 `= 52`, choice C chip green, chime at END of the line.
- **sol2-idea**: L0 empty line, discs 1..5 enter from the left in order, 1 with crown. L1 state = leaders 1 and 2, disc 3 arrives with three dashed ghost options
  (arc to 1, arc to 2, own loop). L2 count them "1, 2, 3"; card "choices = leaders + 1".
- **sol2-table**: table, rows = numbers placed (1..4), columns = leaders (1..4), cells 56 px, blanks for impossible boxes.
  L0 headers only. L1 row 1: 1; row 2: 1, 1. L2-L3 use the box row 3 / column 2: L2 arrow from the box above (1) `\times 2` "follow"; L3 arrow from up-left (1) `+1` "new leader"; box shows
  `1\times2+1 = 3`. L4 rest of row 3 (1, 3, 1), then row 4 (1, 7, 6, 1) with small notes `3\times2+1 = 7`, `1\times3+3 = 6`.
- **sol2-last**: L0 row 4 highlighted, under it "choices for 5": x2, x3, x4, x5. L1 products `1\times2`, `7\times3`, `6\times4`, `1\times5` one at a time.
  L2 `2+21+24+5 = 52`, green check. L3 two cards: "List: small sets" / "Table: bigger sets".
- **traps** (red cards, sum on each):
  L0 D: `1\times2\times3\times4\times5 = 120`, "rule 1 only". L1 mini line 3->2->1: `f(3) = 2` but `f(f(3)) = 1`, red cross.
  L2 E: "196 = rule 2 only" with split {1,2,3},{4,5} led by 3 and 4 (f = 3,3,3,4,4), arrows 1->3, 2->3 in red "goes right!".
  L3 B: "42 = a Catalan number". L4 circle with five points (1 at top, clockwise, 72 degrees apart): chords 1-3 and 2-4 cross, 5 alone, "crossing: not counted"; `52 - 10 = 42`.
  L5 A: `2\times2\times2\times2\times2 = 32`. L6 "number 1: only 1 choice"; "number 3: up to 3 choices".
- **variant**: six neutral discs, both rules, "{1,...,6}: how many functions?". L1 the table with rows 1-4 filled, row 5 = "?" boxes highlighted.
- **try2**: pause card, `<Countdown seconds={5}>`, variant and the table (row 5 still "?") visible.
- **variant-ans**: L0 row 5 fills: 1, `7\times2+1 = 15`, `6\times3+7 = 25`, `1\times4+6 = 10`, 1; then `1+15+25+10+1 = 52` check. L1 x2, x3, x4, x5, x6 under the row.
  L2 products 2, 45, 100, 50, 6. L3 `2+45+100+50+6 = 203`, chime at END.
- **recap**: L0 example E, arrowheads glow on leaders 1 and 2. L1 its chips {1, 3}, {2, 4, 5}, smallest circled, "count the groups".
  L2 `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Thumb (ThumbFrame, chip "AMC 10 Practice")
Hook **"Think It's 120?"** (lines "Think", "It's 120?", 120 in red). Figure: example E on the number line, big (discs r = 48, five across about 620 px), purple arcs, 1 and 2 green with loops;
`f(f(x)) = f(x)` in KaTeX beneath. No 52, no choice row, no group chips.

## Title / thumb pairs considered
1. **"2 Rules, 5 Numbers: How Many Functions? | AMC 10 Counting" + "Think It's 120?"** (chosen)
2. "The Smallest Number Leads: Count f | AMC 10 Functions" + "Think It's 120?" (gives the method away)
3. "f(f(x)) = f(x), With a Twist | AMC 10 Functions" + "One Rule Missing?"
4. "Five Arrows, Two Rules: Count Them | AMC 10 Counting" + "Not 120!"
5. "Why 5 Factorial Fails Here | AMC 10 Counting" + "120? Nope!"
#1 beats #2: it reads as a puzzle, contains the search phrase "how many functions", and keeps the method hidden.
