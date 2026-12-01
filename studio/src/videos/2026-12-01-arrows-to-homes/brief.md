# Builder brief: 2026-12-01-arrows-to-homes

Question `amc_practice_amc10_mixed_template:c4-096`: how many f: {1..5} -> {1..5} satisfy f(f(x)) = f(x)? Answer **196 (C)**.
Choices: A 156, B 191, C 196, D 225, E 243. Variant: {1..4} -> **41**. Hook pattern: **surprise** (as assigned).
59 lines. `verify.py` asserts everything below.

## Core visual: the arrow diagram (reuse in every scene)
Five numbered nodes (circles r ~ 48, numbers at 56 px) on a regular pentagon, center (560, 430), radius 230:
node k at angle -90 + 72*(k-1) degrees (1 at top, then clockwise: 2 upper right, 3 lower right, 4 lower left, 5 upper left).
Each node has exactly ONE outgoing arrow (curved arrow to another node, or a small self-loop drawn outside the circle,
pointing away from the centre). **Homes** = nodes with a self-loop: fill primary #0cc281 with a white number + a small
house icon or "home" ring. Non-homes: white fill, grey stroke, arrow in secondary #7b61ff.
Never draw a node with 2 outgoing arrows, never an arrow from a home to anywhere but itself (invalid state).
Hook example function E: 1->1, 2->1, 3->3, 4->3, 5->3 (homes 1 and 3). Checked valid in verify.py.
Right panel (x ~ 1050-1880) for maths rows (KaTeX >= 48 px).

## Scenes
- **intro** (L0-1, <= 8 s): diagram E on screen from frame 0. L0: arrows of E light up once (step 1, purple pulse along each arrow),
  then a second pulse (step 2): every pulse ends where it ended after step 1 (on 1 or 3; the self-loops spin). Right panel:
  "f(f(x)) = f(x)" big. L1: highlight the arrows 2->1, 4->3, 5->3 ("moves numbers"), e.g. their tails glow.
- **question** (L0-5): full question card by ~8 s: "How many functions f from {1,2,3,4,5} to itself satisfy f(f(x)) = f(x) for every x?"
  L1-2 Mark sweep on "f(f(x)) = f(x)". L3-4 choice row A-E (Choices helper), revealed with the words. L5 name line, no extra visual.
- **asked** (L0-2): table x: 1 2 3 4 5 / f(x): ? ? ? ? ? (each output box shows "1-5"). L1: "f twice = f once" chip.
  L2: "for ALL five x" highlighted. Goal pill: "Count the functions".
- **try1**: pause card, Countdown seconds={5} (hold 5), question still visible.
- **sol1-arrows** (L0-1): blank pentagon, then diagram E's arrows appear one node at a time (use E so no rule-breaking picture is shown). L1: "5 x 5 x 5 x 5 x 5 = 5^5 = 3125" (each node: 5 choices).
- **sol1-key** (L0-6) the aha beat: L0 two generic nodes x -> y (purple arrow, labels x, y). L1 rows on right panel:
  "f(y) = f(f(x))" then "= f(x)" then "= y" (each row appears on its phrase). L2: draw the self-loop on y, y turns green: "f(y) = y".
  L3: label "home" + house icon on y (strong motion beat for the reveal). L4: back on diagram E: arrows tips glow, all land on green homes.
  L5: rule card "each number: a home, or -> a home". L6: two-step pulse on E again: step 1 reaches a home, step 2 loops in place
  (check mark).
- **sol1-list** (L0-8): build a table on the right: homes k | pick homes | others' choices | count.
  Small pentagon thumbnails on the left showing ONE example per row (k=1: homes {1}, all others -> 1;
  k=2: homes {1,3}, 2->1, 4->3, 5->3; k=3: homes {1,2,3}, 4->2, 5->3; k=4: homes {1,2,3,4}, 5->4; k=5: all self-loops).
  Rows: 1 | C(5,1)=5 | 1 | 5 (L1); 2 | C(5,2)=10 | 2x2x2 = 8 | 80 (L2-L3, show "2x2x2 = 8" on L3);
  3 | 10 | 3x3 = 9 | 90 (L4); 4 | 5 | 4 | 20 (L5); 5 | 1 | - | 1 (L6). Say "ten ways to pick them" -> show "choose 2 of 5 = 10".
  L7: "5 + 80 + 90 + 20 + 1". L8: "= 196" with Answer badge "C" + chime at END of L8. Don't show 196 earlier.
- **sol2-teams** (L0-2): same pentagon, re-skinned: each team = a coloured blob (soft hull) around its members, captain = home
  with a small crown/star. Example: E -> teams {1,2} captain 1 and {3,4,5} captain 3. L2: "split into teams -> pick captains".
- **sol2-list** (L0-10): table with columns shape | splits | captains | count, rows appear one per line:
  5 | 1 | 5 | 5 (L0); 4+1 | 5 | 4 | 20 (L1); 3+2 | 10 | 3x2 | 60 (L2); 3+1+1 | 10 | 3 | 30 (L3);
  2+2+1 | 5 x 3 = 15 | 2x2 | 60 (L4 shows "5 x 3", L5 shows "= 15" and "60"); 2+1+1+1 | 10 | 2 | 20 (L6); 1+1+1+1+1 | 1 | 1 | 1 (L7).
  On L4 a mini picture: loner 5 aside, the other four {1,2,3,4} paired three ways: {12|34}, {13|24}, {14|23}.
  L8: "5 + 20 + 60 + 30 + 60 + 20 + 1 = 196" (green check, no chime needed). L9-10: two small cards "Homes: faster" / "Teams: double-check, groups with leaders".
- **traps** (L0-6): red trap cards (#ef4343) with the arithmetic:
  B card (L0-1): "191 = 196 - 5"; show the 5 one-home pictures (all arrows into one node) with a red "left out" tag.
  A card (L2-4): "156 = 5 + 40 + 90 + 20 + 1" with 40 struck red; L4 "C(5,2) x 2^3 = 10 x 8 = 80" in green.
  D/E card (L5-6): "225, 243 > 196: too many"; L6 badge "each function -> exactly one set of homes: no overlap, no gaps".
- **variant** (L0): card "Same rule, f: {1,2,3,4} -> {1,2,3,4}. How many?" with a 4-node square diagram (nodes at corners).
- **try2**: pause card, Countdown seconds={5}.
- **variant-ans** (L0-2): table rows 1 home: 4 | 2 homes: 6 x 2x2 = 24 | 3 homes: 4 x 3 = 12 | 4 homes: 1;
  L2 "4 + 24 + 12 + 1 = 41" + chime at END of L2.
- **recap** (L0-2): L0 key card "f(f(x)) = f(x)  =>  every output is a home" with diagram E. L1 "pick the homes, send the rest to a home".
  L2 `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Thumb (ThumbFrame, chip "AMC 10 Practice")
Hook text **"Nothing Changes?"** (96 px; shares no key word with the title "Twice Same as Once: How Many Functions?").
Figure: big diagram E (5 nodes, homes 1 and 3 green with self-loops, purple arrows 2->1, 4->3, 5->3) plus "f(f(x)) = f(x)" in KaTeX
under the hook. No answer, no choice row.

## Title choice (5 pairs considered)
1. Twice Same as Once: How Many Functions? | AMC 10 Counting / "Nothing Changes?"  <- chosen
2. f(f(x)) = f(x): How Many Functions? | AMC 10 Counting / "Twice = Once?" (sibling video's title already leads with "f(f(n)) = n:")
3. 5 Numbers, 1 Rule: Count the Functions | AMC 10 Counting / "Arrows Home?"
4. Apply It Twice, Nothing Changes | AMC 10 Functions / "How Many?"
5. Which Functions Don't Care Twice? | AMC 10 Counting / "Count Them?"
#1 beat #2: same search words, but a plain-English hook reads on its own at feed size and doesn't clash with the sibling "f(f(n)) = n" title; the formula lives in the description line 1.
