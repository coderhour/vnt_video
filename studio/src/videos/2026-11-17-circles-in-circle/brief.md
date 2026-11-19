# Builder brief: 2026-11-17-circles-in-circle

Question `amc_practice_amc8_geometry_template:c1-772`. Answer **B = 10π**. Small radius r = 2. Variant answer **40π** (big radius 12, small radius 4).
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers below are 0-indexed within each scene (L0 = first line). 52 lines.

Choices (letters fixed): A 8π · B 10π · C 12π · D 14π · E 18π.

## Global rules
- Never show 10π (or "r = 2", or a 2 / 4 / 5 length label) before it is said (the choices row at `question` L2 / `try1` excepted). r = 2 first appears at `pythagoras` L5; 10π first at `areas` L3.
  Never show 40π, r = 4 or the 6-8-10 triangle before `variant-answer`. No counter/readout sweeping through choice values.
- Hook payoff (gray vs one radius-3 circle: 10π > 9π, by π) is revealed only at `areas` L4.
- Names used everywhere: **big** circle (radius 6), two **middle** circles (radius 3), two **small** circles (radius r). Keep these word labels
  consistent on screen (small grey tags ≥ 48 px when first named in `asked` L0).
- Stage above y ≈ 860; all maths ≥ 48 px; KaTeX rows end before x ≈ 1880; `\dfrac` for any fraction (`\dfrac12`, `\dfrac14`).
- Colors: gray region `#d9d9d9` (as the bank), circle outlines `#333`; center-to-center triangle = secondary purple `#7b61ff`;
  "r" and its segments = primary green `#0cc281`; trap cards red `#ef4343` ✗; confirmed ✓ `#21c45d`. Right-angle square mark at the big center.
- Every number said is on screen at that moment and vice versa (lists per line below).
- Equation rows: any cross-off (`\cancel`) strikes the term on BOTH sides, so the row stays true.

## The figure (base for every scene)
Bank SVG: viewBox −110…110, 17 px per unit: big r 102 (=6), middles at (±51, 0) r 51 (=3), smalls at (0, ±68) r 34 (=2), radius label "6" on a
segment from the center to (−88.3, −51), radius label "3" on (51,0)→(102,0). The figure is drawn true to scale (verified in verify.py).
Math coordinates (y up), units: O = (0,0) big center; M1 = (−3,0), M2 = (3,0) middle centers; S = (0,4) top small center, S' = (0,−4);
top point T = (0,6); tangent point of the top small and right middle circle P = (1.2, 2.4) (on segment M2–S, 3 from M2).
Suggested stage: u = 55 px, O at screen (560, 450) → big circle spans y 120…780, x 230…890. Right panel x ≈ 1000–1880 for equation rows.
Screen y grows down: screen = (560 + 55x, 450 − 55y).

## Scenes

### intro (1 line, figure on screen from frame 0)
- L0: the full figure (gray shaded). One middle circle (right) gets a pulsing outline + tag "radius 3". Header: "Gray part vs one radius-3 circle: which is bigger?"
  Screen numbers: 3 (and the 6 label from the figure may stay). No areas.

### question (4 lines)
- L0: question card text line 1 "A circle with radius 6 holds two circles with radius 3 along a diameter." Draw the horizontal diameter faintly; labels 6 and 3.
- L1: "Two more equal circles each touch the big circle and both circles with radius 3." Briefly flash the touch points of the top small circle (T, P, and its mirror (−1.2, 2.4)).
- L2: "What is the area of the gray region?" + choices row A 8π · B 10π · C 12π · D 14π · E 18π. Full question visible by ≈ 8 s.
- L3: name line: nothing new.

### asked (2 lines)
- L0: tags "big", "middle" ×2, "small" ×2 appear on the circles.
- L1: chips "big radius 6 ✓", "middle radius 3 ✓", "small radius ?" (the ? in green). Goal chip: "find the small radius first".

### try1 (pause, hold 5) — `<Countdown seconds={5}>`, figure + question + choices visible.

### centers (6 lines) — chapter "Solution 1: connect the centers"
Dim the gray a bit; work on the top small circle and the right middle circle only.
- L0: header "Touching circles → connect the centers"; no new numbers.
- L1: dots at O, M1, M2; segment O–M2 with label "3" (and O–M1 "3").
- L2: dot at S; dashed vertical line from O up through S; note "midway → straight above O".
- L3: label "r" on the small circle's radius S–T (green); T marked "top"; bracket O–T labelled "6".
- L4: on O–T: segment T–S labelled "r", segment O–S labelled "6 − r" (green). Show "6 − r" only (no 4).
- L5: segment M2–S drawn through P; split labels "3" (M2→P) and "r" (P→S); total label "3 + r".

### pythagoras (6 lines)
- L0: triangle O–M2–S filled faint purple, right-angle square at O. Side labels: 3 (O–M2), 6 − r (O–S), 3 + r (M2–S, "slanted side").
- L1: row 1: `3^2 + (6 - r)^2 = (3 + r)^2`
- L2: small side note `(6-r)(6-r)`; row 2 left: `9 + 36 - 12r + r^2` (show `= ...` right side as still `(3+r)^2` until L3)
- L3: row 2 complete: `9 + 36 - 12r + r^2 = 9 + 6r + r^2`. Small side note: `(3+r)(3+r)`.
- L4: strike `9` on both sides and `r^2` on both sides (same row), then row 3: `36 - 12r = 6r`.
- L5: row 4: `36 = 18r`, row 5: `r = 2` in a green box. Now the label r on the figure may read "r = 2".

### areas (5 lines) — chapter "Solution 1: subtract the areas"
Right panel rows; on the figure highlight each circle as it is counted.
- L0: big circle outline glows: `\pi \cdot 6^2 = 36\pi`
- L1: middles glow: `\pi \cdot 3^2 = 9\pi`, `\times 2 = 18\pi`
- L2: smalls glow: `\pi \cdot 2^2 = 4\pi`, `\times 2 = 8\pi`
- L3: `36\pi - 18\pi - 8\pi = 10\pi`; the gray region itself pulses/glows (white circles stay white); answer badge "10π · Choice B", chime at line END.
- L4: hook payoff: gray chip `10π` next to one middle circle chip `9π`, a ">" between, tag "bigger by π". Screen: 9π, 10π, π.

### famous (5 lines) — chapter "Solution 2: spot a famous triangle"
- L0: the triangle O–M2–S alone (big, centered or right side), sides 3, 6 − r, 3 + r. Header "no multiplying out".
- L1: side labels emphasised; chip "try whole numbers".
- L2: table row "r = 1 → 3, 5, 4": the slanted side reads 4 but the up side is 5; red ✗ + note "slanted side must be longest". (Show ONLY 3, 5, 4 and 1.)
- L3: table row "r = 2 → 3, 4, 5" ✓ green; `3^2 + 4^2 = 25 = 5^2`; tag "famous 3-4-5 right triangle" (on screen only).
- L4: two arrows on the triangle: up side "6 − r ↓ shrinks", slanted side "3 + r ↑ grows" as r grows; note "only one r works".

### half (3 lines)
- L0: one middle circle beside the big circle; labels "radius 3 = half of 6"; `\dfrac12 \times \dfrac12 = \dfrac14` of the area.
- L1: equation rows / area bars only (do NOT draw the middle circles as filling the halves; they leave gaps): `\dfrac12 \times 36\pi = 18\pi`, then `18\pi - 8\pi = 10\pi` ✓.
- L2: summary chip "Famous triangle? Try small whole numbers."

### traps (6 lines) — chapter "Common traps"
One red trap card per choice, each with its working; figure on the left with the relevant circles highlighted.
- L0: card A `8\pi`: `4\pi + 4\pi = 8\pi` — only the two small circles glow (white); ✗ "white, not gray".
- L1: card C `12\pi`: `2 \times \pi \times 6 = 12\pi`; the big circle's outline traces around (distance around).
- L2: card D `14\pi`: header only "only ONE small circle taken away".
- L3: `36\pi - 18\pi - 4\pi = 14\pi`; the bottom small circle flashes red "missing".
- L4: card E `18\pi`: `36\pi - 18\pi = 18\pi`; both small circles flash red.
- L5: habit chip "Count every white circle: 4" with the four white circles numbered 1–4.

### variant (2 lines) — chapter "Your turn: a bigger circle"
- L0: same figure redrawn with labels "12" (big radius) — no small-circle numbers. Card: "Big radius 12".
- L1: label "6" on a middle radius; question "Gray area = ?". No r value, no triangle numbers.

### try2 (pause, hold 5) — `<Countdown seconds={5}>`, variant figure + its question visible.

### variant-answer (7 lines) — chapter "Radius twelve: the answer"
- L0: triangle O–M2–S with sides 6, 12 − r, 6 + r (right-angle mark at O).
- L1: "r = 4 → 6, 8, 10" ✓; `6^2 + 8^2 = 100 = 10^2`.
- L2: tag "3-4-5 × 2"; `r = 4` box.
- L3: `\pi \cdot 12^2 = 144\pi`; middles `\dfrac12 \times 144\pi = 72\pi`.
- L4: `\pi \cdot 4^2 = 16\pi`, `\times 2 = 32\pi`.
- L5: `144\pi - 72\pi - 32\pi = 40\pi`; answer badge "40π", chime at line END.
- L6: side row `2 \times 2 = 4`, `4 \times 10\pi = 40\pi` ✓.

### recap (3 lines) — chapter "Recap"
- L0: figure with all center-to-center segments drawn; header "Circles touch → connect the centers".
- L1: two mini diagrams side by side: outside touching "center to center = radius + radius"; inside touching "center to center = big radius − small radius" (words, no letters).
- L2: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next puzzle!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"Find the gray area!"** (alt: "How big is the gray?"). The bank figure big on the right, gray shaded,
labels 6 and 3 only. No r value, no 10π, no choices.

## meta.json text
- title (69 chars): `AMC 8 Practice: Circles Inside a Circle Area — Bigger Than You Think?`
- description:
  ```
  AMC 8 practice problem on circles inside a circle, solved by connecting the centers and using the Pythagorean theorem (Level 5 of 5).
  A big circle holds four smaller circles that all touch. Find the hidden radius, then the gray area left over.
  Two ways: work it out with algebra, or spot a famous right triangle. Plus the traps behind every wrong choice and a your-turn variant.

  <chapter lines from tts.py>
  ```
- pinned_comment: `Is the gray part bigger than one radius-3 circle? And what is its area? Comment your answer before you watch the solution!`
