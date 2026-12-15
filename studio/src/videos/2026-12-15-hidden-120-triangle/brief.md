# Builder brief: 2026-12-15-hidden-120-triangle

Question `amc_practice_amc10_algebra_template:c5-001` (AMC 10, level 5). Answer **24 (choice B)**.
x² + xy + y² = 27, y² + yz + z² = 16, z² + zx + x² = 43, x, y, z > 0. Find xy + yz + zx.
Contract: `narration.json` (59 lines) + `verify.py` (runs, asserts). App-first: `"mp4": "pending"`, do NOT render video.mp4.
Hook pattern: real-world setup (campfire with three trails). Sign-off: "See you at the next one!".
Title: "Find xy+yz+zx Without Solving for x | AMC 10 Algebra". **Thumb hook: "A Hidden Triangle?"**

## Global rules
- Never show 24 (or "= 24", or any choice value as a result) before `sol1-solve` line 2 ("The answer is twenty-four!"). Choice chips in `question` are fine (all 5 together, no highlight).
- Never show the right-angle mark at B or the words "right angle" before `sol1-build` line 3 ("twenty-seven plus sixteen is exactly forty-three") lands; the mark draws on `sol1-right` line 0.
- Never show x, y, z as decimals anywhere (true values 4.39, 1.35, 3.15 stay hidden; "messy" is said, not shown).
- Do not use S as a variable; the algebra target is **K**, x + y + z is **T**.
- Say/show "√3" consistently as "root three". Use `\dfrac` for every fraction; check ≥ 48 px.
- Chapter pill: The question · Solution 1: the hidden triangle · Solution 2: all algebra · Common traps · Your turn: a variant · Recap.

## Figures (math coords, y up; scale to stage)
**Main figure (to scale):** B = (0, 0), C = (4, 0), A = (0, 3√3 ≈ 5.196), P ≈ (0.987, 0.921).
PA = x ≈ 4.388, PB = y ≈ 1.350, PC = z ≈ 3.150; the three angles at P are exactly 120° (verified). P is inside ABC.
The figure is tall (5.2 high × 4 wide): A top-left, B bottom-left, C bottom-right. Fit it into ~620 px height so it stays above y ≈ 860.
Labels: x on PA, y on PB (short, keep the label outside the segment, it's only ~1.35 units), z on PC. 120° arcs at P (three small arcs, one colour each).
Sides: AB (left vertical) = √27 = 3√3, BC (bottom) = 4, CA (hypotenuse) = √43.
This figure is not misleading: the right angle at B is real (27 + 16 = 43), and nothing else looks special.

**Derivation figure (sol1-pattern):** corner O = (0, 0), side a from O to A' = (−3, 0) (a = 3), side b from O to tip Q = (1, √3) (b = 2), so the angle A'OQ = 120°.
Extension of a past O: dashed from O to F = (1, 0). Perpendicular QF dashed, right-angle mark at F. Outside angle FOQ = 60° (arc).
Short leg OF = b/2, tall leg FQ = b√3/2. Big right triangle A'FQ: base a + b/2, height b√3/2, hypotenuse c = A'Q (A'Q² = 19 = 9 + 6 + 4, consistent, not shown as a number).
Label with letters only (a, b, b/2, b√3/2), no numeric side lengths.

## Scenes

### intro (chapter "The question") — 2 lines
- Frame 0: the three equations (KaTeX, large) on the right; on the left a small stylised campfire with three trails (rays) 120° apart, drawn from frame 0.
- Line 0: the three trails glow in turn (each a third of a turn: small 120° arcs between them).
- Line 1: a soft link (dashed arrow) from the campfire to the equations. No triangle yet.

### question — 6 lines
- Full question card by ~8 s: the three equations + "Find xy + yz + zx" + the 5 choice chips (12, 24, 48, 72, 96). Keep the small campfire icon in a corner.
- Line 2/3/4: highlight the equation being read (row tint), one per line.
- Line 5: highlight the target "xy + yz + zx"; choices row visible (no highlight on any choice).

### asked — 2 lines
- Line 0: the target expression in a green box; "x, y, z one by one" crossed out softly (grey strike).
- Line 1: a small "messy" tag next to x, y, z (a scribble icon), no numbers.

### try1 (pause) — `<Countdown seconds={5}>`, question still visible.

### sol1-pattern (chapter "Solution 1: the hidden triangle") — 7 lines
- Line 0: show x² + xy + y² with the middle "+ xy" in purple; beside it a² + b² = c² (Pythagoras, grey).
- Line 1: a small right-angle sketch morphs to a wider angle; label "120°". Show c² = a² + ab + b² ⟺ angle 120° as the claim (with "?" until line 6).
- Line 2: draw the derivation figure: side a (O→A'), side b (O→Q), 120° arc at O; then the dashed extension O→F.
- Line 3: 60° arc at O between OF and OQ; dashed QF with right-angle mark at F; shade triangle OFQ lightly, tag "30-60-90".
- Line 4: label OF = b/2 and FQ = b√3/2 (each appears as it's said).
- Line 5: highlight big right triangle A'FQ; row: c² = (a + b/2)² + (b√3/2)².
- Line 6: rows: = a² + ab + b²/4 + 3b²/4 (the two b² parts in the same colour, they merge) then = a² + ab + b². Check mark; the "?" from line 1 turns into ✓.

### sol1-build — 4 lines
- Line 0: main figure: point P, then trails PA, PB, PC draw out (x, y, z labels), three 120° arcs.
- Line 1: draw AB (left side), label AB² = 27, and tint equation 1 to link it (x and y are the trails at A and B).
- Line 2: draw BC (label BC² = 16, eq 2 tint), then CA (label CA² = 43, eq 3 tint).
- Line 3: row "27 + 16 = 43" big, the strong beat (pop). Still no right-angle mark.

### sol1-right — 3 lines
- Line 0: right-angle mark at B appears; "right angle at B" pill.
- Line 1: BC = 4, AB = √27 = 3√3 (row √27 = √9·√3 = 3√3).
- Line 2: shade ABC; row: Area = ½ · 3√3 · 4 = 6√3.

### sol1-slices — 4 lines
- Line 0: the three slices PAB, PBC, PCA tint in three colours (same area total as ABC).
- Line 1: focus slice PAB: extend AP past P (dashed), drop the height from B to that line (dashed, right-angle mark), 60° arc at P, label height = y√3/2. (Mirror of the derivation figure.)
  Note: the height foot lies on the extension of AP beyond P; with these coords the foot is outside segment PA, that is expected.
- Line 2: row: ½ · x · (y√3/2) = (√3/4)·xy.
- Line 3: the other two slices get (√3/4)yz and (√3/4)zx; sum row: (√3/4)(xy + yz + zx).

### sol1-solve — 3 lines
- Line 0: row: (√3/4)(xy + yz + zx) = 6√3 (left from slices, right from the right triangle, both colour-linked).
- Line 1: row: xy + yz + zx = 6√3 · 4/√3 (the √3 cancel with a strike on both).
- Line 2: answer reveal "= 24", choice B chip glows green, chime at the END of the line, light confetti.

### sol2-add (chapter "Solution 2: all algebra") — 3 lines
- Line 0: "K = xy + yz + zx" pill (purple).
- Line 1: the three equations stacked, a "+" summing bar; each x², y², z² highlights twice.
- Line 2: row: 2(x² + y² + z²) + K = 86 (27 + 16 + 43 = 86 shown as a small note).

### sol2-subtract — 3 lines
- Line 0: eq 3 − eq 2 stacked; z² cancels (strike both z²).
- Line 1: rows: x² − y² + zx − zy = 27 → (x − y)(x + y) + z(x − y) = 27 → (x − y)(x + y + z) = 27.
- Line 2: "T = x + y + z" pill; then the three rows together: (x − y)T = 27, (x − z)T = 11 (eq 1 − eq 2), (z − y)T = 16 (eq 3 − eq 1), each with its "which minus which" tag.

### sol2-square — 3 lines
- Line 0: row: [(x − y)² + (x − z)² + (z − y)²] · T² = 27² + 11² + 16² = 1106, so the bracket = 1106 / T².
- Line 1: rows: (x − y)² + (x − z)² + (z − y)² = 2(x² + y² + z²) − 2K = (86 − K) − 2K = 86 − 3K.
- Line 2: rows: T² = (x² + y² + z²) + 2K = (86 − K)/2 + 2K = (86 + 3K)/2.

### sol2-finish — 5 lines
- Line 0: row: (86 − 3K) · (86 + 3K)/2 = 1106, then ×2: (86 − 3K)(86 + 3K) = 2212.
- Line 1: row: 86² − 9K² = 2212, with 86² = 7396.
- Line 2: row: 9K² = 7396 − 2212 = 5184.
- Line 3: rows: K² = 576, K > 0 (x, y, z positive) → K = 24 (green, same chime style, small).
- Line 4: two cards side by side: "Picture: spot a² + ab + b² → 120°" (faster, star) vs "Algebra: always works".

### traps (chapter "Common traps") — 5 lines; red trap cards, each with its sum
- Line 1 (A, 12): (√3/2)·K = 6√3 → K = 12. Red strike on the missing ½ ("½ · x · height" with ½ crossed).
- Line 2 (C, 48): Area = 3√3 · 4 = 12√3 (½ missing) → (√3/4)K = 12√3 → K = 48.
- Line 3 (D, 72): red: 6√3 · 4√3 = 72; beside it the right factor 4/√3 in green (no need to repeat 24).
- Line 4 (E, 96): BC = 16 ✗ (red), BC = √16 = 4 ✓; wrong area ½ · 3√3 · 16 = 24√3 → K = 96.

### variant (chapter "Your turn: a variant") — 1 line
- Show: x² + xy + y² = 21, y² + yz + z² = 12, z² + zx + x² = 9. Find xy + yz + zx. (Note the hypotenuse is now the FIRST equation: the twist.)

### try2 (pause) — `<Countdown seconds={5}>`, the variant still visible.

### variant-solve — 4 lines
- Line 0: AB² = 21, BC² = 12, CA² = 9; row 12 + 9 = 21; right-angle mark at **C** (new figure: C at the right angle, CA = 3, CB = 2√3 ≈ 3.46, AB = √21 hypotenuse; e.g. C = (0, 0), A = (3, 0), B = (0, 2√3)).
- Line 1: √12 = 2√3 (row).
- Line 2: Area = ½ · 2√3 · 3 = 3√3.
- Line 3: (√3/4)·K = 3√3 → K = 12 (green, chime at line end).
(Variant answer 12 verified in verify.py; x, y, z ≈ 2.40, 2.88, 0.96 are not shown.)

### recap (chapter "Recap") — 2 lines
- Line 0: card: "a² + ab + b² → a 120° triangle. Find its area two ways." with a mini version of the main figure.
- Line 1: `<SignOff start={at('recap', 1, 0.1)} text="See you at the next one!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
- Chip "AMC 10 Practice". Hook at 96 px: **"A Hidden Triangle?"** ("Hidden" in purple or the trap red, keep "Triangle?" dark).
- Figure: the three equations stacked big on the left (27 / 16 / 43 in bold), on the right the main figure (P with three trails x, y, z, 120° arcs, faint triangle ABC outline with a "?"). No right-angle mark, no area, no 24, no choices.
- Check at 0.25 scale: hook and the three equations readable.
