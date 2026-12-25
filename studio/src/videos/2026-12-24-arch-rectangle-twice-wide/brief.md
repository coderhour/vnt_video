# Build brief: 2026-12-24-arch-rectangle-twice-wide
AMC 8-style explainer, `amc_practice_amc8_geometry_template:c1-803` (Level 4). Answer **36** (Choice C, index 2). Variant answer **60**.
Nearest video: 2026-11-16-square-in-semicircle (NEAR: a square there; same radius-to-corner idea).
Prompt (verbatim): "A rectangle sits inside a semicircle with radius 6. Its bottom side lies on the diameter and its two top corners are on the arc, as shown. The rectangle is twice as wide as it is tall. What is its area?"
Choices in order: A 18, B 24, C 36, D 48, E 72.
## Global rules
- Line numbers are 1-based within each scene. `caption_digits` is on. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, `\dfrac` only, one equation per row (never a chain).
- Shown == said: each number appears on the line that says it. All 5 choices are plain chips until the reveal line. Trap cards #ef4343, correct #21c45d.
- Badge / chips say "AMC 8-style". Pause cards: Countdown 5. Reveal lines: chime at the end of the line.
- Never show the variant answer 60 before its own line in variant-answer.
## Figure (OFF-scale before the pause; asserted in verify.py)
Half circle radius 400 px, center O. Pre-pause rectangle: half-width 367, height 160 (height 0.40 of the radius; a ruler gives 18, 24 or 72, never 36).
Label 6 on the right half of the diameter, as in the bank figure. A chip says "width = 2 × height". From triangle L1 morph to true shape: half-width 283, height 283.
Before the pause: no radius to a corner, no h, no right triangle. Never show 36 as the area before area L4 (area L1 and L3 show it only as 6 × 6).
## Scenes
- intro L1: off-scale figure, "6" glows, "Area = ?".
- question L2: half circle and bottom side; L3: corner dots on the arc, chip "width = 2 × height"; L4: choice chips.
- asked L1: a radius sweeps around the arc, ending on the diameter (not on a corner); L2: rectangle sides "?", inside shaded.
- triangle L1: morph to true shape, h on the side, 2h on the base; L2: mirror line through O; L3: O to right side labelled h; L4: radius to the top right corner, 6; L5: triangle filled, legs h, h, long side 6.
- area L1: "h² + h² = 6²", "2h² = 6 × 6"; L2: "area = 2h × h = 2h²"; L3: both 2h² terms glow, "area = 6 × 6"; L4: 36, chip C green; L5: h stays "?".
- mirror L1: flip over the diameter; L2: full circle and joined shape; L3: 2h by h + h, "square"; L4: both diagonals, four colored triangles, right-angle mark at O; L5: legs 6 and 6, "\dfrac{6 × 6}{2} = 18"; L6: the upper rectangle's area = two triangles (show: upper rectangle holds the whole top triangle and half of the left and right ones), "18 + 18 = 36"; L7: when-to-use pill.
- traps L1 (A 18): one h by h square, half of the rectangle; L2 (E 72): the whole mirrored square; L3: row "2h² = area" and "2h² = (center to corner)²"; L4 (B 24): 2:1 rectangle with corner at 0.816 r, short of the arc; L5 (D 48): corner at 1.155 r, past the arc.
- variant: radius 10, "width = 6 × height", off-scale: half-width 334, height 220 of radius 400 (true height is 126, half-width 379).
- variant-answer L1: true shape, 6h and 3h; L2: legs 3h, h, long side 10; L3: "9h² + h² = 100", "10h² = 100"; L4: "h² = 10", "6h × h = 6h²"; L5: "6 × 10 = 60".
- recap L1-L2: the radius and triangle; L3 SignOff "Bye for now!".
## Traps
A h², width forgotten (bank). E doubled again (bank) = the mirrored square. B corner inside the arc. D corner outside the arc.
## Thumb
Hook "How Much Fits?" with the off-scale figure and "6". No h, no radius to the corner, no 36.
