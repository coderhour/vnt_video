# Build brief: 2026-12-24-triangles-above-and-below

Question `amc_practice_amc8_geometry_template:c1-519` (Level 4). Answer **5 + 5√3** (choice C, index 2). Variant **23**.
No parent video: new scenes. `narration.json` + `verify.py` are the contract. Line numbers are 1-based in each scene.
Prompt (verbatim): "Triangle \(ABC\) is equilateral with side length \(10\). Triangle \(BCD\) is an isosceles right triangle with its
right angle at \(D\), on the other side of \(BC\) from \(A\). What is \(AD\)?"
Choices: A 5√3, B 5 + 5√2, C 5 + 5√3, D 10√2, E 10 + 5√3. (Points A–D are on screen: write "Choice A", never a bare letter.)

## Figure
- A on top, BC horizontal, D below; AD dashed; right-angle mark at D; label 10 on AB; equal ticks on the three sides of ABC, a
  different tick on BD and CD.
- **Before the pause OFF-scale** (true AD would measure as the answer): in units with BC = 10, A is 7 above BC, D is 3.8 below.
  AD against the "10" on AB then reads about 12.6, against BC 10.8: both nearest choice B, not C. Small tag "not to scale".
- From sol1 L1 morph to true scale: A 8.66 above, D 5 below. Remove the tag.

## Not on screen before
M, the "5" halves and any height before sol1 L4 / sol1b; 5 + 5√3 or a check on C before sol1b L7 (the choice row is fine);
15, 23 before the variant-sol lines that say them.

## Scenes
- **intro**: off-scale figure from frame 0, tips A and D pulse. **question**: prompt card + chips; L2 upper triangle, L3 lower, L4 dashed AD.
- **asked**: L1 BC glows, "10" slides onto BC. L2 a dot runs A → D. **try1**: PauseCard 5 s, figure, prompt, chips.
- **sol1**: L2 equal arcs AB, AC. L3 ticks on BD, CD. L4 M + right-angle mark. L5 AM green `#0cc281`, MD violet `#7b61ff`.
- **sol1b**: L1 triangle AMB shaded, 10 and 5. L2 `10² − 5² = 75 = 25 × 3`, AM = 5√3. L3 45° at B and C. L4 triangle BMD, 45° at D.
  L5 MD = 5. L6 the pieces stack into one bar, label "AD = ?". L7 reveal `5 + 5√3`, chip C green, strongest beat.
- **sol2**: L1 kite outline ABDC filled. L2 `½ × AD × BC`. L3 `5 × AD`. L4 top `25√3`. L5 `BD² + CD² = 100`, `BD² = 50`.
  L6 bottom `25`. L7 `5 × AD = 25 + 25√3`. L8 takeaway card.
- **traps** (red cards): L1 only AM lit. L2 MD drawn next to BC: "half, not all". L3–L4 BD 5√2 beside AM 5√3. L5 path B → D → C, 10√2.
- **variant** / **try2**: new figure, labels 17, 17, 16, right angle at D, no heights; off-scale (A 9 above BC, D 5 below, BC 16), tag
  "not to scale". No choices.
- **variant-sol**: true scale; BM 8; `17² − 8² = 225 = 15²`; MD 8; L4 reveal **23** (= 15 + 8).
- **recap**: L1 both tips on the middle line. L2 "height + height". L3 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next triangle!" />`.

## Traps
A 5√3 = AM only. B 5 + 5√2 = BD used as the top height. D 10√2 = BD + DC. E 10 + 5√3 = whole BC instead of half.

## Thumb
Chip "AMC 8 Practice". Hook: **"Tip to Tip?"** Off-scale figure, dashed AD with a red "?", label 10. No M, no right angle on BC, no kite fill.
