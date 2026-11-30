# Build brief: 2026-11-29-painted-cube-roll

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-787` (difficulty 5, concept probability).
Answer **89/125** (fourth choice, index 3). Variant (4×4×4 cube, same roll) answer **13/16**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (fraction captions are overridden in `captions`). Line numbers below are
1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "A \(5 \times 5 \times 5\) cube is painted on all six faces. Then it is cut
into \(125\) unit cubes. One unit cube is picked at random and rolled like a fair die onto a table. What is the
probability that at least one of its five faces you can see is painted?"
Choices (in this order, KaTeX `\dfrac`): 27/125, 36/125, 44/125, 89/125, 98/125 (A–E).

Hook pattern: **real-world setup** (a person, then the question): "Hugo rolls one cube from a painted block. What's the
chance he sees paint?" No size claim, no method, rules out no choice. Not trap-first: the most tempting trap (98/125) sits
right next to the answer in the choice row.

**No length scale.** This is a probability/counting video; no labelled length, area or sum is drawn, so there is no
off-scale concern. The bank has no SVG: draw the cube yourself (below).

## Colors
- Paint: blue `#3b82f6` (faces of the big cube, and painted faces of unit cubes). Unpainted wood: `#f3ead8` with grey
  `#c9bfa9` edges. Keep red `#ef4343` for traps and green `#21c45d` for the correct answer only.
- Cube types (sol1-sort onward only): 3-face corners purple `#7b61ff`, 2-face edges teal `#0cc281`, 1-face face-middles
  amber `#f59e0b`, bare core grey `#9ca3af`. Use these as outline/glow or small type tags, keeping the blue paint visible on
  the unit cubes themselves.

## Figure: isometric cube
Isometric projection of an n×n×n block (n = 5; variant n = 4), unit u = 56 px, origin O = (960, 300) for the top-front
vertex area when centered (adjust to center on stage). Point (x, y, z) → screen
`X = Ox + (x − y)·u·0.866`, `Y = Oy + (x + y)·u·0.5 − z·u` (z up). Show the three faces toward the viewer: top (z = n), front-left (y = n) and front-right (x = n), each with its n×n grid
lines, all painted blue. Grid lines thin (2 px) darker blue
`#1d4ed8` at 40% so the 25 squares per face are countable.
Unit "die" cube: a single isometric cube, u_die = 120 px, painted faces blue, others wood. The table: a light grey
horizontal band/ellipse under the die; the bottom face is the hidden one (show it as a dashed outline when relevant).

## Global rules
- Figure (big painted cube + one small cube popping out and tumbling onto a table) from frame 0.
- **Full question card AND the five choice chips on screen by ~8 s** (by question L2 at the latest). Chips show the
  full fractions (27/125 …), never bare numerators.
- Pre-pause scenes (intro, question, asked, try1): plain painted cube only. No type colors, no 8/36/54/27, no core, no
  "1/6", no "complement"/"flip" hint.
- Never show 89/125, a ✓ on the 89/125 chip, "125 − 36", "1 − 36/125" or 45 before sol1-flip L8. sol1-flip L7 (lead-in)
  shows `1 − \dfrac{36}{125} =` with a blank, L8 fills in `\dfrac{89}{125}` and ticks the chip. Chime at the END of L8.
- Never show 13/16, 3/16, 12/64, 24 or the 2×2×2 core before variant-answer. variant and try2 cards show only the
  variant question (no choices). variant-answer L4 shows `1 − \dfrac{3}{16} =` blank; L5 fills `\dfrac{13}{16}`, chime at end.
- Shown == said: numbers listed per line below are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, `\dfrac` for fractions, rows end before x ≈ 1880.
- Strong motion beats: the "flip it" swap at sol1-flip L1 (big card flipping from "see paint" to "see NO paint") and the
  two reveals. Nothing else flashy.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the big blue 5×5×5 cube left of center (x ≈ 700). Don't single out a corner/edge/face type: lift a generic small
cube out of the top (no type label), it tumbles to a table on the right (x ≈ 1400) like a die,
and lands with a "?" over it. Small kid figure / name tag "Hugo" optional (text tag only, no face art required).
Numbers on screen: none (no 5×5×5 label yet is fine; if shown, "5×5×5" only).

### question, 5 lines
Cube shrinks to the left (scale 0.6, x ≈ 380); prompt card on the right appears on L1 ("Hi, I'm Vantee.") together with the
choice row underneath (so both are up by ~5–8 s).
- L2: highlight "5 × 5 × 5" and "painted on all six faces"; a "5" tick on each of the three visible edges of the cube.
  Numbers: 5, 6.
- L3: the cube splits apart slightly into 125 unit cubes (exploded by a small gap, still showing only the outer faces
  painted), then one cube lifts out and rolls onto the table. Highlight "125 unit cubes", "rolled like a fair die". Numbers: 125.
- L4: highlight "at least one of its five faces you can see". Numbers: 5.
- L5: the choice chips pulse one by one as each numerator is said (27, 36, 44, 89, 98), "over 125" highlighted on the
  first. Numbers: 125, 27, 36, 44, 89, 98.

### asked, 2 lines
Die close-up on the table (center right): a wood/blue cube.
- L1: the bottom face drawn dashed and dimmed with tag "hidden"; then the top and four side faces get small eye icons /
  check marks one by one (5 of them, "top" and "4 sides" labels). Numbers: 4.
- L2: goal pill: "P(paint on any of the 5 faces you see)". Numbers: 5.

### try1 (pause, hold 5)
`<PauseCard>` with `<Countdown seconds={5}>`, the prompt card + choice row still visible, calm.

### sol1-sort (chapter "Solution 1: when is no paint seen?"), 6 lines
Big isometric 5×5×5 cube center-left; a tally panel on the right building rows.
- L1: panel title "Sort by painted faces". No numbers.
- L2: the 8 corner cubes glow purple one after another (fast, ~0.1 s apart), tag "3 painted faces". Row `corners: 8`.
  Numbers: 8, 3.
- L3: one edge's 3 middle cubes glow teal; a ghost slides along the 12 edges with a ×12 counter (use `Slide`/`slideCount`,
  never pop all in at once). Tag "2 painted faces". Row `edges: 12 × 3 = 36`. Numbers: 12, 3, 2, 36.
- L4: one face's 3×3 middle glows amber; ghost/counter over the 6 faces (×6; only 3 faces visible, so show a small
  "6 faces" counter rather than drawing hidden faces). Tag "1 painted face". Row `face middles: 6 × 9 = 54`.
  Numbers: 3, 9, 1, 6, 54.
- L5: the outer shell fades to 15% and a grey 3×3×3 core is drawn inside. Tag "no paint". Row `core: 3 × 3 × 3 = 27`.
  Numbers: 3, 27.
- L6: row `8 + 36 + 54 + 27 = 125` with a green check. Numbers: 8, 36, 54, 27, 125.

### sol1-flip, 8 lines
Keep the tally panel (compact, top right). Die close-up center.
- L1: a big card "see paint" flips over to "see NO paint" (motion beat). No numbers.
- L2: die with one dashed bottom face; examples: a purple corner die and a teal edge die each show a painted face still
  visible whichever face is down (rotate once). Corner + edge rows in the panel dim with tag "always show paint".
  Numbers: 2, 3.
- L3: grey core row highlighted; tag "never shows paint". Numbers: 27.
- L4: an amber one-face die rolls through its 6 landing faces (6 mini dice in a row); only the one with the blue face
  down is circled. Label `1 out of 6`. Numbers: 1, 6.
- L5: row `54 × \dfrac{1}{6} = 9` (spoken as 54 ÷ 6; show `\dfrac{54}{6} = 9`). Numbers: 54, 6, 9.
- L6: row `P(\text{no paint}) = \dfrac{27 + 9}{125} = \dfrac{36}{125}`. Numbers: 27, 9, 36, 125.
- L7: row `P(\text{paint}) = 1 − \dfrac{36}{125} =` with an empty box. Numbers: 1 (36/125 already shown).
- L8: box fills `\dfrac{89}{125}`; the 89/125 chip turns green with ✓. Chime at line end. Numbers: 89, 125.

### sol2 (chapter "Solution 2: count the paint directly"), 6 lines
Same tally panel, now a "shows paint" column next to each type.
- L1: column header "shows paint". No numbers.
- L2: corners and edges get full green bars: row `8 + 36 = 44` "sure things". Numbers: 8, 36, 44.
- L3: amber one-face die: 6 mini dice, 5 of them with blue visible get a check. `5 out of 6`. Numbers: 5, 6.
- L4: row `\dfrac{5}{6} × 54 = 45`; core row shows `0`. Numbers: 5, 6, 54, 45, 0.
- L5: row `44 + 45 = 89` → `\dfrac{89}{125}` (green). Numbers: 44, 45, 89, 125.
- L6: "When to use it" pill: "good cases easier to count than bad ones". No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its fraction; the voiced card full opacity, the others dimmed.
- L1–L2 (98/125): row `125 − 27 = 98` "any paint at all"; L2: an amber die lands blue-side down → nothing blue visible,
  tag "no paint seen!"; strike the `98/125` card's claim. Numbers L1: 98, 125, 27. L2: none.
- L3 (36/125): `\dfrac{36}{125}` labelled "P(no paint)", arrow `1 − \dfrac{36}{125}` (no result shown again is fine; the
  answer has already been revealed, so `= \dfrac{89}{125}` may appear). Numbers: 36, 125, 1.
- L4–L5 (27/125): row `\dfrac{27}{125}` "only the core"; L5: `27 + 9 = 36` with the 9 highlighted "missed". Numbers
  L4: 27, 125. L5: 9.
- L6–L7 (44/125): row `8 + 36 = 44` "sure things only"; L7: `+ 45` added in green (one-face cubes), arrow to 89.
  Numbers L6: 44, 125, 8, 36 (8 and 36 may be shown as the row). L7: 45.
  (L6 is a "what you'd get if" story; it isn't in the bank's notes.)

### variant (chapter "Your turn: a 4×4×4 cube"), 2 lines
Isometric 4×4×4 blue cube (same projection, u = 64), one small cube rolling onto a table.
- L1: label "4×4×4 → 64 unit cubes". Numbers: 4, 64.
- L2: "P(see paint)?" No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "4×4×4 cube: the answer"), 5 lines
- L1: "see NO paint" card again; only core (grey) and face-middle (amber) types listed. No numbers.
- L2: shell fades, grey 2×2×2 core: row `core: 2 × 2 × 2 = 8`; one face's 2×2 middle amber, ×6: row
  `face middles: 6 × 4 = 24`. Numbers: 2, 8, 6, 4, 24.
- L3: row `P(\text{no paint}) = \dfrac{8 + 4}{64} = \dfrac{12}{64} = \dfrac{3}{16}` (with `\dfrac{1}{6} × 24 = 4` above it).
  Numbers: 8, 1, 6, 24, 4, 12, 64, 3, 16.
- L4: `1 − \dfrac{3}{16} =` empty box. Numbers: 1.
- L5: box fills `\dfrac{13}{16}` green badge, chime at line end. Numbers: 13, 16.

### recap (chapter "Recap"), 3 lines
- L1: card "Many ways to win? Count the ways to lose, then take that from 1." Numbers: 1.
- L2: card "Sort the cubes by painted faces → which can hide all their paint?" (text only).
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Enjoy the toss!" />`.

## Title + thumb pairs
1. A Painted 5×5×5 Cube, Rolled Like a Die | AMC 8 Probability (59) / "Hidden Face Down?"
2. Pick a Cube, Roll It Like a Die: See Paint? | AMC 8 Probability (63, too long)
3. Roll a Piece of a Painted 5×5×5 Cube | AMC 8 Probability (56) / "Any Blue Showing?"
4. Hugo Rolls 1 of 125 Painted Cubes | AMC 8 Probability (53) / "Will Paint Show?"
5. **Roll 1 of 125 Painted Cubes: See Paint? | AMC 8 Probability (59) / "Hidden Face Down?"** ← picked
Why 5 over 1: it leads with the roll (the twist that separates it from the channel's three other painted-cube videos) and
ends on the puzzle's question, with numbers from the problem; 1 reads as a description, not a question.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Hidden Face Down?"**. Figure: the big blue 5×5×5 cube on the left, one small cube
mid-tumble onto a table on the right with its bottom face dashed and a "?" on it. No fractions, no choice row, no type colors.

## meta.json
Written at `videos/2026-11-29-painted-cube-roll/meta.json` (title = pick 5). The builder adds chapter lines and
"Sound effects: Freesound (CC0)." to the description.
