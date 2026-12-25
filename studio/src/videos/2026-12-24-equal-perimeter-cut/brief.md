# Build brief: 2026-12-24-equal-perimeter-cut

Question `amc_practice_amc8_geometry_template:c1-625` (Level 4). Answer **18** (choice E, index 4). Variant (17, 19, 12) **8**.
No parent video: new scenes. `narration.json` + `verify.py` are the contract. Line numbers are 1-based in each scene.
Prompt (verbatim): "Triangle \(ABC\) has \(AB = 10\), \(AC = 15\) and \(BC = 20\). A segment \(DE\) parallel to \(BC\), with \(D\) on \(AB\) and
\(E\) on \(AC\), cuts the triangle into triangle \(ADE\) and quadrilateral \(DBCE\) with equal perimeters. The figure is not drawn to
scale. What is \(DE\)?"
Choices: A 10, B 12, C 15, D 16, E 18. (Points A–E are on screen: write "Choice A", never a bare letter.)

## Figure
- The bank's triangle: A (112.5, 30), B (30, 117.1), C (270, 117.1), sides 10 : 15 : 20. Labels 10, 15, 20 on the full sides, set outside
  with thin brackets so 10 doesn't look like AD's or DB's length.
- **Before the pause DE sits OFF-scale at 0.58 of the way down** from A (reads 11.6 against BC, nearest choice B). Tag "not to scale".
- From sol1b L3 the cut slides to 0.9 of the way down (true), stays there in sol2; the traps slide it to 0.5, 0.6, 0.8, 0.9.
- Top walk green `#0cc281`, bottom walk violet `#7b61ff`, shared DE striped both.

## Not on screen before
22½ before sol1 L7; 9/10 before sol1b L2; 18 as a result, or a check on E, before sol1b L5 (the choice row is fine).
Variant: 24, 2/3 before their lines, 8 before variant-sol L4.

## Scenes
- **intro**: triangle from frame 0, DE cuts in, the two pieces part slightly. **question**: prompt card + chips; L2 side labels; L3 DE + parallel
  marks on DE and BC; L4 both outlines traced; L5 tag and DE "?"; L6 chips.
- **asked**: L1 two dots walk around the two pieces. L2 DE glows, "?" (no similar-triangle hint before the pause). **try1**: PauseCard 5 s, figure, chips.
- **sol1**: L2 row of segments AD, AE, DE. L3 row DB, BC, CE, DE. L4 DE leaves both rows. L5 `AD + AE = DB + BC + CE`. L6 the leftovers trace the
  outline, `10 + 15 + 20 = 45`. L7 45 splits into two bars of 22½.
- **sol1b**: L1 `AB + AC = 25`. L2 `22½ / 25 = 45 / 50 = 9/10`. L3 top triangle lifts off, equal angle marks at D and B; the cut slides to its true place. L4 "DE = 9/10 of 20", BC in ten parts of 2, nine lit.
  L5 reveal **18**, chip E green, strongest beat.
- **sol2**: L1 "× k". L2 10k, 15k, 20k; `45k`. L3 `25 − 25k`. L4 `25 − 25k + 20 + 20k = 45 − 5k`. L5 `50k = 45`, `k = 9/10`. L6 `20 × 9/10 = 18`. L7 takeaway card.
- **traps** (red cards, a small figure + "top | bottom"): L1 `22½ | 42½`. L2 AC lit, 15. L3 `27 | 42`. L4 `36 | 41`. L5–L6 `40½ | 40½`, green.
- **variant** / **try2**: triangle 17, 19, 12 (tall), cut drawn at 0.45, tag "not to scale", no choices.
- **variant-sol**: `17 + 19 + 12 = 48`, 24; `24/36 = 2/3`; `2/3 × 12`; L4 reveal **8**; the cut slides to 2/3.
- **recap**: L1 shared side leaves both rows. L2 "one fraction, every side". L3 `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Traps
A 10 = halfway cut. B 12 and D 16: no natural slip, shown by checking both walks. C 15 = AC's length.

## Thumb
Chip "AMC 8 Practice". Hook: **"Fair Walk?"** Triangle 10, 15, 20 with the cut at 0.58 and a red "?". No 22½, no 9/10.
