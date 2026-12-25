# Builder brief: 2026-12-25-three-jumps-back-home

Question `amc_practice_amc10_mock_test_template:c1-665` (AMC 10, level 4, no figure in the bank). Answer **81 (choice D)**. Variant ({1..7}) answer **351**.
Prompt: How many functions f from {1, 2, 3, 4, 5, 6} to {1, 2, 3, 4, 5, 6} satisfy f(f(f(x))) = x for every x?
Choices: A 41, B 72, C 80, D 81, E 121.
Core trick: every number stays put or sits in a loop of 3; count 0, 1 or 2 loops: 1 + 40 + 40.
Hook pattern: **guess first** (more than 100, or fewer?). `caption_digits: true`, with overrides in `captions` (a reworded line needs its caption key updated too).
Contract: `narration.json` + `verify.py` (asserts every number and example below). Line numbers are 0-based (L0 = first line).
Not a duplicate of `2026-12-15-swap-pairs-functions` (f(f(f(x))) = f(x), swapping pairs) or `2026-12-15-shuffle-six-times` (an average).

## Global figure: hexagon of discs, left side
- Six discs, r = 46, numbers 56 px, on a circle of radius 270 about (480, 440), number 1 on top, clockwise:
  1 (480,170), 2 (714,305), 3 (714,575), 4 (480,710), 5 (246,575), 6 (246,305). No straight line between two discs passes through a third.
- Arrow x -> f(x): straight, from disc edge to disc edge, arrowhead at f(x). A swap (1 <-> 2) = two arrows bowed apart. Arrow to itself: a small loop on the OUTER side of the disc
  (away from the centre). Exactly ONE outgoing arrow per disc once a full function is drawn.
- Neutral disc: white, grey stroke. Loop A: #7b61ff; loop B: orange. Stays put: #0cc281 self-loop. Red only for "Not home".
- Token = small dot that hops disc to disc along the arrows, with a counter "jump 1, 2, 3". Never slide it off an arrow.
- Loops 1->2->3->1 and 4->5->6->4 are two separate thin triangles on the hexagon (they do not overlap): use these as the standard example.
- Right panel x 1000-1880 for maths (KaTeX >= 48 px). Stage above y = 860.
- Say "loop", never "cycle" or "permutation", on screen.

## Never show X before Y
- 81 as a total or a highlighted choice: not before sol1-two L3 (on the choice row it is one plain chip among five). Never highlight D earlier.
- No loop-of-three picture, no triangle and no self-loop before sol1-walk L2 (self-loop) / L6 (triangle). Intro, question, asked and try1 show neutral discs only.
- "40" for two loops: not before sol1-two L2. Last table row (6 numbers): "?" until sol2-table L7. 351: not before variant-ans L4.

## Scenes
- **intro** (frame 0 = six neutral discs and the chip `f(f(f(x))) = x`). L0 `6^6 = 46{,}656` "functions". L1 two big cards "more than 100?" / "fewer?". Whole scene <= 8 s.
- **question**: full prompt card up at once, exact prompt text above. L1 Mark sweep on `f(f(f(x))) = x`, "for every x". L2-L3 choice chips as read. L4 name line, no new visual.
- **asked**: L0 table x: 1..6, f(x): six "?" boxes, under it `6\times6\times6\times6\times6\times6 = 46{,}656`; tiny note "sharing is allowed". L1 chip "3 times → back to the start"; goal pill "Count the functions".
- **try1**: pause card, `<Countdown seconds={5}>`, question and choices visible.
- **sol1-walk**: L0 neutral discs; one sample arrow 1 -> 2 labelled `f(1) = 2`, then it fades. L1 panel: `x \to f(x) \to f(f(x)) \to f(f(f(x)))`, slots "jump 1, 2, 3", last slot "= x: home".
  L2 self-loop on 1, token stays, `1 \to 1 \to 1 \to 1` green check. L3 clear it; arrow 1 -> 2, a "?" at 2.
  L4 arrow 2 -> 1, token runs, `1 \to 2 \to 1 \to 2` red cross. L5 replace it with a self-loop on 2, `1 \to 2 \to 2 \to 2` red cross.
  L6 replace it with 2 -> 3, then 3 -> 1 closes, `1 \to 2 \to 3 \to 1` green check. Keep the 3 rows stacked in the panel.
- **sol1-rule** (the aha beat): L0 triangle 1-2-3 glows; two cards "stays put" (self-loop icon) / "loop of 3" (triangle icon).
  L1 dashed red arrow 5 -> 1; token from 5: `5 \to 1 \to 2 \to 3`, red cross "not 5"; then remove the arrow.
  L2 disc 1 with its single outgoing arrow highlighted, a ghost second arrow 1 -> 4 struck out; "1 arrow out each".
- **sol1-one**: running list in the panel: "0 loops", "1 loop", "2 loops", each with an empty count box.
  L0 three headers. L1 all six self-loops; box 0 = 1. L2 discs 1, 2, 3 light one by one, `6\times5\times4 = 120`.
  L3 the six orders 123 132 213 231 312 321 as small chips, `120\div6 = 20` "groups". L4 triangle 1->2->3->1, then reversed 1->3->2->1 (4, 5, 6 keep self-loops); `20\times2 = 40`; box 1 = 40.
- **sol1-two**: L0 number 1 in team A with two empty seats, team B with three. L1 `5\times4 = 20`, `20\div2 = 10` and the ten splits as a small grid:
  123|456, 124|356, 125|346, 126|345, 134|256, 135|246, 136|245, 145|236, 146|235, 156|234.
  L2 the figure shows loops 1-2-3 and 4-5-6, each reversing in turn, "x2", "x2"; `10\times2\times2 = 40`; box 2 = 40; boxes 1 and 2 pulse together "tie".
  L3 `1 + 40 + 40 = 81`, choice D chip green, chime at END. L4 the intro's "fewer?" card returns with a check, `81 < 100`.
- **sol2-idea**: table, columns "numbers in the set" | "1 stays put" | "1 is in a loop" | "functions". L0 headers. L1 rows 1 and 2: functions = 1 each (loop column "no room").
  L2 row 3: 1 stays -> 1, loop -> 2, total 3; mini-figure of the three functions on three discs.
- **sol2-table**: fill row by row, each borrowed total glows in the older row and an arrow carries it down.
  L0 row 4, stays: 3 (from row 3). L1 row 4, loop: `3\times2\times1 = 6`; on mini discs 1..4: 1's arrow has 3 targets, the next 2. L2 `3 + 6 = 9`.
  L3 row 5, stays: 9. L4 loop: `4\times3\times1 = 12` (the 1 from row 2), `9 + 12 = 21`. L5 row 6, stays: 21. L6 loop: `5\times4\times3 = 60` (the last 3 from row 3).
  L7 `21 + 60 = 81`, check, chime at END. L8 two cards "Loops: see why" / "Table: bigger sets".
- **traps** (red cards, sum on each):
  L0 A: `1 + 40 = 41`, "+40 missing" with the two-triangle picture. L1 C: `40 + 40 = 80`, six self-loops "+1 missing".
  L2 E: `1 + 40 + 20\times2\times2 = 121`, "20 splits" struck, "10". L3 chips "123 | 456" and "456 | 123" with "=" between.
  L4 B: `72 = ?`. L5 three rows: "1 loops: 60", "1 stays, 2 loops: `4\times3\times1 = 12`", "1 and 2 stay: 9" (in red, "lost"); `60 + 12 = 72`, `72 + 9 = 81`.
- **variant**: seven neutral discs, regular heptagon, centre (480, 440), radius 270, r = 42, number 1 on top, clockwise; `f(f(f(x))) = x`, "{1,...,7}: how many functions?".
- **try2**: pause card, `<Countdown seconds={5}>`, variant visible.
- **variant-ans**: list 0 / 1 / 2 loops. L0 box 0 = 1, `7\times6\times5\div6 = 35`. L1 `35\times2 = 70`. L2 disc 7 gets a green self-loop, loops 1-2-3 and 4-5-6; "7 ways", "40".
  L3 `7\times40 = 280`. L4 `1 + 70 + 280 = 351`, chime at END; small side note "Table check: `81 + 6\times5\times9 = 351`".
- **recap**: L0 loop 1-2-3 (token makes three jumps and is home), 4, 5, 6 with self-loops. L1 `1 + 40 + 40`, chips "0 loops", "1 loop", "2 loops"; "123 | 456 = 456 | 123".
  L2 `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Thumb (ThumbFrame, chip "AMC 10 Practice")
Hook **"Over 100?"** (red). Figure: the hexagon, big, with the single arrows 1 -> 2 -> 3 and a dashed "?" arrow leaving 3 (the loop is not closed: that is the method); `f(f(f(x))) = x` in KaTeX beneath. No 81, no choice row.

## Title / thumb pairs considered
1. **"3 Jumps Back to Start: How Many Functions? | AMC 10 Counting" + "Over 100?"** (chosen)
2. "f(f(f(x))) = x: How Many Functions? | AMC 10 Counting" + "Over 100?" (nearly the title of `2026-12-15-swap-pairs-functions`)
3. "46,656 Functions, 1 Rule: Who Survives? | AMC 10 Counting" + "Three Times = Home" (close to a sibling's "How Many of 6,561 Survive?")
4. "Do f Three Times, Get x Back | AMC 10 Functions" + "Think It's 41?"
5. "Count the Loops of Three | AMC 10 Counting" + "Not 80!" (gives the method away)
#1 beats #2: a picture a kid can see, it keeps "how many functions", and it isn't a repeat on the channel.
