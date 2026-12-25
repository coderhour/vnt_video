# 2026-12-24-square-crossed-and-halved (NEAR, no parent scenes; topic neighbor 2026-11-29-cevians-two-corners)
Question `amc_practice_amc8_counting_template:c1-492`. Answer **12** (choice C, index 2). Variant answer **13**.
Prompt: "A square has both of its diagonals drawn, and a vertical segment joins the midpoints of its top and bottom sides, as shown. How many triangles are in the figure?"
Choices: A 8, B 10, C 12, D 14, E 16.

## Rules for every scene
Lines are 1-based within each scene (`at()` is 0-indexed). Numbers >= 48 px, KaTeX >= 56 px. Shown == said. Stage above y = 860.
Counted triangles fill green #0cc281 or violet #7b61ff; the vertical line is amber #f59e0b; traps #ef4343; right answer #21c45d. Reveals: chime at line end.
Show counted triangles ONE AT A TIME on the figure, each then parked as a small icon in a tray on the right (never overlay all outlines).
question: prompt card + chips A to E up by ~8 s. try1 / try2: PauseCard, countdown 5, figure still visible.

## Figure
Square side 600 px at (160, 150)-(760, 750), y down. Diagonals corner to corner, center O (460, 450), vertical x = 460 from top to bottom.
Exact figure (the problem gives no lengths, only counting). Right panel from x = 900.
Pieces: LEFT, RIGHT (quarter triangles), TL, TR (the two on top), BL, BR (the two at the bottom). No letters on screen.
**Not before the pause:** any filled triangle, any piece number. Not before sol1-total L2: "12" as a result, a tick on C.

## Scenes
- intro: figure at frame 0, the three inner lines pulse. question L2: the diagonals glow. L3: the vertical glows, dots at its two midpoints. L5: chips light as spoken.
- asked L1: outline only, trace one drawn line of the figure (no count). L2: text pill "small pieces can join".
- sol1-pieces L1: the six pieces drift apart a little and return. L2: light LEFT, RIGHT, TL, TR, BL, BR in turn, tray row "1 piece: 6".
  L3: TL+TR, then BL+BR; row "2 pieces: 2". L4: LEFT+TL in grey with its four corners dotted, cross. L5: the half squares: LEFT+TL+TR, RIGHT+BL+BR (one diagonal), then
  LEFT+BL+BR, RIGHT+TL+TR (the other). L6: row "3 pieces: 2 x 2 = 4". L7: LEFT+TL+BL in grey (left half of the square), "rectangle", cross. L8: one half square beside the whole square, label "half"; L1 only names the plan, no counts.
- sol1-total L1: 6 + 2 + 4 (no result). L2: = 12, chip C ticks: main motion beat.
- sol2 L1: the vertical fades out. L2: four quarter triangles (4), then four half squares (4), 4 + 4 = 8. L3: vertical returns. L4: left and right sides dim, "never meet".
  L5: center dot glows, both diagonals through it. L6: top and bottom dim, "never meet". L7: the 4 new ones (TL, TR, BL, BR) each trace vertical + diagonal + top or bottom; 2 x 2 = 4. L8: 8 + 4 = 12. L9: pill.
- traps: L1 A 8 = diagonals only. L2 B 10 = 6 + 4, the "2 pieces" row crossed out. L3-4 D 14 = 6 + 8, LEFT and RIGHT flash twice, "x2". L5-6 E 16 = 8 doubled; then the four real new ones.
- variant: the same square, vertical slid to x = 310 (a quarter of the way). Step: old line fades, new line drawn.
- variant-answer L1: 8. L2: the 4 (each with vertical, one diagonal, top or bottom). L3: two crossing dots (310, 300) and (310, 600). L4: triangle (310,300), (310,600), O filled.
  L5: 8 + 4 + 1 (no result). L6: = 13. Do not show 13 or the extra triangle earlier.
- recap L1: single piece beside joined pieces. L2: rows 1, 2, 3 pieces. L3 SignOff "Happy hunting!".

## Traps
A 8: vertical line's triangles missing (bank note). B 10: two-piece ones missed. D 14: left and right pieces counted twice. E 16: eight doubled.

## Thumb
Chip "AMC 8 Practice". Hook "Spot Them All?". The plain figure, big, no filled pieces, no number.
