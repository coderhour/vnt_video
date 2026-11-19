# Build brief: 2026-11-17-ant-two-cubes

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-468` (difficulty 5). Answer **12, choice D**
(shortest routes = orders of the moves right, right, up, back: 4 slots for up × 3 for back = 12). Variant (three cubes in a
row) answer **20**. `narration.json` (50 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for
TTS, and list it). `caption_digits` is on; arithmetic lines have caption overrides in `narration.json` `captions`. Keep them.
Line numbers below are 1-based within each scene. Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Hook pattern: **real-world setup** (one line of story: a hungry ant and a crumb at the far corner). Intro = 1 line, 13 words.

Choices (letters fixed): A 6, B 8, C 10, D 12, E 24.

## The figure (base = the bank's SVG, scaled ×5)
Corners are named (i, j, k): i = 0…2 to the right, j = 0…1 up, k = 0…1 back. Projection (oblique, as in the bank SVG):
`P(i, j, k) = (240 + 300·i + 150·k, 760 − 300·j − 105·k)`. A = (0,0,0), B = (2,1,1). Box spans x 240–990, y 355–760, which leaves
a right panel x ≈ 1080–1880 for slots / lists / sums.

| corner | px | corner number (sol2) |
|---|---|---|
| (0,0,0) = A | (240, 760) | 1 |
| (1,0,0) | (540, 760) | 1 |
| (2,0,0) | (840, 760) | 1 |
| (0,1,0) | (240, 460) | 1 |
| (0,0,1) | (390, 655) | 1 |
| (1,1,0) | (540, 460) | 2 |
| (2,1,0) | (840, 460) | 3 |
| (1,0,1) | (690, 655) | 2 |
| (2,0,1) | (990, 655) | 3 |
| (0,1,1) | (390, 355) | 2 |
| (1,1,1) | (690, 355) | 6 |
| (2,1,1) = B | (990, 355) | 12 |

- 20 edges: every pair of corners differing by 1 in exactly one coordinate (the bank draws all of them). Draw visible edges solid
  `#333333` 5 px. The bank draws every edge solid; for readability draw the **6 hidden edges dashed and lighter** (they are still
  all there, which the question needs): (0,0,0)–(0,0,1), (0,0,1)–(0,1,1), (0,0,1)–(1,0,1), (1,0,1)–(2,0,1), (1,0,0)–(1,0,1),
  (1,0,1)–(1,1,1). NOTE: (0,0,1) and (1,0,1) project inside the front face; that is correct for this view, so keep those
  dots small and their number chips (sol2) offset slightly so they don't sit on a solid front-face edge.
- The glued face is the middle square (1,·,·); tint it faintly purple in the question scene ("glued face to face").
- Labels "A" at (195, 815) and "B" at (1025, 320), 56 px bold. Corner dots r = 10.
- Intro: a small ant icon at A (simple drawn ant, 3 body circles + legs; no emoji) and a crumb / sugar cube at B.
- **Move colors (one meaning each, whole video)**: right = purple `#7b61ff`, up = orange `#f59e0b`, back = teal `#0ea5e9`.
  Move chips: rounded squares 120×120 with an arrow glyph: → (right), ↑ (up), and the "back" arrow drawn along the depth
  direction (up-right, slope (150, −105)) so it matches the box. Error red `#ef4343` only for traps, success green `#21c45d` only
  for the answer. A traced route = thick (12 px) stroke drawn edge by edge, each edge in its move's color.

## Scenes

**intro** (chapter "The question"), 1 line: the box from frame 0, ant at A, crumb at B with a small sparkle. On "far corner" a soft
dashed straight arrow A → B (air line, faint), then fades. No numbers.

**question** — poster ≈ 1 s into L4 (prompt + figure + all five choices visible).
- L1 name line, the box stays.
- L2 card "Question" (right panel): "Two cubes are glued face to face to make the box shown." The glued middle square tints purple.
- L3 card adds: "An ant crawls along the edges from corner A to corner B, using as few edges as possible." A and B pulse.
- L4 card adds: "How many different routes can it take?" + Choices row (A) 6 (B) 8 (C) 10 (D) 12 (E) 24, all ≥ 48 px.

**asked**
- L1 one edge glows (walk along it ✓), a face shades with ✗ `no shortcuts across faces`; tag `shortest trip`.
- L2 goal tag: "Count every shortest route A → B" with a `?` badge.

**try1** pause, `<Countdown seconds={5}>`, figure + question + choices visible.

**sol1-moves** (chapter "Solution 1: spell the route")
- L1 three move chips appear at the edges leaving A: → along (0,0,0)–(1,0,0), ↑ along (0,0,0)–(0,1,0), back along (0,0,0)–(0,0,1).
- L2 under the box or right panel: `→ × 2`, `↑ × 1`, back `× 1`. On the box, the two right edges of the bottom front (A→(1,0,0)→(2,0,0))
  flash purple, then the right end's up edge orange, then a back edge teal (to show 2 / 1 / 1).
- L3 counter `2 + 1 + 1 = 4 edges at least` (numbers on screen: 2, 1, 1, 4).
- L4 three crossed chips: ← ✗, ↓ ✗, forward ✗ (error red ✗ on small grey chips), tag `no wasted steps`.
- L5 the four chips in a row: → → ↑ back, tag `in some order`.
- L6 trace **right, up, right, back** on the box: A(240,760) → (540,760) → (540,460) → (840,460) → B(990,355), each edge in its
  move's color, the chips light in step with the words.

**sol1-count**
- L1 four empty slots (140×140, right panel, e.g. x 1100–1760, y 300), numbered 1–4 under them.
- L2 the ↑ chip hops into slot 1, 2, 3, 4 in turn (ghosts), tag `4 choices`.
- L3 ↑ settles in one slot (e.g. slot 2); the back chip hops through the 3 free slots, tag `3 choices`.
- L4 two → chips drop into the 2 leftover slots, tag `1 way`.
- L5 row `4 × 3 = 12`; `12` success green + chime at the END of the line; choice (D) 12 lights green.
- L6 the 12 routes as mini chip rows, in 4 columns by the slot of up (letters below are for you; on screen show colored arrow
  chips, 48+ px):
  ```
  up in slot 1     up in slot 2     up in slot 3     up in slot 4
  ↑ K → →          K ↑ → →          K → ↑ →          K → → ↑
  ↑ → K →          → ↑ K →          → K ↑ →          → K → ↑
  ↑ → → K          → ↑ → K          → → ↑ K          → → K ↑
  ```
  (K = back.) Count tag `4 groups × 3 = 12`. This needs the full stage: shrink/move the box away for this line.

**sol2** (chapter "Solution 2: number the corners"). The box returns big; corner-number chips = white circles r ≈ 34 with a dark
outline, number 48 px, on the corner dot (offset (−0, −0); for the two inner corners (0,0,1), (1,0,1) nudge +25 px right).
- L1 chips appear empty `?` on all 12 corners.
- L2 A gets `1` (tag `start`); then (1,0,0), (2,0,0) [purple path], (0,1,0) [orange], (0,0,1) [teal] get `1`.
- L3 demo at (1,1,1), still `?`: three incoming arrows from (0,1,1) `from the left` (purple), (1,0,1) `from below` (orange),
  (1,1,0) `from the front` (teal), each tagged. (Don't fill (1,1,1) yet.)
- L4 rule row: `corner = sum of the corners one step before it`.
- L5 (1,1,0): arrows from (0,1,0) and (1,0,0), `1 + 1 = 2`; then (2,1,0): arrows from (1,1,0) and (2,0,0), `2 + 1 = 3`.
- L6 (1,0,1): from (0,0,1) and (1,0,0) → `2`; (2,0,1): from (1,0,1) and (2,0,0) → `3` (show `1 + 1`, `2 + 1` small).
- L7 (0,1,1): from (0,0,1) and (0,1,0), `1 + 1 = 2`.
- L8 (1,1,1): three arrows from (0,1,1), (1,0,1), (1,1,0), `2 + 2 + 2 = 6`.
- L9 B: arrows from (1,1,1), (2,0,1), (2,1,0), `6 + 3 + 3 = 12` ✓ green.
- L10 card "Blocked edges or odd shapes? Number the corners." Optional mini: one edge with a ✗ block.

**traps** (chapter "Common traps"). Choice row at the top; each wrong chip gets ✗ when its trap starts.
- L1 chip A `6`: a single cube (one cube of the figure, same projection) with chips → ↑ back over 3 slots; row `3 × 2 × 1 = 6`
  (slot choices 3, 2, 1 shown as said).
- L2 the second cube slides in beside it; a second → chip appears with `2nd right!`.
- L3 chip E `24`: the two → chips get labels → ₁ and → ₂ (different shades of purple).
- L4 four slots filling with 4, 3, 2, 1 choice tags as said, then row `4 × 3 × 2 × 1 = 24`.
- L5 two mini rows `→₁ ↑ →₂ K` and `→₂ ↑ →₁ K` with `=` between, both trace the same route on a mini box; row `24 ÷ 2 = 12`.
- L6 chip C `10`: row `4 + 3 + 2 + 1 = 10` with a ✗ on the `+` signs, tag `multiply, don't add`.
- L7 chip B `8`: corner-number box from sol2, (2,0,1) "below B" and (2,1,0) "in front of B" show red `1`s with ✗.
- L8 row `6 + 1 + 1 = 8` (the 6 is the (1,1,1) chip, ringed as said), then the two red 1s flip to green `3`s.
- L9 habit card: "A move repeats? Swapping its copies never makes a new route."

**variant** (chapter "Your turn: three cubes"): question card "Three cubes are glued in a row to make a box. An ant crawls along
the edges from A to the far corner B, using as few edges as possible. How many different routes can it take?" (no choices).
Three-cube box: `P(i, j, k) = (200 + 250·i + 125·k, 760 − 250·j − 90·k)`, i = 0…3 (spans x 200–1075, y 420–760), A at (200, 760),
far corner (3,1,1) = (1075, 420). Dash the hidden edges = every edge not on the front face (k = 0), the top face (j = 1) or the right face (i = 3).

**try2** pause `<Countdown seconds={5}>`, variant card + three-cube box visible. No slots, no numbers.

**variant-answer** (chapter "Three cubes: the answer")
- L1 chips `→ × 3`, `↑ × 1`, back `× 1`, `= 5 moves`; five empty slots.
- L2 ↑ hops through 5 slots `5 choices`, back through 4 free `4 choices`, → → → fill the rest.
- L3 row `5 × 4 = 20`, success green + chime at the END of the line.
- L4 on the three-cube box: front top edge corners (0,1,0)…(3,1,0) get `1, 2, 3, 4` (left to right, small `+1` hops).
- L5 bottom back edge (0,0,1)…(3,0,1) get `1, 2, 3, 4`.
- L6 (2,1,1) gets `12` (tag `old B`), the far corner (3,1,1): arrows from (2,1,1), (3,0,1), (3,1,0), `12 + 4 + 4 = 20` ✓.
  Leave (0,1,1) and (1,1,1) blank (not narrated).

**recap** (chapter "Recap")
- L1 card: "Write each route as a list of moves. Count the orders." (mini: → → ↑ K chips)
- L2 card: "Only one move repeats? Place the others first; the copies fill the rest in one way." (mini: 4 slots, ↑ and K placed,
  → → dropping in).
- L3 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Numbers that must be on screen per line (shown == said)
- question L3: (A, B); L4: 6, 8, 10, 12, 24.
- sol1-moves L2: 2, 1, 1 (right ×2, up ×1, back ×1); L3: 4 (2 + 1 + 1 = 4); L5: the 4 chips; L6: the example route.
- sol1-count L1: 4 slots; L2: 4; L3: 3; L4: 2 slots, 1 way; L5: 4 × 3 = 12; L6: 12 routes, 4 groups of 3.
- sol2 L2: 1 (×5 corners); L5: 1 + 1 = 2, 2 + 1 = 3; L6: 2, 3; L7: 1 + 1 = 2; L8: 2 + 2 + 2 = 6; L9: 6 + 3 + 3 = 12.
- traps L1: 6, 3, 2, 1, 3 × 2 × 1; L2: 2nd right; L3: 24; L4: 4, 3, 2, 1, 4 × 3 × 2 × 1 = 24; L5: 24 ÷ 2 = 12; L6: 10, 4 + 3 + 2 + 1 = 10;
  L7: 8, 1, 1; L8: 6 + 1 + 1 = 8, then 3, 3.
- variant: three cubes. variant-answer L1: 3, 1, 1, 5; L2: 5, 4; L3: 5 × 4 = 20; L4: 1, 2, 3, 4; L5: 1, 2, 3, 4;
  L6: 12, 12 + 4 + 4 = 20.
- The choices row is exempt from these two rules. Never show 12 (or a corner number on B, or a route tally reaching 12) before sol1-count L5. Never show 20 or any variant
  slot count / corner number before variant-answer L3 (L4–L6 numbers come after L3, fine).

## Thumb (`lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px): **"How many routes?"** Figure: the two-cube box, big, with the ant at A and the crumb at B,
and two different example shortest routes traced in thick colored strokes (e.g. right, up, right, back and back, right, right,
up), each edge in its move color. No corner numbers, no 12 or any choice value, no slots, no captions, no choice row.

## meta.json text (step 7)
- **title** (66 chars): `AMC 8 Practice: Counting Shortest Paths on a Box — Which Way, Ant?`
- **description**:
  ```
  AMC 8 practice problem on counting shortest paths along the edges of a box, solved by spelling each route as a list of moves and by numbering the corners. (Level 5 of 5)
  Two cubes are glued face to face to make a box. An ant crawls along the edges from one corner to the far corner, using as few edges as possible. How many different routes can it take?
  Vantee counts the routes two ways, shows the traps behind each wrong choice, then gives you a three-cube box to try yourself.

  <chapter lines from tts.py>

  Vantee is not affiliated with the MAA. AMC is a trademark of the Mathematical Association of America.

  Sound effects: Freesound (CC0).
  ```
- **pinned_comment**: `Two cubes are glued face to face to make a box. An ant crawls along the edges from corner A to the far corner B, using as few edges as possible. How many different routes can it take?\n(A) 6  (B) 8  (C) 10  (D) 12  (E) 24\n\nComment your answer before you watch the solution!`
