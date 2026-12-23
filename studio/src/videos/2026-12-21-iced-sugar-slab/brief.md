# Build brief: 2026-12-21-iced-sugar-slab

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-912` (difficulty 5, bank concept "geometry").
Answer **84** (third choice, index 2, "C"): the box is 2 × 6 × 7. Variant (2 tall, 42 one-face, 40 two-face) answer **90**
(box 2 × 5 × 9). `narration.json` (46 lines) and `verify.py` are the contract (verify.py also checks the off-scale slab: footprint 3 : 2 and thickness-as-ruler ≈ 133 cubes → nearest 112): don't change maths or meaning (reword only for
TTS, and list every reworded line). `caption_digits` is on, plus a `captions` map that writes box sizes as `2 × 6 × 7` (keep
it; if you reword a line, update its key). Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins (keep visuals different): `2026-12-21-box-from-two-counts`** (this batch: general box, 12 bare + 36 two-face,
answer 96; it uses the 3D peel, edges as amber rods, lists of TRIPLES) and `2026-11-16-painted-box-36` (unfolded net),
also `2026-12-15-bare-core-box`, `2026-12-14-eighteen-bare-cubes`, formula video `2026-11-19-painted-cubes`.
Here the visual language is **the flat slab seen FROM ABOVE**: a top-view grid of one layer (inside rectangle + a ring),
a thin side-view strip for the 2-tall walls, and **pairs** (not triples). No unfolded net, no lifted-out inside block, no
edge rods in 3D.

Bank prompt (verbatim on the question card): "A box that is \(2\) cubes tall is built from unit cubes, painted on all six
faces, and taken apart. Exactly \(40\) cubes have paint on exactly one face, and \(36\) have paint on exactly two faces. How
many cubes are in the box?"
Choices (in this order): A 70, B 72, C 84, D 96, E 112. The bank has no figure and no choice_notes.

Hook pattern: **real-world setup** (one story line, then the question): intro "Ginger iced every outside face of her
two-layer slab of sugar cubes." The hook makes no size claim, names no method, rules out no choice, and does not say that
no cube is bare.

## Global rules
- Never show 84, a ✓ on choice C, "6 × 7", "4 × 5", "20 per layer", "sum = 9", "8 corners" or "40 + 36 + 8" before the pause
  (try1). "20" first appears sol1-walls L4; "9" sol1-ring L4; "4 × 5" sol1-pairs L3; "6 × 7" sol1-pairs L4; 84 sol1-pairs L5.
- Never show the variant answer 90, its box 2 × 5 × 9, "3 and 7", "21" or "10" before variant-answer. The variant and try2
  cards show only the variant question (no choices).
- **Figure before the pause is OFF-scale and has NO unit grid**: a plain iced slab (isometric), footprint width : depth =
  3 : 2, thickness = 1/5 of the width (e.g. 600 px wide, 400 px deep foreshortened at 30°, 120 px tall), solid icing colour,
  no cube lines, no labels. verify.py checks the 3 : 2 footprint is nearest the trap 5 × 7 (70), not the answer 6 × 7.
  "Built from unit cubes" (question L2) = a small icon of 3 loose sugar cubes beside the slab, never a grid on the slab.
- After the pause, sol1-walls / sol1-ring use an UNCOUNTABLE generic top view (see Shared visuals); the first countable
  grid is the real inside 4 × 5 at sol1-pairs L3, the full 6 × 7 at sol1-pairs L4.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
  Every spoken result stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row; never chain equations
  (`40 + 36 = 76`, then `76 + 8 = 84`, two rows). No `\tfrac`; halves as `40 ÷ 2 = 20`.
- Answer reveals (sol1-pairs L5 "Eighty-four!", variant-answer L5 "Ninety!"): the number gets its own line; chime at the
  END of that line; the ✓ on choice C lands with sol1-pairs L5.
- Traps use error red `#ef4343`; the correct count uses success `#21c45d`.
- Colour code (use everywhere): icing / paint = primary `#0cc281`; one-face cubes = pale green `#bdf0dc`; two-face cubes =
  secondary `#7b61ff`; three-face corner cubes = amber `#f5a623`. Same colours in the top view, side view and the groups bar.
- In sol1-ring L4 write the sums in words, not letters: `2 × (side + side) = 18`, then `side + side = 9` (the voice says "sides").

## Shared visuals
- **Slab (3D, isometric)**: as above. After the pause it may show a grid.
- **Top view** (one layer, centred x ≈ 640, y ≈ 470): inside rectangle (pale green) + a ring around it (purple along the
  sides, amber in the 4 corners). **Generic (sol1-walls / sol1-ring): UNCOUNTABLE**: the inside rectangle is one solid
  pale-green block with NO cell lines and a wavy break mark across it in both directions; the ring is a solid purple band
  with only its 4 amber corner squares drawn as cells, plus a few ghost cell ticks with "…" (never a countable run). No
  side labels. Proportions about 520 × 340 px. Real grid (cell 60 px, countable) only from sol1-pairs L3: inside 4 × 5,
  ring 6 × 7.
- **Side view of a wall** (a 2-row strip of cells, ~8 cells long, 60 px): bottom row and top row; every cell shows a little
  paint tab on the wall side AND on its top or bottom → "≥ 2 painted faces".
- Right panel (x 1180–1860) for equations.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the plain iced slab (3 : 2, thickness 1/5, no grid), big, centre. During the line a soft "icing" sheen sweeps over
the top and sides. A tiny name tag "Ginger" near the slab. Numbers: 2 (as "two-layer": a small "2 layers" tag on the side).

### question, 5 lines
Full prompt card AND the choice row (A 70 … E 112) on screen from the START of this scene (by ~5 s, well before 8 s); the
slab moves left at scale 0.6, with the 3-loose-cubes icon.
- L1 ("Hi, I'm Vantee."): card + choices in.
- L2: highlight "2 cubes tall" and "unit cubes". Numbers: 2.
- L3: highlight "painted on all six faces, and taken apart". Numbers: 6.
- L4: highlight "Exactly 40 … one face" (pale green chip "1 face: 40") and "36 … two faces" (purple chip "2 faces: 36").
  Numbers: 40, 1, 36, 2.
- L5: pulse each choice as it's said: 70, 72, 84, 96, 112.

### asked, 2 lines
Right panel "What we know".
- L1: rows "40 cubes: exactly 1 painted face" (pale green), "36 cubes: exactly 2 painted faces" (purple), "only 2 cubes tall"
  (underlined). Numbers: 40, 36, 2.
- L2: goal row "Total cubes = ?". No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choices still visible, calm.

### sol1-walls (chapter "Solution 1: look from the top"), 4 lines
- L1: the slab (still NO grid, same 3 : 2 shape) rotates so one side wall faces us; that wall glows. Numbers: 1 (the question "exactly 1 painted face?").
- L2: the wall becomes the 2-row side-view strip (cells drawn with a "…" gap in the middle, so its length can't be counted); every cell gets a paint tab on the wall face, then a second tab on its top
  (top row) or bottom (bottom row). Tag "every wall cube: ≥ 2 painted faces". Numbers: 2.
- L3: the strip fades; a red ✗ next to "1-face cubes on the walls". Then the top face and bottom face light up with their
  insides pale green (solid, no cells). Numbers: 1.
- L4: equation `40 ÷ 2 = 20` (right panel only; "20" never sits on the figure). Switch to the TOP VIEW (generic,
  uncountable): inside rectangle pale green, tag "inside rectangle" (no number, no sides). Numbers: 40, 2, 20.

### sol1-ring, 4 lines
- L1: the ring appears around the inside rectangle; its side cells turn purple, its 4 corners amber. Numbers: 2 (in the
  tag "2-face cubes").
- L2: a ghost second layer slides out under the first and back ("top = bottom"); equation `36 ÷ 2 = 18`, tag "per layer".
  Numbers: 36, 2, 18.
- L3: one side of the ring (the purple band of that side, no cell count) slides inward onto the matching side of the inside rectangle and fits
  exactly; same for the adjacent side. Numbers: none.
- L4: the four purple runs light in turn (side, side, side, side: two matching pairs); `2 × (side + side) = 18` then (new
  row) `side + side = 9`.
  Numbers: 2, 18, 9.

### sol1-pairs, 5 lines
- L1: header "add to 9, multiply to 20". Numbers: 9, 20.
- L2: a list builds one pair per phrase: `1 + 8 → 1 × 8 = 8`, `2 + 7 → 14`, `3 + 6 → 18`, `4 + 5 → 20` (the last in success
  green, the others greyed). Numbers: 1, 8, 2, 7, 14, 3, 6, 18, 4, 5, 20.
- L3: the top view resizes to the real inside 4 × 5 (labels 4 and 5); the ring grows back around it, "+2" on each side.
  Numbers: 4, 5, 2.
- L4: labels change to 6 and 7; `6 × 7 = 42`; the slab (3D, real 2 × 6 × 7 grid) appears, "× 2 layers". Numbers: 6, 7, 42, 2.
- L5: big "84" (success green) + ✓ on choice C; chime at the end of the line. Numbers: 84.

### sol2 (chapter "Solution 2: add the paint groups"), 6 lines
Visual: the 2 × 6 × 7 slab (left) and a stacked "groups bar" (right) that fills in segments.
- L1: the side-view strip again (short): every cell touches top or bottom. Numbers: 2.
- L2: tag "no hidden bare cube"; three legend chips: 1 face (pale green), 2 faces (purple), 3 faces (amber). Numbers: 1, 2, 3.
- L3: the 8 corner cubes of the slab pulse amber one by one with a ×8 counter (4 on top, 4 on bottom). Numbers: 3, 8.
- L4: the bar fills: `40` (pale green) + `36` (purple) + `8` (amber). Numbers: 40, 36, 8.
- L5: `40 + 36 = 76`, then a new row `76 + 8 = 84` (two rows, never chained). Numbers: 76, 8, 84.
- L6: tag "nothing hidden? add every paint group". Numbers: none.

### traps (chapter "Common traps"), 7 lines
Each trap = its choice chip in red + a small top view of the box with its two counts; a counted mismatch flashes red.
- L1: chip B 72; "trusted only the 2-face clue". Numbers: 72, 2.
- L2: top view of a 2 × 4 × 9 slab (inside 2 × 7): "2-face: 36 ✓" (green), "1-face: 28 ✗ (need 40)" (red).
  Numbers: 2, 4, 9, 36, 28.
- L3: chip D 96; "trusted only the 1-face clue: 2 × 4 × 12". Numbers: 96, 1, 2, 4, 12.
- L4: "1-face: 40 ✓", "2-face: 48 ✗ (need 36)". Numbers: 40, 48.
- L5: a 3D box 3 × 4 × 8 (3 tall), tag "3 tall", red ✗ "ours: 2 tall". Numbers: 96, 3, 4, 8, 2.
- L6: chip A 70: "2 × 5 × 7 → 30 and 32", red "too few". Numbers: 70, 2, 5, 7, 30, 32.
- L7: chip E 112: "2 × 7 × 8 → 60 and 44", red "too big". Numbers: 112, 2, 7, 8, 60, 44.

### variant (chapter "Your turn: a variant"), 2 lines
Variant card (no choices): "A box 2 cubes tall is painted on all six faces and taken apart. 42 cubes have exactly one
painted face and 40 have exactly two. How many cubes in all?" Plain iced slab icon (no grid, off-scale 3 : 2 again).
- L1: Numbers: 2. L2: Numbers: 42, 1, 40, 2.

### try2 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, variant card visible.

### variant-answer, 5 lines
- L1: `42 ÷ 2 = 21`, top view tag "inside: 21". Numbers: 42, 2, 21.
- L2: `40 ÷ 2 = 20` per layer, then `side + side = 10`. Numbers: 40, 2, 20, 10.
- L3: "add to 10, multiply to 21 → 3 and 7"; top view resizes to inside 3 × 7, ring → 5 × 9; label "2 × 5 × 9".
  Numbers: 10, 21, 3, 7, 2, 5, 9.
- L4: groups bar: `42 + 40 + 8`. Numbers: 42, 40, 8.
- L5: big "90" (success green), chime at the end. Numbers: 90.

### recap (chapter "Recap"), 3 lines
- L1: top view with the inside rectangle pale green, tag "1-face cubes = top + bottom insides". Numbers: 1, 2.
- L2: ring purple, tag "2-face cubes = their edges"; then "area + sum → the box". Numbers: 2.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Sweet puzzling!" />` (line: "Stack some sugar cubes this weekend and count
  the iced faces. Sweet puzzling!").

## Thumb (`Thumb` export, `lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice"; hook "One Face or Two?" (96 px, the word "Two" in purple); figure = the iced slab, big, isometric,
OFF-scale 3 : 2 footprint, no grid, no numbers, with two small cubes popped out beside it (one with 1 green face, one with
2 green faces). No answer, no choices, no captions.

## Title + thumb pairs (picked #1)
1. "A Painted Slab 2 Cubes Tall: How Many? | AMC 8 Painted Cubes" + "One Face or Two?"  ← picked
2. "2 Layers Tall, 40 and 36: How Many? | AMC 8 Painted Cubes" + "Iced All Over"
3. "Only 2 Cubes Tall: Find the Whole Box | AMC 8 Painted Cubes" + "One Face or Two?"
4. "40 Cubes, One Painted Face: How Big? | AMC 8 Painted Cubes" + "Two Layers Only"
5. "Iced Sugar Cube Slab: Count Every Cube | AMC 8 Painted Cubes" + "Find Its Size?"
#1 beat #3: "painted slab" names the setup a parent searches ("painted cubes 2 tall box"), and the hook reads alone in ~40
chars; #2/#4 lead with numbers that look like the sibling video's "two counts" packaging.
