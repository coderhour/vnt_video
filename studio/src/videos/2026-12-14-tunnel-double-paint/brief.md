# Build brief: 2026-12-14-tunnel-double-paint

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-790` (difficulty 5). Answer **64** (choice E,
index 4). Variant (8×8×8 cube, 4×4 tunnel top to bottom, exactly two painted faces) answer **104**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-11-18-cube-tunnel`** (5×5×5, 1×1 tunnel FRONT to back, counts UNPAINTED cubes, "bread slices" +
"hidden block"). Same topic, different question. Keep visuals different: our tunnel is VERTICAL, the main tools are
glowing outer edges (sol1) and top-down layer maps (sol2). Don't reuse its slice-strip layout or colours. Also same batch:
`2026-12-14-eighteen-bare-cubes` (painted 4×4×4, two-face count): don't copy its edge-highlight look either.

Bank prompt (verbatim on the question card): "A \(6 \times 6 \times 6\) cube is built from unit cubes. A \(2 \times 2\)
square tunnel goes straight through its center from the top face to the bottom face, as shown. The outside and the inside
of the tunnel are painted. Then the cubes are pulled apart. How many of the unit cubes have exactly two painted faces?"
Choices (in this order): A 32, B 48, C 56, D 60, E 64.

Hook pattern: **direct challenge** ("Oakley bets you can't count…"). It makes no size claim, rules out no choice and names
no method. Oakley appears only in the intro (a small name tag "Oakley's challenge" is fine; no avatar needed).

## TTS notes
- "six by six by six" / "two by two" / "eight by eight by eight" / "four by four": if `--check` drops a "by", reword to
  "a cube six units on each side" etc. and list it.
- "Choice E" at the end of sol1-total L2: if the letter blurs, "That's choice E." is fine.

## Global rules
- Never show 64, a ✓ on the 64 chip, "+ 8 + 8", "16 tunnel cubes", or any green highlight of the two-face cubes before
  sol1-total L2. Before the pause (intro → try1) the figure shows NO cube highlighted by paint count: plain painted look only.
  48 may appear first in sol1-edges L4; the 8 hole-side cubes first in sol1-tunnel L2.
- Never show 104, 72 or 32 (variant numbers) before variant-answer; the variant / try2 cards show only the variant question
  (no choices). Variant answer 104 appears only on variant-answer L4.
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. No chained equations
  (write `12 × 4 = 48` and `48 + 8 + 8 = 64` as separate rows, never `12×4=48+8+8=64`). Use `\dfrac` if any fraction (none planned).
- Answer reveals (sol1-total L2, variant-answer L4): chime at the END of the line, the reveal number on its own line.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`.
- **Scale:** this is a counting figure, not a length problem: no length labels, so there's no ruler to mislead. The cube
  MUST be drawn true to its counts (6 cubes per edge, a 2×2 hole centered: columns/rows 3–4 of 6). Variant: 8 per edge,
  4×4 hole at columns/rows 3–6 of 8. The bank SVG is fine as a look reference but redraw it with the helper below so
  single cubes can be highlighted.

## Shared visual: isometric cube of unit cubes
Cell (x, y, z), x, y, z ∈ 0..n−1, z = layer (z = n−1 is the top). Hole cells: lo ≤ x, y < lo + h (lo = (n − h)/2), all z.
Projection: `X = cx + (x − y) · u · 0.866`, `Y = cy + (x + y) · u · 0.5 − z · u` (draw back to front: sort by x + y, then z).
Main figure: n = 6, u = 52, cx = 560, cy = 300 (fits ≈ 290…830 × 140…830; check). Faces: top `#f2f2f2`, left `#d9d9d9`,
right `#bfbfbf`, stroke `#333` 1.5 px. Draw only the visible surface cubes plus the tunnel's inner walls seen through the
top opening (dark inner walls `#8a8a8a` so the hole reads as a hole). "Painted" look (pre-pause): faces tinted pale teal
`#bff0de` on the outside and inside the tunnel.
Highlight colours: two-face cubes `#7b61ff` (edges) and `#0cc281` (tunnel rim); three-face corners amber `#f5a524`;
one-face / ruled-out cubes outlined in red dashes.

## Shared visual: layer map (top-down)
A 6×6 grid of squares (cell 62 px), the 2×2 hole drawn black. Used in sol1-tunnel and sol2. Cells are coloured, never
numbered (no unsaid numbers); count labels appear beside the map only as they're spoken.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the painted cube (iso, big, centered ≈ x 960) with the tunnel opening visible on top. A pill "Oakley's challenge"
top-left, and on "bet you can't count" a pulsing "?" over the cube. A small chip "exactly 2 painted faces?". Numbers: 2.

### question, 6 lines
The cube slides left (cx 560); on L1 ("Hi, I'm Vantee.") the full prompt card (right half, x 1000–1860) AND the choice row
(32 / 48 / 56 / 60 / 64 with letters A–E, under the card) appear, so both are up by ~5–6 s.
- L2: highlight "6 × 6 × 6"; tick marks "6" on the three visible edges of the cube are NOT added (no labels needed); just
  pulse the cube outline. Numbers: 6.
- L3: highlight "2 × 2 square tunnel"; a dashed vertical arrow goes down through the hole, top to bottom. Numbers: 2.
- L4: highlight "outside and inside of the tunnel are painted"; the teal paint tint sweeps over the outside, then the
  tunnel walls. Then the cube "explodes" slightly (cubes drift apart 6 px) and settles. No new numbers.
- L5: highlight "exactly two painted faces". Numbers: 2.
- L6: the choice chips pulse in order as they're said. Numbers: 32, 48, 56, 60, 64.

### asked, 2 lines
Right panel "What we know", two rows.
- L1: "Paint = a face on the outside, or on a tunnel wall." Show one single unit cube (big, iso) with one painted face on
  the outside and one on a wall icon. No numbers.
- L2: "Goal: exactly 2 painted faces (not 1, not 3)". Numbers: 2, 1, 3.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice row still visible, calm.

### sol1-edges (chapter "Solution 1: where paint meets paint"), 4 lines
Iso cube (no tunnel highlight yet).
- L1: title pill "2 painted faces = where 2 painted surfaces meet". Numbers: 2.
- L2: the 12 outer edges light up purple one after another (fast sweep), counter "12 edges". The 3 hidden back edges
  are drawn as dashed lines. Numbers: 12.
- L3: zoom on ONE front vertical edge: its 6 cubes step out in a column (slide the column right, ≈ x 1100) with a
  "6 cubes" label (no per-cube numbers). The two end cubes turn amber with tag "corner: 3 painted faces".
  Numbers: 6, 3.
- L4: rows `6 − 2 = 4` then `12 × 4 = 48`; the 4 middle cubes of every edge glow purple; a counter badge "48".
  Numbers: 6, 2, 4, 12, 48.

### sol1-tunnel, 5 lines
Switch to the top-down layer map of the TOP layer (left), the iso cube small at right for orientation.
- L1: layer map appears; the hole (2×2, black) pulses; label "2 × 2". Numbers: 2.
- L2: the 8 cells sharing a side with the hole turn green one side at a time (2 per side), a short tick mark on the shared
  side of each. Label "8". Numbers: 8, 2, 4.
- L3: on the small iso cube, the 8 top-rim cubes glow green with "top + wall = 2 faces"; then the bottom layer rim flashes
  green too (show a second small map labelled "bottom layer" with the same 8). Numbers: 8, 2.
- L4: the 4 diagonal cells around the hole get red dashed outlines; zoom: two cubes meeting at only an edge, the shared
  edge drawn as a thick line. No new numbers (4 is said: label "4 corner cubes"). Numbers: 4.
- L5: those 4 cells get a red tag "edge only → 1 painted face (top)". Numbers: 1.

### sol1-total, 2 lines
- L1: rows `48 + 8 + 8` building term by term (purple 48, green 8, green 8), ending in "= ?". Numbers: 48, 8, 8.
- L2: `= 64` appears, the 64 chip (E) turns green with a ✓ (strong motion beat), chime at line end. Numbers: 64.

### sol2 (chapter "Solution 2: layer by layer"), 8 lines
- L1: the iso cube separates into 6 thin horizontal slabs fanning up (stack of crackers), then they lay out as 6 small
  layer maps in a row (top layer first, ≈ 140 px cells… keep each map ≈ 250 px wide). Numbers: 6.
- L2: the top-layer map grows big (left). Tag "every cube: top painted ✓". Then a pill "need exactly 1 more". Numbers: 1.
- L3: the 4 non-corner cells on each side light up purple, one side at a time; the 4 corner cells amber (no number on
  them). Row `4 × 4 = 16`. Numbers: 4, 16.
- L4: the 8 hole-side cells turn green; row `16 + 8 = 24`; the bottom map gets the same colouring and tag "24".
  Numbers: 8, 16, 24.
- L5: a middle-layer map grows big; its top/bottom shown greyed "hidden"; the hole-side cells get a thin green outline
  with tag "1 wall only". Numbers: none.
- L6: only the 4 corner cells turn purple ("2 sides"); row `4 × 4 = 16` with the 4 middle maps highlighted.
  Numbers: 4, 16.
- L7: row `24 + 24 + 16 = 64`, green. Numbers: 24, 16, 64.
- L8: "When to use it" pill: "a solid that's easy to draw one flat layer at a time". No numbers.

### traps (chapter "Common traps"), 8 lines
One red trap card per wrong choice, headed by its choice letter + value; the voiced card full opacity, others dimmed.
- L1–L2 (B 48): row `12 × 4 = 48`; small iso cube with only edges purple. L2: the tunnel rim cubes flash green with
  "forgot these". Numbers L1: 48. L2: none.
- L3–L4 (C 56): row `48 + 8 = 56`; only the top rim green. L4: the bottom rim lights with "open at BOTH ends: + 8".
  Numbers L3: 56, 48, 8. L4: 8.
- L5–L6 (D 60): one edge column of 6 with only ONE end cube removed (5 left); row `12 × 5 = 60`, then strike that row
  and show the second corner turning amber. Numbers L5: 60. L6: 12, 5, 60.
- L7–L8 (A 32): iso cube with only the 4 standing (vertical) edges purple + both rims green; card header "32"
  on L7. L8: rows `4 × 4 = 16` and `16 + 16 = 32`, then the 8 top/bottom edges flash red "left out".
  Numbers L7: 32. L8: 4, 16 (32 is already on the header).
(Every trap number is checked in verify.py.)

### variant (chapter "Your turn: a bigger tunnel"), 3 lines
Iso cube n = 8, h = 4 (u = 40, cx 560, cy 290), painted tint, hole on top. Card at right with the question text.
- L1: "8 × 8 × 8", "4 × 4 tunnel". Numbers: 8, 4.
- L2: dashed arrow top → bottom through the hole; paint sweep. No numbers.
- L3: "exactly 2 painted faces?" Numbers: 2. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Bigger tunnel: the answer"), 4 lines
- L1: edges glow purple; rows `8 − 2 = 6`, `12 × 6 = 72`. Numbers: 8, 2, 6, 12, 72.
- L2: top-down 8×8 map, 4×4 hole; 4 cells on each side of the hole turn green; row `4 × 4 = 16`. Numbers: 4, 16.
- L3: row `16 + 16 + 72 = ?`. Numbers: 16, 72.
- L4: `= 104`, green badge, chime at line end. Numbers: 104.

### recap (chapter "Recap"), 3 lines
- L1: card "2 painted faces = where 2 painted surfaces meet". Numbers: 2.
- L2: small iso cube: outer edges purple, then the top and bottom tunnel rims green; text "outer edges + tunnel rims
  (top and bottom)". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy counting!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Spot Every Double Coat?"**. Figure: the iso 6×6×6 cube, big, painted tint, the
tunnel opening dark on top and a dashed arrow down through it. Never 64, no highlighted two-face cubes, no choice row.

Title + thumb pairs (picked #1: hook first, has the search words "painted cube" + "tunnel"; #2 lost because "hole" is
vaguer and the thumb "Two Coats?" repeats "2"):
1. `Tunnel Through a Painted Cube: 2 Faces? | AMC 8 Counting` / "Spot Every Double Coat?"
2. `Square Hole in a Painted Cube: 2 Faces? | AMC 8 Counting` / "Two Coats Where?"
3. `Painted Cube, Square Tunnel: Exactly 2 Faces? | AMC 8 Counting` / "Bet You Can't!"
4. `Drill It, Paint It: Which Cubes Get 2 Coats? | AMC 8 Counting` (too long) / "Tunnel Trap?"
5. `6×6×6 Cube With a Tunnel: 2 Painted Faces? | AMC 8 Counting` / "Count Them All?"

## meta.json
Written at `videos/2026-12-14-tunnel-double-paint/meta.json` (builder adds chapter lines to the description after TTS).
