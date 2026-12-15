# Build brief: 2026-12-14-three-parallel-paths

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-622` (difficulty 5). Answer **DG = 9** (third
choice, index 2). Variant (AB = 24, AD = 15, same three parallel legs) answer **DG = 6**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Figure lives on the LEFT (x 150–1130); text/equations on the RIGHT
(x ≈ 1180–1880). Stage above y ≈ 860.

Near-twin: `2026-10-30-centroid-parallel` (same topic: a segment parallel to a side, similar triangles). Different
problem (no medians here), but keep visuals different: no centroid, no bowtie, use the "path" look described below.

Bank prompt (verbatim on the question card): "In triangle \(ABC\), \(AB = 27\). Point \(D\) is on \(AB\) with \(AD = 18\).
Segment \(DE\) is parallel to \(BC\) with \(E\) on \(AC\). Then \(EF\) is parallel to \(AB\) with \(F\) on \(BC\), and
\(FG\) is parallel to \(AC\) with \(G\) on \(AB\). What is \(DG\)?"
Choices (in this order): 3, 6, 9, 12, 18.

Hook pattern: **real-world setup** (assigned), name Maeve: "Maeve's garden path zigzags, each leg parallel to a side.
Where does it end?" No size claim, no method named, no choice ruled out.

## LETTER COLLISION (most important rule)
The figure uses points A–G, and choices are normally lettered A–E. The narration NEVER says "choice A/B/C…".
- Choice row: five value chips **without letters** (no A–E labels anywhere).
- The reveal (sol1-fg L6) highlights the **9** chip by value.
- Points are always italic capitals in the figure; segment names on screen as `AB`, `DG` (KaTeX `\overline{DG}` optional).

## TTS notes
- Segments are spoken as spaced letters ("A B", "D G"); captions show `AB`, `DG` (the `captions` map). If `--check` hears
  "a" for A, "be" for B, "see" for C, reword minimally (e.g. "side A B") and list it. No line starts with a bare letter.
- "two thirds", "one third", "five eighths", "three eighths" are spoken; on screen use `\dfrac{2}{3}` etc. (never `\tfrac`).

## Global rules
- Never show 9 as DG, a ✓ on the 9 chip, or the `18 − 9` subtraction for DG before sol1-fg L5–L6. Before the pause, show
  NO fractions (2/3, 1/3), no BG, no AG, no DB = 9.
- Note: sol1-fg L4 states AG = 9 (a different length, needed for the step). Show it as `AG = 9` on the figure (along A–G),
  not as a chip highlight. DG's own label appears only on L6.
- Never show the variant's answer 6, BG = 15, AG = 9 (variant), 5/8 or 3/8 before variant-answer.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. No chained equations (`27 − 18 = 9` then a
  separate `AG = 9`, never `27 − 18 = 9 = AG`).
- Answer reveals (sol1-fg L6, variant-answer L5): chime at the END of the line.
- Trap cards use error red `#ef4343`; correct result success `#21c45d`. Path legs DE, EF, FG drawn in primary green
  `#0cc281` (the "garden path"), thick (8 px), round caps; triangle sides dark `#333`, 5 px.

## Figure (OFF-SCALE before the pause, to scale after)
Triangle: A (370, 170), B (170, 820), C (1120, 820). Angles ≈ 66°, 73°, 41° (no right/60°/45° angles: checked in verify.py).
The chain is built from D with real parallels (verify.py `chain()` reproduces these points):

**Pre-pause (intro → try1), OFF-SCALE: AD/AB = 0.58** (true value is 2/3):
D (254, 547), E (805, 547), F (721, 820), G (286, 443).
With this drawing a ruler on AB = 27 gives DG ≈ 4.3, on AD = 18 gives ≈ 5.0: neither lands nearest 9 (verify.py asserts).
Do NOT use the bank SVG coordinates (they are to scale: D at exactly 2/3).
Labels: "27" along AB (outside, left of the side, between A and B), "18" along A–D (a bracket on the outside of AB from A
to D). No other lengths.

**From sol1-de L1 on, TO SCALE: AD/AB = 2/3**:
D (236.7, 603.3), E (870, 603.3), F (803.3, 820), G (303.3, 386.7).
Morph: on sol1-de L1 ("redrawn to scale") slide D down AB to its true spot over ~1 s; E, F, G follow (recompute the chain
each frame so the legs stay parallel the whole time: never show a non-parallel state). A small chip "to scale" appears.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: triangle ABC (off-scale figure) with the path drawing itself: a small dot (Maeve's walker) starts at D, the green
leg D→E draws, then E→F, then F→G, timed across the line (finish by ~3.5 s). Small leaf/grass tufts at the three corners
are fine (garden), keep them faint. On "Where does it end?" a pulsing "?" at G. Numbers on screen: none yet except
labels 27 and 18 may already sit on the figure (they're said in L2/L3 of question, so fade them in there instead).

### question, 6 lines
The full prompt card + the choice row (no letters) must be on screen by ~8 s: fade the prompt card in on L1 ("Hi, I'm Vantee.")
on the right; the choice row of 5 chips sits under the prompt from L1 too (they get highlighted one by one on L6).
- L2: label "27" on AB; highlight "AB = 27" in the prompt. Numbers: 27.
- L3: point D + bracket "18" from A to D; leg DE flashes, small parallel arrow marks (single chevron) on DE and BC.
  Numbers: 18.
- L4: leg EF flashes; double chevrons on EF and AB.
- L5: leg FG flashes; triple chevrons on FG and AC. Then a red "?" bracket between D and G on AB.
- L6: the five chips pulse in turn as said: 3, 6, 9, 12, 18. Numbers: 3, 6, 9, 12, 18.
Chevrons stay on for the rest of the video.

### asked, 2 lines
- L1: the walker dot travels the path D→E→F→G again; E and F get small rings as it turns there; G pulses.
- L2: "What we know" panel: `AB = 27`, `AD = 18`; "Goal: DG = ?" in purple `#7b61ff`. Numbers: 27, 18.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, figure + prompt + chips still visible, calm.

### sol1-de (chapter "Solution 1: follow the fraction"), 5 lines
- L1: morph to scale (see Figure). Chip "to scale".
- L2: shade triangle ADE pale green; ghost a copy of ABC behind it. Text "ADE is a shrunk copy of ABC".
- L3: row `AD : AB = 18 : 27` then a separate row `\dfrac{18}{27} = \dfrac{2}{3}`. Numbers: 18, 27, 2/3.
- L4: bracket on A–E labelled `\dfrac{2}{3}\,AC`. Numbers: 2/3.
- L5: bracket on E–C labelled `\dfrac{1}{3}\,AC` (amber `#f5a524`). Numbers: 1/3 ("last third").

### sol1-ef, 3 lines
- L1: unshade ADE; shade triangle EFC pale purple (corner C). Text "EFC: shrunk copy, from corner C".
- L2: rows `CE = \dfrac{1}{3}\,CA` → `CF = \dfrac{1}{3}\,CB`; bracket on C–F labelled 1/3. Numbers: 1/3.
- L3: bracket on B–F labelled `\dfrac{2}{3}\,BC`. Numbers: 2/3.

### sol1-fg, 6 lines
- L1: shade triangle GBF pale blue (corner B). Text "GBF: shrunk copy, from corner B".
- L2: rows `BF = \dfrac{2}{3}\,BC` → `BG = \dfrac{2}{3}\,BA`. Numbers: 2/3.
- L3: row `\dfrac{2}{3} \times 27 = 18`; bracket B–G labelled 18. Numbers: 2/3, 27, 18.
- L4: row `27 - 18 = 9`; bracket A–G labelled `AG = 9`. Numbers: 27, 18, 9.
- L5: brackets A–D "18" and A–G "9" side by side (outside AB); row `DG = 18 - 9` (no result yet). Numbers: 18, 9.
- L6: the row completes `= 9`… write it as a NEW row `DG = 9` in success green, the DG bracket on the figure turns green
  "9", the 9 chip gets a ✓ (strong motion beat). Chime at line end. Numbers: 9.

### sol2 (chapter "Solution 2: two equal end pieces"), 8 lines
Clear shading. Same to-scale figure.
- L1: outline parallelogram AGFE (A, G, F, E) with a purple fill and the chevron pairs pulsing (AG ∥ EF, AE ∥ GF).
- L2: AG and EF glow together; row `AG = EF`.
- L3: brackets A–D "18" and D–B "9" on AB; rows `27 - 18 = 9` and `9 = \dfrac{1}{3} \times 27` (two rows). Numbers: 27, 18, 9, 1/3.
- L4: bracket C–E labelled `\dfrac{1}{3}\,CA`. Numbers: 1/3.
- L5: shade corner triangle EFC (1/3-size copy; ghost scale-down of ABC into it from C); row `EF = \dfrac{1}{3} \times 27 = 9`
  is chained, so split: `\dfrac{1}{3} \times 27 = 9` and `EF = 9`. Numbers: 1/3, 27, 9.
- L6: AG bracket "9" and DB bracket "9" light up together (same color, amber); text "equal end pieces". Numbers: 9.
- L7: middle piece DG highlighted; row `27 - 9 - 9 = 9`. Numbers: 27, 9.
- L8: "When to use it" pill: "Parallel lines → parallelograms → equal sides for free". No numbers.

### traps (chapter "Common traps"), 4 lines
One red trap card per wrong choice, headed by its value; the voiced card full opacity, the others dimmed. Each card also
marks the wrong segment on a small copy of the figure.
- L1 (18): bracket B–G "18" in red; text "that's BG, not DG". Numbers: 18.
- L2 (12): row `\dfrac{2}{3} \times 18 = 12` struck in red with note "2/3 of AD? should be of AB". Numbers: 12, 2/3, 18.
- L3 (6): row `\dfrac{1}{3} \times 18 = 6` struck red, with a note "use 27" (don't show the `= 9` result: not said
  on this line). Numbers: 6, 1/3, 18, 27.
- L4 (3): row `\dfrac{1}{3} \times 9 = 3` struck red; bracket D–B "9". Numbers: 3, 1/3, 9.
(Every story is checked in verify.py.)

### variant (chapter "Your turn: a new triangle"), 2 lines
Same triangle shape, OFF-SCALE again at AD/AB = 0.58 (D (254, 547), E (805, 547), F (721, 820), G (286, 443)); ruler
DG ≈ 3.8 on AB = 24, not near 6 (checked). Labels "24" on AB and "15" on A–D. Path legs with chevrons, "DG = ?" in purple.
L1 numbers: 24, 15. L2: "How long is DG?". No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant figure. Countdown 5.

### variant-answer (chapter "New triangle: the answer"), 5 lines
Morph to scale: AD/AB = 15/24 = 0.625 (compute with `chain()`; same morph rule).
- L1: row `\dfrac{15}{24} = \dfrac{5}{8}`; walker dot runs the path once. Numbers: 15, 24, 5/8.
- L2: bracket C–E `\dfrac{3}{8}\,CA`, bracket B–F `\dfrac{5}{8}\,BC`, then row `BG = \dfrac{5}{8}\,BA`. Numbers: 3/8, 5/8.
- L3: rows `\dfrac{5}{8} \times 24 = 15` and `24 - 15 = 9`; bracket A–G "9". Numbers: 5/8, 24, 15, 9.
- L4: row `DG = 15 - 9` (no result). Numbers: 15, 9.
- L5: new row `DG = 6` green, badge "6"; chime at line end. Numbers: 6.

### recap (chapter "Recap"), 3 lines
- L1: card "A line parallel to a side keeps the same fraction on the other two sides." Small diagram: one triangle with one
  parallel cut and matching tick marks on the two cut sides (no numbers: the line says none).
- L2: card "Carry one fraction around the path: BG = AD". Figure: brackets AD and BG in the same color. No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Enjoy the walk!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Where Does G Land?"**. Figure: the triangle (off-scale coordinates above) with
the thick green zigzag path D→E→F→G, chevrons, labels 27 and 18, a red "?" bracket between D and G. Never 9, no choice row.

## Title options (title + thumb hook)
1. `3 Parallel Segments in a Triangle: Find DG | AMC 8 Geometry` + "Where Does G Land?"  ← picked
2. `Zigzag Path in a Triangle: How Long Is DG? | AMC 8 Geometry` + "Parallel Every Turn"
3. `Parallel to Every Side: Where Does It Land? | AMC 8 Geometry` + "DG = ?"
4. `AB = 27, AD = 18, Zigzag Back: DG? | AMC 8 Geometry` + "3 Turns, 1 Gap"
5. `3 Parallel Lines, 1 Gap: Find DG | AMC 8 Geometry` + "Follow the Path"
Why 1 over 2: "parallel" + "triangle" are the words a parent searches ("triangle parallel lines AMC 8"); "zigzag" isn't.

## meta.json
Written to `videos/2026-12-14-three-parallel-paths/meta.json` (title, description, pinned_comment). The builder adds chapters.
