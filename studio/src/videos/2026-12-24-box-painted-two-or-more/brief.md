# 2026-12-24-box-painted-two-or-more (amc_practice_amc8_counting_template:c1-775)
**Answer:** 44, choice B (index 1). **Variant:** 3 × 4 × 5 box: 32
**Parent:** none reused as a whole (NEAR). Cube drawing helpers: 2026-12-14-eighteen-bare-cubes; peeled inner block: 2026-11-16-painted-box-36.

**Prompt (verbatim):** A \(4 \times 5 \times 6\) box is painted on all six faces. Then it is cut into \(120\) unit cubes. How many of the unit cubes have at least two painted faces?
**Choices:** A \(36\), B \(44\), C \(48\), D \(56\), E \(64\)

Lines are counted from 0 (scene:line). Digits at least 48 px; captions carry fractions as a/b, on screen use \dfrac.
Colours: main shapes purple #7b61ff, key highlight amber, correct green #21c45d, traps red #ef4343.
The box is a counted grid of unit cubes, so its proportions are true (no off-scale concern).
Figure: oblique box, front face 6 wide by 4 tall, 5 deep; unit x (+90, 0), y (0, −90), z back (+45, −38); front-bottom-left at (380, 740). Paint = purple faces with grid lines.
Edge cubes amber, corner cubes green, face-middle cubes pale purple, inside cubes light grey.

## Scenes
- intro:0 painted box from frame 0; it loosens slightly into unit cubes, three loose cubes float out, their painted sides turned away with a "?" tag. No counts, no colour coding.
- question: :1 box with 4, 5, 6 labels, paint sweeps over it; :2 cut lines, "120 unit cubes"; :3 prompt card; :4 choice chips.
- asked:0 two sample cubes, one with 2 painted faces and one with 3, both ticked; "at least 2 = 2 or more". Don't show where they sit.
- try1: pause card, 5 s.
- sol1-where: :0 plain painted box; :1 x-ray to a grey inside cube (0), then a face-middle cube (1); :2 an edge cube, two faces glow (2); :3 a corner cube, three faces glow (3).
- sol1-count: :0 the 8 corners turn green, "8"; :1 the 12 edges light up in three groups of 4, tagged 4, 5, 6; :2 on one edge of each kind the two end cubes grey out;
  :3 the remaining 2, 3, 4 cubes turn amber; :4 2 + 3 + 4 = 9, 4 × 9 = 36; :5 8 + 36, no result; :6 REVEAL 44, chip B green, chime at line end.
- sol2: :0 bar "120 cubes"; :1 the outer layer lifts off; :2 inner block 2 × 3 × 4 = 24; :3 face middles glow; :4 face cards 2 × 3, 2 × 4, 3 × 4;
  :5 6 + 8 + 12 = 26, then 26 × 2 = 52; :6 120 − 24 − 52 = 44; :7 "when to use" pill.
- traps: :0 A, edges amber, corners flash red; :1 to :3 C, each edge keeps one end cube, 3 + 4 + 5 = 12, 4 × 12 = 48, "12 corners?" against "8 corners";
  :4 D, 48 + 8 = 56; :5 and :6 E, 4 × 15 = 60 with "64 > 60", then one corner cube with three edge arrows, "counted 3 times".
- variant: box 3 × 4 × 5, painted, with its labels. try2: pause 5 s.
- variant-answer: :0 8 corners; :1 edges of 3, 4, 5 leave 1, 2, 3; :2 1 + 2 + 3 = 6, 4 × 6 = 24; :3 8 + 24, no result; :4 REVEAL 32, chime.
- recap: :0 four sample cubes "corner, edge, face, inside"; :1 corner and edge cards join, "2 or more"; :2 SignOff text "Have fun with it!".

## Traps
- A 36: edge cubes only, corners left out (bank note).
- C 48: only one corner cube taken off each edge, 4 × (3 + 4 + 5).
- D 56: the same slip, then the 8 corners added again.
- E 64: no natural slip; more than all twelve edges at full length (60, corners three times each).

## Not on screen early
- Any corner/edge colouring before sol1-where; 8, 36 before sol1-count:0, :4; 44 outside the choice row before sol1-count:6.
- 24 before variant-answer:2; 32 before variant-answer:4.

## Thumb
Hook "Two Coats or More?"; chip "AMC 8 Practice"; the plain painted 4 × 5 × 6 box with cut lines and one loose cube tagged "?", showing one painted side only. No corner or edge highlight, no numbers.
