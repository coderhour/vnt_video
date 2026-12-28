# Build brief: 2026-12-28-endless-circles-pizza-slice

Question `amc_practice_amc10_geometry_template:c2-001` (AMC 10, level 4). Answer **B = 18π** (index 1). Variant answer **24**.
Prompt (verbatim): "A sector of a circle has radius \(12\) and a central angle of \(60^\circ\). Circle \(\omega_1\) lies inside the sector and touches both straight sides and the curved side. Circle \(\omega_2\) touches both straight sides and \(\omega_1\) and is nearer the corner. The pattern goes on forever: each new circle touches both straight sides and the circle before it, and is nearer the corner. What is the total area of all the circles?"
Choices: A \(16\pi\), B \(18\pi\), C \(\frac{64\pi}{3}\), D \(24\pi\), E \(\frac{81\pi}{2}\).
Key idea: in a 60° corner a circle runs from 1 to 3 radii from the tip, so each next radius is 1/3 (area 1/9): a geometric series.

Parent: `2026-12-25-endless-circles-three-corners` (side-6 triangle, incircle, three chains). **What differs:**
- The outer shape is a sector with a CURVED side, not a triangle. A straight bottom side appears only in sol2.
- ONE chain, and circle one is part of it. No bottom-left / bottom-right chains, no big-against-little contest, no crown, no √3 anywhere.
- Radius 4 comes from 3 radii = 12 (no Pythagoras), and sol1-big comes BEFORE sol1-ratio.
- New: the pizza payoff (sol1-sum L4-L5), the flat-side swap (sol2 L0-L1), the "less than the slice" check (traps L4), and a backwards variant.

`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, `\dfrac`,
badge "AMC 10-style · Level 4", both pauses `<Countdown seconds={5}>` with the question card visible, chime at the END of each reveal line.

## Figure (compute from formulas; same scale on both axes)
The bank's figure has the corner O at the left. Here it is turned so the tip is at the TOP in every scene, as the voice says ("top piece", "tall").
- Full view, 52 px/unit, tip (440, 156). d = distance straight down from the tip. This is the same pixel size as the parent's full view, so its circle code carries over.
- Straight sides end at (128, 696) and (752, 696). The arc has center = tip and radius 624 px, lowest point (440, 780). Panel x 880-1860.
- Circle k: r = 12/3^k, center on the middle line at d = 2r. Radii 208, 69.3, 23.1, 7.7, 2.6 px; centers y = 572, 295, 202... Draw k = 1 to 5, no gap or overlap; outlines <= 2 px for k >= 2, <= 1 px for k >= 3.
- Circle one touches the right side at (620, 468), the left side at (260, 468) and the arc at (440, 780).
- sol2 triangle: tip (440, 156), base (80, 780) to (800, 780). The base touches the arc and circle one at (440, 780) only, and its corners stick out past the sector.
- Strip cuts at y = 364, 225, 179. They run from side to side.
- Labels: "12" outside one straight side, "60°" by the tip, `\omega_1` and `\omega_2` in the two largest circles (`\omega_2` at 48 px just fits; else use a leader line). No A, B, C on the figure.
- Circle one purple #7b61ff (light fill), all others green #0cc281 (light fill), sector outline ink. Orange for radius marks and the 30° angle. Red only for traps.
- Pizza look (intro and sol1-sum L4-L5 only): warm crust along the arc and pale cheese fill under the same circles, same coordinates.

## Not on screen too early
- Only "12" and "60°" on the figure before sol1-tip. No 30° before sol1-tip L1.
- Radius 4 not before sol1-big L1; 16π (outside the choices) not before L2.
- 1/3 not before sol1-ratio L2, 1/9 not before L3.
- 18π outside the choices, or B highlighted, not before sol1-sum L3. 24π as the slice's area not before L5, nor "3/4".
- Flat bottom side not before sol2 L0.
- Variant: radius shows "?" until variant-sol L3; 64π not before L1, 8 as a radius not before L2.

## Scenes
- **intro**: frame 0 = the whole pizza slice, large, circles complete. L0 a glow runs from circle one to the tip. L1 "covered: ?".
- **question**: full prompt card right, figure left, from the first frame (plain sector, not pizza). L0 outline glows, "12". L1 "60°". L2 circle one draws, its three touch points pulse. L3 circle two draws, three touch points pulse. L4 the rest draw toward the tip. L5 goal underlined. L6 choices A, B, C as read. L7 D, E. L8 calm.
- **asked**: L0 circles glow one after another. L1 sector lightly shaded as a container, chip "all inside one slice".
- **try1**: countdown; question, figure and choices visible.
- **sol1-tip**: only the sector and circle one. L0 the others fade. L1 center dot, dashed middle line, the 60° arc splits into two, one labelled "30°". L2 radius to (620, 468), right-angle mark. L3 the triangle tip-center-touch point fills orange and its mirror image over the right side appears dashed: together an equilateral triangle; "short side = 1 radius, long side = 2 radii"; fade the mirror at the end. L4 two equal ticks tip to center, "2 radii". L5 marks 1 (y = 364, "starts"), 2 (y = 572), 3 (y = 780, "ends").
- **sol1-big**: marks 1-2-3 stay. L0 the arc glows, a bracket "12" along the middle line, and a second 12 swings from the straight side to the middle line (every point of the arc is 12 from the tip). L1 `3r = 12`, `r = 4`. L2 `\pi \times 4^2 = 16\pi`.
- **sol1-ratio**: L0 circle two returns; 1-2-3 marks for circle two left of the middle line (y = 225, 295, 364), for circle one right. L1 the shared point y = 364 pulses. L2 "3 small radii = 1 big radius", then "width x 1/3"; the arrow hops down the chain. L3 a 3 x 3 grid square, one cell of nine filled, `\dfrac13 \times \dfrac13 = \dfrac19`.
- **sol1-sum**: all circles. L0 a card slides over circle one; the rest is framed, and a shrunk copy of the whole chain (scale 1/3 about the tip) lands on it, tag "1/9 of the chain". L1 a bar of nine equal cells: 8 "circle one", 1 "the rest". L2 `16\pi \div 8 = 2\pi`, one cell labelled 2π. L3 `9 \times 2\pi = 18\pi`, badge B, chime. L4 pizza look; a faint full circle of six slices, `\pi \times 12^2 = 144\pi`, one of six slices lit (draw it as a small inset in the panel). L5 `144\pi \div 6 = 24\pi`, then `\dfrac{18\pi}{24\pi} = \dfrac34`.
- **sol2**: L0 dashed flat line through (440, 780), at a right angle to the middle line; the straight sides extend to meet it, the arc fades to a ghost. L1 triangle outline, 60° in all three corners, height "12". The circles do not move. L2 cut at y = 364. L3 thirds marked on the height; a shrunk triangle lands on the top piece. L4 "top piece = 1/9", "bottom strip = 8/9". L5 cuts at 225, 179; the first two strips slide right, enlarged to the same size: same picture. L6 "circle one = 8/9 of all the circles". L7 `16\pi \div 8 \times 9 = 18\pi`, chime. L8 pills "Solution 1: add the endless chain", "Solution 2: cut off a smaller copy".
- **traps**: a red card per choice beside a mini sector. L0 A: only circle one filled, "16π". L1 C: "width x 1/2, area x 1/4", `16\pi \div 3 \times 4 = \dfrac{64\pi}{3}`. L2 D: "area x 1/3" crossed, "area x 1/9" beside it, `16\pi \div 2 \times 3 = 24\pi`. L3 E: `36\pi \div 8 \times 9 = \dfrac{81\pi}{2}`, and a radius-6 circle poking out of the mini sector. L4 the gaps glow, "slice = 24π", then `total < 24\pi`, D and E struck.
- **variant**: same drawing without "12"; the side says "?", card "60° slice, total area of the circles = 72π. Radius of the slice = ?". No choices.
- **try2**: countdown, card and figure visible.
- **variant-sol**: L0 the nine-cell bar, 8 cells lit. L1 `72\pi \div 9 = 8\pi`, `8 \times 8\pi = 64\pi`. L2 `r^2 = 64`, `r = 8`. L3 marks 1-2-3 on the middle line, `3 \times 8 = 24`, badge, chime. L4 two slices side by side, "radius 12, 18π" and "radius 24, 72π" drawn at 1 : 2, `4 \times 18\pi = 72\pi`.
- **recap**: L0 the 1/3 arrow hopping into the corner. L1 "length x 1/3", `area \times (\dfrac13)^2 = \dfrac19`. L2 `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.

## Traps in one line each
A: circle one only · C: radii halve, so areas x 1/4 · D: 1/3 used for areas (it also equals the whole slice's area) · E: first radius 6 = half of 12.

## Thumb
Chip "AMC 10 Practice", hook **"Endless toppings!"** ("toppings!" red). Figure: the pizza slice with all its circles, big. No numbers, no strips, no radius marks.
Title pairs considered: (1) "Circles Forever in a Sector: Total Area?" + "Endless toppings!" (chosen: names the object and the search words); (2) "Shrinking Circles, One Corner: What Total?" + "It never stops!"; (3) "How Much of the Slice Do the Circles Cover?" + "Endless toppings!"; (4) "Can You Add Up Endless Circles?" + "One slice"; (5) "Radius 12, 60°, Endless Circles" + "Add them all". (1) beats (3) because (3) asks a different question from the problem.

## As built (notes)
- Choices A-E are visible from the first frame of `question` and pulse when read; the question card is shortened to fit at 48 px.
- sol1-ratio: circle two's 1-2-3 marks sit left of the figure, circle one's on the right (guide lines to x 880).
- sol2: strips are drawn at 0.5x and 1.5x so both land the same size; traps are one card per choice in a single slot (D shows `area x 1/3` struck, `area x 1/9` beside it).
- narration.json: trap A reworded to "It leaves out all the smaller circles!" (voice mishear).
- After review: `asked` also shows the question and choices; circles 1 and 2 are numbered in `question` / `asked`; thirds are ticked on the height bar (sol2 L3); trap E draws the slice at 0.65x so the whole radius-6 circle fits; variant-sol L4 shows only the two compared slices.
