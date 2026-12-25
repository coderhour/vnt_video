# Brief: 2026-12-24-square-under-semicircle (script only; Composition not built yet)
Question `amc_practice_amc8_mixed_template:c1-009` (Level 5). Answer **20** (choice B, index 1). Variant (radius 15) answer **180**.
Prompt (verbatim): "A square sits inside a semicircle with center \(O\) and radius \(5\). One side of the square lies on the diameter, and the other two corners of the square are on the curved edge. What is the area of the square?"
Choices: A 16, B 20, C 25, D 40, E 50. Bank figure: semicircle, square, O, slanted radius 5.
Parent `2026-11-16-square-in-semicircle` (TWIN): same figure, but it asked for the half circle MINUS the square.
**Remove everything about the shaded region**: the π choices, the `half` scene, the "half circle" area chip, "fifty π". Here the square is the
thing asked for: tint the square, leave the half circle white. Lines are 1-based per scene. Text ≥ 48 px, KaTeX ≥ 56 px, y < 860.

## Colours (parent's)
radius / diagonal = violet #7b61ff; h = blue #3c83f6; 2h, x, 2x = amber #f59f0a; square's area = green #0cc281; traps red #ef4343.

## Figures
- **Figure Q, OFF-scale** (intro, question, asked, try1, variant, try2, Thumb): O (560, 700); the arc is a half ELLIPSE, 450 px to each side, 414 px
  tall (top y 286). Square side 376: x 372–748, y 324–700. The "5" (variant "15") is a violet segment along the diameter from O to the left end,
  label below it. A ruler gives about 17.5, nearest 16 (verify.py). No small "not to scale" text needed.
- **Figure S, true scale** = the parent's Figure S (90 px per unit, square x 358.8–761.2, y 297.5–700, circle radius 450). Morph Q → S at
  triangle L1. Used in triangle, pyth, area, traps, variant-answer (relabelled), recap.
- **Figure M** = the parent's mirror figure, unchanged.

## Never before it is spoken
20 (except as choice B), ✓ on B, h, 2h, the radius to the corner or the triangle before `triangle`; the side length (2√5, 4.47) never.
No red 5 × 5 ghost square before traps L1 (the parent's intro has one: remove it). Variant: never 45 before variant-answer L2, 180 before L4.

## Scenes
- **intro** L1: Figure Q + question card on the right from frame 0; a "?" in the square.
- **question** L1–L2 marks on the card, base and top corners pulse; L3 the five plain-number choices pulse as read.
- **asked** (new): L1 the "5" segment and O pulse, a dot runs along the arc. L2 "area = side × side", "side = ?".
- **try1** pause card, countdown 5.
- **triangle**, **pyth**: the parent's scenes line for line (triangle L1 = morph to Figure S, the dot with its "5" tag on the arc).
- **area**: L1 "area = 2h × 2h = 4h²". L2 "4 × 5". L3 "= 20", square fills green with 20 inside, B ✓, chime at line end. L4 "only h² needed".
- **mirror**, **mirror-solve**: the parent's scenes line for line.
- **traps** (one card per choice; Figure S small on the left)
  - C 25 (L1–3; bank note: radius squared): the parent's 5 × 5 ghost, legs "5 up" and "2½ across", its corner outside the arc.
  - A 16 (L4–6): the parent's 3-4-5 triangle, 4 × 4 = 16, box 6 wide and 4 tall.
  - D 40 (L7, new): Figure M small, the x by 2x rectangle outlined red, "2 squares: 20 + 20".
  - E 50 (L8–9, new): full circle of radius 5 with the square standing on its corner (corners top, right, bottom, left), diagonal 10 horizontal;
    each half triangle "10 × 5 ÷ 2 = 25", "25 + 25 = 50"; then the lower half of the circle greys out.
  - L10 habit pill "corner on a circle → draw the radius".
- **variant** L1: Figure Q with 15, "area of the square = ?". **try2** same, countdown 5.
- **variant-answer**: L1 Figure S labelled 15 with the triangle, "h² + (2h)² = 15²". L2 "5h² = 225", "h² = 45". L3 "4h² = 4 × 45".
  L4 180 in the green square, chime. L5 "radius × 3 → area × 9", "20 × 9 = 180 ✓".
- **recap**: the parent's scene; SignOff "See you at the next one!".

## Thumb
Hook "Guess the Area" + Figure Q with the label 5 and a big "?" in the square. No triangle, no radius to the corner, no 20, no ghost square.
