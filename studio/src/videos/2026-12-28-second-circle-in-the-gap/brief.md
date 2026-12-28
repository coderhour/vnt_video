# Build brief: 2026-12-28-second-circle-in-the-gap

Question `amc_practice_amc10_geometry_template:c1-527` (AMC 10, level 4). Answer **B = 144/121** (index 1). Variant (radii 36 and 9, second circle beside the 36) answer **9/4**.
Parent: `2026-11-29-circle-in-the-gap` (radii 4 and 9, one gap circle, answer 36/25). Reuse its scene code: figure helpers, right-triangle build, gap brackets, flip-rule rows, trap cards.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, `\dfrac`,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim on the card): "Circles with radii \(16\) and \(9\) are externally tangent, and both are tangent to line \(\ell\) on the same side. Circle \(\omega_1\) sits in the gap between them, tangent to both and to \(\ell\). Circle \(\omega_2\) sits in the gap between \(\omega_1\) and the circle of radius \(9\), tangent to both and to \(\ell\). What is the radius of \(\omega_2\)?"
Choices: A \(\dfrac{144}{169}\), B \(\dfrac{144}{121}\), C \(\dfrac{36}{25}\), D \(\dfrac{12}{7}\), E \(\dfrac{144}{49}\).

## What differs from the parent
- Radii 16 (left) and 9 (right), triangle 7-24-25, gaps 8√r and 6√r in 24. **Two** gap circles: `r` = radius of ω₁, `t` = radius of ω₂. New scenes `sol1-r`, `sol1-second`.
- The parent's answer 36/25 is the WRONG choice C here, and the first circle's radius 144/49 is wrong choice E. No parent trap story carries over.
- ω₂ is beside the **9** in the question, but beside the **36** in the variant.
- No "Leo" or marble. No 4, 9 pair labels, 12, 13 or 5 from the parent's triangle.

## Figures (line y = 800, circles as (center x, center y, radius); all checked in verify.py; shift or scale each figure as one piece)
- **A, off scale** (intro, question, asked, try1, Thumb): left (420, 540, 260) label 16; right (934, 546, 254) label 9; ω₁ (678.5, 735.8, 64.2); ω₂ (764, 771.6, 28.4). Tangencies are real, labels no ruler
  (measured against the 16, ω₂ looks like 1.75; against the 9, 1.01). Small grey "not to scale" tag. Put the ω₁ / ω₂ labels below the line with short leaders: the circles are small.
- **B, true scale, 18 px per unit** (sol1-big on): left (330, 512, 288); right (762, 638, 162); ω₁ (576.9, 747.1, 52.9); ω₂ (644.2, 778.6, 21.4). Equations at x >= 980.
- **C, zoom, 36 px per unit** (sol1-second, sol1-solve): ω₁ (200, 694.2, 105.8); right circle (570.3, 476, 324); ω₂ (334.7, 757.2, 42.8). The 16 circle is (-293.7, 224, 576): draw only a faint clipped arc. Equations at x >= 960.
- **D, variant, off scale**: left (500, 570, 230) label 36; right (895.5, 630, 170) label 9; first (712.7, 750.8, 49.2); second (645.4, 777, 23). "not to scale" tag.
- **E, variant answer, true scale, 10 px per unit**: left (400, 440, 360); right (760, 710, 90); first (640, 760, 40); second (580, 777.5, 22.5).
- ω₁ purple tint, ω₂ green tint (the wanted one), the same colours for r and t everywhere.

## Not on screen too early
- Before the pause: no 25, 7, 24, no right triangle, no roots, no "flip". `r` and `t` first appear on asked L0.
- 12/7 not before sol1-r L1. 144/49 is not shown in solution 1 or 2 at all (only as choice E). 12/11 not before sol1-solve L2.
- 144/121 (apart from its plain choice chip) and the tick on B not before sol1-solve L4; L3 shows `t = (12/11)² =` and an empty box.
- Variant: 1/2, 2/3, 3/2 not before their lines in variant-answer; 9/4 not before L3. No choices on the variant card. True-scale E only from variant-answer L0.

## Scenes
- **intro**: figure A from frame 0 without ω's; L0 ω₁ slides up into the gap, on "smaller one" ω₂ pops in beside it. Labels 16 and 9 only.
- **question**: L0 prompt card and A-E chips fade in, figure to the left. L1 marks "radii 16 and 9". L2 marks the ω₁ sentence, ω₁ pulses. L3 the ω₂ sentence, ω₂ pulses. L4 the goal, then chips lit one by one as read, all in the same colour.
- **asked**: one line: chips "radius of ω₁ = r", "radius of ω₂ = t", "find t"; ω₁ / ω₂ named under the figure.
- **try1**: pause card, figure A, prompt and choices.
- **sol1-big**: L0 morph A to B with ω₁ and ω₂ faded out; join centers. L1 `16 + 9 = 25`. L2 heights 16 and 9, `16 - 9 = 7`. L3 shade the right triangle: corners (330, 512), (762, 638) and the right angle at (330, 638), directly
  UNDER the left (taller) center; vertical leg 7, slanted side 25. L4 `25² - 7² = 625 - 49 = 576`. L5 `√576 = 24`, green bracket 24 on the line from x = 330 to 762.
- **sol1-left**: L0 ω₁ fades in, right circle dims; triangle (330, 512), (576.9, 747.1), right angle (330, 747.1); labels `16 + r`, `16 - r`. L1 `(16 + r)² - (16 - r)²`. L2 `(256 + 32r + r²) - (256 - 32r + r²)`, strike both 256s and both r²s, `= 32r + 32r = 64r`.
  L3 `√(64r) = 8√r`, bracket on the line x 330 to 576.9.
- **sol1-right**: L0 triangle (762, 638), (576.9, 747.1), right angle (762, 747.1); `(9 + r)² - (9 - r)²`. L1 `= 36r`, `√(36r) = 6√r`, bracket x 576.9 to 762.
- **sol1-r**: L0 `8√r + 6√r = 24`. L1 `14√r = 24`, `√r = 24/14 = 12/7`.
- **sol1-second**: L0 zoom B to C; bracket x 200 to 570.3, `6√r = 6 × 12/7 = 72/7`. L1 ω₂ fades in; right piece x 334.7 to 570.3 `6√t`. L2 triangle (200, 694.2), (334.7, 757.2), right angle (200, 757.2); `(r + t)² - (r - t)² = 4rt`, with the in-between row `(r² + 2rt + t²) - (r² - 2rt + t²)`.
  L3 `√(4rt) = 2√r√t = 2 × 12/7 × √t = (24/7)√t`, left piece x 200 to 334.7.
- **sol1-solve**: L0 `6√t + (24/7)√t = 72/7`. L1 `× 7` on each term, `42√t + 24√t = 72`. L2 `66√t = 72`, `√t = 72/66 = 12/11`. L3 `t = (12/11)² =` empty box. L4 box fills 144/121 (the one strong beat), chip B green with a tick.
- **sol2**: figure B on the left with brackets 24, 8√r, 6√r. L0 lights them. L1 `length = 2 × √(radius) × √(other radius)`. L2 `24 = 2 × 4 × 3`, `8√r = 2 × 4 × √r`, `6√r = 2 × 3 × √r`, with small tags 4 = √16, 3 = √9. L3 `8√r + 6√r = 24`, a bar under every term `2 × 4 × 3 × √r`, then `1/3 + 1/4 = 1/√r`.
  L4 tags 1/4 on the 16 and 1/3 on the 9 travel down and join on ω₁ as `4/12 + 3/12 = 7/12`. L5 7/12 from ω₁ and 1/3 from the 9 join on ω₂: `7/12 + 4/12 = 11/12`. L6 `√t = 12/11`, `t = 144/121`. L7 pill "gap circles in a chain", words only.
- **traps**: red cards, voiced one lit. L0 E: ω₁ lit in figure B, `r = (12/7)² = 144/49`. L1 D: `√r = 12/7`, tag "ω₁, and not squared". L2 C: red ghost circle (502.8, 774.1, 25.9) in figure B between ω₁ and the 16. L3 `7/12 + 1/4 = 5/6`, `(6/5)² = 36/25`.
  L4 A: second ghost (462.9, 784.7, 15.3) between the first ghost and the 16; `5/6 + 1/4 = 13/12`, `(12/13)² = 144/169`.
- **variant**: L0 figure D, big circles and the first circle. L1 the second circle on the LEFT, beside the 36, "radius = ?". **try2**: pause card, figure D.
- **variant-answer**: L0 morph to E; `1/6 + 1/3 = 1/2` on the first circle (tags 1/√36, 1/√9). L1 `1/2 + 1/6 = 2/3` on the second. L2 flip `3/2`, `(3/2)² =` empty box. L3 9/4.
- **recap**: L0 figure B, ω₁ then ω₂ pulse, each with lines to its two neighbors. L1 four chips: flip the roots, add, flip back, square. L2 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Traps in one line each
A 144/169: two circles too far on the 16 side, `13/12` · C 36/25: gap beside the 16, `7/12 + 1/4 = 5/6` · D 12/7: √r of ω₁ · E 144/49: radius of ω₁.

## TTS notes
"root t", "root r" and "r plus t" are the risky phrases: if `--check` mishears one, reword to "the square root of t" and list the change (move its `captions` key too). Captions use ω₁ / ω₂: check that both glyphs render.

## Thumb
Chip "AMC 10 Practice", hook **"How Tiny?"** ("Tiny?" red). Figure A, big, labels 16 and 9, ω₂ green with a "?" on a leader. No r, t, triangle, choices or answer.

## As built (Composition.tsx)
- Views: question / asked / pause = card (y 122) + choices row (y 388) + figure A at 0.46 scale bottom-left; B and C figures at 0.9 (line y 770, brackets stay above the caption bar); sol2 / traps / recap use B at 0.6.
- Colours: 16-circle blue, 9-circle pink, ω₁ purple, ω₂ green. "not to scale" tag sits right of the figure.
- New scenes `sol1-r`, `sol1-second` (zoom B to C, 4rt triangle). sol1-solve ends with the choice row top-right (B green tick). Traps: four cards (E, D, C, A) in a 2x2 grid, ghost circles on figure B at the C and A lines.
- No 7/12 or 11/12 tags on the figure; the equation rows carry the sums. Narration line A of traps reworded: "The sum is thirteen over twelve, flipped and squared."
