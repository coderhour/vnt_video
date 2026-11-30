# Build brief: 2026-11-29-wedge-equal-sticks

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-630` (difficulty 5). Answer **8** (third choice,
**C**, index 2). Variant (same rules, 20° wedge) answer **5**.
`narration.json` (50 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, and `captions` overrides 8 lines (subscripts P₁, P₂…, and 7½).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame
(y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Two rays from \(O\) form a \(12^\circ\) angle. Starting at \(O\), Maya draws
segments \(OP_1, P_1P_2, P_2P_3, \ldots\), all of the same length. \(P_1, P_3, P_5, \ldots\) are on the lower ray,
\(P_2, P_4, \ldots\) are on the upper ray, and each new point is farther from \(O\) than the points before it on its ray.
The figure shows the first three segments. What is the greatest number of segments she can draw?"
Choices (in this order): A 6, B 7, C 8, D 9, E 15.

Hook pattern: **real-world setup** ("Maya bounces equal sticks back and forth inside a twelve-degree wedge. How many can
she draw?"). No size claim, no method, no choice ruled out. (Trap-first was out: the tempting 7 sits next to the answer.)

**Near-twin:** `2026-11-18-rays-18-zigzag` (same zigzag of equal sticks, asks for an angle). Don't copy its layout
wholesale; this one is a counting video whose star visual is the base-angle ladder 12 → 84 and the failed 96.

## Global rules
- Full question card (prompt + figure) AND the answer-choice row (A–E) on screen by ~8 s (during question L2–L3). Q L6
  then highlights each chip as it's read.
- Never show 8, "8 sticks", a ✓ on choice C, the full 8-stick zigzag, P₄…P₈, the base angles 36…96, "under 90",
  "7 triangles" or any "+12" pattern before the pause ends. The answer first appears on **sol1-stop L6**
  ("Eight sticks! Choice C.") — L5 ends on "one plus seven is…" with `1 + 7 =` and an empty box, no 8 yet.
- Never show the variant answer 5, its ladder 20/40/60/80/100 or "4 triangles" before variant-answer. The variant
  answer **5** first appears on variant-answer L3.
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Angles at ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Point labels with KaTeX subscripts
  (P_1 … P_8), O plain.
- Answer reveals (sol1-stop L6, variant-answer L3): chime at the END of the line, one strong motion beat.
- Trap cards error red `#ef4343`; the correct count success `#21c45d`; base angles in primary `#0cc281`, top angles in
  secondary `#7b61ff` (keep this color code in both solutions).
- Captions: the voice says "P one"; captions show P₁ (overrides in narration.json). Don't re-derive those.

## Figures (verify.py prints these)
Distances from O along each ray in stick lengths L (true 12°): OP₁ = 1, OP₂ = 1.956, OP₃ = 2.827, OP₄ = 3.574,
OP₅ = 4.165, OP₆ = 4.574, OP₇ = 4.783, OP₈ = 4.783. Lower ray horizontal; upper ray at the wedge angle above it.

**A. Pre-pause figure (intro, question, asked, try1) — OFF-scale, drawn at 25°, labelled "12°".** The bank SVG is to
scale (12°), and a kid who extends a true-scale zigzag on a paused frame just counts 8. At 25° the drawn zigzag extends
to 4 sticks (verify.py: any 23–29° → 4, not a choice, not the variant's 5). Only the first three sticks, one tick mark
each, points O, P₁, P₂, P₃, the 12° arc label at O. With L = 300 px and O = (200, 800): P₁ (500, 800), P₂ (693, 570),
P₃ (886, 800); rays run to x ≈ 1150 (upper ray end ≈ (1150, 357)). Scale/shift it freely to fit next to the card, but keep
25°. Asked L2 adds a small grey note "not drawn to scale".

**B. Solution figure (sol1-*, sol2, traps) — true 12°**, L = 300 px, O = (200, 800):
P₁ (500, 800), P₂ (774, 678), P₃ (1048, 800), P₄ (1249, 577), P₅ (1450, 800), P₆ (1542, 515), P₇ (1635, 800),
P₈ (1604, 502). Rays to x ≈ 1800. **P₈ sits slightly LEFT of P₇ on screen: correct** (OP₇ = OP₈ exactly), don't "fix" it.
Sticks drawn one at a time as their triangle is reached; equations go in the top band (y 120–460). At sol1-first L1
crossfade A → B (no tween of the wedge angle: a morph would show invalid zigzags), showing only sticks 1–3 at first.
The 12° corner is thin: label angles at O, P₁, P₂ with leader lines/zoom bubbles if they don't fit.

**C. Variant card (variant, try2) — OFF-scale at 35°, labelled "20°"** (extends to 3 sticks; verify.py). Three sticks, L =
300 px, O = (200, 800): P₁ (500, 800), P₂ (603, 518), P₃ (705, 800).

**D. Variant answer (variant-answer) — true 20°**, L = 300 px, O = (200, 800): P₁ (500, 800), P₂ (730, 607),
P₃ (960, 800), P₄ (1012, 505), P₅ (1064, 800). (P₄ and P₅ are the same distance from O, again correct.)

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Figure A from frame 0, big, center; the three sticks draw in (O→P₁→P₂→P₃) during the line, a dashed ghost 4th stick (no P₄ label)
with a "?" on "How many can she draw?". Numbers: 12 (the 12° label).

### question, 6 lines
Figure A moves left (scale ~0.75); the prompt card appears right on L1 ("Hi, I'm Vantee.") and the choice row (A 6, B 7,
C 8, D 9, E 15) under it by L2, so both are up by ~8 s.
- L2: highlight "Two rays from O form a 12° angle"; pulse the 12° arc. Numbers: 12.
- L3: highlight "OP₁, P₁P₂, P₂P₃, …, all of the same length"; the three tick marks pulse. Numbers: (subscripts only).
- L4: highlight "P₁, P₃, P₅ … lower ray / P₂, P₄ … upper ray"; tint P₁, P₃ one color and P₂ the other.
- L5: highlight "each new point is farther from O"; small arrows along each ray pointing away from O.
- L6: highlight the question sentence; then the chips pulse one by one as read: 6, 7, 8, 9, 15.

### asked, 2 lines
- L1: a "stick" label replaces "segment" on the figure; shade triangle OP₁P₂ (sticks 1, 2 + ray piece OP₂) pale green,
  with two matching tick marks. No angles yet.
- L2: goal pill "Greatest number of sticks?"; grey note "not drawn to scale" under the figure.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the question card, figure A and choice row still visible.

### sol1-first (chapter "Solution 1: chase the base angles"), 5 lines
- L1: crossfade to figure B with sticks 1–3 only.
- L2: rule card: "2 equal sides → 2 equal base angles" (tiny isosceles icon with two green arcs). Numbers: 2.
- L3: highlight triangle OP₁P₂; green arc 12° at O, then a matching green 12° arc at P₂. Numbers: 12.
- L4: purple arc at P₁ inside the triangle; row `180 − 12 − 12 = 156`. Numbers: 180, 12, 156.
- L5: highlight the straight line O–P₁–P₃; green arc at P₁ on the far side (angle P₂P₁P₃); row `180 − 156 = 24`.
  Numbers: 180, 156, 24.

### sol1-second, 4 lines
- L1: highlight triangle P₁P₂P₃ (sticks 2, 3); 24° green at P₁, then a matching green 24° at P₃. Numbers: 24, 2, 3.
- L2: purple top angle at P₂; row `180 − 24 − 24 = 132`. Numbers: 180, 24, 132.
- L3: zoom bubble at P₂: the top-ray line O–P₂–P₄ (draw stick 4 dashed), the three angles below it: 12 (green),
  132 (purple), "?" (the third, angle P₃P₂P₄). Numbers: 12, 132.
- L4: rows `12 + 132 = 144`, `180 − 144 = 36`; the "?" becomes a green 36°; stick 4 turns solid, with its matching 36°
  at P₄. Numbers: 12, 132, 144, 180, 36.

### sol1-pattern, 2 lines
A "base-angle ladder" column on the right: one green chip per triangle.
- L1: chips 12, 24, 36 with "+12" arrows between them. Numbers: 12, 24, 36.
- L2: sticks 5, 6, 7, 8 draw in one at a time on figure B, each with its green base-angle chip: 48, 60, 72, 84.
  Numbers: 48, 60, 72, 84.

### sol1-stop, 6 lines
- L1: a red ghost chip 96 under 84 on the ladder. Numbers: 84, 96.
- L2: a red would-be triangle sketch with two 96° base arcs; row `96 + 96 = 192 > 180` (red). Numbers: 96, 192, 180.
- L3: from P₈, a dashed red circle arc of radius L meets the lower ray only at P₇ and at a point closer to O (distance
  4.574 L, the mirror of P₆: x = 200 + 300·4.574 = 1572, y = 800); a red ✗ there, with "closer to O". The zigzag
  "stops" (small stop motion). No numbers.
- L4: bracket the ladder 12 … 84: "7 triangles". Numbers: 12, 84, 7.
- L5: stick 1 flashes ("first stick"), then the 7 triangles flash one by one, each adding its new stick (count the TRIANGLES 1–7;
  never display a stick count before L6); row `1 + 7 = ▢`. Numbers: 1, 7.
- L6: the box fills `8`; "8 sticks" badge green, choice C chip green ✓ (strong beat, chime at end). Numbers: 8.

### sol2 (chapter "Solution 2: watch the top angle"), 7 lines
Figure B complete (8 sticks); a purple "top-angle" column replaces the ladder.
- L1: the 7 top angles (at P₁…P₇) pulse purple, no values. No numbers.
- L2: row `top = 180 − 2 × base`; first chip 156. Numbers: 180, 2, 156. (The "2 ×" is "the two base angles".)
- L3: "+12" on each base → "−24" arrows on the top column. Numbers: 12, 24.
- L4: chips 156, 132, 108, 84, 60, 36, 12, one per spoken number, each lighting its angle on the figure.
  Numbers: 156, 132, 108, 84, 60, 36, 12.
- L5: row `12 − 24 = −12 < 0` red; red ✗ chip "8th triangle". Numbers: 12, 24, −12, 0, 8. (The voice says "less than
  zero" and "eighth triangle": both numbers are on screen.)
- L6: "7 top angles → 7 triangles → 8 sticks". Numbers: 7, 8.
- L7: "When to use it" pill: "a fast count: top angle > 0". Numbers: 0.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its letter and value; the voiced card full opacity, others dimmed.
- L1–L2 (E 15): `180 ÷ 12 = 15`; then `15 × 12 = 180` on a "base angle" chip, struck, and a green note
  "each base angle < 90 (they come in pairs)". Numbers L1: 15, 180, 12. L2: 15, 12, 180, 90.
- L3–L4 (B 7): "counted triangles"; `90 ÷ 12 = 7½` → "7 triangles ✓", then "+ 1 first stick". Numbers L3: 7.
  L4: 90, 12, 7½, 7, 1.
- L5 (D 9): figure B's 9 points (O, P₁…P₈) light up with a 1–9 count-up, then "9 points, 8 sticks". Numbers: 9, 1, 8
  (P-subscripts are labels).
- L6 (A 6): ladder 12…84 with its 6 "+12" jump arrows numbered 1–6 vs 7 chips. Numbers: 6, 12, 84, 7.
- L7: habit card "Before each new stick: can its triangle exist?" (text only).

### variant (chapter "Your turn: a twenty-degree wedge"), 2 lines
Figure C (off-scale 35°, label 20°), three sticks, same tick marks. L1: "20°" label pulses. L2: "Greatest number of
sticks?" card. Numbers: 20. No choices, no hints, no ladder.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Twenty degrees: the answer"), 3 lines
Crossfade to figure D (true 20°).
- L1: ladder chips 20, 40, 60, 80 as sticks 2–5 draw in; red ghost chip 100 struck. Numbers: 20, 40, 60, 80, 100.
- L2: "4 triangles" + `1 + 4 = ▢` (box empty). Numbers: 4, 1.
- L3: box fills 5; green "5 sticks" badge, chime at end. Numbers: 5.

### recap (chapter "Recap"), 3 lines
- L1: card "Equal-stick zigzag: each base angle = the last one + the wedge angle". Small ladder icon, no numbers.
- L2: card "Keep going while base angles < 90 · sticks = triangles + 1". Numbers: 90, 1.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Watch where they stop!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"When Does It Stop?"**. Figure: figure A (off-scale 25°, label "12°"), three
solid sticks with tick marks and a dashed ghost 4th stick with a big "?". Never 8, no choice row, no base-angle ladder.

## Title + thumb options (picked: 1)
1. `How Far Can a 12° Zigzag Go? | AMC 8 Geometry` (45) — thumb "When Does It Stop?"
2. `Equal Sticks in a 12° Wedge: How Many Fit? | AMC 8 Geometry` (59) — thumb "Count the Sticks"
3. `Bouncing Sticks in a 12° Wedge: How Many? | AMC 8 Geometry` (58) — thumb "Where Does It End?"
4. `Maya's 12° Zigzag: Most Equal Sticks? | AMC 8 Geometry` (54) — thumb "How Many Bounces?"
5. `One 12° Angle, Equal Sticks: How Many? | AMC 8 Geometry` (55) — thumb "Keep Zigzagging?"
Pick 1 over 2: short enough to read whole on a phone, and it avoids "Equal Sticks … Wedge", the wording of the near-twin
`2026-11-18-rays-18-zigzag` title. Queries "AMC 8 isosceles zigzag problem", "equal segments between two rays angle":
"zigzag", "12°", "equal segments", "isosceles" are in the title or description lines 1–3.

## meta.json
Written at `videos/2026-11-29-wedge-equal-sticks/meta.json` (builder appends chapters to the description).
