# Build brief: 2026-12-24-cube-three-tunnels
AMC 8-style, `amc_practice_amc8_mock_test_template:c2-623` (level 5). Answer **120** (choice C, index 2). Variant (5×5×5, 1×1 holes through all
three directions) answer **192**. Parent (scenes to copy): `2026-11-29-cube-crossed-holes` (TWO tunnels; here THREE). TWIN, app only.
Prompt (verbatim): "A \(4\) by \(4\) by \(4\) cube is built from unit cubes. On each face, the middle \(2\) by \(2\) square is a hole that goes
straight through to the opposite face, as shown. What is the surface area of the solid, including the inside of the holes?"
Choices A–E: 72, 96, 120, 144, 168. `narration.json` + `verify.py` are the contract. L = line, 1-based in its scene.

## Figure
The bank has a figure (isometric, openings on top, front and right). Redraw it with the parent's
`iso(x,y,z) = [700 + 0.866u(x+y), 580 + 0.5u(x−y) − uz]`, u = 75, plus the parent's front and right openings and a THIRD opening on top:
(1,1,4)(830,280) (3,1,4)(960,355) (3,3,4)(1090,280) (1,3,4)(960,205). Best: paint the remaining unit cubes back to front (as the bank figure
does), so the arms and the open room look right. Solid = cubes where fewer than 2 of x, y, z are in {1, 2} (32 cubes; holes centered).
Bottom, back and left faces have openings too, not visible. True scale is fine: the answer is an area and only 4 and 2 are labelled.
Colors as the parent: outside green tint, tunnel walls purple tint, room amber (here only as an EMPTY dashed amber box: it has no faces).

## Not on screen before
- Pre-pause (intro to try1): no 16, 24, 48, 8, no "72" / "96" outside the choice row, no exploded cubes, no "6 arms", no "0" for the room.
- `sol1-total` L3: 120 as a result, ✓ on C, "72 + 48 =" with a value. `variant-answer` L5: 192. 144 and 48 there only as spoken.
- Variant and try2 cards: question only, no choices. Shown == said.

## Scenes (parent scene → change)
- **intro**: frame 0 = plain cube; on "Three square tunnels" the front, right and top openings sink in one by one. No numbers.
- **question**: L1 card + figure (choice row up by ~8 s). L2 labels 4. L3 highlight "middle 2 by 2 square", "straight through to the opposite
  face"; label 2; three faint arrows, one per tunnel. L4 highlight "including the inside of the holes". L5 chips pulse in order.
- **asked**: L1 same as parent. L2 x-ray: three translucent purple bars (front–back, left–right, top–bottom) meeting in the middle; count 1, 2, 3.
- **try1**: PauseCard, countdown 5, card and choices stay.
- **sol1-outside**: L1–L2 same as parent (`4 × 4 = 16`, `6 × 16 = 96`). L3 an opening on ALL SIX faces (unfolded net or 6 small faces),
  `6 × 4 = 24`. L4 `96 − 24 = 72`.
- **sol1-tunnels**: L1–L2 same as parent (`2 + 2 + 2 + 2 = 8`, one ring of 8 squares). L3 side cut of one tunnel: length 4 split 1 | 2 (room) | 1.
  L4 six arms light up one by one (front, back, left, right, top, bottom), `6 × 8 = 48`. L5 the empty 2×2×2 room, dashed, with six
  arrows into the arms. L6 tag "room: nothing to count" (parent's amber floor and ceiling must NOT appear).
- **sol1-total**: L1 two tiles 72 (green) + 48 (purple). L2 `= ?`. L3 `= 120`, C green ✓, strong beat, chime at line end. L4 `96 → 120` up arrow.
- **sol2** (NEW, replaces slabs and pillars): L1 the solid as 32 small cubes, slightly exploded. L2 the removed cubes ghost out (4 per face + the 8 in
  the center); the frame stays. L3 8 corner cubes turn green (count 8), then the 2 cubes between corners on each edge turn purple, `12 × 2 = 24`.
  L4 zoom on one corner cube with its 3 neighbors pulled off: 3 glued faces grey, 3 showing green. L5 `8 × 3 = 24`. L6 zoom on one edge cube:
  2 neighbors, one at each end; 4 showing. L7 `24 × 4 = 96`. L8 `24 + 96 = 120` ✓. L9 pill "Few kinds of small cubes → count cube by cube".
- **traps** (parent's red cards, letter + value):
  - L1 A 72: outside only, tunnel walls missing.
  - L2 B 96: the plain cube, holes ignored.
  - L3–L4 D 144: `96 + 48 = 144`, tunnel walls added but the 24 opening squares never removed.
  - L5–L7 E 168: three full-length tunnels, `4 × 8 = 32`, `3 × 32 = 96`, `72 + 96 = 168`; L7 each tunnel's 2 units inside the room flash red,
    `2 × 8 = 16`, "48 too many" (`3 × 16`).
- **variant** / **try2**: iso 5×5×5 (u = 60), one unit square open in the middle of each face (index 2). L1 label 5. L2 highlight the openings.
- **variant-answer**: L1 `6 × 25 = 150`, `150 − 6 = 144`. L2 tunnel length 5 split 2 | 1 (room) | 2. L3 ring of 4, arm `2 × 4 = 8`, `6 × 8 = 48`.
  L4 room with six open sides, `144 + 48 =`. L5 `= 192` green, chime at line end.
- **recap**: L1 card "Outside: − openings. Inside: + walls, up to the crossing" + the open room picture. L2 strip "outside → arms → room" (as the parent).
  L3 `<SignOff start={at(scene, 2, 0.1)} text="Happy building!" />`.

## Thumb
Chip "AMC 8 Practice", hook **"Count Every Wall?"**. Figure: the iso cube, big, with all THREE visible openings (the parent's thumb has two and
no top opening: don't reuse it), "4" on one edge, "2" on one opening. No areas, no x-ray, no exploded frame, no choice row.
Title pick: "3 Tunnels Through a Cube: Surface Area? | AMC 8 Geometry" (number + search words "cube", "surface area").
