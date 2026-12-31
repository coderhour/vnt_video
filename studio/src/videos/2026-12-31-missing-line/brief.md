# Builder brief: 2026-12-31-missing-line (AMC 10 Core Strategies #1: Draw the missing line)

Read `.claude/skills/math-strategy/SKILL.md` → `math-formula/SKILL.md` → `math-explainer/SKILL.md` and follow math-explainer
steps 4–7 plus the short. `narration.json` and `verify.py` are the contract: don't change any maths or meaning; reword a
line only when TTS mishears it, and list every reworded line. The `last-answer` / `challenge` scenes are added by
`challenges.py` (never by hand). Structure, captions, SignOff, Thumb and PauseCard usage: copy from a built strategy video
(`2026-11-24-symmetry`, `2026-11-24-parity`) and reuse its `parts.tsx` helpers (Eq, Say, QCard, TrapCard, Mk, Chime).

Voice: default (leave `voice` out). `caption_digits` is on and most maths lines have a `captions` override: if you reword a
line, move its override too. Check that segments are read as letters ("A B", "C D") and "A" is never read as "uh".

73 lines, ≈ 7.5–8 min.

## Visual language for this video

- **The missing line = amber `#f59e0b`, dashed, 7 px.** It draws itself from one end to the other (~20 frames, a small pencil tip
  leading), then turns solid amber. This is the signature motion. Amber means "a line WE added" and nothing else.
- **Blue `#3b82f6` = the length we want** (the diagonal, AB, AC), 9 px. Ex2 asks for an area: there the wanted region has a light blue fill.
- **The familiar shape lights up green** (`#0cc281` at 18% fill) the moment the line completes it.
- Given figure: dark ink, 5 px. Given lengths and angles in ink; found lengths in purple `#7b61ff`. Errors `#ef4343`, success `#21c45d`.
- Right angles: 26 px corner squares. Equal lengths: tick marks. Equal angles: matching arcs.
- Figures are left (x < 1080), rows and choices right (x 1140–1840). Nothing below y 860 (captions).
- All coordinates below are maths coordinates, y up, with the mapping to screen; `verify.py` asserts both. Don't move any point.

## Figures

**Q (quarter circle; intro, demo)**: screen = (560 + 60x, 800 − 60y). Centre O (0,0) → (560,800); arc of radius 10 (600 px) from (10,0) → (1160,800)
to (0,10) → (560,200). Rectangle O, P (8,0) → (1040,800), Q (8,6) → (1040,440), R (0,6) → (560,440). Blue diagonal = P–R (upper left to lower right).
Missing line = O–Q. Label only "10" (on the bottom radius, below it, until the demo). Never write 8 or 6.

**T (two circles; ex1)**: screen = (460 + 36x, 820 − 36y). Flat line y = 0 from x 100 to 1080 on screen. Big circle centre (0,9) → (460,496), radius 324 px.
Small circle centre (12,4) → (892,676), radius 144 px. A (0,0) → (460,820), B (12,0) → (892,820). Corner K (0,4) → (460,676).
The circles touch at (108/13, 72/13) → (759.1,620.6), a point on the centre line. Labels A, B just under the flat line (y 850).

**H (quadrilateral with a missing tip; ex2)**: screen = (240 + 36x, 820 − 36y). A (0,0) → (240,820); B (6√3,0) → (614.1,820); C (6√3,10) → (614.1,460);
D (4√3,12) → (489.4,388); tip E (6√3,18) → (614.1,172). Right angles at B and D, 60° at A. C is to the lower right of D. E is hidden until ex2-solve.

**S (lopsided shape; ex3)**: screen = (200 + 60x, 780 − 60y). A (7,7) → (620,360); B (0,3) → (200,600); C (0,0) → (200,780); D (11,0) → (860,780).
Added: F (7,0) → (620,780), E (0,7) → (200,360). Right angles at A and C, equal ticks on AB and AD. E and F are hidden until ex3-solve.
Quarter turn about A, clockwise on screen: D → B and F → E.

**As built (kit.tsx, checked by verify.py):** same points and scales, but Q starts at (400, 760), T at (460, 784) and S at (210, 690): two-line captions
start at y 849 and the demo's step list needs the right side. "10" and "11" sit on dimension bars, so "10" can't be read as the rectangle's side.
Trap 1 is one line from A that splits into the height and the line to the middle; trap 3's seven extra lines are amber (lines we added), not grey.

## Scenes (what must be on screen, on which line)

- **intro** (lines 0–1 ≤ 8 s): frame 0 = figure Q complete, "10" on the bottom radius, blue diagonal pulsing with "?". Line 1: an amber spark
  runs along the edge of the figure but does NOT draw the line yet. Line 2 "Hi, I'm Vantee." Line 3: title card "Draw the missing line", with a
  broken zigzag outline that one amber line cuts into two green triangles.
- **signals**: three cards, trigger phrase highlighted (Mark sweep), small sketch on each:
  1. "a circle **touched** by a point or a line": radius to the spot, and two centres joined. 2. "an odd shape with a **60° angle**": two sides
  stretch and meet. 3. "**equal sides** and **right angles**": a height drops. Only "60°" is written as a number.
- **steps**: rows ① Mark what you know and want ② Which familiar shape is almost there? (icons: rectangle, right triangle, square)
  ③ Draw the line that finishes it ④ Solve with the new shape. ③ and ④ appear at "Step three" / "Step four".
- **demo**: figure Q; the steps ①–④ as small chips on the right, the active one lit. Line 0: dots on O ("center") and Q (on the arc).
  Line 1: "10" and the blue "?" pulse. Line 2: dots O and Q pulse, an empty gap between them. Line 3: O–Q draws itself, "10" lands on it.
  Line 4: the rectangle turns green, equal ticks on both diagonals, blue "10" (chime). Line 5: Q slides along the arc, angle 36.87° → 62° → 22° → 36.87°,
  P, R and both diagonals follow (P = (10cos t, 0), R = (0, 10sin t)); both "10" labels stay.
- **safe**: line 0: figure Q with the amber line fading in and out; "same lengths, same angles". Line 1: two mini pictures: "join two points" and
  "drop a height" (a point above a line, right-angle mark).
- **ex1**: line 0: circles roll in and touch; the radius labels 9 and 4 as chips beside the circles. Line 1: A, B, blue segment AB with "?".
  Line 2: amber radii (0,9)–A and (12,4)–B, then the centre line (0,9)–(12,4). Line 3: right-angle marks at A and B; labels 9, 4. Line 4: the touching point pops
  on the centre line, `9 + 4 = 13`. Line 5: amber line (12,4) → K. Line 6: rectangle A, B, (12,4), K green; then triangle (0,9), K, (12,4) green, right angle at K.
  Line 7: `9 − 4 = 5` on (0,9)–K, 13 on the centre line. Line 8: rows `13² − 5² = 144`, `144 = 12²`, `AB = 12` (chime).
- **ex2 / try2**: figure H without E, 60° arc at A, corner squares at B and D, labels 10 and 4, light blue fill. Question card right, choices
  A 8√3, B 46√3, C 54√3, D 62√3, E 92√3. `PauseCard`, `<Countdown seconds={5}>`.
- **ex2-solve**: line 1: the top edge DC glows like a cut; a ghost tip fades in. Line 2: amber A→D stretched to E, then B→C stretched to E; label E.
  Line 3: triangle ABE green, `180° − 60° − 90° = 30°` at E. Line 4: tip CDE outlined, right angle at D, "30-60-90" tag on both. Line 5: reference triangle on the
  right with sides 1, √3, 2 (tag "Core Formula: Special right triangles"). Line 6: CE = 8, DE = 4√3 (purple). Line 7: `BE = 10 + 8 = 18`,
  `AB = 18 ÷ √3 = 6√3`. Line 8: `½ · 6√3 · 18 = 54√3`. Line 9: `½ · 4 · 4√3 = 8√3`. Line 10: the tip lifts off and fades, `54√3 − 8√3 = 46√3`, choice B green (strong beat + chime).
- **ex2-check**: A: only the tip lit. C: whole triangle lit. D: `54√3 + 8√3`. E: `6√3 · 18 − 4 · 4√3 = 92√3`, "no ½". Red crosses on their choices.
- **ex3 / try3**: figure S without E and F: corner squares at A and C, ticks on AB and AD, labels 3 (BC) and 11 (CD), blue AC with "?".
  Choices A 7, B √65, C 7√2, D √130, E 14.
- **ex3-solve** (blue AC dims until line 10): line 1: amber A → F, corner square at F. Line 2: amber B → E upward, then A → E leftward, corner square at E.
  Line 3: rectangle AECF green, "square?". Line 4: triangles ABE and ADF outlined in purple; equal ticks AB, AD. Line 5: at A, the arcs EAB and FAD (same colour), BAF between
  them (grey): `small + between = 90°` twice: once for the rectangle's corner EAF, once for the given angle BAD.
  Line 6 (**the big motion**): triangle ADF makes a quarter turn clockwise about A and lands on ABE; "square!" replaces "square?".
  Line 7: x on BE and on DF, s on all sides of the square. Line 8: brackets: `CD: s + x = 11`, `BC: s − x = 3`.
  Line 9: `2s = 14`, `s = 7`. Line 10: AC bright blue again, `AC = 7 · √2 = 7√2`, choice C green (strong beat, chime, confetti). Don't write the value of x: it isn't said.
- **ex3-check**: A 7 "the square's side"; E 14 "two sides"; B √65 on side AB; D √130 on diagonal BD (drawn thin red) with "not a rectangle: diagonals can differ".
- **traps** (red trap cards): line 0–1: figure S's side CD with A above it: the height A–F, and A to the middle M (5.5,0) → (530,780), labelled "height" and "to the middle", two
  different amber lines. Line 2: rectangle AECF with "looks square ≠ is square". Line 3: a figure buried in seven grey lines; they get erased one by one. Line 4: a triangle
  with base b and height h drawn, chip "Core Formula: Triangle area". Line 5: a polygon on a grid, dots on corners, chip "Core Formula: Pick's theorem and the shoelace formula".
- **tips**: line 0: a circle, its centre pops, three radii with equal ticks. Line 1: 30°, 45°, 60° chips, each growing into its right triangle.
  Line 2: figure T, blue AB jumps up to become the side K–(12,4) of the green triangle.
- **summary** (screenshot frame): title "Draw the missing line". SIGNALS: "a point or line touches a circle" · "odd shape, friendly angle" · "equal sides + right angles".
  STEPS: mark it · which shape is almost there? · draw the line · solve. Line 2: the three finished figures T, H, S as thumbnails: "join centers", "stretch sides", "drop a height".
  Memory hook: "Strange figure? Ask what's missing." Then `SignOff` text "Keep your pencil moving!" on the last line.

Every number the voice says is on screen at that moment; add no others.

## Thumbnail (`Thumb`, ThumbFrame)

Chip "AMC 10 Strategy", hook "How Long Is Blue?", figure Q big with "10" and the blue diagonal with "?". No amber line, and no second 10: that is the answer.

## Short (`short/`, math-short + math-formula "Short" with math-strategy's differences)

Chip "Core Strategy", 30–40 s: `hook` (~3 s): "Math strategy! The radius is ten. How long is the blue diagonal?" with figure Q from frame 0 → `steps` (15–18 s): the demo
through the steps, ending with Q sliding along the arc (the strongest motion) → `use` (~8 s): Example 1 (join the centers, 13 and 5, so AB is 12) → `reveal` (written by
`challenges.py`: Example 3 as the question). Last frame = frame 0's figure. meta `short` is filled in.

## Neutral content (every scene and the short)

The video never names a contest: badge "Core Strategy", formula labels "Core Formula: <name>", short chip "Core Strategy". AMC 10 stays in the title, description,
tags, playlist and the thumbnail chip.
