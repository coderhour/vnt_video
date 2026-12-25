# Build brief: 2026-12-24-ten-sides-sharp-corners
AMC 8-style, Level 4, `amc_practice_amc8_geometry_template:c1-117`. Answer **3** (index 2, choice C). Variant answer **5**.
Nearest video: 2026-11-29-polygon-angle-ratio (NEAR, nothing but stock turn lines kept). The walk-and-turn dial of 2026-11-30-angles-under-170 (sol2 L1-L3) can be reused as a component.

Prompt (verbatim): "What is the greatest number of acute interior angles that a convex polygon with \(10\) sides can have?"
Choices: A \(1\), B \(2\), C \(3\), D \(4\), E \(5\)

## Global rules
- Line numbers are 1-based in each scene. Shown == said: a number appears on the line that says it. `caption_digits` is on.
- Colours: interior angle arcs violet #7b61ff, turn arcs (outside, from the dashed extension of the side) green #0cc281, wrong red #ef4343.
- Choice chips stay neutral until the reveal. Full card and chips on screen from question L1. Pause cards: 5 s countdown, question still visible.
- Reveal lines get the one strong motion beat and a chime at the end of the line.

## Figures (screen px, y down, corners in order; measured in verify.py)
- PRE (before the pause): a 10-gon with NO acute corner, angles 136 to 152, tag "just an example", no angle numbers:
  (801,790) (984,790) (1157,690) (1211,503) (1173,324) (1011,197) (800,190) (651,315) (589,486) (649,671)
- ANS (from sol1-build): corners 88 at the 2nd, 5th and 8th points, 168 at the rest:
  (923,790) (1212,790) (1202,501) (1189,450) (1062,190) (807,326) (766,360) (588,587) (822,757) (871,779)
- VAR (from variant-answer L4): corners 115 at the 2nd, 4th, 7th, 9th and 12th points, 175 at the rest:
  (879,790) (1066,790) (1145,621) (1209,445) (1077,313) (1059,297) (906,190) (744,283) (591,391) (623,575) (629,598) (693,774)
- LAP dial: a circle of 360 degrees that fills with one green wedge per turn.

## Scenes
- intro: PRE from frame 0, a small square's corner beside it, "sharper than this?".
- question: card slides in, PRE shrinks left. L2 mark "convex", "10 sides"; L3 mark "greatest number", "acute"; L4 chips pulse.
- asked: L1 arcs inside PRE's corners, tag "acute < 90°". L2 a dented mini pentagon crossed out, tag "every angle < 180°". L3 "acute corners: as many as possible".
- sol1-turn: L1 a dot walks along PRE to a corner. L2 it goes on corner to corner and the LAP dial fills to 360°. L3 one corner: turn + interior = 180°. L4 a sharp corner beside a blunt one: "angle < 90° ⇒ turn > 90°".
- sol1-fit: L1 empty LAP dial. L2 four 90° wedges fill it, then each swells a little and they overlap in red. L3 an arrow turning one way only.
  L4 "4 ✗", empty box. L5 REVEAL "3 acute corners", badge C.
- sol1-build: L1 ANS outline in grey dashes. L2 three corners 88°, turns 92°, "3 × 92 = 276". L3 "360 − 276 = 84", "84 ÷ 7 = 12". L4 the seven others 168°, outline goes solid, ✓.
- sol2: L2 ten corners, 7 diagonals from one corner, 8 triangles shaded in turn. L3 8 × 180 = 1440. L4 four slots "< 90", sum "< 360". L5 1440 − 360 = 1080, six slots, "1080 ÷ 6 = 180, so over 180 each". L6 "every angle < 180" ✗; ANS with ✓. L7 pill "know the angle sum".
- traps: L1 (D) four 90° wedges, a square corner "= 90°, not acute". L2 (E) five wedges past the dial, "> 450°". L3-L4 (B) two 92° wedges, "176° left"; one more 92 and seven 12s slide in. L5 (A) one wedge ✓ next to three wedges ✓✓✓.
- variant: a generic 12-gon with only blunt corners (regular is fine: its angles are 150), tag "< 120°?". try2: pause.
- variant-answer: L1 "angle < 120° ⇒ turn > 60°". L2 six 60° wedges fill the dial, then swell, red. L3 empty box. L4 REVEAL "5 angles". L5 "5 × 65 = 325", "35 left". L6 VAR with 115 and 175 labels, "35 ÷ 7 = 5".
- recap: L1 LAP dial; L2 a sharp corner beside its big wedge; L3 SignOff "Stay sharp!".

## Traps
- A 1: possible, but not the greatest. B 2: stopped too soon. D 4: uses turns of exactly 90 (bank note). E 5: half the corners; no other natural slip.

## Not on screen early
- Turns, 360 or the dial before sol1-turn. Any 10-gon with acute corners, 88, 92 or "3" as a count before sol1-fit L5. VAR, 60, 65 or a count of 5 for the variant before variant-answer (5 only from L4).

## Thumb
Hook "Pointy Limit?"; chip "AMC 8 Practice"; PRE with one corner marked "< 90°?" in violet. No ANS figure, no count, no wedges.
