# Build brief: 2026-11-11-sectors-segments

AMC 10 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`, read it AND
`.claude/skills/math-explainer/SKILL.md` steps 4–8). Model to match: `studio/src/videos/2026-11-11-pythagorean-theorem/`.
No `question_id`: `meta.json` gets `"contest": "AMC 10"`, `"formula": "amc10-sectors"`. Badge (top right, Explainer
`badge` prop): `AMC 10 Core Formula`. `narration.json` and `verify.py` are the contract: do not change maths or meaning
(reword only for TTS, and list it). Line numbers below are 1-based within each scene. 84 lines (≈ 9–10 min).

## Colours (one per thing, whole video, figure AND KaTeX)
- radius **r** = violet `C.violet` #7b61ff (radius strokes and the letter r)
- angle **θ** = amber `C.amber` #f59f0a (angle arcs at the centre, the letter θ, "60°", "90°", "300°")
- **sector** = primary green `C.primary` #0cc281 (sector tint `primarySoft`, the word/term "sector", the arc/crust stroke)
- **triangle** = blue `C.blue` #3c83f6 (triangle tint rgba(60,131,246,0.16), the word/term "triangle")
- **segment / cap** = magenta #d6409f (tint rgba(214,64,159,0.20)). Used ONLY for circular segments (the hook's thin
  slice, Ex 2's two half-lenses, Ex 3's caps). Never for anything else.
- the hook's **curved corner** = slate #8a91a0 tint (rgba(138,145,160,0.25)).
- traps red `C.red` #ef4343; correct answer chips success green `C.green` #21c45d.
KaTeX: `\text{segment}={\color{#0cc281}\text{sector}}-{\color{#3c83f6}\text{triangle}}`, with "segment" in #d6409f;
`{\color{#0cc281}\text{arc}}=\dfrac{\color{#f59f0a}\theta}{360}\cdot 2\pi{\color{#7b61ff}r}`,
`{\color{#0cc281}\text{area}}=\dfrac{\color{#f59f0a}\theta}{360}\cdot \pi{\color{#7b61ff}r}^2`. Use `\dfrac` everywhere.
Exact forms only (π, √3). No decimals on screen anywhere (the hook's "about" values are NOT shown or said).

## Figure 1: quarter circle in a square (intro, check L1, hook-answer, traps L1, thumbnail)
Maths coords, y up. O = (0,0) bottom-left corner = centre of the quarter circle. Square (0,0) (2,0) (2,2) (0,2).
Arc radius 2 from P = (2,0) to Q = (0,2) (counter-clockwise). Chord PQ = the square's diagonal from (2,0) to (0,2)
(the line x + y = 2). Scale ~210 px/unit (420 px square), right half of the stage.
- **thin slice** = segment between chord PQ and the arc: points with x²+y² ≤ 4 and x+y ≥ 2. Magenta tint.
- **curved corner** = square minus quarter disk: x²+y² > 4 inside the square (the corner at (2,2)). Slate tint.
- triangle OPQ (blue) only appears in hook-answer.
- **intro L1**: square, then the arc sweeps from P to Q, then the chord draws; on "thin slice" the slice tints magenta
  with a "?" pill; on "curved corner" the corner tints slate with a "?" pill; on "Guess now!" both pulse once.
  NO numbers in the intro (side 2 only appears in `check` L1). Title card L2: "Sectors & Segments" (≥ 96 px).
- **check L1** reuses it small: label "2" (violet) on OP; rows `\dfrac{90}{360}=\dfrac14`, `\dfrac14\cdot 4\pi=\pi`;
  the quarter disk (sector) tints green while the row shows π.

## Figure 2: a general sector (names, formula, check L2–L3, summary)
Centre O = (0,0), r = 4 units (~85 px/unit), circle drawn faint (dashed, line colour). Sector from 20° to 120°
(θ = 100°, deliberately not 60 or 90 so it looks general). Radii OA (A at 20°) and OB (B at 120°) violet, arc AB green
(thick, "crust"), angle arc at O amber, label θ.
- **names** L1 sector tints green, words "sector" (green) and "arc" on the arc. L2 labels r (violet) on OA, θ (amber)
  at O. L3 the faint circle becomes solid; rows `\text{area}=\pi r^2`, `\text{crust}=2\pi r` (colour r violet).
- **formula** L1 big card (≥ 72 px) `\text{sector}=\dfrac{\theta}{360}\ \text{of the circle}`. L2 adds
  `\text{arc}=\dfrac{\theta}{360}\cdot 2\pi r` (arc glows). L3 adds `\text{area}=\dfrac{\theta}{360}\cdot \pi r^2`
  (sector tint glows). Keep the card for check.
- **check** L1 see Figure 1 (small inset left, card stays right). L2 chord AB draws (dashed then solid, blue edge),
  the piece between chord and arc tints magenta, label "segment". L3 card row
  `\text{segment}=\text{sector}-\text{triangle}` (colours as above); triangle OAB tints blue for this line.

## Figure 3: the pizza proof (proof1) — key visual, build exactly
Circle centre (0,0), radius 3 (~95 px/unit), left-centre of the stage. Cuts at 0°, 60°, 120°, 180°, 240°, 300°.
Slices S1…S6 (S1 = 0°–60°, counter-clockwise). Pale warm fill (pizza), crust = thick green outer arc.
- L1 circle appears, the six cuts draw one at a time (~6 frames each), radii violet.
- L2 a translucent copy of S1 ROTATES about the centre by +60° (~35 frames) and lands exactly on S2; then repeat once
  S2 → S3 (or a quick loop of all six). This is a rotation on purpose: "spin one slice". Then all six get the same
  outline flash.
- L3 S1 tints green; chips "area: 1/6" and "crust: 1/6" (the arc of S1 glows). KaTeX `\dfrac16`.
- L4 six amber angle arcs at the centre, each "?" then one label row `6\times\theta=360^\circ` → `\theta=60^\circ`
  (write it as: `6 \text{ angles} = 360^\circ`, then `\text{each} = 60^\circ`).
- L5 row `\dfrac{60}{360}=\dfrac16` with a ✓ linking it to the "1/6" chip.
- L6 the six cuts fade; 360 thin spokes (every 1°, very light) fade in; counter chip "1° each". Then a wedge of
  60 spokes (0°–60°) fills green with counter "60 slices", and the wedge label changes to "θ slices" (θ amber).
- L7 rows `\text{area}=\dfrac{\theta}{360}\cdot\pi r^2`, `\text{arc}=\dfrac{\theta}{360}\cdot 2\pi r`.

## Figure 4: segment = sector − triangle, and the two friendly triangles (proof2)
- L1 Figure 2's sector (θ = 100°) again: the triangle OAB (blue) slides out by a PURE TRANSLATION, straight down-left
  away from the arc (by (−1.5, −3) units), leaving the magenta segment in place. Row
  `\text{segment}=\text{sector}-\text{triangle}`.
- L2 two panels side by side, same r = 3 (~70 px/unit):
  left = 90° sector, O = (0,0), radii to (3,0) and (0,3), triangle with right-angle mark at O;
  right = 60° sector, O = (0,0), radii to (3,0) and (1.5, 2.598), chord between them.
- L3 left panel: legs labelled r (violet), right-angle mark, row `\triangle=\dfrac{r^2}{2}`.
- L4 right panel: both radii r, θ = 60° (amber) at O, the two base angles marked with matching single arcs and "?".
- L5 row `180^\circ-60^\circ=120^\circ`, `120^\circ\div 2=60^\circ`; base-angle labels become 60°; chord gets label r;
  pill "equilateral!".
- L6 height drawn from the top vertex to the base midpoint, right-angle mark; base half "r/2", hypotenuse r.
- L7 rows `h^2=r^2-\left(\dfrac r2\right)^2`, `=r^2-\dfrac{r^2}{4}=\dfrac{3r^2}{4}` (one row per step, forwards).
- L8 `h=\dfrac{\sqrt3}{2}r`, then `\triangle=\dfrac12\cdot r\cdot\dfrac{\sqrt3}{2}r=\dfrac{\sqrt3}{4}r^2`.
- L9 two template chips: `\pi\text{-part}-\text{whole number}` under the 90° panel, `\pi\text{-part}-\sqrt3\text{-part}`
  under the 60° panel.

## hook-answer (Figure 1 big again, centre-left; rows right)
- L1 side labels "2" on OP and OQ; quarter disk tints green, row `\text{sector}=\dfrac14\cdot4\pi=\pi`.
- L2 triangle OPQ tints blue, row `\triangle=\dfrac{2\cdot2}{2}=2`; then the slice tints magenta, row
  `\text{slice}=\pi-2`.
- L3 square outline glows, quarter disk lifts out (fade), the corner stays slate: row `\text{corner}=4-\pi`.
- L4 row `\pi>3`, then `\pi-2>1` (magenta) and `4-\pi<1` (slate).
- L5 strong beat: the slice pops (scale 1.15) with a "bigger!" badge, soft chime at END of line. Then the formula card
  (segment = sector − triangle) slides in under it.

## Figure 5: Example 1, the long arc (ex1, ex1-solve, traps L2, tips)
Circle centre O = (0,0), r = 12 (~17 px/unit, 408 px diameter). Chord endpoints P = (6, 6√3) ≈ (6, 10.39) and
Q = (−6, 10.39): a horizontal chord near the top, length 12. Central angle POQ = 60° (amber) at O.
- ex1 L1 circle, chord PQ (label "12"), radii OP, OQ (violet, NO length label yet), angle "60°". L2 the major arc
  (300°, from P clockwise down round to Q) traces in green with a "?" — the minor arc stays thin grey.
  Do NOT show "12" on the radii, 300°, 5/6, 24π or 20π before their lines.
- ex1-solve L1 row `\text{arc}=\dfrac{\theta}{360}\cdot2\pi r`. L2 triangle OPQ tints blue, "r?" on the radii.
  L3 pill "equilateral", radii labels → "12" (violet), row `r=12`. L4 reflex angle at O (amber, 300°), rows
  `360^\circ-60^\circ=300^\circ`, `\dfrac{300}{360}=\dfrac56`. L5 rows `2\pi\cdot12=24\pi`, `\dfrac56\cdot24\pi=20\pi`
  — answer reveal on "twenty pi!", the major arc glows, chime at END of line.

## Figure 6: Example 2, two circles (ex2, try2, ex2-solve)
A = (0,0), B = (2√2, 0) ≈ (2.83, 0), both radius 2. Scale ~115 px/unit (x −2…4.83 → ~785 px wide, 460 px tall).
Crossing points X = (√2, √2) ≈ (1.41, 1.41) (top), Y = (√2, −√2) (bottom).
Shaded region (the question): inside A, outside B = the left crescent, tinted pale violet-grey (#cfd3dd) in ex2/try2.
- ex2 L1 circles draw, centres A, B, radius "2" drawn on each (violet), segment AB dashed with "2√2". L2 crescent tints,
  "?". L3–L4 choice chips A–E: `2\pi-4`, `2\pi+2`, `4\pi-4`, `2\pi+4`, `3\pi+2`.
- try2: pause card, `<Countdown seconds={5}>`, figure + chips stay small at the side.
- Do NOT show before their lines: X, Y (solve L1), the square AXBY or 90° (L5), `\pi-2` (L6), `2\pi+4` as a result (L7).
- ex2-solve L1 points X and Y appear; the overlap (lens) outlines. L2 triangle AXB (blue), sides 2, 2, 2√2.
  L3 rows `2^2+2^2=8`, `(2\sqrt2)^2=8`. L4 right-angle mark at X. L5 quadrilateral AXBY outlined, four "2" ticks,
  pill "square!", right-angle mark at A, label "90°" (amber) at A.
- L6 chord XY draws; the lens splits into two magenta segments: right half (circle A's segment, x from √2 to 2) and
  left half (circle B's segment, x from 2√2−2 ≈ 0.83 to √2). A small Figure 1 inset with its slice links to them:
  row `\pi-2` on each half.
- L7 rows `\text{overlap}=2(\pi-2)=2\pi-4`, then `4\pi-(2\pi-4)`, then `=4\pi-2\pi+4`, then `=2\pi+4` (one row each) — answer reveal (chip D green, crescent glows,
  chime at END of line).
- L8 chip A grey + tag "overlap itself"; chip C grey + tag "4π − square (4)". L9 chip E grey + "4π − (π − 2)".
  L10 chip B grey + "4π − (2π − 2): one triangle".

## Figure 7: Example 3, three semicircles (ex3, try3, ex3-solve1, ex3-solve2, traps L3–L4)
Equilateral triangle B = (0,0), C = (4,0), A = (2, 2√3) ≈ (2, 3.46). Scale ~120 px/unit (480 × 416 px).
Midpoints M_BC = (2,0), M_CA = (3, √3) ≈ (3, 1.73), M_AB = (1, √3).
Semicircles (radius 2, diameter = the side, drawn on the triangle's side of it):
- on BC: centre (2,0), upper half (from C over to B);
- on CA: centre (3, 1.73), the half toward B;
- on AB: centre (1, 1.73), the half toward C.
Each passes through the other two midpoints. The region inside all three = the middle triangle M_AB M_BC M_CA (side 2)
+ three caps:
- cap on side M_AB–M_CA (the line y = √3), arc of the BC semicircle, top point (2, 2);
- cap on side M_BC–M_CA, arc of the AB semicircle (centre M_AB), farthest point ≈ (2.73, 0.73);
- cap on side M_BC–M_AB, arc of the CA semicircle (centre M_CA), farthest point ≈ (1.27, 0.73).
(verify.py checks this region numerically.)
- ex3 L1 triangle, labels A B C, "4" on each side. L2 the three semicircles draw one at a time; the common region tints
  pale grey, "?". L3–L4 chips A–E: `2\pi-3\sqrt3`, `2\pi-2\sqrt3`, `2\pi-\sqrt3`, `2\pi+\sqrt3`, `8\pi-8\sqrt3`.
- try3: pause card as before.
- Do NOT show before their lines: "2" on any radius (before solve1 L1), 60° at a midpoint (solve1 L7), `\dfrac{2\pi}{3}`
  or √3 (solve2 L1–L2), `2\pi-3\sqrt3` as a result (solve2 L3), `2\pi-2\sqrt3` as a result (solve2 L4). No length
  readouts on the caps.
- ex3-solve1 L1 the BC semicircle glows, centre dot M_BC, radius "2" (violet), row `r=\dfrac42=2`. L2 small triangle
  B M_BC M_AB (blue), sides "2", "2", angle 60° at B (amber). L3 pill "equilateral", segment M_BC M_AB labelled 2,
  M_AB pulses ON the semicircle. L4 all three midpoints pulse; each semicircle flashes through its two midpoints.
  L5 each semicircle's outside fades out in turn (clip the common region step by step), leaving the shape bounded by
  three arcs between the midpoints. L6 middle triangle tints blue, label "2"; the three caps tint magenta. L7 for the top cap: radii from M_BC to M_AB and
  M_CA (violet), angle 60° at M_BC (amber).
- ex3-solve2 L1 rows `\dfrac{60}{360}\cdot4\pi=\dfrac{2\pi}{3}` (sector). L2 `\dfrac{\sqrt3}{4}\cdot4=\sqrt3` (triangle).
  L3 `\text{cap}=\dfrac{2\pi}{3}-\sqrt3`, `3\cdot\text{cap}=2\pi-3\sqrt3`. L4 `+\sqrt3` → `2\pi-2\sqrt3` — answer reveal,
  STRONG motion beat (the region pops, chip B green, chime at END of line).
- L5 chip A grey "forgot middle triangle". L6 chip C grey "3 sectors − 1 triangle". L7 chip D grey
  "3 sectors + triangle". L8 chip E grey "radius 4 ✗ — 4 is the diameter".

## traps (red cards, reuse small figures)
- L1 Figure 1: quarter disk "π" with red ✗ next to "slice = π", then green `\pi-2` ✓.
- L2 Figure 5: minor arc red "4π" ✗ (`\dfrac{60}{360}\cdot24\pi=4\pi`), major arc green "20π" ✓.
- L3 Figure 7: "r = 4" red ✗, "r = 2" ✓ (diameter = side).
- L4 Figure 7: the three 60° sectors (each from a midpoint) drawn semi-transparent so the middle triangle shows triple
  overlap; pill "count it once".

## tips
- L1 row `\text{sector}=\dfrac12\cdot r\cdot\text{arc}` beside a picture: the sector cut into many thin slices,
  laid out as near-triangles along a straight base = the arc (green), all with height r (violet). Label base "arc",
  height "r". Plus a real triangle beside it, base "arc", height "r", area `\dfrac12\cdot r\cdot\text{arc}`. L2 Figure 5 small: `\dfrac12\cdot12\cdot20\pi=120\pi`.

## summary (screenshot frame, keep clean)
Formula card: Figure 2 small + `\text{arc}=\dfrac{\theta}{360}\cdot2\pi r`, `\text{area}=\dfrac{\theta}{360}\cdot\pi r^2`,
`\text{segment}=\text{sector}-\text{triangle}`, and two tiny triangles "60°: equilateral, \dfrac{\sqrt3}{4}r^2",
"90°: \dfrac{r^2}{2}". L4 three mini reminders "Long arc", "Two circles", "Three semicircles" (no answers).
Sign-off: `<SignOff start={at(scene, 4, 0.6)} text="Happy solving, and see you next time!" />` (late in L4 so the
card is visible first).

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 10 Formula`, hook `Which Is Bigger?` (96 px, check it fits the 560 px column; 2 lines OK),
Figure 1 big: magenta thin slice and slate curved corner, each with a big "?". No numbers, no π, no answer.

## Meta (videos/2026-11-11-sectors-segments/meta.json)
```json
{"title": "AMC 10 Core Formula: Sectors and Segments — Proof + 3 Problems",
 "description": "AMC 10 core formula: sectors and segments, with a visual proof and AMC-style practice problems (basic to hard).\nWhy is a sector θ/360 of the circle? We cut a pizza to prove it, then show why a segment is sector minus triangle and use it on a long arc, two overlapping circles, and three semicircles.\nPlus four traps to avoid, and the answer to: which is bigger, the thin slice or the curved corner?\n\n<chapters from tts.py>\n\nVantee is not affiliated with the MAA. AMC is a trademark of the Mathematical Association of America.\n\nSound effects: Freesound (CC0).",
 "pinned_comment": "Circles centered at A and B each have radius 2, and AB = 2√2. What is the area of the region inside circle A but outside circle B? Comment your answer before you watch the solution!",
 "created": "2026-11-11", "contest": "AMC 10", "formula": "amc10-sectors",
 "tags": ["AMC 10", "AMC 10 formulas", "sectors and segments", "math competition", "Vantee", "math for kids"],
 "posts": [],
 "short": {"title": "How Big Is a Slice of a Circle? #Shorts",
   "description": "A sector is θ/360 of the circle, and a segment is sector minus triangle. The pizza proof in 20 seconds.\n\nFull lesson with the proof and 3 practice problems: {full_video_url}\n\n#math #amc10 #mathformula",
   "tags": ["AMC 10", "Math Formula", "MathTok", "Math Tips"], "posts": []}}
```
Poster: from `Thumb`. Render: `.claude/skills/math-explainer/scripts/render.sh 2026-11-11-sectors-segments <sec>`.

## Short (`short/narration.json`, `short/Short.tsx`)
Chip "AMC 10 · Core Formula" (no challenge number). Vertical, use the full width above y≈900.
- **hook** L1: Figure 2's sector (θ = 100°) big at frame 0, no fade; title "How big is a slice of a circle?" (mirrors the speech, ≥ 80 px, 2 lines OK) and the formula teaser
  `\dfrac{\theta}{360}\ ?` big next to the sector.
- **proof** (reuses Figure 3 + Figure 4 L1, re-laid out big): L1 the pizza, six cuts, one slice spins onto the next,
  chips "60°" and "1/6". L2 the slice becomes a general θ wedge, row `\dfrac{\theta}{360}` big. L3 ("that fraction") rows
  `\text{area}=\dfrac{\theta}{360}\cdot\pi r^2` then `\text{arc}=\dfrac{\theta}{360}\cdot2\pi r` (sector, then arc
  glows). L4 the triangle slides out (pure translation, as in proof2 L1), magenta segment left, row
  `\text{segment}=\text{sector}-\text{triangle}`. Something changes every 2–3 s; `SFX.click` on the slice spin and the slide.
- **use** (Figure 5): L1 chord "12", angle "60°", triangle tints blue, radii → "12". L2 rows `\dfrac56\cdot24\pi`,
  answer chip `20\pi` pops ON "twenty pi" (riser 31 frames before, chime + confetti at end of line), major arc glows.
- **reveal** L1 "Save this for the AMC 10!…" with `<CtaPill start={at(scene, 0)} />`. Last frame: Figure 2's sector,
  same place and size as frame 0 (clean loop).
Numbers in the short (6, 60°, 1/6, 360, 12, 5/6, 24π, 20π) all come from the long video (verify.py "Short" block).

## The visuals not to improvise
1. Figure 3 (pizza): the slice spin onto the next slice, then 360 one-degree spokes with a 60-spoke wedge → "θ slices".
2. Figure 7 (three semicircles): each semicircle on its own side's diameter, bulging INTO the triangle, passing through
   the two other midpoints; region = middle triangle + three caps. Check the drawn region against verify.py's shape.
