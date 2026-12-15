# Builder brief: 2026-12-15-closest-corner

Question `amc_practice_amc10_geometry_template:c2-045` (AMC 10, level 5). Answer **21/64 (choice B)**.
Choices on screen: A 1/4, B 21/64, C 1/3, D 7/20, E 25/64. Variant answer **7/18**.
`verify.py` asserts every number below. 59 narration lines. APP-FIRST: `"mp4": "pending"`, do NOT render video.mp4.

Hook pattern: which is bigger / guess first ("Does A get over one-third?" -> less, 21/64 vs 21.33/64).
Sign-off: "Now go try the variant again without me!" (`SignOff text="Try the variant without me!"` or similar).

## Title / thumb (one unit)
- Title: `Closer to A Than B and C? | AMC 10 Geometric Probability` (56 chars)
- **Thumb hook: "More Than 1/3?"** (3 words, "1/3" in red #ef4343). Chip "AMC 10 Practice".
  Figure: the 13-14-15 triangle, big, filled with the seeded nearest-corner dots (A green, B purple, C amber),
  side labels 13 / 14 / 15, corner letters A B C. No bisectors, no O, no numbers other than the side lengths, no answer.
- Pairs considered: (1) "Closer to A Than B and C? | AMC 10 Geometric Probability" / "More Than 1/3?" (chosen);
  (2) "Random Point in a 13-14-15 Triangle | AMC 10 Probability" / "Nearest to A?";
  (3) "Which Corner Is Closest? 13-14-15 | AMC 10 Geometry" / "Bigger Than 1/3?";
  (4) "Closest Corner Odds: 13-14-15 Triangle | AMC 10 Geometry" / "Is It 1/3?";
  (5) "Fold A Onto B: Nearest-Corner Odds | AMC 10 Probability" / "Guess First!".
  (1) beat (2): it is the problem's own wording (what a kid types) and carries "geometric probability"; the thumb
  adds the 1/3 guess without sharing a word with the title.

## Global rules
- Math plane, y UP. Main figure: B=(0,0), C=(14,0), A=(5,12). Suggested scale 52 px/unit, origin at screen
  (170, 800): B (170,800), C (898,800), A (430,176). Keep the right panel (x ≈ 1000–1880) for equation rows. Stage above y ≈ 860.
- Key points (exact): M=(5/2, 6), N=(19/2, 6), O=(7, 33/8)=(7, 4.125), foot of height D=(5,0), midpoint of BC E=(7,0).
  Full crease of AB (perpendicular bisector) inside the triangle: M -> P1=(279/22, 58/33) ≈ (12.68, 1.76) on AC.
  Full crease of AC: N -> Q1=(3/2, 0) on BC. Both pass through O. Right-angle marks at M (on AB) and at N (on AC).
- Do NOT draw the incircle, centroid or orthocenter (the incenter (6,4) sits close to O and would confuse).
- Never show 21/64 (or "32.8%") before sol1-answer line 3; the intro dots get no counter or percentage.
- Never show O's height 33/8 before sol1-height line 4. Never show the variant answer 7/18 before variant-sol line 5.
- Colors: A's region green #0cc281, B purple #7b61ff, C amber (e.g. #f5a524); traps red #ef4343; correct #21c45d.
- Fractions in KaTeX use `\dfrac`, ≥ 48 px, including choice chips. Doubled backslashes in JS strings.

## Scenes
**intro** (L0–1): figure from frame 0: triangle with ~700 seeded random dots, each colored by nearest corner
(compute in TS with the same distance test). Dots may pop in quickly over L0 (seeded order). L1: a big "more or less than 1/3?"
pill with two buttons "More" / "Less". No numbers about the share.

**question** (L0–3): full question card by ~8 s: text + figure (plain triangle, sides 13 on AB, 14 on BC, 15 on CA)
+ the 5 choice chips. L1: a sample point P appears inside. L2: dashed segments PA, PB, PC (PA green). L3 = name line.

**asked** (L0): restate: "Region where A is nearest" ÷ "whole area" as a fraction with words (no numbers).

**try1** (pause, hold 5): `<Countdown seconds={5}>`, the question still visible.

**region** (chapter "Where is A closest?"):
- L0: highlight A and B. L1: fold animation: the triangle folds along the crease so A lands on B (or a paper-fold icon
  with A moving onto B); leave the crease line (dashed) from M to P1.
- L2: label "perpendicular bisector", right-angle mark at M, tick marks showing AM = MB.
- L3: lightly shade A's side of that crease: triangle A, M, P1 (green, 25% opacity).
- L4: crease of AC from N to Q1, right-angle mark at N, AN = NC ticks; shade A's side lightly too: polygon A, B, Q1, N.
- L5: the overlap remains, the two light shadings fade; dot O where the creases cross (label O).
- L6: show OA = OB = OC (three equal-colored segments with the same tick mark).
- L7: quadrilateral A M O N filled strong green, labelled "A's region". Trim both creases to M–O and N–O.

**sol1-grid** (chapter "Solution 1: Coordinates"):
- L0: axes/grid appear under the triangle, B (0,0), C (14,0) labels.
- L1: dashed height from A to D=(5,0), label 12. L2: left part 5 (B to D), right part 9 (D to C); chips "5-12-13", "9-12-15".
- L2 end/L3: label A (5, 12). L4: row `Area = 14×12/2 = 84`.

**sol1-midline**:
- L0: M (5/2, 6) and N (19/2, 6) dots, both on a faint horizontal line y = 6. L1: segment MN highlighted, label 7 (= 14/2).
- L2: triangle AMN filled green; row `½ · 7 · 6 = 21`. L3: row `21 = ¼ × 84`. L4: sliver triangle MON flashes (different
  green shade), with "?" for O's height. AMN + MON together = AMON.

**sol1-height**:
- L0: vertical dashed line x = 7 from E=(7,0) up to O; label `O = (7, y)`.
- L1: segments OB and OA highlighted, with "OB = OA".
- L2: right triangles: for OB legs 7 (horizontal, E to B) and y; for OA legs 2 (horizontal, x 5 to 7) and 12 − y.
  Rows: `OB² = 7² + y²`, `OA² = 2² + (12 − y)²`.
- L3: `49 + y² = 148 − 24y + y²` (show the in-between `(12−y)² = 144 − 24y + y²` row too, small).
- L4: `y²` terms struck out (both), `24y = 99`, `y = 33/8`.

**sol1-answer**:
- L0: sliver height bracket from O up to the line y = 6: `6 − 33/8 = 15/8`.
- L1: `½ · 7 · 15/8 = 105/16`.
- L2: `21/84 = 16/64`, `(105/16)/84 = 5/64`, then `16/64 + 5/64`.
- L3: `= 21/64` answer reveal (chime at END of line), choice B chip glows green; small note `1/3 = 21.33…/64` beside it
  (shows "just less"). Answer badge in empty space.

**sol2** (chapter "Solution 2: The halving trick"): fresh copy of the triangle with O.
- L0: segments OA, OB, OC. L1: the three triangles OAB, OBC, OCA tinted three colors.
- L2: in OAB, bases AM and MB marked equal (ticks), with the shared top O; dashed height from O to line AB (one height
  for both). L3: OAM shaded, `[OAM] = ½ [OAB]`. L4: same for OAN in OAC.
- L5: show A's region = ½ × (OAB + OAC) = ½ × (whole − OBC): OBC greyed out, the rest highlighted.
- L6: OBC: base 14, height 33/8 (dashed from O to E), `½·14·33/8 = 231/8`.
- L7: `84 − 231/8 = 441/8`, `½ · 441/8 = 441/16`. L8: `441/16 ÷ 84 = 21/64` (green).
- L9: card "Pick it when you know O's height above one side".

**traps** (chapter "Common traps"): each card shows the choice in red with its sum.
- L0: Choice A `1/4`: triangle AMN only shaded, the sliver MON missing (outlined dashed red): `21/84 = 1/4`, "forgot the sliver".
- L1: Choice C `1/3`: three regions of equal size crossed out; show the real three cells shaded A/B/C colors with B's visibly
  largest (cells: A = 441/16, B = 969/32, C = 837/32; B ≈ 30.3, A ≈ 27.6, C ≈ 26.2; show them only as shaded areas or
  "B biggest" label, no new numbers spoken).
- L2: chips D `7/20`, E `25/64` both > `21/64`.
- L3: `7/20 × 84 = 29.4`, `25/64 × 84 ≈ 32.8`, both `> 29`; vs `A's region = 441/16 ≈ 27.6 < 28`.

**variant** (chapter "Your turn: a variant"): new triangle B=(0,0), C=(21,0), A=(5,12) (sides AB 13, BC 21, CA 20; scale
≈ 40 px/unit). L0: side labels. L1: question text; no coordinates yet.

**try2** (pause, hold 5): `<Countdown seconds={5}>`, variant still visible.

**variant-sol**: O=(21/2, 8/3) ≈ (10.5, 2.67), M=(5/2, 6), N=(13, 6).
- L0: height 12 to D=(5,0), parts 5 and 16; chips "5-12-13", "16-12-20".
- L1: A (5,12), C (21,0), `21×12/2 = 126`.
- L2: O on x = 21/2; rows `(21/2)² + y² = (11/2)² + (12−y)²`, `80 = 144 − 24y`, `y = 8/3`.
- L3: OBC shaded: `½ · 21 · 8/3 = 28`. L4: `(126 − 28)/2 = 49`, AMON shaded green.
- L5: `49/126 = 7/18` (chime at end).

**recap** (chapter "Recap", hold 2): L0: card: "Creases (perpendicular bisectors) meet at O" + "A's region = ½ (triangle − OBC)",
small figure with AMON green. L1: `<SignOff start={at(scene, 1, 0.1)} text="Try the variant without me!" />`.
