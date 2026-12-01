# Build brief: 2026-11-30-octagon-star-center

AMC 10-style explainer, question `amc_practice_amc10_geometry_template:c1-815` (difficulty 5). Answer **2√2 − 2**
(choice D, index 3). Variant (regular hexagon, side 2, short diagonals AC…FB) answer **2√3**.
`narration.json` (59 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and
list every reworded line). `caption_digits` is on; add `captions` overrides so radicals read as maths in captions
(e.g. "3 − 2√2", "√2 − 1", "2√2 − 2", "4√2 − 4", "s√2", "(1 + √2)", "√2/2", "6√3", "2√3", "1/√3").
Line numbers are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860. App-first: `meta.json` has `"mp4": "pending"` (no full render).

Bank prompt (verbatim on the question card): "Regular octagon \(ABCDEFGH\) has side length \(1\). The eight diagonals
\(AD, BE, CF, DG, EH, FA, GB\) and \(HC\) are drawn, and they form a small regular octagon in the middle. What is its area?"
Choices (in this order, A–E): A \(3-2\sqrt2\), B \(\sqrt2-1\), C \(2-\sqrt2\), D \(2\sqrt2-2\), E \(4\sqrt2-4\).
The choices are NOT read aloud; show the choice row on the question card (KaTeX, ≥ 48 px).

Hook pattern: **trap-first** (as assigned): "The tempting answer is three minus two root two. It's wrong, and here's the
trap." 3 − 2√2 is choice A (bank's choice_notes[0]). Show "3 − 2√2" big in red `#ef4343` with a red ✗ stamp over the
figure. That is a choice value, not the answer, so it's fine to show.

**Timing:** the full question card + choice row on screen by ~8 s (card in on question L1 "Hi, I'm Vantee." at the latest).

## Global rules
- Never show 2√2 − 2, ≈ 0.83, a ✓ on D, s = √2 − 1, the unit square or the 45-45-90 corners before the pause ends.
  Pre-pause scenes (intro, question, asked, try1) show only the star figure and the question.
- 2√2 − 2 first appears on sol1-area L6 ("Choice D!"); chime at the END of that line. Small ≈ 0.83 tag is fine there.
- Never show the variant answer 2√3 (or "one third") before variant-answer L4/L5. variant / try2 show only the hexagon star.
- Shown == said: every expression spoken is on screen as that line plays.
- Colours: big octagon + labels text `#333`; the 4 horizontal/vertical diagonals (FA, BE, HC, DG) = primary `#0cc281`;
  the 4 slanted diagonals (AD, CF, EH, GB) = secondary `#7b61ff`; small octagon fill = light green `#0cc281` at ~20 %;
  corner triangles = amber/orange fill; trap cards `#ef4343`; correct `#21c45d`.
- Math ≥ 48 px, KaTeX rows ≥ 56 px, `\dfrac` for fractions, longest row ends before x ≈ 1880. Don't use s as plural.

## Figure A: the octagon star (all main-question scenes + Thumb)
Unit = 260 px, centre (560, 450). From `verify.py` (exact):
- Big octagon: A (246.2, 320.0), B (246.2, 580.0), C (430.0, 763.8), D (690.0, 763.8), E (873.8, 580.0),
  F (873.8, 320.0), G (690.0, 136.2), H (430.0, 136.2). Labels outside each vertex (A, B on the left, C, D bottom, E, F right,
  G, H top), ≥ 48 px. This matches the bank SVG's lettering (A upper-left, going down the left side to B).
- Diagonals (draw each as a full vertex-to-vertex segment):
  FA = y 320 (A→F), BE = y 580, HC = x 430 (H→C), DG = x 690 — these four make the unit square
  430–690 × 320–580 (260 px = 1).
  AD: (246.2,320)→(690,763.8); CF: (430,763.8)→(873.8,320); EH: (873.8,580)→(430,136.2); GB: (690,136.2)→(246.2,580).
- Small octagon: (430,396.2) (430,503.8) (506.2,580) (613.8,580) (690,503.8) (690,396.2) (613.8,320) (506.2,320).
  Side = 107.7 px (= √2 − 1). Corner triangles of the unit square: legs 76.2 px (= 1 − √2/2 = s/√2).
  Top-left corner triangle (430,320)(506.2,320)(430,396.2) is cut by GB; top-right by EH; bottom-right by CF; bottom-left by AD.
- Figure is honest: the slanted diagonals really are at 45°, the corners really are right isosceles, and the small
  octagon really is regular. Right panel for equations: x ≈ 980–1880.

## Scenes
**intro** L1: Figure A (big octagon + 8 diagonals + small octagon softly shaded) from frame 0; red "3 − 2√2" card with ✗ to the right.

**question** L1–L4: question card on the right (prompt + choice row). L2 pulse the big octagon's outline and one side tagged "1".
L3 draw/pulse the 8 diagonals in the order spoken (AD, BE, CF, DG, EH, FA, GB, HC; ~0.4 s each). L4 fill the small octagon green
with a "?" in it.

**asked** L1 highlight one diagonal (AD) and flash the two skipped vertices B, C; then the whole star. L2: tag side "1" on the
big octagon ("Given"), small octagon "Area = ?" ("Goal").

**try1** pause card, `<Countdown seconds={5}>`, figure still visible, no hints.

**sol1-square** (chapter "Solution 1: a square minus corners"). Dim the slanted diagonals.
L1 the four green lines FA, BE, HC, DG glow. L2 highlight left side AB and right side EF (the upright sides, length 1), then FA
(through their top ends A, F) and BE (through bottom ends B, E). L3 bracket between y 320 and 580 tagged "1" (left of the figure,
next to AB). L4 same for HC / DG: highlight top side HG and bottom side CD, bracket x 430–690 tagged "1". L5 draw the unit square
430–690 × 320–580 thick green, label "1 × 1".

**sol1-side** L1 slanted purple diagonals come back; shade the 4 corner triangles amber. Then zoom (or inset, right panel) on the
top edge of the square, from (430,320) to (690,320): corner triangle — octagon side — corner triangle.
L2 mark the small octagon's 135° angle at (506.2,320) (inside, arc + "135°"; optional small note "(8 − 2)·180 ÷ 8 = 135").
L3 the 45° beside it, on the square edge (in the top-left triangle at (506.2,320)), "180° − 135° = 45°". L4 mark the triangle's
right angle at the square corner (430,320) and the other 45°: label "45-45-90". L5 the octagon side (506.2,320)–(430,396.2)
is the triangle's hypotenuse: label it "s"; label all 8 small sides s faintly. L6 legs labelled "s/√2" (KaTeX `\dfrac{s}{\sqrt2}`).
L7 along the top edge: brace pieces "s/√2 | s | s/√2" = 1. Rows on the right panel:
L8 `\dfrac{s}{\sqrt2}+\dfrac{s}{\sqrt2}=s\sqrt2` then `s + s\sqrt2 = 1`. L9 `s(1+\sqrt2)=1` → `s=\dfrac{1}{1+\sqrt2}`.
L10 `s=\dfrac{1}{1+\sqrt2}\cdot\dfrac{\sqrt2-1}{\sqrt2-1}=\dfrac{\sqrt2-1}{2-1}=\sqrt2-1` (show the denominator 2 − 1 = 1).

**sol1-area** L1 one corner triangle: `\dfrac{1}{2}\cdot\dfrac{s}{\sqrt2}\cdot\dfrac{s}{\sqrt2}=\dfrac{s^2}{4}`. L2 the four
corners slide together (or ×4 counter) → `4\cdot\dfrac{s^2}{4}=s^2`. L3 `(\sqrt2-1)^2=2-2\sqrt2+1=3-2\sqrt2`.
L4 "aha": the red intro card "3 − 2√2" flies in next to the four amber corners: label "= the 4 corners". (Strong motion beat.)
L5 `1-(3-2\sqrt2)` with the square and corners removed visually. L6 `=2\sqrt2-2` green answer badge, choice D ✓, ≈ 0.83 tag; chime at end.

**sol2** (chapter "Solution 2: scale from the center"). Figure A centred left, centre dot O at (560,450).
L1 small octagon scales up from its centre to overlay the big one and back (ghost) — "shrunk copy". L2 draw perpendicular
from O to the bottom of each octagon: O→(560,580) (small, onto BE) and O→(560,763.8) (big, onto CD).
L3 tag the short one "1/2" (half the green unit square). L4 draw the big bounding square 246.2–873.8 × 136.2–763.8 (dashed);
the four corner triangles of it (e.g. (246.2,136.2)(430,136.2)(246.2,320)) shaded light; hypotenuse tag "1", legs `\dfrac{\sqrt2}{2}`.
L5 square side `\dfrac{\sqrt2}{2}+1+\dfrac{\sqrt2}{2}=1+\sqrt2`; tag the long perpendicular `\dfrac{1+\sqrt2}{2}`.
L6 `k=\dfrac{1/2}{(1+\sqrt2)/2}=\dfrac{1}{1+\sqrt2}=\sqrt2-1`. L7 `k^2=3-2\sqrt2` ("SQUARE" emphasised: show a little 1×1 vs k×k
square pictogram). L8 `(1+\sqrt2)^2-4\cdot\dfrac14`. L9 `=3+2\sqrt2-1=2+2\sqrt2`. L10
`(2+2\sqrt2)(3-2\sqrt2)=6-4\sqrt2+6\sqrt2-8=2\sqrt2-2` (show the expansion row). L11 green "Same answer!" badge; small card
"Scaled copies → find k, square it".

**traps** (chapter "Common traps"). Four red trap cards, one per wrong choice, each with its value and a one-line reason:
- L1–L2 A `3-2\sqrt2`: "= k², the shrink factor for area — not an area"; row `k^2\times(2+2\sqrt2)` needed.
- L3 B `\sqrt2-1`: "= k = s, a length"; arrow "square it".
- L4 C `2-\sqrt2`: `1-s = 1-(\sqrt2-1)=2-\sqrt2` "(should be 1 − s²)".
- L5 E `4\sqrt2-4` with "> 1"; L6 show the small octagon inside the green 1×1 square: "area < 1" (E ≈ 1.66 tag fine).
- L7 `8s\cdot\tfrac12 = 4\sqrt2-4` vs `\tfrac12\cdot 8s\cdot\tfrac12 = 2\sqrt2-2` (perimeter 8s, centre distance 1/2).
D gets a green ✓ card at the end.

**variant** (chapter "Your turn: a hexagon star"). Figure B (unit 150 px, centre (560,450), from `verify.py`):
A (860,450), B (710,190.2), C (410,190.2), D (260,450), E (410,709.8), F (710,709.8). L1 hexagon + "2" on one side.
L2 draw AC, BD, CE, DF, EA, FB (Star of David). L3 inner hexagon shaded with "?". Inner hexagon (only shade, no numbers):
(710,363.4) (560,276.8) (410,363.4) (410,536.6) (560,623.2) (710,536.6). Question text on the right, no choices.

**try2** pause card, `<Countdown seconds={5}>`, Figure B visible.

**variant-answer** (chapter "Hexagon star: the answer"). L1 O at (560,450); draw OA, OC, OB; rhombus OABC outlined; AC meets OB
at its midpoint (635,320.1) with tick marks on both halves. L2 tag OB "2", the half "1" = distance to the inner side on AC.
L3 split the big hexagon into 6 equilateral triangles; height from O to side AB tagged `\sqrt3`. L4 `k=\dfrac{1}{\sqrt3}`, `k^2=\dfrac13`.
L5 `6\sqrt3\cdot\dfrac13=2\sqrt3` green badge, chime at end. (Note: the inner hexagon is turned 30° from the big one; it is
still a scaled copy — fine to show it rotating into place as a ghost.)

**recap** (chapter "Recap"). L1 card: "Distance to the sides → scale k"; Figure A with both perpendiculars. L2 "Area × k²".
L3 `<SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px, red): **"Think It's 3 − 2√2?"** (the trap value; title shares no word with it).
Figure: Figure A big on the right half — black octagon, the 8 diagonals (green straight, purple slanted), small octagon filled
green with a big "?" in it. No answer, no captions, no choice row.
Title: "The Octagon Hiding in an Octagon Star | AMC 10 Geometry".

## meta.json
Description has a `CHAPTERS` placeholder line: replace it with the chapter lines from `tts.py`.
