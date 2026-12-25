# Builder brief: 2026-12-25-three-dots-quarter-gaps

Question `amc_practice_amc10_mixed_template:c1-521` (AMC 10, level 4).
Prompt: Three points are chosen at random on a segment of length \(1\), independently. What is the probability that every two of the points are more than \(\frac{1}{4}\) apart?
Core trick: slide out a 1/4 gap after each of the two lower points; winning trios match trios in a half-length segment, (1/2)^3.

Answer **1/8 (choice D)**. Choices: A 1/64, B 1/27, C 1/16, D 1/8, E 1/4. Variant (4 points, gaps > 1/9): **16/81**.
Hook pattern: **surprise** (two points: 9/16, over half; paid off in sol2-square L4). Contract: `narration.json` + `verify.py`.
Lines are 0-based (L0 = first line of a scene). Captions use digits (`caption_digits`) plus the overrides in `captions`.
Closest videos, different idea: `2026-12-25-middle-bird-middle-third`, `2026-12-01-three-friends-cafe`.

## Global look
- **Stick**: horizontal bar, x = 260 + 14·(cm), so 0 at x=260, 25 at 610, 50 at 960, 75 at 1310, 100 at 1660. y = 430. Ticks labelled 0, 25, 50, 75, 100.
  In intro/question the ends are labelled 0 and 1 (length 1), no cm; the switch to cm happens at asked L0.
- Points after sorting: left = green #0cc281, middle = purple #7b61ff, right = amber. Dots r = 18, value label (>= 48 px) above each. Gap labels below, on brackets.
  Before sol1-gaps L0 the dots are all one neutral colour (they have no names yet).
- Forced 25 cm gap = hatched grey block, 350 px long. Too close = red. Maths >= 48 px, `\dfrac`. Stage above y = 860, x 120–1800.
- 20, 21, 22 are only 14 px apart: draw them as r = 6 dots with leader lines to spread labels (x offsets −110, 0, +110).

## Never show X before Y
- 1/8, (1/2)^3 or a highlighted choice D: not before sol1-answer L4 (the factors 1/2 × 1/2 × 1/2 appear at L3 without a result). The plain choice row in question/try1 is fine.
- 9/16: not before sol2-square L4. In the intro do NOT show it.
- The left half is not shaded or named before sol1-squeeze L4.
- "gaps, not points" / "2 gaps" as a rule: not before sol1-gaps. 2/3, 1/3 or 16/81: not before variant-sol.
- Never animate dots through a wrong order: in the squeeze each cut moves its dots together, straight left.

## Scenes
- **intro** (stick and 2 dots from frame 0; whole scene ≤ 8 s): dots at 0.2 and 0.62, bracket between them longer than a "1/4" bar shown beside it, tag "usually apart". L1 a third dot drops at 0.72 (0.10 from the second), that short bracket turns red, big "?".
- **question**: full prompt card up from L0 with the length-1 stick under it. L1 Mark sweep on "every two of the points are more than 1/4 apart". L2 the five choices A–E light as read. L3 name line, nothing new.
- **asked**: L0 stick becomes 0–100 cm, a 25 cm bar labelled "1/4 = 25 cm". L1 dots 10, 45, 85; brackets 35 and 40; green check. L2 the middle dot moves to 30; bracket 10–30 = 20, red cross.
- **try1**: pause card, `<Countdown seconds={5}>`, question and choices visible.
- **sol1-gaps**: dots 10, 45, 85. L0 colours + labels left / middle / right. L1 two neighbour brackets, then one long bracket 10–85 = 75, "bigger than both". L2 both neighbour brackets tagged `> 25`. L3 a 25 cm hatched block appears in each gap, right after the left dot (10–35) and right after the middle dot (45–70).
- **sol1-squeeze**: L0 same picture. L1 block 10–35 collapses: middle 45→20, right 85→60 (its block rides along, now 20–45). L2 block collapses: right 60→35.
  L3 values 10, 20, 35; small `35 − 25 = 10 > 0`, `40 − 25 = 15 > 0` ("still in order"). L4 `85 − 50 = 35`, note `at most 100 − 50 = 50`; the left half 0–50 shades green (**aha beat**).
- **sol1-back**: L0 left half shaded, dots 20, 21, 22 (small, leader lines). L1 `21 + 25`, `22 + 50`, blocks grow back. L2 dots 20, 46, 72, brackets 26 and 26, green check. L3 two sticks stacked: "winning trio" ↔ "left-half trio", two-way arrow.
- **sol1-answer**: L0 the same two sticks; "slides only, no stretching". L1 `P(\text{all pairs far apart}) = P(\text{all 3 in the left half})`. L2 one dot, left half shaded, `\dfrac12`. L3 `\dfrac12\times\dfrac12\times\dfrac12`. L4 `= \dfrac18`, choice D green, chime at END of the line.
- **sol2-square**: unit square 560 px, bottom-left screen (260, 800): X = 260 + 560x, Y = 800 − 560y (y goes UP). Axes "first point", "second point", 0 and 1 marked. Right panel x 1000–1800.
  L1 one sample dot at (0.2, 0.7), with its dashed lines to both axes. L2 band |x − y| ≤ 1/4 red; winners green: upper triangle (0,1/4),(0,1),(3/4,1); lower triangle (1/4,0),(1,0),(1,3/4).
  L3 band fades; upper slides DOWN by 1/4, lower slides LEFT by 1/4; together they are the square [0,3/4]², side label `1 − \dfrac14 = \dfrac34`. L4 `\left(\dfrac34\right)^2 = \dfrac{9}{16}` and `> \dfrac12`.
- **sol2-cube**: oblique cube: X = 300 + 400x + 170y, Y = 790 − 400z − 110y (x first point, y second point going back, z third point up). Right panel x 1000–1800.
  L0 square turns into the cube outline (hidden edges dashed). L1 six pieces, six tints, one per order. The order x<y<z has corners (0,1/4,1/2), (0,1/4,1), (0,3/4,1), (1/2,3/4,1); permute the coordinates for the other five. List the orders: "3 × 2 × 1 = 6".
  L2 per piece: smallest coordinate stays, middle −1/4, largest −1/2 (pure slide, no turning). They exactly fill [0,1/2]³ (verify.py checks it). Draw solid pieces back to front: larger y − 0.5x − 0.3z first.
  If six solids read as a tangle, slide them in one at a time and leave faint outlines. L3 small cube outline, `1 − 2\times\dfrac14 = \dfrac12`. L4 `\left(\dfrac12\right)^3 = \dfrac18` (chime at END). L5 two cards "Squeeze: fast" / "Shape: see why".
- **traps** (red cards, sum on each): L0 E: `\left(\dfrac12\right)^2 = \dfrac14`, "only 2 points". L1 A: `1 − 3\times\dfrac14 = \dfrac14`, `\left(\dfrac14\right)^3 = \dfrac1{64}`. L2 stick with 3 dots, brackets counted "1, 2", "2 gaps".
  L3 C: `\dfrac14\times\dfrac14 = \dfrac1{16}`. L4 hatched block tagged "length removed". L5 B: `1 − 2\times\dfrac13 = \dfrac13`, `\left(\dfrac13\right)^3 = \dfrac1{27}`, "gaps over 1/3".
- **variant**: prompt card "Four points are chosen at random, independently, on a segment of length 1. What is the probability that every two of them are more than 1/9 apart?"; "Four" and "1/9" marked as changed. Stick with 9 equal ticks, x = 260 + 1400t, no dots.
- **try2**: pause card, `<Countdown seconds={5}>`, variant card visible.
- **variant-sol**: L0 dots at 0.10, 0.30, 0.62, 0.90 (gaps 0.20, 0.32, 0.28, all over 1/9), brackets counted 1, 2, 3; do not print the decimals. L1 `3\times\dfrac19 = \dfrac39 = \dfrac13`, three hatched blocks (1400/9 px each) collapse.
  L2 `1 − \dfrac13 = \dfrac23`, left two thirds shaded; dots now at 0.10, 0.189, 0.398, 0.567. L3 `\dfrac23\times\dfrac23\times\dfrac23\times\dfrac23 = \dfrac{16}{81}`, chime at END.
- **recap**: L0 the sol1 squeeze replayed (10, 45, 85 → 10, 20, 35). L1 left half shaded, `\left(\dfrac12\right)^3 = \dfrac18`. L2 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (ThumbFrame, chip "AMC 10 Practice")
Hook **"Too Close?"** ("Close?" in red). Figure: big stick with three fat dots at 0.15, 0.60, 0.72; a red bracket with "?" on the short gap, a green bracket on the long one. No 1/8, no choice row.

## Title / thumb pairs considered
1. **"Can 3 Random Points Keep 1/4 Apart? | AMC 10 Probability" + "Too Close?"** (chosen)
2. "3 Points on a Line: Think It's 1/4? | AMC 10 Probability" + "Count the Gaps"
3. "Add One Point and the Odds Crash | AMC 10 Probability" + "2 OK. 3?"
4. "Squeeze the Gaps, Skip the Mess | AMC 10 Probability" + "Slide It!"
5. "Three Dots That Won't Crowd | AMC 10 Probability" + "Too Close?"
#1 beats #2: it states the whole puzzle by itself, and carries the search words "random points" and "apart".
Query test: "random points on a segment probability", "AMC 10 geometric probability", "three points 1/4 apart": all in the title or first description lines.
