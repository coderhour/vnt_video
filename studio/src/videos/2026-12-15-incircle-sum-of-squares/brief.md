# Builder brief: 2026-12-15-incircle-sum-of-squares

Question `amc_practice_amc10_mixed_template:c2-038` (AMC 10, level 5). Right angle at C, CA = 8, CB = 6, P on the
incircle; largest PA² + PB² + PC² = **88 = choice D** (correct_index 3). Choices: A 72, B 80, C 84, D 88, E 100.
`verify.py` checks it by sampling 360 000 points of the circle, by sympy (total = 88 − 4x on the circle), by the
balance-point form 3·PG² + 200/3, every trap value, the hook claim, the variant (CA = 12, CB = 9, SMALLEST = **162**) and
the figure coordinates below. 60 narration lines (the cap: don't add any). `narration.json` + `verify.py` are the contract:
no maths or meaning changes; reword only for TTS and list every reworded line.
Hook pattern: **surprise** (true, checkable: on the circle the total is 88 − 4x, so two points at the same x give the
same total whatever their height). Sign-off: `<SignOff text="See you at the next one!" />` on recap L2.
App-first: `"mp4": "pending"` in meta.json; the description has a `CHAPTERS` placeholder line for the chapter list.

Title: "PA²+PB²+PC² on the Incircle: How Big? | AMC 10 Geometry" (55 chars). **Thumb hook: "Height Doesn't Matter?"**
(shares no word with the title). Pairs considered: (1) chosen: the exact expression a searcher types + "Incircle" /
"Height Doesn't Matter?" (the surprise as a question); (2) runner-up "6-8-10 Triangle, P on the Incircle: Max? |
AMC 10 Geometry" / "Where Is P?" — lost because "PA²+PB²+PC²" is the search phrase for this problem type; (3) "The y
Cancels Out! Max PA²+PB²+PC² | AMC 10 Geometry" / "Where's P?" — leaks the method; (4) "Point on the Incircle: Max
PA²+PB²+PC² | AMC 10 Geometry" (61 chars, too long) / "Not 100!"; (5) "Three Squared Distances, One Circle | AMC 10
Geometry" / "Biggest Total?" — no searchable expression. Query test: "AMC 10 incircle problem", "PA^2+PB^2+PC^2 maximum
point on circle", "sum of squared distances right triangle incircle" → title + description lines 1 and 3.

Line numbers are **0-based within each scene** (`at(scene, i, t)`). Pixel coordinates are on the 1920×1080 frame, y down.

## The figure (used in almost every scene; maths plane, y up)
- Scale **80 px per unit**, origin **C = (260, 800)** px. Point (x, y) → (260 + 80x, 800 − 80y).
- **C (0,0) → (260, 800)**, **A (8,0) → (900, 800)**, **B (0,6) → (260, 320)**. Right-angle mark at C (small square, 24 px).
  Legs labelled "8" under CA (centre (580, 840)), "6" left of CB (centre (220, 560)); "10" on AB only from sol1-setup L1.
  Vertex labels ≥ 48 px: C at (225, 830), A at (935, 830), B at (230, 290). Keep everything above y ≈ 860.
- **Incircle**: centre I (2,2) → (420, 640), radius 2 → 160 px. Touch points: on CA (2,0) → (420, 800); on CB
  (0,2) → (260, 640); on AB (3.2, 3.6) → (516, 512). The figure is to scale (6-8-10), the incircle is truly tangent; no
  accidental right angles or symmetries to worry about.
- The three distance segments from P keep fixed colours all video: **PA = secondary #7b61ff**, **PB = #f59e0b (amber)**,
  **PC = primary #0cc281**; the squared terms in the equation rows use the same colours.
- Special points: far-left point **(0,2) → (260, 640)** (it is the touch point on CB; the max), right edge **(4,2) →
  (580, 640)** (the min), top **(2,4) → (420, 480)**, bottom **(2,0) → (420, 800)**. Balance point **G (8/3, 2) →
  (473.3, 640)**: on the same horizontal line as I (true here: G's y = 6/3 = 2 = r, not a drawing accident), 53 px right of I.
- Equation panel: x from 1000 to 1880, rows ≥ 52 px KaTeX, one idea per row, `\dfrac` for every fraction.

## Global rules
- **Never show 88 as a result, and never highlight choice D, before sol1-max L3.** The expression "88 − 4x" first appears on
  sol1-swap L5 (it contains 88 but as an expression, fine); don't evaluate it before sol1-max L3.
- **No live numeric readout of the total while P moves**, anywhere (it would sweep through 72, 80, 84). Moving P is fine;
  the numbers appear only as static, spoken values.
- 72 appears as "smallest" only from traps L0. 162 only on variant-sol L3. 200/3 only from sol2-g L5.
- Corner C is not on the circle: never draw P at C except the red ghost in traps L3.

## Scenes
**intro** (chapter "The question", ≤ 8 s, figure on screen from frame 0, figure scaled ~1.15 and centred-left is fine):
triangle + incircle + P at (3, 2+√3) → (500, 501) with its three coloured segments. L0: a second point P′ at (3, 2−√3) →
(500, 779) fades in with its own three segments (lighter), a dashed vertical line joins P and P′, and a pill "same total"
with a big "=" between two small Σ icons (no numbers) pops at the right of the circle; a horizontal ↔ arrow under the
circle labelled "left–right: matters" and a vertical ↕ arrow labelled "height: doesn't". L1: P′ fades, P glides once
around the circle (no readout), a "?" pill "biggest total?" appears.

**question**: figure left (as above), question card right (x 1000–1880): prompt text verbatim, then the choice row
A 72, B 80, C 84, D 88, E 100. Card fully up by ~8 s. L0 Mark "right angle at C", "CA = 8", "CB = 6" (and pulse the
legs' labels). L1 Mark "on the circle inscribed", the circle glows. L2 Mark "largest possible value of PA² + PB² + PC²"
and draw P's three segments in their colours. L3 highlight each choice as it is read. L4 name line, no new visual.

**asked**: card shrinks to a header. L0 P travels a quarter of the circle, a "P stays on the circle" tag. L1 three
coloured squared terms in a row "PA² + PB² + PC²" with a "make it as BIG as possible" label underneath (arrow ↑).

**try1** (pause): `PauseCard` / `<Countdown seconds={5}>` with the question card + choices visible.

**sol1-setup** (chapter "Solution 1: Coordinates"): x and y axes draw through C (thin grey, ticks every unit, tick
labels 0–8 / 0–6 at ≥ 36 px, only every 2nd label if crowded). L0 labels "C (0,0)", "A (8,0)", "B (0,6)" pop at the
corners in turn. L1 AB highlighted, "10" label on it, row "6, 8, 10 ✓" (as 6² + 8² = 10²) in the panel.

**sol1-radius**: L0 radius r drawn from I to the touch point on CA (dashed) and to CB; row "radius = r". L1 from corner A,
the two tangent segments (A to (2,0) and A to (3.2,3.6)) flash in the same colour with "=" tick marks; same for B.
L2 the little square C–(r,0)–I–(0,r) shades light green, its two sides from C labelled "r". L3 the hypotenuse splits:
A-side piece labelled "8 − r" (purple), B-side piece "6 − r" (amber), the matching leg pieces carry the same labels.
Row: (8 − r) + (6 − r) = 10. L4 row → 14 − 2r = 10 → r = 2. L5 centre dot I labelled "(2, 2)".

**sol1-expand**: P at (3, 2+√3) labelled "P (x, y)" (L0). L1 PC segment glows, row "PC² = x² + y²" (green). L2 row
"PA² = (x − 8)² + y²" (purple). L3 row "PB² = x² + (y − 6)²" (amber). L4 the three rows collapse into one sum row:
"Sum = 3x² + 3y² − 16x − 12y + 100" (keep the earlier rows small above it, or replace them).

**sol1-swap**: L0 a "shortcut" pill; L1 row "(x − 2)² + (y − 2)² = 4" next to the circle (circle outlined).
L2 row "x² + y² = 4x + 4y − 4" (the in-between expansion "x² − 4x + 4 + y² − 4y + 4 = 4" shown small above it, the voice
skips it). L3 the "3x² + 3y²" in the sum row is boxed and replaced by "3(4x + 4y − 4) = 12x + 12y − 12" (a travelling
chip). L4 "+12y" and "−12y" both struck (red `\cancel`, each struck) and fade; P's vertical ↕ arrow from the intro returns
with "height drops out". L5 big result row "Sum = 88 − 4x" in a box (this is the "aha" motion beat).

**sol1-max**: L0 under the result: "big Sum ⇐ small x". L1 the circle's x-range shown as a bracket along the x axis from 0
to 4 (from (260, 840) to (580, 840)) with the two vertical dashed guides at x = 0 and x = 4. L2 P moves (no readout) to
(0,2) → (260, 640), the point gets a star; label "(0, 2)" and "touches CB". L3 the three segments at (0,2) show their
squares: "PA² = 68" (purple, on PA), "PB² = 16" (amber), "PC² = 4" (green); row "68 + 16 + 4 = 88" and the answer chip
**88 = D** with the chime at the END of the line; choice D highlights.

**sol2-g** (chapter "Solution 2: The Balance Point"): clear the panel, keep the figure (no axes clutter, keep ticks). L0 a
"balance point" pill. L1 the three corners send faint arrows to G = (8/3, 2) → (473, 640); G dot (dark grey, ring) with
label "G (8/3, 2)"; row "G = ((8+0+0)/3, (0+6+0)/3) = (8/3, 2)". L2 row "x² + (x − 8)² + x² = 3x² − 16x + 64".
L3 row "= 3(x − 8/3)² + 128/3". L4 row "y² + y² + (y − 6)² = 3(y − 2)² + 24". L5 boxed row
"Sum = 3·PG² + 200/3" (with "128/3 + 24 = 200/3" small beside it), a segment P–G drawn dashed.

**sol2-far**: L0 concentric faint rings around G (radius 1 and 2 units) with "bigger Sum →" outward. L1 a ray from G through
I to the far edge: G (473, 640) → I (420, 640) → (260, 640); the far point gets the star (same as Solution 1). L2 labels:
"IG = 2/3" between I and G, "r = 2" between I and the far point. L3 "PG = 2 + 2/3 = 8/3". L4 row "3 · (8/3)² = 64/3".
L5 row "64/3 + 200/3 = 264/3 = 88", answer chip 88 again (small chime at line end). L6 a takeaway card: "squared distances
+ circle → aim away from G".

**traps** (chapter "Common traps"): red trap cards on the right, one per line, each with its sum; the figure stays left
and marks the spot. L0 card A "72": point (4,2) → (580, 640) marked red, card text "88 − 4·4 = 72 · the SMALLEST" and
a small arrow "wrong direction". L1 card B "80": points (2,4) → (420, 480) and (2,0) → (420, 800) marked, card "x = 2:
88 − 8 = 80". L2 card C "84": at (0,2) only PA and PB segments drawn, PC dashed red with a "forgot!" tag; card "68 + 16 = 84
(missing PC² = 4)". L3 card E "100": a red ghost P at C (260, 800), PC = 0, card "64 + 36 + 0 = 100 · C is not on the
circle" (show C is outside the circle: the circle never reaches the corner). L4 second line on card E: "x² + y² = 4x + 4y
(forgot −4) → 100 − 4x → 100".

**variant** (chapter "Your turn: a variant"): new figure, same layout but **52 px per unit**, origin C at (260, 800): A (12,0) → (884, 800), B (0,9) → (260, 332),
incircle centre (3,3) → (416, 644), r 156 px. Legs labelled 12 and 9. L0 figure + text card "CA = 12, CB = 9". L1 Mark
"SMALLEST" in the card (red-free: use the secondary purple highlight).

**try2** (pause): `<Countdown seconds={5}>`, variant card visible.

**variant-sol**: L0 rows "AB = 15", "r = (12 + 9 − 15)/2 = 3". L1 centre dot "(3, 3)", row "x² + y² = 6x + 6y − 9".
L2 row "Sum = 3(6x + 6y − 9) − 24x − 18y + 225 = 198 − 6x" (show "18y − 18y" struck). L3 P moves to the right edge (6,3),
star; row "198 − 36 = 162", answer chip **162** (chime at line end).

**recap** (chapter "Recap"): L0 a card: "On a circle: swap x² + y² with the circle's equation" (left: "x² + y² = 4x + 4y − 4"
small). L1 "→ squares vanish → check the edge", mini figure with the far-left star. L2 `<SignOff start={at('recap', 2, 0.1)}
text="See you at the next one!" />`.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice"; hook at 96 px: **"Height Doesn't Matter?"** (2 lines if needed: "Height Doesn't" / "Matter?").
Figure big on the right half: the 6-8-10 triangle with its incircle, legs labelled 8 and 6, P on the upper-right of the
circle (3, 2+√3) with its three coloured segments to A, B, C, and a bold vertical ↕ arrow through P (dark text colour) with a
"?" tag. No numbers other than 8 and 6, no 88, no choices, no captions. Check at scale 0.25 that the hook reads.
