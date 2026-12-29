# Build brief: 2026-12-24-mountain-trails-triangles
AMC 8-style (Level 4), app-first. Question `amc_practice_amc8_counting_template:c1-505`. Answer **30** (choice D, index 3). Variant answer **24**.
NEAR `2026-11-29-cevians-two-corners`: borrow its layout (figure left, rows right, colours after the pause), not its figure or maths.
`narration.json` + `verify.py` are the contract. Lines are 1-based within a scene.

Prompt (verbatim): "In the triangle shown, three segments go from the top corner to the bottom side, and two segments parallel to the bottom side cross the triangle. How many triangles of any size are in the figure?"
Choices in order: A 10, B 20, C 27, D 30, E 40. No point labels on the figure, so the choice letters are safe.

## Figure (1920x1080 px, y down; scale as one group)
Top (880,140). Bottom side y = 800, feet s1 340, s2 620, s3 840, s4 1140, s5 1580. Flat lines between s1 and s5: f1 y = 420 (x 650.9 to 1177.0), f2 y = 610 (x 495.5 to 1378.5), bottom y = 800.
"Trails" = s2, s3, s4. No lengths: nothing is measured. A light mountain tint behind the outline is fine; the lines stay the clear thing.
Variant: feet 340, 760, 1120, 1580; cuts at y = 340, 500, 650.
Colours after the pause: slanted lines purple `#7b61ff`, flat lines green `#0cc281`.

## Must not appear early
- Before the pause: plain dark lines, no colour coding, no highlighted sub-triangle, no line count.
- 30 or a tick on D before sol1-count L5; L4 shows "10 × 3" with no result. 24 only at variant-answer L4; L3 shows "6 × 4".

## Scenes
- intro: figure big, plain; pill "How many triangles?".
- question: figure left, prompt card right on L1; L2 the three trails pulse; L3 the two crossing segments pulse; L4 question line; L5 chips A to E in turn.
- asked: L1 card "any size". L2 card "every side on a drawn line". Nothing lit on the figure.
- try1: PauseCard, countdown 5.
- sol1-lines: L2 slanted go purple, "5 slanted". L3 flat go green, "3 flat". L4 two flat lines extended, never meeting: "at most 1 flat". L5 three slanted flash to the top dot, red "one point: no triangle". L6 "2 slanted + 1 flat".
- sol1-count: L1 fan of 4 arcs from one line, "5 × 4 = 20". L2 one pair shown twice (s1 s3, s3 s1), "20 ÷ 2 = 10 pairs". L3 one pair (s2, s4) stays lit; its small, medium, large triangle fill one at a time. L4 "10 × 3". L5 "= 30", D green; chime at line end.
- sol2: L1 the three flat lines glow in turn. L2 bottom side stays lit, its four pieces light. L3 ONE triangle slides through its spots, counters 4, 3. L4 counters 2, 1. L5 "4 + 3 + 2 + 1 = 10". L6 same on f2, then f1: "10", "10". L7 "3 × 10 = 30". L8 "When to use it" pill.
- traps, one red card each: L1 (A 10) f1 and f2 greyed. L2 (B 20) f1 greyed, "2 × 10 = 20". L3 (C 27) full-width triangle ghosted on each level, "missing". L4 "3 × 9 = 27". L5 (E 40) "4 × 10 = 40" struck, "3 flat lines".
- variant / try2: variant figure, card "2 trails, 3 crossing segments".
- variant-answer: L1 "4 slanted", "4 × 3 ÷ 2 = 6 pairs". L2 "3 + 1 = 4 flat". L3 "6 × 4". L4 "= 24"; chime at line end.
- recap: L1 card "Which lines can be the sides? Count each kind, multiply". L2 SignOff "Happy hiking!".

## Thumb
Chip "AMC 8 Practice", hook "Lost Count Yet?" (last word red). Figure: main figure, plain dark lines on a soft mountain tint, no filled triangle, no number.

## As built
Figure left (s 0.62), rows right at x 900. sol2 holds "3 × 10 = 30" until the second "when" of L8. asked/try1 = question card + choice chips on top, small figure bottom-left. sol1-count numbers the five slanted lines 1–5 under the feet (pair "2 & 4" throughout, the two chips are the same pair counted from each line; the recipe line in sol1-lines lights the same pair + f2). sol2 L2–L4 count live (slide of one triangle, counters 4,3,2,1). traps: four cards right, greyed flats / red ghost full-width triangles on the figure. Recap card text: "Which lines can be the sides?" / "Count each kind, then multiply." / "Draw your own mountain!".
