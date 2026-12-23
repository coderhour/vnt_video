# Build brief: 2026-12-21-three-tunnel-cube

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-789` (difficulty 5). Answer **8** (first choice,
index 0, "Choice A"). Variant (7 × 7 × 7, same three 1 × 1 tunnels) answer **76**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (with overrides in `captions`). Line numbers below are 1-based within each
scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-11-18-cube-tunnel`** (same 5 × 5 × 5 painted cube, but ONE tunnel, answer 12; its solutions were
"bread slices front to back" and "hidden block minus tunnel minus neighbours", with flat 5 × 5 slice grids and a flat
"plus sign of five"). Keep visuals different: **no bread-slice / flat 5 × 5 slice grids and no flat plus-of-five** anywhere.
This video stays 3D (isometric voxels) plus position rulers. Also related: `2026-12-14-tunnel-double-paint` (c1-790),
`2026-11-29-cube-crossed-holes`, `2026-12-01-hollow-cube-paint` (same 20-cube skeleton, different question).

Bank prompt (verbatim on the question card): "A \(5 \times 5 \times 5\) cube is built from unit cubes. Three \(1 \times 1\)
square tunnels go straight through its center: front to back, left to right and top to bottom, as shown. The outside and
the insides of the tunnels are painted. Then the cubes are pulled apart. How many of the unit cubes have no paint?"
Choices (this order, lettered A–E): 8, 12, 15, 20, 27.

Hook pattern: **trap-first on choice D (20)**, not the adjacent 12: 20 (dig out the 7 tunnel cubes from the hidden 27,
forget the tunnel paint) is the most natural wrong answer, and it is not next to 8 in the choice row. The hook names no
method and makes no size claim.

## Global rules
- Never show 8, a ✓ on the 8 chip, green "bare" corners, "corners: 8" or any corner count before **sol1-reveal L2**.
  In sol1-peel L3 the four kinds get labels only (center / face centers / edge middles / corners), no counts.
- New numbers appear on the line that says them: 27 (sol1-peel L2), 1 and 6 (sol1-dig L1–L2), 7 (sol1-dig L3),
  12 (sol1-edges L2).
- Never show the variant's 76, 64, "12 more" or the 2-or-6 rule before **variant-answer**. variant / try2 cards show only
  the variant question (no choices).
- Pre-pause scenes (intro, question, asked, try1): no 27, 7, 12-as-count, no hidden block, no colour coding.
- Every spoken result stays on screen ≥ 2 s. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, one equation per row (never chain
  `27 − 7 = 20 − 12 = 8`: write `27 − 7 − 12 = 8`). No `\tfrac`.
- Reveals (sol1-reveal L2, variant-answer L7): chime at the END of the line, strong motion beat (shotcraft card).
- Colours: painted cube faces violet `#7b61ff`; bare cubes light wood `#f3e2c2` with dark outline; at the reveal bare
  cubes get a success-green `#21c45d` glow; dug-out tunnel cubes = dashed grey ghost outline / dark hole `#3a3a3a`;
  trap cards error red `#ef4343`. Font Nunito, text `#333333`.

## Figure: isometric voxel renderer (one shared helper)
Bank SVG is an isometric 5 × 5 × 5 with the three tunnel mouths (front, right, top). Lengths aren't asked, so scale is
not a hint (no off-scale concern); still redraw it with the helper below so every scene matches.
- Grid coords (x, y, z) ∈ 0..n−1, y up. Iso projection, cube size s (60 px for the 5-cube, ~44 px for 7-cube):
  `X = ox + (x − z)·s·0.866`, `Y = oy − y·s + (x + z)·s·0.5`. Draw back-to-front (sort by x + z − y, ascending… check
  visually), three visible faces per cube with shades (top light, left mid, right dark).
- Tunnel cells: those with at least two coordinates = the middle index (2 for n = 5, 3 for n = 7). Draw them as empty;
  the tunnel mouths show as dark squares on the front, right and top faces.
- Main figure center ≈ (960, 470) for the full 5-cube. Exploded / hidden-block views: spread the 3 × 3 × 3 with a gap
  of 0.25 s between cubes so every cube is countable.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the full 5-cube (violet faces, three dark tunnel mouths), big, center. A small notepad chip to the right:
"Vivian: **20**" with 20 circled in red; a red "?" pulses on "Where's her slip?". Numbers on screen: 3 (tunnels), 20.

### question, 6 lines
L1 ("Hi, I'm Vantee."): cube slides left (center x ≈ 520, s = 48); full prompt card on the right AND the choice row
(A 8 · B 12 · C 15 · D 20 · E 27) both appear now, so the full question is on screen by ~8 s.
L2: "5 × 5 × 5" in the card highlights; small "5" labels on three cube edges.
L3–L4: three arrows thread the tunnels in turn (front→back, left→right, top→bottom), each lighting its two mouths.
L5: violet "paint" sweep over the outside, then a violet glow inside the tunnel mouths. L6: choice chips pulse in turn.

### asked, 2 lines
L1: one sample outer cube pops out (violet face), then one cube beside a tunnel mouth (violet inner face). L2: goal chip
"no paint on any of 6 faces".

### try1 (pause, hold 5): question card + choices + `<Countdown seconds={5}>`.

### sol1-peel (chapter "Solution 1: sort the hidden block"), 3 lines
L1: outer layer lifts off / fades to a faint violet ghost shell. L2: the 3 × 3 × 3 hidden block, exploded (gap 0.25 s),
label "27". L3: four label chips (center / face centers / edge middles / corners) with a neutral colour each
(no counts).

### sol1-dig, 3 lines
L1: three tunnel lines cross through the middle; the center cube turns to a dark ghost, chip "1". L2: the six face
centers turn to ghosts one by one, chip "6". L3: row `1 + 6 = 7` (dug out).

### sol1-edges, 2 lines
L1: one edge middle, e.g. grid (1, 2, 0) of the 3-block, highlighted; arrows to its TWO ghost face-center neighbours.
L2: it turns violet; then the other 11 edge middles turn violet one after another (ticker counts to 12), chip "12".

### sol1-reveal, 3 lines
L1: row `27 − 7 − 12`. L2: `= 8` + the 8 remaining corner cubes glow green, choice chip A ✓ (green). L3: one corner
shows its three neighbours (two edge middles + an outer ghost cube) with ✓, none dark.

### sol2 (chapter "Solution 2: where can a bare cube sit?"), 8 lines
A faint 5-cube wireframe; position rulers 1–5 along all three edges.
L1: rulers count up 1…5. L2: 1 and 5 shade violet ("outside"); 2, 3, 4 stay white. L3: 3 turns dark ("tunnel: a 3 in
two directions"); a tunnel cube e.g. (3,3,2) labelled. L4: a cube labelled (3,2,4)-style highlights (exactly one 3).
L5: an arrow steps one coordinate to 3 → lands on a dark tunnel cube → the cube turns violet. L6: rulers: 3 crossed out,
2 and 4 green. L7: row `2 × 2 × 2 = 8`, the 8 bare cubes appear at positions {2,4}³ (consistent with sol1's corners).
L8: small chip "big blocks → number the positions".

### traps (chapter "Common traps"), 6 lines, red cards stacked
L1: card D 20: `27 − 7 = 20` (red), then tunnel walls flash violet. L2: the 12 edge middles flash violet.
L3: card B 12 ("counts the painted ones"). L4: card C 15: `27 − 12 = 15`. L5: the 7 dug-out ghosts flash ("still in").
L6: card E 27: the hidden block with tunnels ignored.

### variant (chapter "Your turn: a 7 × 7 × 7 cube"), 2 lines + try2 (pause, hold 5)
The 7-cube (s ≈ 44) with three tunnel mouths, card text: "A 7 × 7 × 7 cube of unit cubes has the same three 1 × 1
tunnels through its center. The outside and the tunnels are painted. How many unit cubes have no paint?" No choices.

### variant-answer (chapter "7 × 7 × 7: the answer"), 7 lines
Rulers 1–7 on the 7-cube wireframe. L1: 1 and 7 violet. L2: 4 dark ("tunnel: a 4 in two directions").
L3: 2, 3, 5, 6 green; eight 2 × 2 × 2 corner blocks fill in; row `4 × 4 × 4 = 64`. L4: a cube with one 4 highlighted;
3 and 5 marked red ("beside the middle"), 2 and 6 green. L5: the 4 bare cubes in each middle slab appear (3 slabs ×
4), row `2 × 2 = 4`, then "× 3 directions = 12". L6: row `64 + 12`. L7: `= 76` (chime, green).

### recap (chapter "Recap"), 2 lines
L1: key-idea card: "Dig out what the tunnels take. Cross off every cube beside a tunnel wall." L2:
`<SignOff start={at('recap', 1, 0.1)} text="Have fun digging!" />` (spoken line: "Grab some sugar cubes, build this
block, and test it yourself. Have fun digging!").

## Thumb (`Thumb`, ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): "Vivian Circled 20?" with "20?" in red. Figure: the 5-cube with three dark tunnel
mouths, big, on the right. No answer, no choices, no captions.

## Title + thumb pairs (picked #1)
1. **3 Tunnels in a Painted Cube: How Many Bare? | AMC 8 Counting** / "Vivian Circled 20?"
2. Painted Cube, 3 Tunnels: Which Cubes Stay Bare? (64 chars, too long) / "Dig In?"
3. Drill 3 Tunnels, Then Paint: Bare Cubes? | AMC 8 Counting / "Is 20 Right?"
4. 5×5×5 Cube With 3 Tunnels: No Paint? | AMC 8 Counting / "Spot the Slip"
5. Is It 20? 3 Tunnels in a Painted Cube | AMC 8 Counting / "Vivian's Count"
#1 beats #4: "painted cube" + "tunnels" are the words a parent searches, and the thumb carries the 20 trap separately.
