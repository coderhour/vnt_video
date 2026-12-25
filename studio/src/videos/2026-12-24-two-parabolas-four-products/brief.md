# Builder brief: 2026-12-24-two-parabolas-four-products
Answer: 3 (choice C). Hook pattern: real-world setup (satellite dishes; a dish's side profile is a parabola). Sign-off: `SignOff text="Happy solving!"`.

## Shared figure (draw from formulas, y up, equal scale on both axes)
- Window x, y from -4.6 to 4.0. About 84 px per unit gives 722 px square; keep it above screen y = 860. Left half = figure, right half = equations. Clip curves to the window. Label the axes x and y.
- U (purple): y = x^2 - 4, vertex (0, -4), x-intercepts (-2, 0), (2, 0). C (green, sideways): x = y^2 - 4, vertex (-4, 0), y-intercepts (0, -2), (0, 2). Draw C by stepping y, not x.
- Meeting points, compute exactly in code: P = ((1+√17)/2, same) ≈ (2.56, 2.56); Q = ((1-√17)/2, same) ≈ (-1.56, -1.56); R = ((-1+√13)/2, (-1-√13)/2) ≈ (1.30, -2.30); T = R swapped ≈ (-2.30, 1.30).
- One point lies in each quadrant. The curves cross the axes at ±2, which are NOT meeting points: put no dots there.
- Line M (mirror): y = x (through P, Q). Line N: x + y = -1 (through R, T). They cross at (-0.5, -0.5), which is not on either curve: no dot there.
- "Signed rectangle" of a point = rectangle with corners at the origin and the point. All four are in different quadrants, so they never overlap. P: 6.56 (green), Q: 2.44 (green), R: -3 (red), T: -3 (red).

## Never show X before line Y (line numbers are 1-based in each scene)
- No coordinates or decimals before sol2-mirror line 3; before that the points are bare dots.
- Lines M and N only from sol1-split line 2.
- 9 only from sol1-online line 6 (except as choice D), -3 as a product only from sol1-offline line 5, the total 3 and any highlight on choice C only from sol1-offline line 6.
- Variant answer 7, its lines and its products only in variant-answer, on their lines. No choice row for the variant.
- Choices are A -6, B 0, C 3, D 9, E 15, all in one neutral style until the reveal.

## Scenes
- intro: both curves already on screen at frame 0, thick, styled as two dishes (a small feed-horn at each focus: U (0, -3.75), C (-3.75, 0); no axes, no equations). L1: pulse U on "faces up", C on "faces right". L2: the four dots pop in one at a time.
- question: the dishes fade to plain curves, axes fade in. Full question text card is up at once with both equations in Tex. L1: tint each equation in its curve's colour. L2: highlight "sum of the four products". L3: choice row, each choice as it is read.
- asked: L1: just the figure. L2: one point pulses, card "product = x · y". L3: four empty slots "▢ + ▢ + ▢ + ▢ = ?", each joined to a dot by colour.
- try1: Countdown 5; question, figure and choices stay visible.
- sol1-subtract: L1: the two equations stacked; x and y visibly trade places in the first and it becomes the second; faint mirror flip of U onto C (no line drawn yet). L2: strike both -4 terms in the stacked subtraction. L3: y - x = x² - y². L4: y - x = (x - y)(x + y). L5: 0 = (x - y)(x + y) + (x - y), with both (x - y) highlighted. L6: (x - y)(x + y + 1) = 0, boxed.
  On L5 show the small note "-(y - x) = +(x - y)": that is where the plus comes from.
- sol1-split: L1: split the boxed product into two cards, x - y = 0 | x + y + 1 = 0. L2: draw line M with card "y = x", then line N with card "x + y = -1". L3: P, Q take the first line's colour, R, T the second's.
- sol1-online: dim line N, R, T. L1: xy = x·x = x². L2: x = x² - 4. L3: x² = x + 4, so xy = x + 4. L4: x² - x - 4 = 0, then x = (1 ± √17)/2. L5: (1+√17)/2 + (1-√17)/2 = 2/2 = 1, strike +√17 and -√17. L6: (x₁ + 4) + (x₂ + 4) = 1 + 4 + 4 = 9; keep a "y = x: 9" chip.
- sol1-offline: dim line M, P, Q. L1: y = -1 - x. L2: -1 - x = x² - 4. L3: x² + x = 3. L4: xy = x(-1 - x) = -(x² + x). L5: xy = -3, then stamp -3 at both R and T. L6: 9 - 3 - 3 = 3, tick choice C, chime at the END of the line.
- sol2-line: L1: title card "sum and product of roots" with x² + bx + c = 0: sum = -b, product = c. L2: x² - x - 4 = 0. L3: r + s = 1, r·s = -4. L4: r² + s² = (r + s)² - 2rs. L5: 1² - 2(-4) = 1 + 8 = 9. Use the letters r and s only on screen.
- sol2-mirror: L1: fold across y = x, R lands on T; labels (p, q) and (q, p). L2: x² + x - 3 = 0, "p and q are its two roots" (one curve gives both x values, and y at one point is x at the other). L3: product of roots = -3, then -3 - 3 = -6, 9 - 6 = 3; at the same time fill the four signed rectangles, labelled 6.56, 2.44, -3, -3 with "≈" on the first two. L4: small "pick this when…" pill.
- sol2-bonus: L1: the 4s in both equations flip to 6s (figure may stay as is, dimmed, or be hidden: do not show the old points with the new equations). L2: 9 → 13 (= 1 + 6 + 6), -3 → -5, twice. L3: 13 - 5 - 5 = 3, "still 3!".
- traps-half: L1: D card "6.56 + 2.44 = 9" (use ≈ for the parts), only P, Q lit. L2: A card "-3 - 3 = -6", only R, T lit.
- traps-sign: L1: E card "9 + 3 + 3 = 15" in red against "9 - 3 - 3 = 3". L2: zoom on R (+, -) and T (-, +); "(+)(-) = (-)". L3: B card "x values: 1 + (-1) = 0" (1 from the pair on y = x, -1 from the other pair).
- variant: new curves y = x² - 2x (vertex (1, -1)) and x = y² - 2y (vertex (-1, 1)), window -1.8 to 3.8, equal scale. L2: four unlabelled dots at (0, 0), (3, 3), ((1+√5)/2, (1-√5)/2) ≈ (1.62, -0.62) and its swap.
- try2: Countdown 5; variant question and figure visible.
- variant-answer: L1: (x - y)(x + y - 1) = 0. L2: y = x: x = x² - 2x, x² = 3x, x = 0 or 3. L3: 0·0 = 0, 3·3 = 9. L4: y = 1 - x: 1 - x = x² - 2x, x² - x = 1. L5: xy = x(1 - x) = -(x² - x) = -1, twice; 0 + 9 - 1 - 1 = 7, chime at the END.
- recap: L1: swap arrows between the two equations, then "subtract → factor". L2: both lines with the four dots and "xy, not x". L3: SignOff.

## Thumb
- Chip "AMC 10 Practice". Hook: "Think it's 9?" with 9 in red (9 is wrong choice D). Shares no key word with the title.
- Figure: U and C, thick, with four large dots at the meeting points and light axes. No lines, numbers, 3 or choices.
- Title + thumb pairs considered:
  1. "Two Parabolas Cross 4 Times: Now Multiply!" + "Think it's 9?" (chosen)
  2. "Two Parabolas, Four Products, One Sum" + "Lost a minus?"
  3. "Swap x and y: What Happens?" + "Four dots, 1 sum"
  4. "Don't Solve for x in This One!" + "Skip the roots?"
  5. "Four Crossing Points, Messy Roots" + "Not 15!"
  Pair 1 beats pair 2 because it shows the puzzle in the title and names a specific trap on the thumb.
