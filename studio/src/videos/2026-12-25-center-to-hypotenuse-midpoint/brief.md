# Builder brief: 2026-12-25-center-to-hypotenuse-midpoint

Question `amc_practice_amc10_geometry_template:c1-427` (AMC 10-style, level 4)
Prompt: A right triangle has hypotenuse \(50\). The distance between the center of its inscribed circle and the midpoint of its hypotenuse is \(5\sqrt{5}\). What is the area of the triangle?
Choices: A 300 | B 480 | C 500 | **D 600 (correct)** | E 1200. Variant (hypotenuse 26, distance √65): **120**.
Core trick: right angle at the origin, so the incenter is (r, r); its distance to the hypotenuse's midpoint collapses to d² = 625 − 50r.

`verify.py` asserts every number below. L0 = first line of a scene. App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. Replace the line `CHAPTERS` in meta.json with the chapter lines from tts.py.
Hook pattern: which is bigger / guess first, as assigned; the guess is paid off at `sol2-collapse` L4. Sign-off: "You have got this!".
Related but different: `2026-12-15-two-centers-one-apart` (sides known, distance wanted, not a right triangle; here the distance is known and the area wanted), `2026-12-01-circle-splits-hypotenuse` (the touch-point pieces are given).

Title: "Right Triangle Area From 50 and 5√5? | AMC 10 Geometry". **Thumb hook: "Only One Side!"** It beat the runner-up because the title carries the problem's own numbers and search words, and the thumb adds what makes it look impossible.
Other pairs: "Skinny or Chunky: Whose Center Wins? | AMC 10 Geometry" + "Guess First!" (runner-up; it hides what the problem is); "The Circle That Gives the Area | AMC 10 Geometry" + "No Legs Given?"; "Hypotenuse 50, No Legs: Area? | AMC 10 Geometry" + "Think It's 1200?" (a wrong number needs the choices to mean anything); "One Distance Unlocks a Triangle | AMC 10 Geometry" + "Just 5√5?".

## Global rules
- Never show 600 or highlight D before `sol1-area` L2 (the plain choices row on the question card is fine).
- No r = 10 before `sol1-solve` L7; no d = 5 before `sol1-area` L0; no 30 or 40 as a side before `sol1-area` L1. No grid numbers, unit ticks or scale on the figure before then.
- Intro: do NOT draw the center-to-midpoint segments or say which is closer; only the dots. The winner appears at `sol2-collapse` L4.
- Variant: no 4, 10, 24, 34, 60 or 120 before the `variant-answer` line that says it.
- `d` always means the gap T–M, never the distance I–M (that one is tagged 5√5 or "distance"). In Solution 2 write "distance²", not d².
- Letters on screen: I, M, T only. The triangle's corners are never named by the voice: leave them unlabelled (C, A, B, D, E are for this brief only).
- Colours: triangle = green `#0cc281` (light fill); circle, r = purple `#7b61ff`; d = orange; segment IM = blue; traps red `#ef4343`.
- All maths ≥ 48 px, `\dfrac`, stage above y = 860, a right-angle mark wherever one is claimed. Captions use digits and symbols (`caption_digits` + `captions`, keyed by the exact line text: reword a line, move its key too).

## Figure (maths plane, y up, equal axes, to scale)
C (0,0) right angle, A (40,0), B (0,30). I (10,10), r 10. M (20,15) midpoint of AB. Touch points: D (10,0) on CA, E (0,10) on CB, T (16,18) on AB.
IT = 10 perpendicular to AB, TM = 5, IM = 5√5. BT = BE = 20 (= 25 − d), AT = AD = 30 (= 25 + d). T lies between B and M, on the SHORT leg's side.
- MAIN view: x −2..42, y −2..32, about 21 px/unit, left half; equations on the right from x ≈ 1020.
- ZOOM view: x 6..24, y 7..22, about 45 px/unit, for `sol1-setup` L2–L3 (triangle I-T-M big enough to label).
Hook partner, same scale: skinny triangle (0,0), (48,0), (0,14), circle center (6,6) r 6, midpoint (24,7). (Its distance is √325, about 18.0, against 11.2.)
Do not draw C–I extended or a line C–M: I is close to C–M but not on it.

## Scenes
**intro**: both triangles side by side from frame 0, equal scale (about 17 px/unit), circles drawn, each hypotenuse tagged 50, tags "skinny" / "chunky" as said. L1 center dots and midpoint dots pulse, a "?" between the pictures.
**question**: L0 skinny slides off, the chunky one becomes the MAIN figure; full question card with the choices row by about 8–10 s; 50 pulses. L1 dots I and M, blue segment between them tagged 5√5. L2 Mark "area". L3 name line, no wordmark.
**asked**: L0 dots pop at the three touch points. L1 hypotenuse glows, M splits it into two brackets 25 and 25. L2 cards "legs ? ?", "radius ?", goal chip "area".
**try1**: pause card with the question visible, `<Countdown seconds={5}>`.

**sol1-setup** (chapter "Solution 1: The touch point"):
 L0 letters I and M land. L1 T pops, radius I–T draws, right-angle mark at T. L2 zoom; triangle I-T-M gets a pale fill, IT tagged r, TM tagged d (orange). L3 IM pulses 5√5; rows `(5\sqrt5)^2 = 25 · 5 = 125`, `r^2 + d^2 = 125`, boxed and kept through `sol1-solve`.
**sol1-legs**, MAIN view:
 L0 brackets outside the hypotenuse: A to T `25 + d`, T to B `25 − d`; the 25 | 25 split at M stays as a faint tick. L1 dashed fold line A–I; the piece from A to D flips onto A to T (a mirror, not a slide); then the same at B with E and T. Tags copy onto the legs: `25 + d` on DA, `25 − d` on EB. L2 the r by r square C-D-I-E with right-angle marks, sides r. L3 leg brackets `r + 25 + d` below CA, `r + 25 − d` left of CB.
**sol1-solve**, figure shrinks left, rows on the right (older rows fade):
 L0 `k = r + 25`; the leg brackets morph to `k + d`, `k − d`. L1 `(k+d)^2 = k^2 + 2kd + d^2`, `(k−d)^2 = k^2 − 2kd + d^2`; strike BOTH 2kd terms. L2 `2k^2 + 2d^2 = 50^2 = 2500`. L3 `k^2 + d^2 = 1250`. L4 stack `k^2 + d^2 = 1250` over `r^2 + d^2 = 125`, minus sign, strike both d²: `k^2 − r^2 = 1125`. L5 `k^2 = (r+25)^2 = r^2 + 50r + 625`. L6 `r^2 + 50r + 625 − r^2 = 1125`, strike both r², then `50r + 625 = 1125`. L7 `50r = 1125 − 625 = 500`, `r = 10`, small Check.
**sol1-area**: L0 `d^2 = 125 − 100 = 25`, `d = 5`. L1 `k = 10 + 25 = 35` first, then `35 + 5 = 40`, `35 − 5 = 30` land on the legs. L2 `\dfrac12 · 30 · 40 = 600`, badge "D  600", chime at the END of the line.

**sol2-grid** (chapter "Solution 2: Use a grid"): clean figure, no lengths from Solution 1 (remove 30, 40 and 10).
 L0 axes draw through the right angle, corner tagged (0, 0). L1 r across, r up, tag `I = (r, r)`. L2 legs tagged p (across, CA) and q (up, CB); dashed drops from M to the axes, `M = (\dfrac p2, \dfrac q2)`. L3 right triangle under IM with corner (20,10): across gap `\dfrac p2 − r`, up gap `\dfrac q2 − r`; row `distance^2 = (\dfrac p2 − r)^2 + (\dfrac q2 − r)^2`. L4 rows `\dfrac{p^2}4 − rp + r^2` and `\dfrac{q^2}4 − rq + r^2`. L5 `distance^2 = \dfrac{p^2+q^2}4 − r(p+q) + 2r^2`, like terms coloured in pairs.
**sol2-collapse**: the last row stays and changes term by term.
 L0 `p^2 + q^2 = 50^2 = 2500`, `2500 ÷ 4 = 625`; the first term becomes 625. L1 on the figure, the legs' pieces after the r's glow and swing onto the hypotenuse (they cover it exactly once: 50): `p + q = 50 + 2r`. L2 `r(50 + 2r) = 50r + 2r^2`; row `625 − 50r − 2r^2 + 2r^2`, strike both 2r². L3 boxed `distance^2 = 625 − 50r`. L4 the hook pair returns: skinny circle small, chunky circle bigger, both center-to-midpoint segments now drawn, "closer" tag on the chunky one (no numbers). L5 `625 − 50r = 125`, `50r = 500`, `r = 10`.
**sol2-area**: L0 `p + q = 50 + 20 = 70`, `perimeter = 70 + 50 = 120`. L1 I joined to the corners, three tints, the three radii as heights with right-angle marks, each 10. L2 `area = \dfrac12 · 10 · 120 = 10 · 60 = 600`, small check, no second big reveal. L3 card "Only the area? → Solution 2" / "Legs too? → Solution 1".
**traps** (chapter "Common traps"): one card per choice, 30-40-50 figure with r = 10 beside it.
 L0 E: `30 · 40 = 1200`, missing `\dfrac12` flashes in red. L1 C: `10 · 50 = 500` against `10 · 60 = 600`, "half of 120 = 60". L2 A: `\dfrac12 · 10 · 60 = 300`, "10 · 60 is already the area". L3 B: `\dfrac12 · 24 · 40 = 480`, then `24^2 + 40^2 = 2176 < 2500 = 50^2`.
**variant** (chapter "Your turn"): card "Right triangle, hypotenuse 26. Circle's center to the hypotenuse's midpoint: √65. Area = ?". Figure: (0,0), (24,0), (0,10), circle center (4,4) r 4, midpoint (12,5), about 36 px/unit, only 26 and √65 tagged. No choices.
**try2**: pause card with that card visible, `<Countdown seconds={5}>`.
**variant-answer**: L0 the boxed `625 − 50r` again, with 625 tagged `(half of 50)^2` and 50 tagged "hypotenuse" (this shows why the pattern works for any hypotenuse). L1 `13^2 − 26r = 169 − 26r = 65`. L2 `26r = 169 − 65 = 104`, `r = 4`. L3 `legs: 26 + 2·4 = 26 + 8 = 34`, `perimeter: 34 + 26 = 60`, half `30`. L4 `4 · 30 = 120`, chime at line end; legs 24 (across) and 10 (up) land, `\dfrac12 · 10 · 24 = 120` Check.
**recap** (chapter "Recap"): main figure on its axes. L0 `I = (r, r)`. L1 three steps: `distance^2 = 625 − 50r` → `r = 10` → `area = r × half the perimeter = 10 · 60 = 600`. L2 `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.

## Thumb (`Thumb`, ThumbFrame, 1280×720)
Chip "AMC 10 Practice". Hook lines "Only One" / "Side!" at 96 px, "Side!" in red `#ef4343`. Figure on the right, big (about 15 px/unit): green triangle, purple circle, center and midpoint dots, thick blue segment tagged "5√5" (label outside with a short leader if tight), hypotenuse tagged "50", a "?" on each leg. No letters, no answer, no choices.
