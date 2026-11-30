# Build brief: 2026-11-29-circle-in-the-gap

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c1-024` (difficulty 5, geometry). Answer **36/25**
(third choice, index 2, letter C). Variant (radii 1 and 4) answer **4/9**.
`narration.json` (50 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on; long math lines have explicit `captions`. Line numbers below are 1-based within
each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Two circles with radii \(4\) and \(9\) rest on a straight line and touch each
other. A small circle fits in the gap between them: it rests on the same line and touches both circles, as shown. What is
the radius of the small circle?"
Choices (in this order, KaTeX `\dfrac`): A 25/36, B 6/5, C 36/25, D 36/13, E 144/25. Letters A–E are fine here (no letter
collision: the only variable is r).

Hook pattern: **real-world setup** (a person + one-line story, then the question): "Leo rolls a marble into the gap under
two touching balls. How big is the marble?" No size claim, no method named, no choice ruled out. (Trap-first is out: the
bank's most tempting trap, 6/5, is the choice next to the answer.)

## TTS notes
- "r" is the small radius. "root r" (= √r) is the riskiest phrase: if `--check` hears "are"/"route are"/"router", reword
  minimally to "root of r" or "the square root of r" and list the change. No line starts with a bare "r".
- "four plus r, all squared, minus four minus r, all squared" must keep "all squared" twice.
- Fractions are spoken "thirty-six over twenty-five", never decimals. Keep "a bit less than one and a half" as words.

## Global rules
- **Full question card AND the A–E choice row on screen by ~8 s** (card + choices arrive on question L1–L2; the choice chips
  must be visible no later than question L2's start; L4 just highlights each chip as it's read).
- Before the pause (intro, question, asked, try1): no 13, 5, 12, no right triangle, nothing about roots or "flip".
- Before sol1-solve L4: no 36/25, no √r = 6/5, no ✓ on chip C. (13, 5, 12 appear in sol1-big as they are spoken.)
- Never show the variant's answer 4/9, 3/2 or 2/3 before variant-answer. The variant and try2 cards show only the variant
  question and its off-scale figure (no choices).
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Math ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880. Use `\dfrac` and `\sqrt{r}`.
- Answer reveals (sol1-solve L4, variant-answer L4): chime at the END of the line; chip C goes green with a ✓ on sol1-solve L4/L5.
- Trap cards use error red `#ef4343`; correct `#21c45d`. Small circle fill: pale purple `#7b61ff` at ~20 % with a purple stroke.

## Figures (IMPORTANT: two layouts)
The bank SVG is exactly to scale (10 px per unit: radii 40, 90, 14.4), so measuring would give the answer. **Redraw.**
Line y = 800 for both layouts; baseline drawn x 300 → 1300 (or wherever the figure sits: shift all x by the same offset).

**A. Off-scale figure (intro, question, asked, try1, thumb).** Drawn radii 170 (labelled 4) and 180 (labelled 9), with
real tangencies, so the picture looks right but no labelled radius works as a ruler: measuring the small circle against the
"4" gives ≈ 1.03 (nearest 6/5), against the "9" ≈ 2.19 (nearest 36/13), both wrong (checked in verify.py). Coordinates:
- left circle center (560, 630), r 170, label "4" on a radius segment going left (center → (390, 630));
- right circle center (909.9, 620), r 180, label "9" on a radius segment going right (center → (1089.9, 620));
- small circle center (732.4, 756.3), r 43.7 (shaded), it touches the line at x = 732.4.
- Center dots on the two big circles. No other lengths, ticks, grid, or "r" label before the pause (the "r" label first
  appears on asked L2). Add a small grey "not to scale" tag under the line.
Labels 4 and 9 at ≥ 56 px.

**B. True scale, unit 30 px (sol1-big L1 onward).** On sol1-big L1 ("Let's draw it to scale") morph A → B (radii and
centers tween smoothly; tangency during the tween is optional; end exactly at the coordinates below):
- left center (560, 680), r 120; right center (920, 530), r 270; small center (704, 756.8), r 43.2.
- Touch points on the line: left x = 560, small x = 704, right x = 920 (gaps 144 px = 4√r, 216 px = 6√r, total 360 = 12).
The right circle top is y = 260: keep the equation panel on the right (x ≥ 1250).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: figure A, big, center stage; a small marble-style highlight (soft gradient) on the small circle, which rolls in from
the left along the line during the first ~1 s and settles in the gap. "How big?" pill on "How big is the marble?".
Numbers on screen: 4 and 9 labels only.

### question, 4 lines
Figure A shifts left (scale ~0.8); prompt card on the right.
- L1 ("Hi, I'm Vantee."): prompt card + A–E choice row fade in (by ~5–6 s).
- L2: highlight "radii 4 and 9", "rest on a straight line", "touch each other". Numbers: 4, 9.
- L3: highlight the small-circle sentence; the small circle pulses.
- L4: choice chips highlight one by one as read: 25/36, 6/5, 36/25, 36/13, 144/25.

### asked, 2 lines
Right panel "What we know" (figure A stays).
- L1: dashed vertical drops from each center to the line, labelled with the radius (4, 9 on the big circles; the small
  one just a dashed drop for now). Row: "center = 1 radius above the line". Numbers: 1 (from "one radius"), 4, 9.
- L2: a dashed segment joins the two big centers, through their touch point, with "radius + radius". Then label the small
  radius "r" (purple). Row: "touching → centers are radius + radius apart". No numeric sum yet (no 13!).

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, figure A + prompt + choices visible, calm.

### sol1-big (chapter "Solution 1: right triangles"), 6 lines
- L1: "draw it to scale": morph A → B. Then join the two big centers (segment). Numbers: 4, 9 labels stay.
- L2: the centers segment labelled `4 + 9 = 13`. Numbers: 4, 9, 13.
- L3: vertical heights 4 and 9 shown as drops to the line; a horizontal line from the left center to the right circle's
  vertical drop makes the short leg; label it `9 − 4 = 5`. Numbers: 4, 9, 5.
- L4: shade the right triangle (legs: vertical 5 at x = 920 from y 680 to 530, horizontal from (560,680) to (920,680);
  hypotenuse 13 = centers). Right-angle mark at (920, 680). Pill "Pythagorean theorem". Numbers: 13, 5.
- L5: row `13² − 5² = 169 − 25 = 144`. Numbers: 13, 5, 169, 25, 144.
- L6: row `√144 = 12`; the horizontal leg is copied down onto the line between touch points x = 560 and x = 920 as a green
  bracket "12". Numbers: 12.

### sol1-left, 5 lines
- L1: dim the right circle; highlight left circle + small circle; join their centers (560,680)–(704,756.8). Numbers: 4.
- L2: hypotenuse label `4 + r`, vertical leg (at x = 704 from y 756.8 up to 680) `4 − r`, horizontal leg from (560,680)
  to (704,680) with "?". Right-angle mark. Numbers: 4.
- L3: row `?² = (4 + r)² − (4 − r)²`. Numbers: 4.
- L4: expand underneath: `(16 + 8r + r²) − (16 − 8r + r²)`; strike the 16s and r²s as said (true cancellation, strikes
  OK), then `= 8r + 8r = 16r`. Numbers: 16, 8.
- L5: `? = √(16r) = 4√r`; the left gap on the line (x 560 → 704) gets bracket "4√r". Numbers: 16, 4.

### sol1-right, 2 lines
- L1: same build for the right circle: hypotenuse `9 + r` (centers (920,530)–(704,756.8)), vertical leg `9 − r`, row
  `(9 + r)² − (9 − r)²`. Numbers: 9.
- L2: `= 36r` → `√(36r) = 6√r`; right gap (x 704 → 920) bracket "6√r". Numbers: 36, 6.

### sol1-solve, 5 lines
- L1: the 12 bracket under the two pieces; row `4√r + 6√r = 12`. Numbers: 4, 6, 12.
- L2: `10√r = 12` → `√r = \dfrac{12}{10} = \dfrac{6}{5}`. Numbers: 10, 12, 6, 5.
- L3: `r = \left(\dfrac{6}{5}\right)^2 =` with an empty box. No new number.
- L4: box fills `\dfrac{36}{25}` (strong motion beat, chime at line end). Numbers: 36, 25.
- L5: chip C goes green ✓; small tag "≈ a bit less than 1½" (write "a bit less than 1½", no decimal). Numbers: 1½.

### sol2 (chapter "Solution 2: the flip rule"), 7 lines
Figure B small on the left with the three gap brackets 12, 4√r, 6√r.
- L1: highlight the three brackets. Numbers: 12, 4, 6.
- L2: rule card `gap = 2 × √(radius) × √(other radius)`. Numbers: 2.
- L3: three rows, one per sentence: `12 = 2 × 2 × 3` (= 2·√4·√9), `4√r = 2 × 2 × √r`, `6√r = 2 × 3 × √r`. Then the
  equation `2·2·√r + 2·3·√r = 2·2·3`. Numbers: 12, 2, 3, 4, 6.
- L4: a divide bar under every term by `2 × 2 × 3 × √r`. Numbers: 2, 3.
- L5: `\dfrac13 + \dfrac12 = \dfrac{1}{\sqrt r}`, then `= \dfrac56`. Numbers: 1/3, 1/2, 5/6.
- L6: card flip on 5/6 → `√r = \dfrac65`, then `r = \dfrac{36}{25}` (green). Numbers: 6/5, 36/25.
- L7: "When to use it" pill, words only: "a circle wedged under two touching circles on a line". No formula, no new numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its letter + value; voiced card full opacity, others dimmed.
- L1 (B 6/5): `√r = 6/5` with a red "still need to square!" tag; arrow to `r = (6/5)²`. Numbers: 6/5.
- L2 (A 25/36): `1/r = 25/36` vs `r = 36/25`; a flip icon. Numbers: 25/36, 1.
- L3–L4 (D 36/13): L3 card title "flip rule, no roots". L4 rows `\dfrac14 + \dfrac19 = \dfrac{13}{36}` → flip
  `\dfrac{36}{13}` (red, strike the whole trap row at the end), then green `\dfrac{1}{\sqrt4} + \dfrac{1}{\sqrt9}`.
  Numbers L4: 1/4, 1/9, 13/36, 36/13, √4, √9.
- L5–L7 (E 144/25): L5 title "dropped the 2". L6 rows `2√r + 3√r = 5√r = 12`, `√r = \dfrac{12}{5}`, `r = \dfrac{144}{25}`
  (red; strike the trap rows). Numbers L6: 2, 3, 5, 12, 12/5, 144/25.
  L7: figure B with a ghost circle of radius 144/25 × 30 = 172.8 px drawn faintly (red dashed) sitting on the line in the gap —
  clearly bigger than the radius-4 circle; tag `144/25 > 4`. Numbers: 4.
(Every trap story is checked in verify.py.)

### variant (chapter "Your turn: radii one and four"), 2 lines
Variant figure, **off-scale**: drawn radii 120 (labelled 1) and 170 (labelled 4), real tangency (centers: left (600, 680),
right (600 + 2√(120·170) ≈ 885.7, 630); small circle r = 120·170/(√120+√170)² ≈ 35.4 at x = 600 + 2√(120·35.4) ≈ 730.4,
y = 800 − 35.4 = 764.6). Measured against the "1" this gives ≈ 0.30, against the "4" ≈ 0.83 (true 0.44, checked in verify.py): not a ruler. "not to scale" tag.
- L1: figure + labels 1, 4. Numbers: 1, 4.  - L2: shade the small circle, "r = ?". No choices.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Radii one and four: the answer"), 4 lines
- L1: `\dfrac{1}{\sqrt r} = \dfrac{1}{\sqrt1} + \dfrac{1}{\sqrt4}`. Numbers: 1, 4.
- L2: `= 1 + \dfrac12 = \dfrac32` → flip `√r = \dfrac23`. Numbers: 1, 1/2, 3/2, 2/3.
- L3: `r = \left(\dfrac23\right)^2 =` empty box.
- L4: box fills `\dfrac49` with a green badge (chime at line end). Numbers: 4/9.

### recap (chapter "Recap"), 3 lines
- L1: card "Touching circles on a line hide right triangles between their centers" with a mini figure B and the 5-12-13
  triangle ghosted (no numbers on it: the line says none).
- L2: card `gap = 2 × √(one radius) × √(the other)`, "then the pieces add up". Numbers: 2.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="See you in the next gap!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Squeeze It In?"**. Figure: off-scale figure A, big, labels 4 and 9, the small circle
shaded purple with a "?" inside. Never 36/25, no choices, no triangle.

## Title / thumb pairs (picked #2)
1. "Radii 4 and 9 Touch: What Fits the Gap? | AMC 8 Geometry" / "How Big Is It?"
2. **"What Fits Under Touching Circles 4 and 9? | AMC 8 Geometry" / "Squeeze It In?"** (58 chars)
3. "Touching Circles on a Line: The Gap Circle | AMC 8 Geometry" / "Find the Radius"
4. "A Circle Wedged Between Radii 4 and 9 | AMC 8 Geometry" / "Squeeze It In?"
5. "Circles 4 and 9 Touch. What Fits Below? | AMC 8 Geometry" / "How Small?"
#2 beats #1: it carries the search words "touching circles" (what a parent types) plus the problem's numbers, and
"Squeeze It In?" shares no word with it. Queries: "AMC 8 touching circles problem", "circle between two tangent circles
on a line radius", "tangent circles radius 4 and 9" → key words in the title / description lines 1–3.

## meta.json
Written at `videos/2026-11-29-circle-in-the-gap/meta.json` (builder adds chapter lines + "Sound effects: Freesound (CC0)." to
the description after TTS).
