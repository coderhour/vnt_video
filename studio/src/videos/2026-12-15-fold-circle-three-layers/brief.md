# Builder brief: 2026-12-15-fold-circle-three-layers

Question `amc_practice_amc10_geometry_template:c2-058` (AMC 10, level 5). Answer **B: 16π/3 − 8√3** (≈ 2.90).
App-first (`"mp4": "pending"` in meta.json): do NOT render video.mp4.
Contract: `narration.json` (58 lines) + `verify.py` (brute-force fold simulation on a grid, asserts pass). Don't change maths or meaning.
Hook pattern: **surprise** ("its edge lands exactly on the center", true: verify.py checks the arc's far point reflects onto O).
Sign-off: "See you at the next one!" (`<SignOff text="See you at the next one!" />` on recap[2]).
Note: same final value as `2026-11-30-obtuse-lens` (same lens of two radius-4 circles 4√3 apart), but a different problem
and key idea (folding = reflecting the arc). Not a duplicate; don't reuse that video's wording.

## Figure (maths coordinates, y up; one figure used in every scene)
- Disk: O = (0, 0), R = 4. B = (0, 4) (top). A = (−2√3, −2) ≈ (−3.464, −2). C = (2√3, −2) ≈ (3.464, −2).
  ABC is an equilateral triangle (side 4√3) inscribed in the circle; chords AB and BC are drawn, AC is NOT drawn
  (only as a faint dashed side on asked[1]).
- Midpoints: M1 = (−√3, 1) on AB, M2 = (√3, 1) on BC. |OM1| = |OM2| = 2.
- Mirror centers: P = (−2√3, 2) (O reflected across AB), Q = (2√3, 2) (O reflected across BC). P and Q lie ON the
  original circle, at the middles of arcs AB and BC: P is exactly the flap's farthest point (the point that folds onto O).
  Draw P as a dot labelled "P" there after the fold (that paper has been folded away, so it's an empty spot).
- Folded arcs: arc of circle (center P, r 4) from A through O to B; arc of circle (center Q, r 4) from B through O to C.
  Flap AB after folding = region between chord AB and the P-arc (inside the disk, on O's side). Flap BC likewise.
  Each folded flap touches the other chord only at B (tangent there), so nothing hangs off.
- Three-layer lens = intersection of the two flaps = intersection of disks(P,4) and (Q,4): tips at O and B, widest at
  y = 2, half-width 4 − 2√3 ≈ 0.54 on each side of segment OB. It is thin: zoom (~1.6×) on the OB region in sol1-area / sol2.
- Scale: about 95 px per unit, center O around (560, 470) for a left-figure / right-panel layout; keep everything above y ≈ 860.
  Chord A C at y = −2 is the lowest drawn line besides the circle (bottom of circle y = −4).
- Colours: base disk light paper grey-white with a #333 outline; flap AB translucent primary #0cc281; flap BC translucent
  secondary #7b61ff; the lens where both overlap = a solid darker fill (not two stacked transparencies, give it its own
  path) with a "3 layers" tag. Traps in #ef4343, correct in #21c45d.
- Fold animation: animate the cap rotating about the chord (scaleY of the cap across the chord axis, 1 → −1, ~0.8 s),
  then it rests as the flap. Never show a three-layer area value before sol1-area[6].

## Scenes
**intro** (figure from frame 0: disk, O, chord AB only)
- [0] fold cap AB over the chord; the arc's far point slides to O; a pulse ring on O when it lands ("exactly on the center").
- [1] chord BC appears, fold its cap; lens flashes dark with "3 layers?" tag. No numbers.

**question** (full question card on the right by ~8 s; figure stays left, unfolded state with chords AB, BC, labels O A B C, radius 4)
- [1] "radius 4" on a radius O→B. [2] "4√3" on both chords; "A ≠ C". [3] small fold arrows on both caps.
- [4] goal line "Area where the paper is 3 layers thick = ?". [5]–[9] choice rows appear one per line, `\dfrac`, ≥ 48 px:
  A 8π/3 − 4√3, B 16π/3 − 8√3, C 32π/3 − 16√3, D 16π/3 − 4√3, E 32π/3 − 8√3.

**asked**
- [0] shade the cap AB, label "flap"; same for BC. [1] faint dashed AC, three "4√3" ticks → "equilateral △ABC".
- [2] show the folded state: base + green flap + purple flap; the overlap highlighted with "disk + 2 flaps = 3 layers".

**try1** pause, `<Countdown seconds={5}>`, figure (folded, overlap shaded but no value) + choices visible.

**sol1-chord** (unfolded figure, focus on AB)
- [1] segment O→M1 dashed, right-angle mark at M1; label M1B "2√3". [2] OB "4"; right panel: 4² − (2√3)² = 16 − 12 = 4 → OM1 = 2.
- [3] label OM1 "2", side note "= half the radius".

**sol1-fold**
- [0] dashed ray from O through M1 to the arc's far point (= P's spot): "4 from O", split as 2 (O→M1) + 2 (M1→far point).
- [1] fold the cap AB: the far point travels along that ray onto O (pulse on O). Callout "lands on O!".
- [2] draw the full faint circle center P radius 4 (dashed), dot + label P at (−2√3, 2); radius P→(folded arc) marked 4.
- [3] highlight PO = 4 (on the circle around P → circle passes through O), dot at B pulses ("B doesn't move").

**sol1-second**
- [0] fold cap BC; dashed circle center Q radius 4, label Q at (2√3, 2). [1] Q's circle through O and B: pulse both.
- [2] trace both folded arcs from B to O (they meet only at B and O). [3] lens filled dark, tag "3 layers".

**sol1-area** (zoom ~1.6× on P, O, B, lens; keep Q visible if it fits)
- [0] triangle P-O-B outlined; tick each side "4" as said (PO, PB, OB). [1] 60° mark at P.
- [2] draw segment OB (splits the lens); highlight the RIGHT half of the lens (the half on Q's side): it equals sector
  P (60°, from PO to PB) minus △POB. Show the sector in light green, the triangle hatched/subtracted.
- [3] row: 1/6 · 16π = 8π/3. [4] row: (√3/4)·4² = 4√3. [5] row: half lens = 8π/3 − 4√3; ×2 badge.
- [6] answer badge 16π/3 − 8√3 + choice B ticked; chime at the END of the line.

**sol2** (chapter "Solution 2: slices minus a rhombus")
- [1] 60° sector around P (green, PO to PB) and 60° sector around Q (purple, QO to QB), both translucent.
- [2] rows 8π/3 + 8π/3 = 16π/3. [3] outline rhombus P-B-Q-O; the lens (where the two sectors overlap) glows.
- [4] "lens counted twice" → minus rhombus leaves lens once (verify.py checks: sectors ∩ = lens, sectors ∪ = rhombus).
- [5] rhombus split by OB into two equilateral triangles: 2 × 4√3 = 8√3. [6] 16π/3 − 8√3 ✓ same answer.
- [7] small card "two equal circles overlap → slices − rhombus".

**traps** (one red card per wrong choice, each shows its sum)
- [0] A: 8π/3 − 4√3 = only the right half of the lens (shade one half). [1] C: 2 × (16π/3 − 8√3) = 32π/3 − 16√3 (lens counted twice).
- [2] D: one whole flap = 120° sector − △AOB = 16π/3 − 4√3 (shade the whole cap AB; △AOB area = ½·4·4·sin120° = 4√3).
- [3] E: 2 × (16π/3 − 4√3) = 32π/3 − 8√3 (two 120° segments). [4] no decimals: draw the flap shape next to a shape labelled E, "E > one whole flap ✗", and the lens tucked inside one flap
  ("overlap ≤ flap").

**variant** (chapter "Your turn: a variant"): same figure re-labelled: radius 6, chords 6√3, A ≠ C; question "3-layer area = ?".
**try2** pause 5 s. Answer must not appear until variant-sol[3].
**variant-sol**: [0] distance 3 = half of 6 → arcs through O. [1] lens O→B, OB = 6, half = 60° slice − triangle.
[2] rows 1/6 · 36π = 6π and (√3/4)·6² = 9√3. [3] 2(6π − 9√3) = 12π − 18√3 (green badge, chime at end).
**recap**: [0] card "Folded edge = the circle's mirror image" (show the P-circle). [1] "Mirror circles meet → split the overlap
into slices − triangles". [2] SignOff.

## Global rules
- Never show 16π/3 − 8√3 as the answer, or any lens area, before sol1-area[6]; choices are fine in the question rows.
- The folded state has exactly two flaps; never animate a flap crossing outside the disk.
- Every spoken number is on screen at that moment ("two root three", "16 − 12 = 4", "one sixth of sixteen pi").
- Labels/maths ≥ 48 px; `\dfrac`; doubled backslashes in JS strings.

## Thumb (`<slug>-thumb`, ThumbFrame)
- Chip "AMC 10 Practice". Hook (96 px): **"How Big Is This?"** with a red arrow to the lens.
- Figure, big: the disk with both flaps folded (green + purple translucent), the dark lens between O and B, labels O and B,
  "4√3" on both chords, "r = 4". No answer, no choices, no captions.
- Title "Fold a Paper Circle Twice: 3 Layers? | AMC 10 Geometry" shares no word with the hook.

## Packaging (meta.json)
Title pairs considered: (1) "Fold a Paper Circle Twice: 3 Layers?" + "How Big Is This?" (chosen); (2) "Two Folds, Three Layers:
Find the Area" + "Edge Hits the Center?"; (3) "Fold Along Two Chords: How Big Is the Lens?" (61 chars, too long); (4) "The Fold
That Lands on the Center" + "3 Layers Thick?"; (5) "Paper Disk, Two Folds, 3 Layers Thick | AMC 10 Circle Area".
(1) beat (2): it carries the search words "fold", "paper", "circle" a parent types, and its hook reads alone in 36 chars.
