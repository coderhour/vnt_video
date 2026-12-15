# Build brief: 2026-12-15-circle-wedged-at-c

AMC 10-style explainer (app-first, `"mp4": "pending"`), question `amc_practice_amc10_mixed_template:c4-149` (difficulty 5).
Answer **14 − 6√5 ≈ 0.584** (choice A, index 0). Variant (rectangle AB = 10, BC = 5) answer **15 − 10√2 ≈ 0.858**.
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin (keep visuals different):** `2026-11-15-circle-through-rectangle` (AMC 8) solves only the first half (circle
through A, B touching CD, by Pythagoras on the half-chord). Not a twin (ours adds the corner circle, the AMC 10 part), but
publish apart. Don't reuse its "ball kissing the ceiling" picture; our first half uses coordinates (Sol 1) and crossing
chords (Sol 2). Not related: `2026-12-15-squares-over-101` (same id c4-149, other bank).

Bank prompt (verbatim on the question card): "Square \(ABCD\) has side length \(8\). Circle \(\omega\) passes through \(A\)
and \(B\) and touches side \(\overline{CD}\). A smaller circle sits in the corner at \(C\): it touches sides
\(\overline{BC}\) and \(\overline{CD}\) and touches \(\omega\) from the outside. What is the radius of the smaller circle?"
Choices (in this order, lettered A–E): \(14-6\sqrt5\), \(12-8\sqrt2\), \(1\), \(\sqrt{41}-5\), \(2\).
The bank has no figure: draw it from the coordinates below.

Hook pattern: **direct challenge, plain question** ("Arabella squeezed a small circle into this corner. Could you find its
radius?"). No size claim, no choice ruled out, no method named.

## Letter collision
Points A, B, C, D and choices A–E share letters. Choice chips: "A  14 − 6√5" style with the letter in a grey pill; figure
point labels in bold dark text, italic, next to the vertices. The narration always says "Choice X" for choices.

## Global rules
- **Full question card AND the choice row on screen by ~8 s** (question L1–L2). Figure from frame 0.
- **Off-scale rule: the small circle is NOT drawn before the pause** (intro, question, asked, try1, and the thumb). The
  configuration is rigid: any drawing that keeps all three touches has radius 0.584 × (side/8), nearest the answer; inflating
  it opens a visible gap. Pre-pause, mark corner C with a pulsing red "?" chip (no ring, no dashed outline). The square and
  ω may be drawn to scale (ω's radius 5 is not a choice). Only label on the pre-pause figure: "8" on side AB.
- Same in the variant: no small circle until variant-answer L4; corner C gets the "?" chip.
- Never show 14 − 6√5 highlighted, a ✓, "≈ 0.58" or "s =" any value before sol1-solve L6. The lead-in L5 shows only
  "s = ?" Never show 15 − 10√2, √200, "k = 0" or "half circle" before variant-answer.
- Shown == said: each line's new numbers are exactly those listed. Every spoken result stays on screen ≥ 2 s.
- KaTeX ≥ 56 px; use `\dfrac` / `\sqrt{}`; never `\tfrac`. Never chain equations (`16k = 48` and `k = 3` are two rows).
- Reveals (sol1-solve L6, variant-answer L5): chime at the END of the line; answer chip success `#21c45d`.
- Traps in error red `#ef4343`. ω stroke primary `#0cc281`; small circle and its radius s in secondary `#7b61ff`.

## Figure coordinates (main), 65 px per unit, A = (200, 700)
px(x, y) = (200 + 65x, 700 − 65y). Square: A (200,700), B (720,700), C (720,180), D (200,180).
ω: center O = px(4,3) = (460,505), radius 325 px; touches CD at M = px(4,8) = (460,180); lowest point (460,830) (inside
stage; the part below AB is drawn, lighter). Small circle (post-pause only): center P = px(8−s, 8−s) = (682.1, 217.9),
radius 37.9 px. It is small: from sol1-small on, add a **zoom lens** on corner C: a circle at (900, 300), r 150,
showing corner C at ×4, with a thin leader line to C. Equations live in the right panel x 1090..1880 (rows ≥ 56 px).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: square + ω big and centered (use the coordinates above, whole group may be shifted/scaled), corner C "?" chip
pulsing. "Arabella" not drawn (no character art needed). Numbers: none.

### question, 6 lines
Figure slides left (the coordinates above); prompt card on the right with the choice row beneath it, both in on L1.
- L2: highlight "Square ABCD … side length 8"; "8" label on AB. Numbers: 8.
- L3: highlight "passes through A and B … touches CD"; pulse A, B, then a dot at M.
- L4: highlight the small-circle sentence; the "?" chip at C pulses; BC and CD flash.
- L5: choice chips A, B light as read. L6: chips C, D, E light.

### asked, 2 lines
- L1: ω traced over once, dots at A, B, M. L2: "?" chip at C; goal row "radius of the corner circle = ?".

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, figure (still no small circle) + question + chips visible.

### sol1-omega (chapter "Solution 1: coordinates"), 6 lines
- L1: axes appear along AB and AD; labels A (0,0), B (8,0). Numbers: 0, 8.
- L2: dashed vertical line x = 4 through M; O slides along it. Numbers: 4.
- L3: O marked "(4, k)", vertical segment O→M labelled "8 − k"; "y = 8" on CD. Numbers: 8, k.
- L4: radius O→A drawn, labelled "8 − k"; right triangle O, (4,0), A shaded with legs 4 and k. Row: `4^2 + k^2 = (8-k)^2`.
- L5: Row: `16 + k^2 = 64 - 16k + k^2`; both k² flash and fade (cancel). Numbers: 16, 64.
- L6: Rows `16k = 48`, then `k = 3`; O snaps to (460,505); radius label becomes 5; the triangle shows 3, 4, 5.

### sol1-small, 5 lines (small circle appears now, purple, + zoom lens on C)
- L1: small circle drawn in corner C; its two radii to BC and CD labelled s.
- L2: P labelled "(8 − s, 8 − s)"; faint diagonal from C toward A through P.
- L3: segment O→P through the touch point, labelled "5 + s" (5 on ω's part, s on the small part).
- L4: right triangle O, (8−s, 3), P: horizontal leg "4 − s", vertical leg "5 − s".
- L5: Row `(4-s)^2 + (5-s)^2 = (5+s)^2`.

### sol1-solve, 7 lines
- L1: Row `41 - 18s + 2s^2 = 25 + 10s + s^2`. L2: Row `s^2 - 28s + 16 = 0`.
- L3: Row `s = 14 \pm \sqrt{180}`, then `\sqrt{180} = 6\sqrt5`.
- L4: "14 + 6√5 ≈ 27" struck out in red, next to a tiny "8" side for comparison.
- L5: "s = ?" box. L6 (reveal): `s = 14 - 6\sqrt5` in green, chime at line end. L7: choice chip A ticked; "≈ 0.6"
  small grey note ("a little under 6 tenths").

### sol2 (chapter "Solution 2: crossing chords"), 6 lines
Fresh figure (same coordinates). Full ω, vertical diameter M → N=(4,0) → bottom point Q=(4,−2).
- L1: diameter M→Q drawn; AB highlighted as a chord crossing it at N.
- L2: segments AN = 4, NB = 4, MN = 8, NQ = "?" then 2. Row `4 \times 4 = 8 \times 2`; then "diameter = 10".
  Numbers: 4, 8, 2, 10.
- L3: back to triangle O–(8−s,3)–P (lens on), up leg "5 − s", hypotenuse "5 + s" glow.
- L4: Row `(5+s)^2 - (5-s)^2 = 4 \cdot 5 \cdot s = 20s`. Numbers: 4, 5, 20.
- L5: Row `(4-s)^2 = 20s`, with "= same equation" tag.
- L6: small card "Both radii on one leg: R + r and R − r".

### traps (chapter "Common traps"), 5 lines (red cards, each with a mini figure)
- L1: chip B. Mini figure: the inscribed circle (center (4,4), radius 4) in red dashed instead of ω.
- L2: chip C. ω's center at height 3 but drawn with radius 4 (red dashed), not touching CD.
- L3: chip D. Red segment from C toward O, from C to where it meets ω, labelled √41 − 5.
- L4: chip E. Purple circle of radius 2 at (6,6) (px (590,310), r 130) — it visibly overlaps ω.
- L5: segment from (6,6) to O labelled √13 (< 4); "2 + 5 = 7" row; overlap region shaded red.

### variant (chapter "Your turn: a variant"), 2 lines
Rectangle 10 × 5, 60 px/unit, A (220,640), B (820,640), C (820,340), D (220,340). Labels "10" on AB, "5" on BC.
- L1: rectangle in. L2: the circle through A and B touching CD (center (520,640), r 300 — draw it, it's the full circle,
  lower half lighter); corner C gets the "?" chip. Do NOT label its center, k or "half circle".

### try2 (pause, hold 5)
Variant figure + question text, no choices, no small circle.

### variant-answer, 5 lines
- L1: Row `25 + k^2 = (5-k)^2`, then `k = 0`; center dot snaps onto AB at (520,640); "radius 5".
- L2: Rows `(5-s)^2 = 20s` and `s^2 - 30s + 25 = 0` (still no small circle).
- L3: Rows `s = 15 \pm \sqrt{200}`, `\sqrt{200} = 10\sqrt2`; the plus root struck out.
- L4: small circle appears at C (center (768.5, 391.5), r 51.5 px); "s = ?". L5 (reveal): `s = 15 - 10\sqrt2` green, chime.

### recap (chapter "Recap"), 2 lines
- L1: two-row card: "Corner circle → center on the diagonal" and "Touching circles → add the radii, then Pythagoras".
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Slide a coin into a corner. Happy measuring!" />`
  (spoken sign-off: "Slide a coin into the corner of a book tonight, and watch it hug both edges. Happy measuring!")

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"How Small Is It?"**. Figure: square + ω big, corner C with a red "?" in a
magnifier circle (no small circle drawn, no numbers except "8"). No answer, no choices.

## Title / thumb pairs considered
1. Small Circle Wedged at Corner C: Radius? | AMC 10 Geometry — thumb "How Small Is It?" ← **picked** (names the
   setup a searcher sees; thumb asks the size in other words)
2. Circle Through A and B, Then One More | AMC 10 Geometry — thumb "Fit the Corner?" (runner-up: vaguer for search)
3. Side 8 Square, Two Touching Circles | AMC 10 Geometry — thumb "Squeeze It In?"
4. The Circle Hiding in Corner C | AMC 10 Geometry — thumb "Radius?" (too thin)
5. Square, Big Circle, Corner Circle: Radius? | AMC 10 Geometry — thumb "Can You Fit It?" (66 chars, too long)
