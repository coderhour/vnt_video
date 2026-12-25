# Brief: 2026-12-24-square-on-diameter (script only; Composition not built yet)
Question `amc_practice_amc8_mock_test_template:c2-484` (Level 4, badge "AMC 8-style · Level 4"). Answer **20** (choice B, index 1). Variant answer **500**.
Prompt (verbatim): "A square has two corners on the diameter of a semicircle with radius \(5\), and its other two corners on the curved edge, as shown. What is the area of the square?"
Choices: A \(16\), B \(20\), C \(25\), D \(40\), E \(50\).
Parent `2026-11-16-square-in-semicircle` (TWIN; asked for the half circle MINUS the square). `2026-12-24-square-under-semicircle` is this same question with the same choices: use its scenes,
only intro, variant, variant-answer L1-L4, the last recap line and the Thumb differ. Publish the two far apart, and far from `2026-12-24-pane-in-round-window`.
Lines are 1-based per scene. Text at least 48 px, KaTeX at least 56 px, everything above y 860. Figure on the left, rows on the right (x 1000-1880).
## Colours
Radius and diagonal violet #7b61ff; h blue #3c83f6; 2h, x, 2x amber #f59f0a; the square's area green #0cc281; traps red #ef4343.

## Figures
- **Figure Q, OFF-scale** (intro, question, asked, try1, variant, try2, Thumb): O (560, 700); the arc is a half ellipse, 450 px to each side, 414 px tall (top y 286). Square side 376: x 372-748, y 324-700.
  The "5" (variant "25") is a violet segment along the diameter from O to the left end, label below. A ruler gives about 17.5, nearest 16 (verify.py).
- **Figure S, true scale** (triangle, pyth, area, traps, variant-answer, recap): O (560, 700), radius 450, 90 px per unit; square x 358.8-761.2, y 297.5-700. Morph Q to S at triangle L1.
- **Figure M** = the parent's mirror figure: O (560, 450), 58 px per unit, circle radius 290, rectangle x 430.3-689.7, y 190.6-709.4.

## Never before it is spoken
20 (except as choice B) and a tick on B before area L3; h, 2h, the radius to the corner and the triangle before `triangle`; the side length (2√5) never. The parent's red 5 by 5 ghost square only in traps L1-L3.
No shaded leftover region, no π. Variant: 125 before variant-answer L2, 500 before L4.

## Scenes
- **intro** L1 Figure Q; the half circle and square draw on, the 5 pops on "five". **question** L1-L2 base and top corners pulse, L3 choices pulse as read. **asked** L1 a dot runs along the arc, L2 "area = side × side", "side = ?". **try1** pause card, countdown 5.
- **triangle**, **pyth**, **mirror**, **mirror-solve** the parent's scenes line for line. **area** L1 "2h × 2h = 4h²", L2 "4 × 5", L3 "= 20", square fills green, tick on B, chime at line end.
- **traps** C (L1-L3) 5 by 5 ghost, "5 up", "2½ across", corner outside the arc. A (L4-L6) 3-4-5 triangle, "4 × 4 = 16", box 6 wide and 4 tall. D (L7) Figure M small, tall rectangle red, "20 + 20".
  E (L8-L9) full circle with a square standing on its corner, diagonal 10, "10 × 5 ÷ 2 = 25" twice, then the lower half greys out.
- **variant**, **try2** Figure Q labelled 25, no choices. **variant-answer** Figure S labelled 25: "h² + (2h)² = 25²", "5h² = 625", "h² = 125", "4 × 125", then 500.
- **recap** the parent's scene; SignOff "See you next time!".

## Traps
C 25 radius squared (bank). A 16 from a 3-4-5 triangle. D 40 the mirror rectangle, two squares. E 50 the biggest square in a full circle.

## Thumb
Hook "How Big Is It?" with Figure Q, label 5 and a "?" in the square. No triangle, no radius to the corner, no 20.
