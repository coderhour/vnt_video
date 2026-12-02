# Builder brief: 2026-12-01-eighteen-neighbor-swaps

Question: amc_practice_amc10_counting_template:c2-065. Answer B = 49. Variant answer 14. verify.py asserts everything.
Hook pattern: surprise (assigned). Sign-off: "Keep that pencil moving!" (SignOff text same).
Title: "How Many Lines Need 18 Swaps? | AMC 10 Counting Inversions". Thumb hook: "Sort 7 Kids?"

## Shared figure: the line of children (bars)
- 7 rounded bars (children), height rank h = 1..7 printed in the bar (48 px, white, bold) and also = height.
- Stage left half: bar centres x = 200 + 130*i (i = 0..6, so 200..980), width 90, bottom y = 780,
  height = 70 + 70*h px (h=1 -> 140, h=7 -> 560). Right panel x 1100..1860 for counters / Tex rows.
- Main example line (18 out-of-order pairs): L18 = [6, 7, 4, 5, 3, 1, 2]. Its mirror L3 = [2, 1, 3, 5, 4, 7, 6] (3 pairs).
- Colour: neutral bars #7b61ff at 0.85; out-of-order pair highlight = red #ef4343 arc between the two bar tops;
  in-order pair = green #21c45d arc. Never show all 21 arcs at once as a tangle: use a counter instead.
- Swaps animate as the two neighbours sliding past each other (one discrete move, ~12 frames), never a free tween through odd states.

## Scenes
- intro (L1-2): L18 bars on screen from frame 0, under it big "18 swaps" vs "3 swaps" with a "=" sign (count of lines equal), "?" pulsing. Line 2: small "prove it, then count" pill.
- question (L3-7): question card (full prompt, Tex 7!) + 5 choice chips A 35, B 49, C 50, D 55, E 56, with a small L18 figure. L4: show one neighbour swap (positions 3-4: 5 and 3 swap) and swap back. L5: arrow "shortest -> tallest" over sorted ghost [1..7]. L6: highlight "exactly 18". L7 name line, nothing new.
- asked (L8-9): sorted target line [1..7] in green ghost; L9 Tex "7! = 5040" and "fewest moves = 18 ?" goal pill.
- try1: PauseCard Countdown seconds=5, question + choices visible.
- pairs (chapter "Moves = out-of-order pairs"):
  L11 on L18: draw ONE red arc between the 6 (pos 1) and the 3 (pos 5) with label "out of order" (taller left of shorter); then one green arc 1 (pos 6) and 2 (pos 7) "in order".
  L12 Tex "\dbinom{7}{2} = \dfrac{7\times 6}{2} = 21 pairs". Counter top-right "out of order: 18 / 21".
  L13 swap the neighbours 5 and 3 (positions 4,5 -> line becomes [6,7,4,3,5,1,2]); grey out other bars, note "other pairs: same left-right order".
  L14 only the 5-3 pair arc flips red -> green; counter 18 -> 17 (verify.py checks 17). Tex "+1 or -1 per move".
  L15 Tex "18 pairs => at least 18 moves".
- enough (L16-18): on a line show a red "taller right before shorter" neighbour pair glowing; L17 swap it, counter ticks down 17 -> 16 -> ... quickly to 0 while the line sorts (each step a real adjacent swap of an out-of-order neighbour pair; bubble-sort order is fine). L18 boxed rule: "fewest moves = # out-of-order pairs".
- flip (chapter "The flip trick"):
  L19 counter "18 of 21". L20 the whole L18 line mirrors (flip animation) into L3 = [2,1,3,5,4,7,6].
  L21 show the 6-3 red arc turning green after the flip (same two children, sides swapped).
  L22 Tex "21 - 18 = 3"; counter now "3 of 21"; the 3 red pairs of L3 are (2,1), (5,4), (7,6) -> draw those 3 red arcs.
  L23 two columns "18 pairs" <-> "3 pairs" with a double arrow "mirror".
  L24 new-question pill "orders with exactly 3 out-of-order pairs = ?".
- build (chapter "Solution 1: share out three pairs"): build L3 child by child, shortest first, each new bar drops in at its spot and a chip c_k shows how many shorter children are to its right:
  child1 [1]; child2 goes left of 1 (c2=1) -> [2,1]; child3 end (c3=0); child4 end (0); child5 left of 4 (c5=1); child6 end (0); child7 left of 6 (c7=1) -> [2,1,3,5,4,7,6]. Sum chips 1+0+0+1+0+1 = 3 (verify.py checks build((1,0,0,1,0,1))).
  L26 during child 5: red arc from 5 to the 4 on its right, "+1". L27 Tex "c_2 \le 1,\ c_3 \le 2". L28 "c_4..c_7: up to 3 or more, no limit". L29 "list (1,0,0,1,0,1) <-> one line" with a two-way arrow.
- cases: six slots labelled "child 2 .. child 7" with 3 tokens to share.
  L31 case "3": a token stack of 3 on child 4, then hop 5, 6, 7 (child 2, 3 slots greyed/locked) -> "4 ways".
  L32-34 case "2 + 1": "2" token on child 3..7 (5 choices), "1" on any other of the six (5 choices); Tex "5 \times 5 = 25".
  L35 case "1+1+1": Tex "\dbinom{6}{3} = 20".
  L36 Tex "4 + 25 + 20 = 49" with the sum appearing only at the word "forty-nine". L37 Answer B 49 reveal (chime at end of line), chip B goes green.
- stars (chapter "Solution 2: count, then subtract"):
  L39 row of 3 stars + 5 bars (8 symbols) splitting into 6 child bins, e.g. "* | | * * | | |" = c2=1,c3=0,c4=2.
  L40 Tex "\dbinom{8}{3} = 56". L41 "remove rule-breakers".
  L42 red card "child 2 adds 2: 5 lists, adds 3: 1 list -> 6". L43 red card "child 3 adds 3: 1". L44 "both: 2 + 3 = 5 > 3 -> no overlap".
  L45 Tex "56 - 6 - 1 = 49" green. L46 tip pill "count freely, then subtract".
- traps (chapter "Common traps"): four red trap cards, each with its sum:
  E 56 = "\dbinom{8}{3}, no limits"; D 55 = "56 - 1 (only child 3's limit)"; C 50 = "56 - 6 (only child 2's limit)";
  A 35 = "\dbinom{7}{3}" with L51 note "choosing kids != an order". Correct B 49 stays green at the side.
- variant (chapter "Your turn"): 6 bars (h 1..6, same layout, i = 0..5); prompt "6 children, exactly 13 moves?".
- try2: PauseCard Countdown seconds=5, variant visible.
- variant-sol: L54 Tex "\dbinom{6}{2} = 15,\ 15 - 13 = 2". L55 "2 on child 3..6: 4". L56 "1 + 1: \dbinom{5}{2} = 10". L57 "4 + 10 = 14" answer chip (chime end of line).
- recap (chapter "Recap"): L58 boxed rule "fewest neighbour swaps = # out-of-order pairs"; L59 "flip: k -> 21 - k" with the mirror icon; L60 <SignOff text="Keep that pencil moving!" />.

## Thumb (lib/Thumb.tsx ThumbFrame)
Chip "AMC 10 Practice", hook "Sort 7 Kids?" (96 px), figure: the 7 bars of L18 = [6,7,4,5,3,1,2] big, with one curved swap arrow between two neighbours (the 5 and the 3). No answer, no numbers 49/3, no choices.

## Notes
- Every chapter >= 10 s (shortest is Your turn ~ 4 lines + 5 s pause).
- Don't show "49" before L36. Trap cards show their own sums only.
