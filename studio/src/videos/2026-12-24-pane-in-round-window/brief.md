# Brief: 2026-12-24-pane-in-round-window (script only; Composition not built yet)
Question `amc_practice_amc8_mixed_template:c1-761` (Level 4). Answer **20** (choice C, index 2). Variant (radius 20) answer **320**.
Prompt (verbatim): "A window is a half circle with a radius of \(5\) dm. A square pane sits inside it, with two corners on the straight edge and two corners on the curved edge. What is the area of the square pane, in square dm?"
Choices A–E, in order: 10, 16, 20, 25, 50.
Parent: `2026-12-24-square-under-semicircle` (TWIN, same radius 5, no voice yet); the triangle, pyth and mirror lines come word for word from `2026-11-16-square-in-semicircle` (has voice).
`narration.json` + `verify.py` are the contract. Lines are 1-based per scene. Text ≥ 48 px, KaTeX ≥ 56 px, stage above y 860, equation panel x 980–1880, one idea per row.

## Differences from the twin
Window story: glass pane, "straight edge" and "curved edge", unit square decimeters (dm²). **Choices and letters differ**: 20 is now choice C.
Traps: 10 is new, 40 is gone. Variant radius 20 (twin 15, older parent 10). Leave the area outside the pane white, nothing about a shaded region.

## Colours
radius / diagonal violet #7b61ff; h blue #3c83f6; 2h, x, 2x amber #f59f0a; pane green #0cc281 (light glass tint); window frame #333; traps red #ef4343.

## Figures
- **Q, OFF-scale** (intro, question, asked, try1, variant, try2): O (560, 700); the arc is a half ELLIPSE, 450 px to each side, 414 px tall (top y 286).
  Pane side 376: x 372–748, y 324–700. The "5 dm" (variant "20 dm") is a violet segment along the straight edge from O to the left end, label below.
  A ruler gives about 17.5, nearest 16 (verify.py). The letter O appears at asked L1.
- **S, true scale** (from triangle L1) = the older parent's Figure S: 90 px per unit, pane x 358.8–761.2, y 297.5–700, circle radius 450.
- **M** = the older parent's mirror figure, unchanged.

## Never before it is spoken
20 (except as choice C), ✓ on C; h, 2h, the radius to a corner, the triangle before `triangle`; the side length (2√5) never. Variant: 80 before
variant-answer L2, 320 before L4.

## Scenes
- **intro**: figure Q as a window in a wall, "?" on the pane, question card on the right from frame 0.
- **question** L1 the arc and the 5 dm segment pulse. L2 two bottom, then two top corners. L3 choices as read. L4 name line.
- **asked** L1 O appears, a dot runs along the arc. L2 "area = side × side", "side = ?".
- **try1** pause card, countdown 5.
- **triangle**, **pyth**, **mirror**, **mirror-solve**: the older parent's scenes line for line.
- **area** L1 "2h × 2h = 4h²". L2 "4 × 5". L3 "= 20 dm²", pane fills, C ✓, chime. L4 "only h² needed".
- **traps** D 25 (L1–L2; bank note: radius squared): red 5 × 5 ghost, its corner past the arc. B 16 (L3–L4): 3-4-5 triangle, "4 × 4 = 16", box 6 wide, 4 tall.
  A 10 (L5): right half of the pane red, "h × 2h = 2h² = 2 × 5 = 10". E 50 (L6): full circle, square with a horizontal diagonal 10,
  "10 × 10 ÷ 2 = 50", then the lower half of the circle greys out.
- **variant** figure Q with 20 dm, no choices. **try2** countdown 5.
- **variant-answer** L1 figure S relabelled 20, "h² + (2h)² = 20²". L2 "5h² = 400", "h² = 80". L3 "4 × 80". L4 "320 dm²", chime.
- **recap** the older parent's scene; L3 SignOff "See you next time!".

## Thumb
Hook "Square Meets Arc" + figure Q as a window with the 5 dm label and "?" on the pane. No triangle, no radius to a corner, no 20, no ghost square.

## As built
Composition.tsx copied from the twin `2026-12-24-square-under-semicircle` (its own scenes), reworked: window story and card, "not drawn to scale" note on off-scale figures,
O appears at asked L1, traps rebuilt D 25 / B 16 / A 10 (right half red, "h × 2h = 2h² = 2 × 5 = 10") / E 50 (diamond, diagonal 10, lower half greys out), variant radius 20 → 320 dm², sign-off "See you next time!".
Thumb "Square Meets Arc". Choice letters: 20 is C.
Review changes: asked also shows the question card and choices; card lines are fixed (6 lines); the dashed middle line leaves as 20 appears; mirror row 1 "diameter = the straight edge"; dm on the text labels; thumb says "not to scale".
