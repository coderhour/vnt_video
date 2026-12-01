# Builder brief: 2026-12-01-biggest-cone-in-sphere

Question `amc_practice_amc10_mock_test_template:c2-088`: a right circular cone is inscribed in a sphere of radius 6 (apex and whole base rim on
the sphere). Largest possible volume? Choices A 72π, B 81π, **C 256π/3** (correct_index 2), D 90π, E 96π. `verify.py` passes (full-geometry
brute force gives 256π/3; identity 256 − h²(12−h) = (h−8)²(h+4); variant radius 9 → 288π).
60 narration lines, `caption_digits: true`. Hook pattern: **trap-first** (as assigned; the trap = 72π, the widest-base cone).
Sign-off: `SignOff text="You have got this!"` on L60.
Title: "Biggest Cone in a Sphere? It's Not 72π | AMC 10 Geometry". **Thumb hook: "Widest Wins?"** (shares no word with the title).

## Recurring figure: the cross-section (maths coords, y up; screen = 55 px per unit)
- Sphere slice: circle centre O at screen (560, 440), radius 330 px (= 6 units), stroke #333 4 px, very light fill.
  Draw a faint 3D hint only in the intro/question (an ellipse "equator" at y=440, rx 330, ry 70, dashed) so it reads as a sphere; the cone
  likewise gets a dashed base ellipse (rx = r px, ry ≈ r/4.7). From sol1-slice on, use the flat 2D slice only.
- Apex A = (560, 110) (top pole). Base chord at screen y = 110 + 55·h. Half-width r·55 px with r = √(h(12−h)).
  - h = 8 (answer cone): base y = 550, endpoints (248.9, 550) and (871.1, 550); M (base centre) = (560, 550). NOT equilateral (base 11.3 vs side 9.8 units) — fine.
  - h = 6 (trap A): base y = 440, endpoints (230, 440), (890, 440) = the diameter.
  - h = 9 (trap B): base y = 605, half-width √27·55 = 285.8 → (274.2, 605), (845.8, 605); this one IS equilateral (side √108 units ≈ 571.6 px).
  - Variant (radius 9): scale 36.7 px/unit so the circle stays 330 px; h = 12 → base y = 110 + 440 = 550, half-width √72·36.7 = 311.4 px (same picture shape as h = 8: similar figure, by design).
- Live cone driver: `h` in [2, 11.5] steps; r from the same formula as verify.py. When animating height, STEP through the table heights (6, 7, 8, 9, 10) or
  tween only in scenes before the answer is known — and never show a live volume readout while tweening (it would pass through 85.3 and the choice values).
- Right panel (x 1000–1880) for KaTeX rows, ≥ 56 px, one idea per row; stage above y ≈ 860.

## Scenes
**intro** (L1): figure on screen at frame 0: sphere with the WIDE cone (h = 6, base = equator). A red (#ef4343) chip "72π?" next to it; on "It's NOT the biggest"
the chip gets a red strike, and a faint ghost of the taller h = 8 cone flashes in green outline (no number).
**question** (L2–7): full question card by ~8 s: prompt text ("A right circular cone is inscribed in a sphere of radius 6: the apex and every point of the rim of
the base are on the sphere. Largest possible volume?") + the 3D-ish figure (h = 8 is fine here but no labels of h). Label "6" on a radius O→rim point.
L3: pulse dots on the apex and around the rim (they touch the sphere). Choice row A `72\pi` · B `81\pi` · C `\dfrac{256\pi}{3}` · D `90\pi` · E `96\pi` (≥ 48 px, dfrac),
each highlighted as read on L5–6. L7 name line, no change.
**asked** (L8–9): L8 the cone morphs (stepping) tall-thin (h = 11) → short-wide (h = 4) inside the fixed sphere. L9: Mark-sweep "largest possible volume" → note "max V".
**try1** (L10): pause card `hold 5`, `<Countdown seconds={5}>`, question + choices visible.

**sol1-slice** (chapter "Solution 1: slice and try heights") L11–14: L11 a vertical cutting plane sweeps through apex/axis; the 3D figure flattens to the 2D slice
(circle + isosceles triangle, h = 8 drawn but unlabeled numerically). Dashed axis line from apex through O to the base centre M. L12: label circle radius "6".
L13: label h (vertical bracket A→M, purple #7b61ff) and r (M→right base endpoint, green #0cc281). L14: row `V=\tfrac13\pi r^2 h` (use `\dfrac{1}{3}`) and a chip "need r in terms of h".
**sol1-pyth** L15–21: L15 dot O labelled, bracket A→O labelled "6". L16 bracket O→M labelled `h-6`; small inset (top-right of figure) of a short cone with its base ABOVE O
and bracket `6-h`, with note `(6-h)^2=(h-6)^2`. L17 draw radius O→right base endpoint B, label "6". L18 shade right triangle O-M-B (right-angle mark at M);
row `r^2+(h-6)^2=36`. L19 rows `r^2 = 36-(h^2-12h+36)` → `r^2=12h-h^2` → `r^2=h(12-h)` (show the middle row — no skipped step). L20 cone steps to h = 6: base
on the equator, `r^2=6\cdot6=36` ✓. L21 row `V=\dfrac{\pi}{3}\,h^2(12-h)`, box it.
**sol1-table** L22–29: table with columns h | h² | 12 − h | h²(12 − h); rows appear one per line L23–27: 6|36|6|216, 7|49|5|245, 8|64|4|256, 9|81|3|243, 10|100|2|200.
The figure's cone steps to each height as its row appears. L26–27 red down-arrow by 243 and 200. L28 highlight row 8 green; chip `V=\dfrac{256\pi}{3}`?
(with a "?" — tentative). L29: a question mark pops between rows 8 and 9 ("8.3? 7.6?" NOT shown — keep it as "between the rows?" text, no decimal values).
**sol2-amgm** (chapter "Solution 2: split for AM-GM") L30–35: L30 title card "AM-GM". L31 rule card: "fixed sum → product biggest when the parts are equal (positive numbers)".
L32 small rectangle demo with perimeter 16: 2×6 = 12, 3×5 = 15, 4×4 = 16 (square, green). L33 row `h\cdot h\cdot(12-h)`, sum row `h+h+(12-h)=h+12` with red "not fixed".
L34 two h-bars split into halves: row `\dfrac h2\cdot\dfrac h2\cdot(12-h)`. L35 sum row `\dfrac h2+\dfrac h2+(12-h)=12` green "fixed!", note "12 − h > 0".
Visual idea: a bar of length 12 cut into three pieces h/2 | h/2 | 12−h (purple, purple, green); it can be stepped to h = 6, 10, 8 — at h = 8 all pieces = 4.
**sol2-max** L36–43: L36 the bar shows 4 | 4 | 4. L37 row `\dfrac h2\cdot\dfrac h2\cdot(12-h)\le 4^3=64`. L38 row `\dfrac h2\cdot\dfrac h2=\dfrac{h^2}{4}`.
L39 row `h^2(12-h)\le 4\cdot64=256`. L40 `\dfrac h2=4\Rightarrow h=8`. L41 `r^2=8\cdot4=32`, figure at h = 8 labels h = 8, r² = 32.
L42 answer reveal (the one strong motion beat): `V=\dfrac13\pi\cdot32\cdot8=\dfrac{256\pi}{3}`, choice C chip glows green, chime at END of line. L43 takeaway chip "split to a fixed sum".
**traps** (chapter "Common traps") L44–50: three trap cards (red border), each with a mini figure:
- A (L44–45): h = 6 cone, `V=\dfrac13\pi\cdot36\cdot6=72\pi`; L45 arrow showing base moving down 6 → 8: r² 36 → 32 (a little less), h 6 → 8 (a lot more).
- B (L46–47): h = 9 cone with its equilateral slice (tick marks on all three sides), `V=\dfrac13\pi\cdot27\cdot9=81\pi`; L47 table callback "243 < 256".
- D, E (L48–50): number line from 70 to 100 (units of π): marks 72, 81, 85⅓ (green, labelled "max = 256/3"), 90, 96 (red, beyond max, greyed zone past 85⅓).
  L49 row `\dfrac{256}{3}=85\tfrac13` (dfrac / large). L50 `\dfrac13\pi\cdot 6^2\cdot 8=96\pi` with a red ✗ and "r = 6 needs h = 6, not 8".
**variant** (chapter "Your turn: a variant") L51: new card, sphere radius 9 (label "9"), cone inside. **try2** L52 pause card hold 5, `<Countdown seconds={5}>`.
**variant-sol** L53–58: L53 rows `r^2=h(18-h)`, `\max\ h^2(18-h)`. L54 bar of length 18 cut h/2 | h/2 | 18−h. L55 bar 6 | 6 | 6, `h=12`. L56 `r^2=12\cdot6=72`.
L57 `V=\dfrac13\pi\cdot72\cdot12=288\pi` (green, chime at end). L58 side-by-side: 8 of 12, 12 of 18 → `\tfrac23` of the diameter (brackets on both figures).
**recap** (chapter "Recap") L59: card "Split the product into parts with a FIXED SUM → make the parts EQUAL". L60 `<SignOff start={at(scene, 1, 0.1)} text="You have got this!" />`.

## Thumb (`Thumb` on `ThumbFrame`, chip "AMC 10 Practice")
Hook "Widest Wins?" 96 px, "Widest" in red. Figure: big sphere (circle + dashed equator) with TWO cones: the wide h = 6 cone (red outline) and the
taller h = 8 cone (green outline) overlaid, apex shared at the top pole. No numbers, no volume, no answer.
