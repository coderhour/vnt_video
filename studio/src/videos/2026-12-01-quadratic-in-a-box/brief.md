# Brief: 2026-12-01-quadratic-in-a-box

Question `amc_practice_amc10_algebra_template:c2-028`: f(x)=ax²+bx+c, |f(x)| ≤ 1 for 0 ≤ x ≤ 1. Max |a|+|b|+|c|?
Choices A 9, B 11, C 15, **D 17** (correct_index 3), E 25. Variant: same with 0 ≤ x ≤ 2 → **7**.
verify.py asserts everything below (grid brute force over checkpoint values + LP over sign patterns).
Hook pattern: real-world setup (bent wire between two rails). Sign-off: `<SignOff text="See you at the next one!" />`.
59 lines.

## The shared figure ("the box")
Maths plane, y up. x range shown -0.1..1.1, y range -1.4..1.4 (room for trap B's dip to -1.25).
Box = x 0..1, y -1..1: two horizontal rails at y = +1 and y = -1 (thick, primary #0cc281), dashed verticals at x = 0 and x = 1,
faint axis at y = 0. Tick labels 0, 1/2, 1 on x; -1, 1 on y (≥ 48 px). Plot curves from the same formulas as verify.py.
Curves: champion 8x²-8x+1 (touches y=1 at x=0 and x=1, y=-1 at x=1/2: three touch points, no other contact);
half-box (2x-1)² = 4x²-4x+1 (0 at x=1/2, 1 at ends); trap B 4x²-6x+1 (f(0)=1, f(1/2)=-1, f(1)=-1, min -5/4 at x=3/4).
None of these coordinates mislead: the champion is symmetric about x=1/2, trap B is visibly asymmetric.

## Scenes
- **intro** (L0–1, ≤ 8 s): from frame 0 the two rails with a gently bent purple wire (e.g. 3x²-3x+1, min 0.25, NOT the champion) between them.
  L1 "How hard can that wire bend?": small arrows push the wire's middle down a bit (stop well above -1, no numbers).
- **question** (L0–4): full question card by ~8 s: f(x)=ax²+bx+c, "|f(x)| ≤ 1 for 0 ≤ x ≤ 1", "largest |a|+|b|+|c|?" and the
  Choices row (A 9, B 11, C 15, D 17, E 25) on L3. Box figure small on the right. L4 is the shared name line.
- **asked** (L0–2): L0 shade the box region (x 0..1, y -1..1) lightly. L1 Mark the bars in |a|; chip "|a| = size of a",
  tiny example "|−3| = 3". L2 highlight "|a|+|b|+|c|" as the goal, "as big as possible".
- **try1** pause: Countdown seconds={5}, question card visible.
- **sol1-checkpoints** (L0–5): box figure left, equation rows right. L1 three dots on the box at x = 0, 1/2, 1 (vertical guide lines).
  L2 label heights p, q, r; row "−1 ≤ p, q, r ≤ 1". L3 row f(0) = c = p. L4 row f(1) = a + b + c = r. L5 row f(½) = a/4 + b/2 + c = q
  (use \dfrac, ≥ 48 px).
- **sol1-solve** (L0–4): rows morph: L1 "a + b = r − p" (c = p moved over). L2 "×4": "a + 2b = 4q − 4p" (show the ×4 step on the
  f(½) row first: a + 2b + 4c = 4q, then substitute c = p). L3 subtract: "b = 4q − 3p − r". L4 "a = 2p − 4q + 2r".
  Final boxed: a = 2p − 4q + 2r, b = −3p + 4q − r, c = p.
- **sol1-bound** (L0–4): L0 "|p|, |q|, |r| ≤ 1". L1 under a's row, the weights' sizes light up: |a| ≤ 2 + 4 + 2 = 8. L2 |b| ≤ 4 + 3 + 1 = 8.
  L3 |c| ≤ 1. L4 big row |a|+|b|+|c| ≤ 8 + 8 + 1 = 17 (the "17 ceiling" pill; this is a bound, not yet the answer reveal).
- **sol1-example** (L0–5): L1 put dots at p = 1 (x=0, top rail), q = −1 (x=½, bottom rail), r = 1 (x=1, top rail).
  L2 rows a = 2+4+2 = 8, b = −4−3−1 = −8, c = 1 (each weight × its sign, all pushing one way). L3 the champion curve draws itself
  through the three dots. L4 flash the three touch points; f(½) = 2 − 4 + 1 = −1 row. L5 Answer reveal: 8 + 8 + 1 = 17, choice D
  highlighted (chime at END of line).
- **sol2-stretch** (L0–5): L1 draw (2x−1)² (0 at middle, 1 at ends) inside the box. L2 shade the empty bottom half; row 4x² − 4x + 1,
  4 + 4 + 1 = 9. L3 animate: scale vertically ×2 (around y=0) giving 2(2x−1)² (temporarily up to 2, above the rail: show it as a
  dashed ghost, NOT a solid curve, since it is outside the box), then slide down 1 → 2(2x−1)² − 1. To avoid an invalid solid state,
  you may instead go straight from (2x−1)² to the final curve with a dashed intermediate. L4 three touch points glow.
  L5 rows 2(2x−1)² − 1 = 8x² − 8x + 1, sizes 8 + 8 + 1 = 17.
- **sol2-check** (L0–5): L1 on the figure: dots at both ends and the middle; the ends' average (dashed segment midpoint) vs middle
  height; row a/4 = (p + r)/2 − q. L2 row ≤ 1 − (−1) = 2 ⇒ |a| ≤ 8. L3 row b = r − p − a ⇒ |b| ≤ 1 + 1 + 8 = 10. L4 row
  |a|+|b|+|c| ≤ 8 + 10 + 1 = 19 < 25; E chip struck red. L5 "when to pick" chip: "multiple choice → picture first".
- **traps** (L0–4): one red trap card per choice, figure on the left where useful.
  A 9: (2x−1)² in box, sum 4 + 4 + 1 = 9, "legal, half the box empty".
  B 11: heights 1, −1, −1 → 4x² − 6x + 1, sum 4 + 6 + 1 = 11; L2 draw the curve and mark its dip f(¾) = −5/4 below the bottom rail (red).
  C 15: "15 < 17" (a scaled champion reaches 15, but 17 is bigger).
  E 25: "25 > 17 ceiling" (point back at the ≤ 17 bound).
- **variant** (L0–1): new box x 0..2, y −1..1; question rows. **try2** pause: Countdown seconds={5}.
- **variant-answer** (L0–2): checkpoints at x = 0, 1, 2; rows |a| ≤ ½ + 1 + ½ = 2, |b| ≤ 2 + 3/2 + ½ = 4 (from a = (p − 2q + r)/2,
  b = (4q − 3p − r)/2), |c| ≤ 1, total ≤ 7. L2 draw 2x² − 4x + 1 touching 1, −1, 1 at x = 0, 1, 2; answer 7 (chime at end).
- **recap** (L0–2): key-idea card ("values you control → push each to its limit → build the example"). L2 SignOff text "See you at the next one!".

## Thumb (lib/Thumb.tsx ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): "Max |a|+|b|+|c|?" (shares no word with the title "A Quadratic Trapped in a Box: How Big?").
Figure big: the two green rails and a purple parabola bent partway (3x²−3x+1, NOT the champion), with two arrows pressing its middle
down toward the bottom rail. No numbers, no 17, no choices.
