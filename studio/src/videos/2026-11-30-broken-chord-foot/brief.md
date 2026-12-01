# Build brief: 2026-11-30-broken-chord-foot

AMC 10-style explainer, question `amc_practice_amc10_geometry_template:c2-042` (difficulty 5). Answer **11** (choice C,
index 2). Variant (AB = 5, BC = 13, find BF) answer **4** (CF = 9 as the check). App-first: `meta.json` has `"mp4": "pending"`
(description has a `CHAPTERS` placeholder line: replace it with the tts.py chapter list).
`narration.json` (53 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, list every
reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920x1080 frame (y down). Stage above y ~ 860. Figure in the left half (circle x 242-998),
equation rows / cards on a right panel (x 1060-1880). Maths >= 48 px.

Bank prompt (verbatim on the question card): "Points \(A\), \(B\) and \(C\) lie on a circle in that order, with \(AB=8\) and
\(BC=14\). Point \(M\) is the midpoint of the arc from \(A\) to \(C\) that passes through \(B\), and \(F\) is the foot of the
perpendicular from \(M\) to line \(BC\). What is \(CF\)?" Choices A-E: 3, 7, 11, 15, 22.

Hook pattern: **trap-first** (assigned; fits: the tempting choice B = 7 = half of BC). Figure on screen from frame 0.
Intro L1 "The tempting answer is seven, half of B C.": a red dot at the MIDPOINT of BC (620, 232) with a red tag "CF = 7?"
below-right of it (around (700, 300)); L2 "It's wrong, and here's the trap.": strike the tag through in red and fade the red dot.
Don't show 3, 11, P or any congruence marks in the intro.

Sign-off: "Keep exploring!" -> `<SignOff start={at(recap, 3, 0.1)} text="Keep exploring!" />` (recap L4).

## Global rules
- Never show 11 as a result before sol1-finish L4 ("Eight plus three is eleven."), except the choice row. Boxed
  `CF = 11` + check on choice C on sol1-finish L5 (chime at END of L5). sol2 L5 shows `CF = \dfrac{8+14}{2} = \dfrac{22}{2} = 11`
  (chime at END of L5). BF = 3 / FP = 3 appear first on sol1-finish L3.
- Pre-pause scenes (intro, question, asked, try1) must not show P, the lengths 3 / 6 / 11, congruence ticks, chords MA / MC
  or "MA = MC" (that first appears on sol1-setup L2-L3; in `asked` just pulse the big arc A-B-C and M on it).
- Variant: never show 4, 8 (BP) or 9 before variant-answer. variant / try2 show only the variant figure with AB = 5,
  BC = 13 and "BF = ?". BF = 4 appears on variant-answer L2 (chime at END of L2).
- Point labels (A, B, C, M, F, P) and lengths on the figure >= 48 px.
- Colours: circle light grey; chord AB primary `#0cc281`; chord BC secondary `#7b61ff`; M and the perpendicular MF bold dark
  (`#333`) with a right-angle square at F (MF is vertical, BC horizontal: square at F on the upper-left or upper-right side);
  helper segments MA, MC, MB, MP dashed grey until highlighted; traps `#ef4343`; correct `#21c45d`.
  Triangle MAB fill light green, triangle MCP fill light purple (in sol1-congruent). Equal-length ticks: single tick on MA and
  MC, double tick on AB and CP, triple tick on MB and MP (sol1-finish L1).

## Main figure (exact, from verify.py section 6: R = 9 units, 42 px/unit, centre O (620, 470), circle radius 378 px)
A (253.0, 560.4), B (326.0, 232.4), M (452.0, 131.4), F (452.0, 232.4), P (578.0, 232.4), C (914.0, 232.4).
Circle spans x 242-998, y 92-848. BC is horizontal; MF is vertical; A is down-left of B.
Order around the circle: A, B, M, C (M is on the short arc between B and C, as it must be when BC > AB).
Labels: A (210, 575), B (290, 210), M (452, 92) above M, C (955, 225), F (452, 285) below BC, P (578, 285) below BC
(P only from sol1-setup L4). Length tags: "8" on AB at (330, 400) (just right of the chord, inside the circle),
"14" on BC at (760, 195) (above the chord, between BC and the arc). Pieces of BC for sol1 as braces under BC at y ~ 335:
BF "3" centred at x 389, FP "3" at x 515, PC "8" at x 746; and BP "6" (sol1-setup L5) as a brace from x 326 to 578 at y ~ 335
(replace it with the two 3-braces on sol1-finish L3).
All to scale: AB 336 px (8 units), BC 588 px (14), BF 126 px (3), CP 336 px (8). MA = MC = 11.26 units, MB = MP = 3.85.
Checked not to mislead: angle ABC = 102.6 deg (not a right angle); F is visibly NOT the midpoint of BC (midpoint at x 620);
M is not the top of the circle (top is (620, 92)); centre O is NOT on any drawn segment (don't draw O at all).

## Scenes
**intro** (chapter "The question"): figure built (circle, A, B, C, AB "8", BC "14", M, dashed MF, F with right-angle square).
Hook tag as above.

**question**: question card (prompt + choice row) on the right panel by L1 ("Hi, I'm Vantee.", ~8 s) at the latest.
L2 pulse A, B, C in order along the circle. L3 pulse AB with "8", BC with "14". L4 draw the arc A -> B -> M -> C (the arc
through B, not the one through the bottom) thick primary, then pulse M on it. L5 pulse MF + right-angle square + F, and a
"CF = ?" tag under segment FC (at about (683, 290)). L6 pulse choices A-E as they are read.

**asked**: L1 trace the bent path A -> B -> C in one stroke (green then purple), small bend marker at B, tags "8" and "14".
L2 pulse the big arc A-B-C with a "M = halfway" tag at M; then highlight segment FC (bold) with "?".

**try1** (pause, hold 5): `<Countdown seconds={5}>`, question card + figure stay visible.

**sol1-setup** (chapter "Solution 1: copy a triangle"): right panel title "Copy the short piece".
L1 a ghost copy of segment AB slides/rotates from AB onto BC ending at C (lands as segment PC) and fades; don't show P yet,
only the motion. L2 colour the two arcs M->B->A and M->C in two shades of the same colour, with the tag "equal arcs".
L3 draw chords MA and MC (dashed then solid), single ticks, row `MA = MC`. L4 mark P (578, 232) with label, segment PC bold
green with "8" brace, row `CP = AB = 8`. L5 brace BP "6", row `BP = 14 - 8 = 6`.

**sol1-congruent**: L1 shade triangle MAB (light green) and triangle MCP (light purple); draw MB and MP dashed.
L2 ticks: single on MA and MC, double on AB and CP; rows `MA = MC`, `AB = CP = 8`.
L3 angle arcs at A (inside triangle MAB, between AM and AB) and at C (between CM and CP), each with "?".
L4 highlight the short arc from B to M (thick, orange-ish or primary) and draw faint rays from A to B, A to M, C to B, C to M
so both angles visibly "open onto" arc MB. L5 replace the "?" on both angle arcs with matching single arcs; row
`\angle MAB = \angle MCP`. L6 row `\triangle MAB \cong \triangle MCP` with "SAS" chip; flash both triangles.

**sol1-finish**: L1 triple ticks on MB and MP, row `MB = MP`; fade the triangle fills, shade triangle MBP.
L2 MF (bold) splits base BP; small text "two equal sides: the perpendicular halves the base". L3 braces BF "3" and FP "3"
replace the BP "6" brace; row `BF = FP = 3`. L4 row `CF = CP + PF = 8 + 3 = 11`. L5 boxed `CF = 11`, choice C turns green
in a small choice row, chime at END of L5.

**sol2** (chapter "Solution 2: the broken chord shortcut"): L1 animate the path F -> B -> A (3 + 8) in green and the path
F -> C (11) in purple; row `FB + BA = 3 + 8 = 11`. L2 tag "two equal halves" with both paths glowing, F marked as the
halfway point of the bent path. L3 title card / pill "Archimedes' broken chord theorem" (no portrait, no date beyond
"over 2,000 years old"). L4 rule card: "M halves the arc through the bend -> its foot on the LONGER chord halves the path".
L5 row `CF = \dfrac{8+14}{2} = \dfrac{22}{2} = 11` (chime at END). L6 small side figure (right panel, ~360 px circle):
AB = BC, M sitting on B (draw B and M at the same point, label "M = B"). L7 in that side figure F = B too, highlight
CF = all of BC, tag "= half the path". L8 chip "Pick it when: a bent path in a circle + an arc midpoint".
L9 small arrow/tag back to "Solution 1 = the proof".

**traps** (chapter "Common traps"): one red trap card per choice on the right panel, the figure stays on the left.
L1 card "B: 7 = 14 / 2" with a red dot at BC's midpoint (620, 232). L2 ghost (dashed red) the midpoint of the SHORT arc BC
(the point of the circle straight above (620, 232): (620, 92)) with a dashed red perpendicular down to (620, 232).
L3 move back to the real M (452, 131) and its foot F (452, 232); arrow "F slides toward B". L4 card "A: 3 = BF" with BF
highlighted red, FC green. L5 card "D: 15 = 8 + 7". L6 card "E: 22 = 8 + 14" with the whole bent path in red and a
"halve it" note.

**variant** (chapter "Your turn: AB 5, BC 13"): switch to the variant figure (exact, verify.py section 7: R = 8 units,
42 px/unit, centre (620, 470), circle radius 336 px): A (284.0, 474.5), B (347.0, 274.1), M (515.0, 150.8), F (515.0, 274.1),
P (683.0, 274.1, hidden until variant-answer), C (893.0, 274.1). Angle ABC = 107.4 deg. Tags "5" on AB at (350, 380),
"13" on BC at (760, 235). L1 show it with tags; L2 tag "BF = ?" under BF.

**try2** (pause, hold 5): `<Countdown seconds={5}>`, variant figure + its one-line statement visible.

**variant-answer** (chapter "AB 5, BC 13: the answer"): L1 P appears, brace PC "5", brace BP "8", row `BP = 13 - 5 = 8`.
L2 braces BF "4" + FP "4", boxed `BF = 4`, chime at END of L2. L3 row `CF = \dfrac{5+13}{2} = 9`. L4 row `9 + 4 = 13` with
a green check on BC.

**recap** (chapter "Recap"): main figure back, small. L1 card line 1: "Midpoint of the arc through the bend -> perpendicular to
the longer chord" (pulse M and MF). L2 line 2: "Its foot halves the bent path" (both halves glowing, 11 | 3 + 8).
L3 line 3: "Copy the short piece, match the triangles" (ghost of triangle MAB onto MCP). L4 `SignOff` "Keep exploring!".

## Thumb (`Thumb` export, `lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 10 Practice". Hook (96 px): **"Think It's 7?"** with "7" in red `#ef4343`. Figure big on the right half: circle, chords
AB "8" (green) and BC "14" (purple), M, dashed MF with right-angle square at F, segment FC bold with a big "?" under it.
No P, no 3, no 11, no choice row, no caption. Title and hook share no word (title: "Broken Chord 8 and 14: How Long Is CF?").

## Title + thumb hook (5 pairs considered)
1. "Broken Chord 8 and 14: How Long Is CF? | AMC 10 Geometry" / "Think It's 7?"  <- chosen
2. "Is F the Midpoint? It's Not 7! | AMC 10 Geometry" / "Halfway? Think Again"
3. "Archimedes' Broken Chord Trick | AMC 10 Geometry" / "8 + 14 = ?"
4. "Chords 8 and 14: Where Does F Land? | AMC 10 Geometry" / "Not Half of 14!"
5. "The Arc Midpoint's Secret: Find CF | AMC 10 Geometry" / "Is It 7?"
Pick 1 beat 2 because it carries the real search phrase "broken chord" plus the problem's numbers, while the trap "7" lives
on the thumb (2 spends the trap in the title and would repeat it on the thumb). Query test: "broken chord theorem",
"AMC 10 circle chord problem", "arc midpoint perpendicular chord": broken chord / AMC 10 / chord in the title, arc midpoint
and perpendicular in description line 1.
