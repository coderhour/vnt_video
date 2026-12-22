# Builder brief: 2026-12-22-circle-between-arcs

AMC 10-style explainer, question `amc_practice_amc10_geometry_template:c1-099` (difficulty 4). Answer **r = 5 = choice B** (index 1).
Variant (quarter circle radius 24, semicircle on OC with C the middle of OA, so semicircle diameter 12) answer **r = 8**.
`narration.json` (60 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, list every
reworded line, and move its `captions` key to the new text). `caption_digits` is on; `captions` overrides the equation lines.
Line numbers below are 1-based within each scene (`at()` is 0-indexed). App-first: meta has `"mp4": "pending"`, no full render.
Hook pattern: **which is bigger / guess first** (little radius vs a quarter of OA; payoff: they are equal, sol1-solve L7).
Sign-off: `<SignOff text="Now go try the variant again without me!" />` on recap L4.

Choices (letters fixed): A 4 · B 5 · C 6 · D 8 · E 10.

## Figure (maths units -> px, 32 px per unit, O at (180, 800), y up in maths = up on screen)
- O (180, 800), A (820, 800), B (180, 160). Quarter arc: centre O, radius 640 px, from A to B. OA and OB dark `#333`, 4 px.
- Semicircle: centre M (500, 800), radius 320 px, upper half, purple `#7b61ff`.
- Little circle: centre P (340, 347.5), radius 160 px, green `#0cc281` (fill 12%).
- Touch points: on OB (180, 347.5); on the big arc (393.3, 196.6); on the semicircle (393.3, 498.3). Note: O, P and the arc touch
  point are collinear; M, P and the semicircle touch point are collinear (verify.py checks both).
- Foot of the height from P: (340, 800). The height h = 452.5 px (= 10√2 units; never say or show a decimal).
- Labels O, A, B, M, P, C at ≥ 48 px, placed outside lines. "20" under OA. Right panel for equations: x 900–1880.
- The figure is drawn to scale (the bank's SVG is too). Fine to show; the halfway line x = 5 passes through P and the foot,
  which is only drawn in sol2 (after the answer is out).

## Global rules
- Never show "5" as the radius, the halfway line at x = 5, or "15" before sol1-solve L6. Intro/question/asked/try1: no r value.
- In traps, the ghost test circles for r = 4, 6, 8 are discrete states (no tween between them; never pass through r = 5).
- Variant figure: never show r = 8 or "16"/"14" before variant-answer L6.
- Colours: inside-touch facts green, outside-touch facts purple, traps red `#ef4343`, correct `#21c45d`.

## Scenes
- **intro** (L1–L2, ≤ 8 s): full figure from frame 0. L1: highlight the little radius (green segment P -> OB touch point) and,
  beside it, a bracket over a quarter of OA labelled "1/4 of OA" (bracket from O (180,800) to (340,800), drawn ABOVE nothing that
  says 5: no number on it). A big "?" between them. L2: "Guess now" chip.
- **question**: question card on the right (prompt text with KaTeX segment names), figure stays left. L1 flash OA, OB and the arc;
  L2 the semicircle; L3 pulse the three touch points one by one; L6–L7 choice row A–E.
- **asked**: L1 three touch points glow with small labels "OB", "arc", "semicircle"; "r = ?" on the little circle. L2 dot at P.
- **try1**: pause card, `<Countdown seconds={5}>`, figure still visible.
- **sol1-touch** (chapter "Solution 1: Two Right Triangles"): L1 label P. L2 green horizontal segment P -> (180,347.5) labelled r.
  L3 segment O -> P labelled "20 − r". L4 extend O -> P on to the arc touch point (393.3,196.6): the extra bit labelled r, the
  whole radius bracket "20" (the inside-touch picture). L5 label M at (500,800), semicircle radius M -> (820,800) "10".
  L6 segment M -> P through the semicircle touch point: inner part "10" (M to touch point), outer part "r", total "10 + r" (purple).
- **sol1-tri**: L1 dashed vertical P -> foot (340,800), label h. L2 bracket O -> foot labelled r (and echo the r to OB).
  L3 shade left triangle O-foot-P (green 15%), labels r, h, 20 − r. L4 shade right triangle foot-M-P (purple 15%), legs
  "10 − r" (foot to M) and h, long side "10 + r". L5 pulse h (shared).
- **sol1-solve** (right panel, one row per line): L1 `h^2=(20-r)^2-r^2`; L2 `=400-40r+r^2-r^2` with both r² struck (`\cancel` on
  both), then `=400-40r`; L3 `h^2=(10+r)^2-(10-r)^2`; L4 middle row `=(100+20r+r^2)-(100-20r+r^2)` then `=40r` (strike 100s and r²s);
  L5 `400-40r=40r`; L6 `80r=400`, `r=5` answer badge (chime at END of line), choice B highlighted; L7 hook payoff: the intro bracket
  "1/4 of OA" now reads "= 5" next to "r = 5", with an "=" between them (green).
- **sol2** (chapter "Solution 2: A Tug of War"): L1 two coloured segments P->O "20 − r" and P->M "10 + r". L2 dashed vertical
  halfway line at x = 340 (O to M midpoint), label "5 from O". L3 tint the left half (closer to O) light green, right half light
  purple. L4 card "r < 5 → P left of line → closer to O". L5 card "20 − r > 15, 10 + r < 15 → closer to M!" with a red ✗ (clash).
  L6 second card "r > 5: same clash, flipped" (red ✗). L7 P pulses on the line; both segments labelled 15. L8 summary chip.
- **traps** (chapter "Common traps"): a table on the right: columns r | left h² = 400 − 40r | right h² = 40r.
  L2 row r=4: 240 | 160 (red ≠); L3 ghost red circle centre (308, 304.3), radius 128 px: visible gap above the semicircle
  (gap = 2.6 units = 84 px along M–centre line; mark it with a small red double arrow). L4 row r=6: 160 | 240; ghost circle centre
  (372, 395.2), radius 192 px: overlap with the semicircle shaded red. L5 row r=8: 80 | 320; ghost circle centre (436, 513.8),
  radius 256 px: bigger red overlap. L6 note card "used 20 for OP → a little over 8" (no decimal). L7 row r=10: 0 | 400; highlight
  the semicircle's radius M->A "10" (red tag "semicircle's radius"). Each ghost is its own state; fade one out before the next.
  The correct row r=5 (200 | 200, green) may be shown greyed at the end as the reference.
- **variant** (chapter "Your turn: a variant"): new figure, 640 px for radius 24 → scale 26.67 px/unit, O (180,800):
  A (820,800), B (180,160), C (340,800), semicircle centre M (260,800) radius 160 px. Little circle centre (393.3, 430.5)
  radius 213.3 px — draw it with "r = ?" (no value). L1 radius label "24"; L2 C and the semicircle on OC, "12" under OC; L3 touch points.
- **try2**: pause card 5 s.
- **variant-answer**: L1 M labelled, "6" and radius "6". L2–L3 rows `h^2=(24-r)^2-r^2`, `=576-48r`. L4 right triangle (foot at
  x = r, right of M): legs labelled "r − 6" and h, long side "6 + r". L5 row `h^2=(6+r)^2-(r-6)^2=24r` with note `(r-6)^2=(6-r)^2`.
  L6 `576-48r=24r`, `72r=576`, `r=8` badge (chime at end). L7 OP "16", MP "14", both `h^2=192` ✓.
- **recap** (chapter "Recap"): L1 card "touch → distance between centres"; L2 two mini icons: inside touch "R − r", outside touch
  "R + r"; L3 two triangles sharing h, "r² cancels"; L4 SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook (96 px): **"Touches All 3!"** (title is "Squeezed Between Two Arcs: How Big?": no shared key word).
Figure big on the right: quarter circle (dark), semicircle (purple), little circle green with "r = ?" inside, the three touch
points as bright dots, "20" under OA. No answer, no choices.
Title pairs considered: (1) "Squeezed Between Two Arcs: How Big?" / "Touches All 3!" (chosen: concrete image + curiosity, room
for search words); (2) "Little Circle, Three Touches: Find r" / "Bigger Than 1/4?"; (3) "Circle in a Quarter Circle: Not 10!" /
"Radius = ?" (trap-first, clashes with the assigned hook); (4) "Quarter Circle + Semicircle Tangent Circle" / "r = ?" (no hook);
(5) "Which Is Longer: r or a Quarter of OA?" / "Guess First!" (letters read badly at feed size). (1) beat (2) because "Squeezed
Between Two Arcs" paints the picture in 4 words.
