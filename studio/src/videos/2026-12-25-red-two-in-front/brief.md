# Builder brief: 2026-12-25-red-two-in-front

Question `amc_practice_amc10_counting_template:c1-798` (AMC 10, level 4). Answer **3/10 (choice C)**.
Prompt: A bag has \(3\) red and \(3\) blue marbles. All six are drawn one at a time at random without replacement. What is the probability that at some point, the number of red marbles drawn is \(2\) more than the number of blue marbles drawn?
Choices: A 1/5, B 1/4, **C 3/10**, D 2/5, E 1/2.
Core trick: at the first moment red is two ahead, flip the colors of the rest: good orders pair up with orders of 5 red + 1 blue (6 of 20).
Variant: 4 red + 4 blue, red THREE ahead at some point → 8/70 = **4/35**. `verify.py` asserts every number below.
56 lines. Hook pattern: **trap-first** (as assigned). Sign-off: `<SignOff text="Keep exploring!" />` on the last recap line.
Related videos, not duplicates: `2026-12-01-heads-two-ahead` (same event with 4 coin flips, no flip trick), `2026-11-15-marbles-red-ahead`
(same bag, "red never behind"), `2026-11-19-paths-under-diagonal` (mirror trick on a grid). Keep this one on the LEAD GRAPH, not a grid walk.

## Global rules
- Red marbles #ef4343 with a white "R", blue marbles a clear blue with a white "B" (letters for colour-blind viewers). The lead line is dark #333333.
  Trap cards use a red ✕ on a neutral card, so "wrong" never looks like "red marble". Green = correct / counted; purple = the target line.
- Never show **3/10**, **6/20** or **6 good orders** as a result before `sol1-total` (3/10 only as an unmarked choice in `question` / `try1`).
  Reveal 6/20 on sol1-total L1, 3/10 on L2 at the spoken words. In sol2 its 3/10 lands only at the end of L6.
- Never show **4/35**, 8 or 70 of the variant before `variant-sol` (L3: 8, L4: 70, L5: 4/35).
- Do not show any flipped marble or the +4 end level before `sol3-flip` L3; label only 0, 1, 2 (and −1, −2) on the lead axis until then.
- Every fraction with `\dfrac`, digits ≥ 48 px. Stage above y ≈ 860.

## The figure: lead graph + marble row (left, x 120–960)
Lead after k draws at pixel (180 + 120k, 560 − 90·lead): draw 0 at x 180, draw 6 at x 900; lead 0 at y 560, +2 at y 380, +4 at y 200, −2 at y 740.
Horizontal grid lines at each whole lead; the **target line lead = 2** is dashed purple with the tag "2 ahead". Axis labels: "red's lead", "draws" (1–6).
Marble k is a circle (r 42) at (120 + 120k, 805), centred under its step of the graph (halfway between draws k−1 and k); marble bottoms end at y 847.
The graph line is straight segments, one step per marble, always up 1 or down 1. Draw it step by step, never tweened through other shapes.
Right panel x 1000–1880 for the card, equations and lists.

Orders used (all asserted; lead after each draw):
| order | leads 0..6 | first 2-ahead | flipped partner |
|---|---|---|---|
| B R R R B B | 0 −1 0 1 2 1 0 | draw 4 | B R R R R R |
| R B R R B B | 0 1 0 1 2 1 0 | draw 4 | R B R R R R |
| R R R B B B | 0 1 2 3 2 1 0 | draw 2 | R R B R R R |
| R R B R B B | 0 1 2 1 2 1 0 | draw 2 | R R R B R R |
| R R B B R B | 0 1 2 1 0 1 0 | draw 2 | R R R R B R |
| R R B B B R | 0 1 2 1 0 −1 0 | draw 2 | R R R R R B |
In this row order the partner's blue sits in spot 1, 2, 3, 4, 5, 6.
Order that never gets there: R B R B R B, leads 0 1 0 1 0 1 0.

## Scenes
**intro** (chapter "The question", graph axes + target line + bag of 3 R and 3 B from frame 0). L1: a big "1/2?" gets struck through with "trap" (do not show another value).
L2: R B R B R B draws on the graph and stays under the target line; it ends on a "?" (no verdict).

**question** (5): full question card on the right, up by L1 (≈ 8 s), "2 more" bold. L1: bag shows 3 R, 3 B with counts. L2: marbles leave the bag into six empty slots, one by one
(use R B R B R B). L3: highlight "at some point" and "2 more". L4: choice row A–E, each lights as it is read, none marked. L5: name line, calm.

**asked** (3): L1: panel "lead = reds − blues". L2: "R: +1" with an up step, "B: −1" with a down step. L3: draw R R B R B B; pulse the point (draw 2, lead 2) with a
green check "counts!"; the line then drops and the check stays.

**try1**: `<Countdown seconds={5}>`, card and choices visible.

**sol1-setup** (chapter "Solution 1: The first moment", 5): L1: six empty slots, three get an R; "reds: pick 3 of 6 spots". L2: `\dfrac{6·5·4}{3·2·1} = 20` "orders, equally likely".
L3: axes with draws 1, 3, 5 tinted grey: "lead is odd" (1, 3, −1 dots). L4: draw 6 tinted grey: "3 − 3 = 0". L5: draws 2 and 4 light up on the target line.

**sol1-count** (5): two columns on the right, "first at draw 2" and "first at draw 4". L1: R R locks into slots 1–2, graph rises to 2. L2: left over "R B B B" (1 R, 3 B); the R slides through
slots 3, 4, 5, 6, writing the four orders in column 1; "4 orders". L3: slots 1–4 show "3 R + 1 B". L4: R R B R and R R R B written small and struck in grey with "starts R R: counted".
L5: B R R R and R B R R get "B B" appended in column 2; "2 orders".

**sol1-total** (2): L1: "4 + 2 = 6" then `\dfrac{6}{20}`. L2: `= \dfrac{3}{10}` + badge "C · 3/10", chime at line end.

**sol2** (chapter "Solution 2: Two draws at a time", 6): a tree, left to right. L1: root, "3 R, 3 B". L2: branch R R `\dfrac36·\dfrac25 = \dfrac15`, green "2 ahead". L3: branch B B
`\dfrac36·\dfrac25 = \dfrac15`, then mini lead "−2 + 3 = 1", grey "never". L4: branch "one of each" `1 − \dfrac15 − \dfrac15 = \dfrac35`, tag "lead 0, left: 2 R, 2 B".
L5: from that branch R R `\dfrac24·\dfrac13 = \dfrac16`. L6: `\dfrac35·\dfrac16 = \dfrac1{10}`, then `\dfrac1{10} + \dfrac15 = \dfrac1{10} + \dfrac2{10} = \dfrac3{10}`; chime at line end.

**sol3-flip** (chapter "Solution 3: Flip the rest", 4) — the key animation, with R B R R B B. L1: graph draws to draw 4 and stops at (draw 4, lead 2); vertical cut line there, tag "first time 2 ahead".
L2: the remaining B B glow; panel "3 R + 3 B, even"; "drawn: 3 R, 1 B (+2)", "left: 0 R, 2 B (−2)". L3: B B turn over to R R (coin-flip turn, one at a time); the old tail 2→1→0 fades to a dashed ghost and
the new tail 2→3→4 draws. L4: "2 + 2 = 4", lead 4 labelled; "5 R + 1 B". Then quickly show R R B R B B → R R R B R R (cut at draw 2), to show the swapped part can be mixed.

**sol3-back** (5): L1: R R R R B R appears, leads 0 1 2 3 4 3 4. L2: tokens climb; the crossing of the target line (draw 2) pulses. L3: flip after draw 2: R R B B R B, green check; double arrow ⇄.
L4: the pairing table above, six rows, partners on the right with the blue marble stepping through spots 1–6, counter 1…6, then `\dfrac{6}{20} = \dfrac{3}{10}`. L5: small card "big bag → flip".

**traps** (chapter "Common traps", 7), cards one at a time:
- L1, A 1/5: `\dfrac{4}{20} = \dfrac15`, the four R R orders; "only R R first".
- L2, B 1/4: `\dfrac{5}{20} = \dfrac14`, "one order missed". L3: B R R R B B on the lead graph, dips to −1 and then touches 2.
- L4, D 2/5: `4 + 4 = 8`, `\dfrac{8}{20} = \dfrac25`; second four = B R R R, R B R R, R R B R, R R R B (each + B B). L5: ring R R B R B B and R R R B B B in both lists: "counted twice", `8 − 2 = 6`.
- L6, E 1/2: "one color always gets 2 ahead?" with ✕. L7: bar of 20 orders split 6 red / 6 blue / 8 grey, `6 + 6 + 8 = 20`; R B R B R B shown as a grey example.

**variant** (chapter "Your turn: a variant", 2): new bag 4 R + 4 B, eight slots, target line at lead **3** ("3 ahead"). L2: "THREE" bold.
**try2**: `<Countdown seconds={5}>`, variant card visible, no counts.
**variant-sol** (5): graph for 8 draws: pixel (180 + 95k, 560 − 65·lead), so draw 8 at x 940, lead 6 at y 170; marbles r 34 at (132.5 + 95k, 805). Example R R R B R B B B (leads 0 1 2 3 2 3 2 1 0).
L1: cut at draw 3 (first 3 ahead); "drawn: 3 R, 0 B", "left: 1 R, 4 B". L2: flip → R R R R B R R R, ends at lead 6; "3 + 3 = 6", "7 R + 1 B". L3: the blue steps through 8 spots: "8 good orders".
L4: `\dfrac{8·7·6·5}{4·3·2·1} = 70`. L5: `\dfrac{8}{70} = \dfrac{4}{35}`, chime at line end.

**recap** (chapter "Recap", 3): L1: "stop at the first moment → flip the rest", mini graph with cut and flipped tail. L2: two marble rows joined by ⇄. L3: `SignOff`.

## Thumb (`lib/Thumb.tsx` ThumbFrame, 1280×720)
Chip "AMC 10 Practice". Hook **"Who Breaks Away?"** at 96 px, "Away?" in red. Figure: a row of drawn marbles R, B, R, then "?" (lead 1, undecided), and behind it the bag with the 3 marbles left: 1 big R and 2 big B
(never 3 R + 3 B in the bag as well: that would show 9 marbles for a 6-marble puzzle).
No lead graph, no flipped colours, no choices, no 3/10.

## Title / thumb pairs considered
1. "3 Red, 3 Blue: Is Red Ever 2 Ahead? | AMC 10 Probability" + "Who Breaks Away?" (chosen: the whole puzzle fits in 35 characters and the thumb adds the race; it beats 2 because the numbers make it concrete)
2. "Will Red Ever Lead by Two? | AMC 10 Probability Problem" + "Neck and Neck?" (runner-up: no marbles or numbers, so the puzzle is unclear)
3. "1/2 or 3/10? The Marble Lead Puzzle | AMC 10 Probability" + "Pulling in Front?" (puts the answer in the title)
4. "The Flip Trick for Marble Problems | AMC 10 Probability" + "Swap the Rest?" (gives the method away)
5. "6 Marbles, One Lead: What Are the Odds? | AMC 10 Counting" + "Even Bag, Fair Race?" (vague, thumb too long)
Query test: "AMC 10 probability marbles without replacement", "AMC 10 reflection trick" are covered by the title and the first description lines.
