# Brief: 2026-11-30-three-square-beds  (amc_practice_amc10_algebra_template:c6-088, answer B = √10/3)

60 lines. Contract: narration.json + verify.py (do not change maths or meaning). Hook pattern: real-world setup (three square flower beds: sides add to 10, areas add to 40). Sign-off: "Keep that pencil moving!".
Thumb hook (chosen): **"Think It's √10?"** (√10 in red = choice D, the wrong-root trap). Title: "Sum 10, Squares 40: How Far Can x Swing? | AMC 10 Algebra" (57 chars; no shared word with the thumb).
Title pairs considered: (1) Sum 10, Squares 40: How Far Can x Swing? / Think It's √10?  (2) Three Square Beds, Area 40: Biggest Side? / x Has a Floor?  (3) Largest Minus Smallest x, Squares Sum 40 / Two Equal = Extreme? (gives the method away)  (4) Not √10! Sum 10, Squares 40 (trap in title AND thumb)  (5) Sides Add to 10, Areas to 40: Range of x? / Squeeze Them!
Picked (1): numbers from the problem + the puzzle (x swings between a max and a min) + search words "sum", "squares"; (2) was the runner-up but hides that the question is about a range.
meta.json description has a literal `CHAPTERS` line: replace it with tts.py's chapter list. `"mp4": "pending"` (app-first, no full render).

## Core figure: "three square beds" (reused)
Squares standing side by side on a ground line, left stage. Ground line y = 760, starts at x0 = 160, scale 60 px per metre (total width always 600 px, since x + y + z = 10). Order left→right: x (biggest, primary #0cc281 fill 25%), y (secondary #7b61ff 25%), z (amber/neutral 25%), outlines 4 px. Side labels under each square (x, y, z, ≥ 48 px), and a brace under the whole row "10 m". Area tag "total area 40" above.
Configurations (exact, to scale; widths in px):
- NEUTRAL (intro/question/asked): x = 5, y = (5+√5)/2 ≈ 3.618, z ≈ 1.382 → 300, 217.1, 82.9 px. (Valid point: 25 + 13.09 + 1.91 = 40.) Never label these values on screen.
- MAX (sol1-max L6 onward): x ≈ 5.441, y = z ≈ 2.279 → 326.5, 136.8, 136.8 px. y and z squares get an "=" tick mark.
- TEST x = 4 (sol1-min L3–L4): x = 4, y = 3+√3 ≈ 4.732, z = 3−√3 ≈ 1.268 → 240, 283.9, 76.1 px. The y square is visibly taller than x: outline y in error red #ef4343 with "y > x ✗".
- MIN (sol1-min L5 onward): x = y ≈ 4.387, z ≈ 1.226 → 263.2, 263.2, 73.5 px. x and y get "=" ticks.
Transitions between configs: tween widths smoothly is fine here (every in-between with x ≥ y ≥ z on the circle is valid), BUT the MIN→TEST motion must not be tweened through invalid labels; simplest: cut/cross-fade between configs. Never print the difference 1.05… before the reveal line.
These coordinates are honest (the equal squares are equal because the problem forces it at the extremes; no accidental coincidences).

## Scenes
**intro** (2 lines, ≤ 8 s, figure from frame 0): NEUTRAL beds with flowers/garden tint (simple, no clip art needed). L1: brace "sides add to 10 m" draws under the row. L2: tag "areas add to 40 m²"; the x square pulses with a "?" on it ("how big?").
**question** (L1 name line; L2–L6): question card right side: \(x\ge y\ge z\ge0\), \(x+y+z=10\), \(x^2+y^2+z^2=40\), "largest x − smallest x = ?". Choice chips A \(\dfrac{\sqrt{10}}{6}\), B \(\dfrac{\sqrt{10}}{3}\), C \(\dfrac{2\sqrt{10}}{3}\), D \(\sqrt{10}\), E \(\dfrac{4\sqrt{10}}{3}\) (dfrac, ≥ 48 px), highlight each as read on L5–L6. Beds stay at left, shrunk if needed.
**asked** (2 lines): L1 Mark sweep on "x ≥ y ≥ z" and the x square label "biggest bed". L2: two pills "highest x?" and "lowest x?" then "subtract".
**try1** pause: Countdown seconds={5}, question card + chips visible.

**sol1-max** (chapter "Solution 1: squeeze the other two", 6 lines): L2 the y and z squares group under a bracket labelled "share 10 − x of side" and "40 − x² of area". L3–L4: small side panel "fixed sum 10": bars/pairs 5 + 5 → 25+25 = 50, 6 + 4 → 36+16 = 52, 7 + 3 → 49+9 = 58 (green on 50 = smallest). L5: "y² + z² ≥ equal split". L6: animate NEUTRAL → MAX (x grows, y and z become equal), "y = z" tag.
**sol1-max-eq** (6 lines, equation rows right panel, one idea per row):
 L1 \(y=z=\dfrac{10-x}{2}\)
 L2 \(x^2+2\left(\dfrac{10-x}{2}\right)^2=40\)  then \(x^2+\dfrac{(10-x)^2}{2}=40\)
 L3 \(2x^2+100-20x+x^2=80\) → \(3x^2-20x+20=0\)
 L4 \(x=\dfrac{20\pm\sqrt{400-240}}{6}=\dfrac{20\pm4\sqrt{10}}{6}=\dfrac{10\pm2\sqrt{10}}{3}\) (two rows if too wide)
 L5 number-line strip: average 10/3 marked; minus root ≈ 1.23 crossed (below average), plus root kept.
 L6 boxed \(x_{\max}=\dfrac{10+2\sqrt{10}}{3}\approx5.44\).
**sol1-min** (5 lines): L1 beds all equal 10/3 each (3 equal squares, 200 px each) with "all = 10/3". L2 \(3\cdot\left(\dfrac{10}{3}\right)^2=\dfrac{100}{3}\approx33\ne40\) red ✗. L3 TEST config, rows \(y+z=6,\ y^2+z^2=24\). L4 rows \(yz=\dfrac{36-24}{2}=6\), \(t^2-6t+6=0\), \(y=3+\sqrt3>4\) (show the in-between rows), y square red. L5: animate TEST→MIN with an arrow "x ↓ pushes y ↑", ends at "x = y".
**sol1-min-eq** (7 lines):
 L1 \(z=10-2x\), \(2x^2+(10-2x)^2=40\)
 L2 \(6x^2-40x+60=0\) → \(3x^2-20x+30=0\)
 L3 \(x=\dfrac{20\pm\sqrt{400-360}}{6}=\dfrac{10\pm\sqrt{10}}{3}\)
 L4 minus root: \(x=\dfrac{10-\sqrt{10}}{3}\Rightarrow z=\dfrac{10+2\sqrt{10}}{3}\) — small sketch: z square biggest, red ✗ "z > x".
 L5 boxed \(x_{\min}=\dfrac{10+\sqrt{10}}{3}\approx4.39\)
 L6 \(\dfrac{10+2\sqrt{10}}{3}-\dfrac{10+\sqrt{10}}{3}=\dfrac{2\sqrt{10}-\sqrt{10}}{3}\)
 L7 Answer reveal \(\dfrac{\sqrt{10}}{3}\), chip B lights green, chime at END of line.
**sol2-shift** (chapter "Solution 2: measure from the average", 4 lines): number line 0→6 (x 160→1060, 150 px/unit), average 10/3 at x = 660 as a balance point (triangle fulcrum). L2: dots for x, y, z with arrows a, b, c measured from 10/3, "a + b + c = 0". L3 rows \(\left(\tfrac{10}{3}+a\right)^2=\tfrac{100}{9}+\tfrac{20}{3}a+a^2\) (×3 terms; the middle terms collected as \(\tfrac{20}{3}(a+b+c)=0\), cancel strike on them). L4 \(a^2+b^2+c^2=40-\dfrac{100}{3}=\dfrac{20}{3}\).
**sol2-patterns** (6 lines): two rows of dot patterns on mini number lines: TOP \((2t,-t,-t)\) and BOTTOM \((t,t,-2t)\). Use t = √10/3 ≈ 1.054 → 158 px: TOP dots at 660+316, 660−158 (two stacked); BOTTOM at 660+158 (two stacked), 660−316. L3 squares: \(4t^2+t^2+t^2=6t^2\) and \(t^2+t^2+4t^2=6t^2\) (Mark both "6t²"). L4 \(6t^2=\dfrac{20}{3}\Rightarrow t^2=\dfrac{10}{9}\Rightarrow t=\dfrac{\sqrt{10}}{3}\). L5 brace on the number line from 10/3 + t to 10/3 + 2t labelled "gap = t". L6 tip card "fixed sum → measure from the average".
**traps** (chapter "Common traps", 6 lines): red trap cards, one per line:
 C: \(\dfrac{10+2\sqrt{10}}{3}-\dfrac{10}{3}=\dfrac{2\sqrt{10}}{3}\); L2 adds "but \(3\cdot(\tfrac{10}{3})^2=\tfrac{100}{3}\ne40\)".
 D: \(\dfrac{10+2\sqrt{10}}{3}-\dfrac{10-\sqrt{10}}{3}=\sqrt{10}\), note "z beats x".
 E: \(\dfrac{10+2\sqrt{10}}{3}-\dfrac{10-2\sqrt{10}}{3}=\dfrac{4\sqrt{10}}{3}\); L5 adds "\(\tfrac{10-2\sqrt{10}}{3}\approx1.23<\tfrac{10}{3}\)".
 A: \(\dfrac{\sqrt{10}}{6}=\tfrac12\cdot\dfrac{\sqrt{10}}{3}\) "half the gap".
**variant** (chapter "Your turn: sum nine", 2 lines): card \(x\ge y\ge z\ge0,\ x+y+z=9,\ x^2+y^2+z^2=33\), "largest x − smallest x = ?". No beds needed (or small ones, unlabeled).
**try2** pause: Countdown seconds={5}, variant card visible.
**variant-answer** (chapter "Sum nine: the answer", 3 lines): L1 average 3, \(33-27=6\). L2 \(6t^2=6\Rightarrow t=1\); beds 5,2,2 (300/120/120 px at 60 px/m; total 540). L3 beds 4,4,1 (240/240/60), "5 − 4 = 1" with answer chime at end of line.
**recap** (chapter "Recap", 3 lines, hold 1.5): L1 key-idea card. L2 two mini bed pictures side by side: "max x: y = z" (MAX) and "min x: x = y" (MIN). L3 `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.

## Thumb (lib/Thumb.tsx ThumbFrame)
Chip "AMC 10 Practice". Hook "Think It's √10?" at 96 px with "√10" in red #ef4343. Figure: the three beds in the NEUTRAL config, big (scale ~100 px/m), labels x, y, z, the brace "10" and tag "area 40", a "?" on the x square. No answer, no choices, no captions.
