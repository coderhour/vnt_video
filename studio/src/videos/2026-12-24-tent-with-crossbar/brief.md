# Build brief: 2026-12-24-tent-with-crossbar
AMC 8-style (Level 4), app-first. Question `amc_practice_amc8_counting_template:c1-489`. Answer **12** (choice D, index 3). Variant answer **15**.
NEAR `2026-11-29-cevians-two-corners`: borrow its layout (figure left, rows right, colours after the pause), not its figure or maths.
`narration.json` + `verify.py` are the contract. Lines are 1-based within a scene.

Prompt (verbatim): "In the triangle shown, two segments go from the top corner to the bottom side, and one segment parallel to the bottom side crosses the triangle. How many triangles of any size are in the figure?"
Choices in order: A 6, B 9, C 11, D 12, E 18. No point labels on the figure, so the choice letters are safe.

## Figure (1920x1080 px, y down; scale as one group)
Top (960,140). Bottom side y = 800, feet s1 420, s2 840, s3 1160, s4 1500. Crossing line y = 450 from s1 to s4 (x 706.4 to 1213.6). No lengths: nothing is measured.
Variant: feet 420, 900, 1500; crossing lines at y = 300, 430, 560, 680.
Colours after the pause: slanted lines purple `#7b61ff`, flat lines green `#0cc281`.

## Must not appear early
- Before the pause: plain dark lines, no colour coding, no highlighted sub-triangle, no count.
- 12 or a tick on D before sol1-cut L5; L4 shows "6 + 6" with no result. 15 only at variant-answer L5; L4 shows "3 × 5".

## Scenes
- intro: figure big as a tent (soft canvas tint), plain lines; pill "How many triangles?".
- question: figure left, prompt card right on L1; L2 the two inner segments pulse; L3 the crossing line pulses; L4 question line; L5 chips A to E in turn.
- asked: L1 card "3 sides, all on drawn lines". L2 neutral icon of pieces joining BESIDE the figure.
- try1: PauseCard, countdown 5.
- sol1-nocut: L1 the crossing line fades out. L2 the four slanted lines go purple, top dot glows. L3 three slanted flash, red "one point: no triangle"; the bottom side goes green. L4 three bottom pieces, one triangle slides through 3 spots, "3". L5 "2", then "1". L6 "3 + 2 + 1 = 6".
- sol1-cut: L1 the crossing line returns in green; one triangle lit, its tip changes shade. L2 the tips step one at a time, counter to "6 tips". L3 both flat lines extended, never meeting. L4 "6 + 6". L5 "= 12", D green; chime at line end.
- sol2: L1 row "any 3 lines". L2 "4 + 2 = 6 lines". L3 "6 × 5 × 4 = 120", "120 ÷ 6 = 20". L4 four purple chips, one greyed at a time, red "4". L5 both green chips + one purple in turn, red "4". L6 two purple chips + one green, tick; one such triangle lit. L7 "4 + 4 = 8", "20 − 8 = 12". L8 "When to use it" pill.
- traps, one red card each: L1 (A 6) crossing line greyed. L2 (B 9) three single tips lit, "6 + 3 = 9". L3 the wider tips appear one at a time, "2", "1". L4 (C 11) whole outline dashed, "12 − 1 = 11". L5 (E 18) a shape between the flat lines lit, "12 + 6 = 18". L6 tag "4 sides".
- variant / try2: variant figure, card "1 from the top, 4 crossing".
- variant-answer: L1 two pieces on one flat line. L2 "2 + 1 = 3". L3 "4 + 1 = 5 flat lines". L4 "3 × 5". L5 "= 15"; chime at line end.
- recap: L1 card "Count one flat line, multiply by the flat lines". L2 SignOff "Happy camping!".

## Thumb
Chip "AMC 8 Practice", hook "Look Twice!" (last word red). Figure: main figure, plain dark lines on the tent tint, no filled triangle, no number.
