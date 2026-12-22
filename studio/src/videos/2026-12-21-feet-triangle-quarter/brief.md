# Builder brief: 2026-12-21-feet-triangle-quarter

Question `amc_practice_amc10_geometry_template:c2-056` (AMC 10, level 5). Answer **C, 47√3/4** (verify.py passes).
Equilateral triangle, side 8√3 (height 12). P inside, distances 3 (to BC), 4 (to AB), third = 5 (to CA).
Feet triangle = 3 pieces around P, each with a 120° angle: (√3/4)(3·4 + 4·5 + 5·3) = 47√3/4.
Hook ("which is bigger / guess first", as assigned): is the pink feet triangle bigger or smaller than a quarter of the big one?
Payoff in scene `guess`: big = 192 tiles, quarter = 48 tiles, ours = 47 tiles → smaller, by one tile.
Not a duplicate of `2026-11-18-point-in-equilateral` (that one uses the distance sum to find the big triangle's area;
here the core trick is the 120° pieces / tile count) nor of `2026-12-15-feet-of-the-heights` (feet of altitudes).

## Thumb (`<slug>-thumb`)
- Chip "AMC 10 Practice". Hook (96 px): **"Bigger Than ¼?"** ("¼" as a big fraction glyph or KaTeX `\tfrac14`, keep it ≥ 96 px tall-ish). Shares no word with the title.
- Figure: the big equilateral triangle (outline, dark), P as a dot, three perpendiculars (dashed) with small right-angle marks,
  the feet triangle filled pink (`#ff6fa8`-ish at ~0.55 opacity, pink outline). Labels "3" and "4" on the two known perpendiculars,
  "?" on the third. No "5", no 47, no answer, no choices.
- Optional: a faint ghost of the medial (centre) triangle is NOT allowed (it would hint at the answer); keep it to the one figure.

## Figure coordinates (screen px, y down; 1 unit = 50 px; checked)
Maths coords B=(0,0), C=(8√3,0), A=(4√3,12), P=(11/√3, 3). Screen = (160 + 50x, 800 − 50y):
- A (506.4, 200), B (160, 800), C (852.8, 800)
- P (477.5, 650)
- foot on BC: F₁ (477.5, 800) — distance **3** (vertical, straight down)
- foot on AB: F₃ (304.3, 550) — distance **4** (left side)
- foot on CA: F₂ (694.0, 525) — distance **5** (right side, labelled "?" until sol1-third line 7)
- Centre (for the recap bonus only): (506.4, 600), its feet (506.4, 800), (679.6, 500), (333.2, 500).
P is visibly off centre (29 px left, 50 px low), so the pink triangle does not look like the midpoint triangle. Good — keep it so.
The figure sits left (x 160–853); math rows go on the right panel (x ≥ 960, end before 1880). Stage above y ≈ 860.
Right-angle marks at all three feet whenever the perpendiculars are shown.

## Global rules
- Never show "5" (third distance) before sol1-third line 7 ("…the third distance is five!"): until then that perpendicular is labelled "?".
- Never show 47, 47√3/4 or "choice C" highlighted before sol1-pieces line 9. The choice row in `question` shows all 5 choices neutrally.
- Never show "smaller than a quarter" / 47 < 48 / 192 tiles before scene `guess`. The intro must not show any area number.
- Never show the centre-point (4,4,4) figure before recap line 3.
- Every spoken number on screen at that moment (KaTeX, `\dfrac`, ≥ 48 px).

## Scenes
**intro** (≤ 8 s). Full figure from frame 0 with the pink feet triangle filled. Line 1: the big triangle gets a soft outline pulse,
then a "¼ ?" badge next to it; maybe a balance/scale icon "pink vs ¼ of big". Line 2: a "Guess: bigger / smaller?" pill pair
(both neutral, no highlight).

**question**. Question card on the right (side 8√3, distances 3 and 4, feet, area?) + the 5 choices in a row (A 47√3/8, B 35√3/4,
C 47√3/4, D 47√3/2, E 47√3). Figure: line 1 label side "8√3" on BC; line 2 draw perpendiculars 3 (to BC) and 4 (to AB) with labels
and right-angle marks; line 3 draw the third perpendicular (label "?") and then the pink triangle F₁F₂F₃ with feet dots; line 4 pulse the pink fill.
Line 5 = name line (no "Vantee" text animation needed).

**asked**. Line 1: zoom-highlight one foot (F₁) with its right-angle mark and a small "foot" tag. Line 2: chips "know: 3, 4", "unknown: ?",
"goal: pink area".

**try1** pause card, `<Countdown seconds={5}>`, question + figure still visible.

**sol1-third** (chapter "Solution 1: split at P").
- L1: three segments P→A, P→B, P→C drawn; three slices tinted three light colours (PAB, PBC, PCA).
- L2: highlight slice PBC: base BC "8√3", its height = the 3-perpendicular. Flash the other two slices' heights 4 and ?.
- L3: row `\text{big} = \tfrac12 \cdot 8\sqrt3 \cdot (3 + 4 + ?)`.
- L4: draw the big triangle's height from A to BC (dashed, labelled h); row `\text{big} = \tfrac12 \cdot 8\sqrt3 \cdot h`.
- L5: row `3 + 4 + ? = h`; mark half of BC: "4√3".
- L6: right triangle (A, midpoint of BC, B) highlighted; row `h^2 = 192 - 48 = 144` (show `(8\sqrt3)^2 = 192`, `(4\sqrt3)^2 = 48` small above it).
- L7: `h = 12`, then `? = 12 - 3 - 4 = 5`; the "?" label on the right perpendicular becomes "5" (green pop).

**sol1-angle**.
- L1: highlight quadrilateral P–F₁–C–F₂ (corner C): fill light purple; right-angle marks at F₁ and F₂ (90°, 90°).
- L2: arc at C labelled 60°; row `90 + 90 + 60 + \angle P = 360`.
- L3: row `\angle P = 360 - 90 - 90 - 60 = 120^\circ`; arc at P between PF₁ and PF₂ labelled 120°.
- L4: the other two corners flash in turn; three 120° arcs around P.

**sol1-pieces**.
- L1: pink triangle splits along PF₁, PF₂, PF₃ into three pieces, each a different shade; the 120° arcs stay.
- L2: isolate piece P–F₁–F₃ (arms 3 and 4), enlarge it to the right panel (or dim the rest). Arm 3 = base.
- L3: extend arm 3 beyond P (dashed); mark the 60° angle between the extension and arm 4 (180 − 120).
- L4: drop the height from F₃'s end of arm 4 onto the extended line: a 30-60-90 triangle (hyp 4), height `4\cdot\tfrac{\sqrt3}{2} = 2\sqrt3`.
- L5: row `\tfrac12 \cdot 3 \cdot 2\sqrt3 = 3\sqrt3`.
- L6: piece arms 4,5 highlighted: `\tfrac12 \cdot 4 \cdot \tfrac{5\sqrt3}{2} = 5\sqrt3`.
- L7: piece arms 5,3: `\tfrac12 \cdot 5 \cdot \tfrac{3\sqrt3}{2}`.
- L8: `= \tfrac{15\sqrt3}{4}`; then row `\tfrac{12\sqrt3}{4} + \tfrac{20\sqrt3}{4} + \tfrac{15\sqrt3}{4}`.
- L9: `= \tfrac{47\sqrt3}{4}`; Answer badge "C" (chime at END of the line).

**sol2-tiles** (chapter "Solution 2: count tiny triangles").
- L1–2: a small unit equilateral triangle tile (side 1), label `\text{area} = \tfrac{\sqrt3}{4}`.
- L3: piece with arms 3 and 4 (120°): arm 4 rotates/flips through P to the opposite side (draw arm at 180° − its direction) → now 60°.
  Do not animate a smooth rotation through other angles that changes the area readout; a flip (fade old arm, draw new) is fine.
- L4: show the shared base (arm 3) and equal heights (two dashed heights equal, tick marks).
- L5: on a triangular grid (unit = ~40 px), draw the 3 × 4 diamond (parallelogram, sides 3 and 4 at 60°), the 60° piece = half of it (diagonal).
- L6: fill the 24 tiny triangles one row at a time with a counter "24", then half shaded: "12 = 3 × 4".
- L7: three chips "3×4 = 12", "4×5 = 20", "5×3 = 15".
- L8: `47 \times \tfrac{\sqrt3}{4} = \tfrac{47\sqrt3}{4}` (green check).
- L9: rule card "60° or 120° angle → count tiles: arm × arm".

**guess**.
- L1: back to the full figure; big triangle area `\tfrac{\sqrt3}{4}(8\sqrt3)^2 = 48\sqrt3`.
- L2: `48\sqrt3 \div \tfrac{\sqrt3}{4} = 192` tiles; quarter: `192 \div 4 = 48` tiles.
- L3: balance/compare bar: pink 47 vs quarter 48, "smaller, by 1 tile"; the "smaller" guess pill from the intro lights green (chime at line end).

**traps** (chapter "Common traps"). Red trap cards, each with the choice letter + value and its working:
- L1–2: D `\tfrac{47\sqrt3}{2}`: `3\cdot\tfrac{4\sqrt3}{2} + 4\cdot\tfrac{5\sqrt3}{2} + 5\cdot\tfrac{3\sqrt3}{2}` (no ½) — red cross over the missing `\tfrac12`; L2 shows `\tfrac12 \times \text{base} \times \text{height}`.
- L3: E `47\sqrt3`: `3\cdot4\sqrt3 + 4\cdot5\sqrt3 + 5\cdot3\sqrt3` (no ½ and √3 instead of √3/2).
- L4: A `\tfrac{47\sqrt3}{8}` = `\tfrac12 \cdot \tfrac{47\sqrt3}{4}` (one half too many).
- L5–6: B `\tfrac{35\sqrt3}{4}`: `\tfrac{(20 + 15)\sqrt3}{4}`; on the figure the 3–4 piece (P–F₁–F₃) flashes red/grey as "left out", then pink again.

**variant** (chapter "Your turn: a variant"). New figure, 1 unit = 60 px, screen = (160 + 60x, 800 − 60y):
A (471.8, 260), B (160, 800), C (783.5, 800), P (437.1, 680); feet: on BC (437.1, 800) dist **2**; on AB (281.2, 590) dist **3**;
on CA (645.0, 560) dist "?" (becomes 4 on variant-sol L2). Side label "6√3". Pink feet triangle. Question card on the right.
No answer (26, 13√3/2) on screen before variant-sol L4.

**try2** pause card `<Countdown seconds={5}>`.

**variant-sol**.
- L1: `h^2 = (6\sqrt3)^2 - (3\sqrt3)^2 = 108 - 27 = 81`, `h = 9`.
- L2: `9 - 2 - 3 = 4`, "?" → 4.
- L3: chips `2\times3 = 6`, `3\times4 = 12`, `4\times2 = 8`.
- L4: `26 \times \tfrac{\sqrt3}{4} = \tfrac{26\sqrt3}{4} = \tfrac{13\sqrt3}{2}` (chime at line end).

**recap** (chapter "Recap").
- L1: card "distances to the sides add up to the height" with 3 + 4 + 5 = 12.
- L2: card "three 120° pieces → arm × arm tiles (each √3/4)".
- L3: bonus: P slides to the centre (506.4, 600) in the main figure, distances 4, 4, 4; `4\cdot4 \times 3 = 48` tiles = ¼; the pink triangle
  becomes the midpoint triangle. (Moving P is fine here: the answer is already out. Show the readout only at the start and end points, 47 and 48.)
- L4: P moves back off centre (to the original spot); readout "47 < 48".
- L5: `<SignOff start={at(scene, 4, 0.1)} text="Now go try the variant again without me!" />`.

## Packaging
- Title: "3 and 4 From the Sides: Join the Feet | AMC 10 Geometry" (55 chars). Thumb hook "Bigger Than ¼?".
  Considered: "Point 3 and 4 From Two Sides: Feet Area?", "Bigger Than a Quarter? Point in a Triangle" (repeats the thumb hook),
  "Three Feet, One Triangle: Find the Area" (no number), "Point 3 and 4 From the Sides: Feet Triangle" (61, too long).
  Chosen: the problem's numbers lead and the thumb carries the guess hook without sharing words.
- Description line 1 + method line carry "equilateral triangle", "feet of the perpendiculars", "distances to the sides" (query test).
- Chapters placeholder "CHAPTERS" in meta.json description: replace with tts.py's chapter list.
