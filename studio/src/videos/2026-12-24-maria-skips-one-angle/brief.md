# Build brief: 2026-12-24-maria-skips-one-angle
AMC 8-style, Level 4 of 5, question `amc_practice_amc8_mock_test_template:c2-398`. Answer **170 degrees (D, index 3)**, a 14-sided polygon. Variant answer **100 degrees** (10 sides).
Parent: 2026-11-30-angles-under-170 (NEAR, same topic only). Sibling: 2026-12-24-two-obtuse-angles-left-out (two missing angles, number-line picture); here the picture is a staircase of triangles. The bank has no figure.
Title: Maria Skipped One Angle: Find It | AMC 8 Polygon Angles
Prompt (verbatim): "Maria adds all but one of the interior angles of a convex polygon and gets \(1990^\circ\). What is the measure of the angle she left out?"
Choices: A 10, B 110, C 150, D 170, E 190 (all in degrees)

## Global rules
- `narration.json` and `verify.py` are the contract. L1, L2... are 1-based lines within a scene; `at()` is 0-indexed.
- Shown == said: a number appears with the line that says it, not earlier. Numbers >= 48 px, KaTeX rows >= 56 px, one step per row.
- Prompt card and choice row (A-E, order above) on screen from question L1 and still there on try1. try1/try2: PauseCard + 5 s countdown.
- Chime at the END of each reveal line. Traps in red `#ef4343`, struck when explained; the right choice in green `#21c45d`.
## Must not be on screen early
- 2160, 12 triangles, or any closed outline whose sides can be counted, before the pause. 170 as a result first at sol1 L8 (L6-L7 show `2160 - 1990 = ?`).
- 14 sides is never spoken in the main solution: do not print it. Variant: 100 first at variant-answer L3; no choices on its card.
- Figure before the pause is OFF-scale: a piece of outline with 4 visible corners, ends in a grey cloud; the skipped corner carries a violet "?" and is
  drawn 120 degrees wide, "not to scale". verify.py checks that 120 points to B, not D.
## Colours
Maria's angles green `#0cc281`; the skipped angle violet `#7b61ff`; triangles alternate two greys; turns amber `#f5a623`.
## Scenes
- intro: frame 0 the outline piece, green ticks on three corners, none on the violet one.
- question: piece left, card right. L3 ticks land on the green corners; L4 chip `Maria's sum = 1990`, the "?" pulses; L5 pulse the choices.
- asked: L1 inside angles light. L2 a dented shape crossed out, `< 180`. L3 chip "sides = ?".
- sol1: L1 cuts from one corner of a hexagon. L2 pentagon with 3, hexagon with 4, `180` in one triangle. L3 chip `total = 180 x triangles`.
  L4 a vertical gauge (main visual, new) filled by stacked triangles worth 180 each: marks 1800 and 1980. L5 a green line at 1990, just above 1980.
  L6 the 12th triangle on top, mark 2160, row `2160 - 1990 = ?`. L7 violet bracket between the 1990 line and 2160. L8 `170`, tick D.
  L9 a ghost 13th triangle, mark 2340. L10 its bracket `2340 - 1990 = 350`, red.
- sol2: L1 arrow walks an outline piece. L2 inside + turn on one line, `180`; the turns gather in a lap circle, `360`. L3 violet corner's turn, `< 180`; chip `180 < Maria's turns < 360`.
  L4 `13 x 180 = 2340`. L5 `2340 - 1990 = 350`, amber fills the lap circle except a sliver. L6 sliver `10`, then `180 - 10 = 170`.
  L7 two small lap circles: 12 corners 170 (under half), 14 corners 530 (overflows). L8 tip card.
- traps: L1 A: gauge, the green line 10 above the 1980 mark. L2-L3 E: `180 + 10 = 190`, a dent drawn. L4-L5 C: regular 12-gon, 150 at a corner, chip "12 triangles is not 12 sides".
  L6 B: `1990 + 110 = 2100`, a line stuck between two gauge marks.
- variant: new outline piece, name tag "Leo", chip `Leo's sum = 1340`, "?" drawn 130 degrees wide.
- variant-answer: gauge. L1 7 triangles, 1260. L2 8 triangles, 1440, `1440 - 1340 = ?`. L3 `100`. L4 ghost ninth, gap `280`, red.
- recap: L1 card "total = a multiple of 180"; L2 gauge with the gap in violet; L3 `<SignOff text="Don't skip a corner. Take care!" />`.
## Traps in one line each
A 10 = 1990 - 1980 (also the outside turn); B 110 = total 2100, not a multiple; C 150 = regular 12-gon, triangles taken for sides; E 190 = 180 + 10, a dent.
## Thumb
"What's Not There?": outline piece with green ticks and one violet "?" corner, chip 1990. No 2160, no 170.

## As built
- No parent used (parent is NEAR only); composition written from scratch with helpers copied from 2026-12-21-only-one-triangle.
- The gauge is a HORIZONTAL row of 180-blocks (not vertical), scale 134 px per 180; marks 1800/1980/2160/2340 appear when spoken.
- sol1 is one scene: L1-L3 fan-cut pentagon/hexagon, L4-L10 gauge (170 bracket stays through L9, ChoiceRow D green at "Choice D").
- sol2: walker + amber turn arcs, one "lap ring" (360 -> violet < 180 -> 350/10 sliver), 13 dots, two small rings (170 / 530 overflow), tip card.
- traps: A gauge + tiny red 10 bracket; E `190 = 10 + 180` + dart (no cross); C 12-gon with 150 arc; B gauge with a 2100 line inside the 12th block. Each wrong chip struck at its explaining line.
- recap: unlabelled gauge (sum line, gap bracket), SignOff.
- Thumb: "What's Not There?", piece with 3 green corners + violet "?", chip 1990.
- After review: "not to scale" on every outline; trap gauges carry the marks 1980 (A) and 1980 / 2160 (B); variant ghost block ends at 1620;
  sol2 L7 shows `12 x 180 - 1990` and `14 x 180 - 1990`; the sol2 tip card starts at the second "when"; asked: red cross beside the dart.
