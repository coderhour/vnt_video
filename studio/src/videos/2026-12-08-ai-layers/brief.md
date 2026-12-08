# Builder brief: 2026-12-08-ai-layers ("The Math Inside AI" ep 10, "Why AI Needs Layers")

Read `.claude/skills/math-ai/SKILL.md` (series rules), then follow `.claude/skills/math-explainer/SKILL.md` steps 4–7
(voice + voice checks + name check, scenes, stills, render). `narration.json` + `verify.py` are the contract: no maths
or meaning changes; reword only lines TTS mishears, and list each rewording. The `last-answer` (ep 9's filter challenge)
and `challenge` scenes are written by `.claude/skills/math-formula/scripts/challenges.py`: don't edit them by hand
(rendered with `lib/Challenge.tsx`; copy how `2026-12-08-ai-edges/Composition.tsx` draws them). After TTS, run
`python3 .claude/skills/math-formula/scripts/challenges.py --tts 2026-12-08-ai-layers` once to refresh the meta.json
chapter list. Packaging (titles, thumbnails, pick): `videos/2026-12-08-ai-layers/packaging.md`.

## Data (copy from verify.py, never retype differently)
- Grid: across (x) 0–4 to the right, up (y) 0–4 upward (screen y is flipped: draw y = 4 at the top). Integer grid lines
  faint, tick numbers 0–4 on both axes at ≥ 40 px, axis labels "across" and "up".
- Dots: BLUE (1, 1), (3, 3); RED (1, 3), (3, 1). Dot fill red `#ff6b6b`, blue `#4da3ff`, ≥ 56 px wide, soft glow. The
  ✗ / ✓ badges use the Vantee error `#ef4343` / success `#21c45d`: badges, never dots.
- Decider 1: score = across + up (weights 1 and 1), yes (1) if ≥ 3, else no (0). Its line: across + up = 3, through
  (0, 3) and (3, 0). Yes side = upper right of it.
- Decider 2: same score, yes if ≥ 5. Line across + up = 5, through (1, 4) and (4, 1).
- Scores: (1, 1) → 2, (1, 3) → 4, (3, 1) → 4, (3, 3) → 6. D1: (1, 1) no; (1, 3), (3, 1), (3, 3) yes.
  D2: only (3, 3) yes.
- Final decider (layer 2): inputs D1, D2 (1/0), weights 1 and −1, red if score ≥ 1, else blue. Red region = the stripe
  3 ≤ across + up < 5.
- Try-it 1: (2, 2) → sum 4 → D1 1, D2 0 → 1 − 0 = 1 → red. Try-it 2: (4, 2) → sum 6 → 1, 1 → 1 − 1 = 0 → blue
  (slip: 1 + 1 = 2, red).
- Triangle (shapes): deciders across ≥ 1, up ≥ 1, across + up ≤ 4; final says yes only if all three say yes (sum ≥ 3).
  Corners (1, 1), (3, 1), (1, 3).
- Scale: [RESNET] He, Zhang, Ren, Sun 2015, arXiv 1512.03385 abstract: "residual nets with a depth of up to 152 layers";
  "We also present analysis on CIFAR-10 with 100 and 1000 layers." (ep 1 already named ResNet as the image AI.)
  Credit line small on screen: "ResNet (He et al., 2015)".

## Look
- **Two worlds**: the AI's view (the dot grid, regions, network diagrams) on the dark `AIPanel` (`lib/AIView.tsx`),
  glowing like ep 2's word map; teaching cards (pause cards, the score sums, math-used, summary text) on the light
  Vantee background. Quick crossfades between worlds. One panel layout reused all episode: the grid panel ≈ 640 px
  square at the left or centre, a light side card (≈ 760 px) for the sums when there are sums.
- Region shading: a decider's yes side tinted soft green (≈ 20 % alpha), its line glowing green; the final red region
  (stripe) tinted soft red, outside tinted soft blue, only from `check` onward.
- Every number said is on screen at that moment; ≥ 48 px. Captions bottom: keep the stage above y ≈ 860.
- Coordinates on screen as "(1, 3)" with a small "across, up" hint the first time.
- One strong motion beat: the `scale` zoom-out (the tiny 2-layer network multiplying into a tall stack of layers).
  The intro's stripe reveal is the second-strongest (thumbnail a in motion).

## Images (gen_image, before building)
- `studio/public/2026-12-08-ai-layers/pencil.png`: `python3 tools/gen_image.py` with the prompt in `packaging.md`
  ("A realistic photo of a single sharpened yellow wooden pencil … very dark navy background …"). Cut it out
  (the background is dark navy, matching the panel; a soft mask is enough). Used in `intro` and thumb b. The pencil is
  small and never covers a dot.

## Scene by scene (line numbers 0-based within the scene)
- **intro** (dark, chapter "The one-line puzzle"): frame 0 = thumbnail a's panel WITHOUT lines: the 4 glowing dots on
  the grid, big and centred. L0 hold, slight push-in. L1: the pencil draws three tries one after the other, in step with
  "Try this line. Nope. This one? Nope. Every line fails!": across = 2 (vertical), up = 2 (horizontal), then
  across + up = 3; each red line gets a red ✗ and fades to 30 %. L2 "But two lines can": the two green lines
  (across + up = 3 and = 5) sweep in, the stripe between them lights up, the red dots pulse inside, ✓ badge (done by
  ≈ 0:09). Then a small label "layers" fades in at the end of the line.
- **hello**: name line; L1 a tiny network icon (2 circles → 1 circle) + a pencil icon: "by hand".
- **recall** (chapter "One decider, one line"): ep 9's last picture idea: a small stack of 3 glowing filter tiles
  (3×3, as ep 9) labelled "layer 1, 2, 3"; then "?" over "why?".
- **decider** (light card + dark panel): L0 ep 4's decider recap: a circle "decider" with "multiply → add → big
  enough?" (three chips). L1 the grid panel slides in with the 4 dots; the inputs become "across" and "up" arrows into
  the decider. L2 point at (1, 3): a dashed path 1 right, then 3 up, label "(1, 3) = 1 across, 3 up". L3 weights on
  the arrows: "× 1", "× 1"; score = "across + up". L4 rule chip: "≥ 3 → yes (1)", "< 3 → no (0)".
- **score-dots**: one dot at a time, its sum on the side card: L0 blue (1, 1): "1 + 1 = 2 < 3 → no" (dot gets a
  small grey "no" tag). L1 red (1, 3): "1 + 3 = 4 ≥ 3 → yes". L2 red (3, 1): "3 + 1 = 4 → yes". L3 blue (3, 3):
  "3 + 3 = 6 → yes". L4 the whole panel fills, spot by spot (a quick diagonal wipe), green = yes, dark = no. L5 the
  border glows: the line across + up = 3, label "one straight line". L6 ring (1, 1) alone on the no side; ring the other
  blue (3, 3) with the reds on the yes side, red ✗. L7 the line slides (other targets) and tilts (other weights), each time
  still one straight line, its yes side re-tinting, then returns to across + up = 3. No numbers on it here (none are
  said): just the words "weights" and "target" as two chips that wiggle while it moves.
- **why-not** (chapter "Can any line do it?"): L0 clear the panel back to 4 dots. L1 draw the straight path (dashed,
  blue) from (1, 1) to (3, 3). L2 mark the middle point (2, 2) with a white ring + label "(2, 2)". L3 a test line
  crossing the blue path once (a red line through the path), a small "1 crossing" tag; animate it rotating: it never
  crosses twice. L4 both blue dots on one side → the whole blue path tinted on that side. L5 (2, 2) gets a blue ring:
  "blue side". L6 draw the red path (1, 3)–(3, 1): it also passes (2, 2). L7 (2, 2) gets a red ring too; "both sides?"
  big amber "Impossible!". L8 card: "No single line works. One decider can't do it." Keep the 4 dots visible throughout.
- **two** (chapter "Two deciders"): L0 Decider 1's line (= 3) reappears, label "Decider 1: across + up ≥ 3". L1 a second
  decider chip "Decider 2: across + up ≥ 5". L2 its line appears up and to the right (through (1, 4) and (4, 1)). L3
  only (3, 3) on its yes side: ring it, "6 ≥ 5". L4 both lines glow, the stripe between them lights up (soft green band),
  label "stripe". L5 the two reds pulse inside; the blues get labels "below" / "above" (one on each side).
- **layer2**: a network diagram builds on the light side card (the grid stays on the left, smaller): L0 a third circle
  "Final decider" on the right. L1 the "across" / "up" arrows into it are crossed out (grey ✗). L2 arrows from
  Decider 1 and Decider 2 into it, each carrying "1 = yes / 0 = no". L3 weights on those arrows: "× 1" and "× (−1)".
  L4 a small rain-cloud icon (ep 4 recall) next to "× (−1)" + a down arrow "pulls down". L5 the rule chip:
  "≥ 1 → red", "< 1 → blue".
- **check**: run each dot through the diagram, values travelling along the arrows. L0 (1, 3): "1 + 3 = 4", "4 ≥ 3 → 1"
  into the D1 arrow. L1 "4 < 5 → 0" into the D2 arrow. L2 the final: "1 × 1 + 0 × (−1) = 1" → "≥ 1 → red", the dot
  pulses red. L3 (3, 1): "3 + 1 = 4" → same → red. L4 (3, 3): "1 − 1 = 0" → blue. L5 (1, 1): "0 + 0 = 0" → blue.
  L6 the grid colours fully: the stripe red, outside blue, the 4 dots each with a ✓; "2 lines + 1 decider".
- **name** (chapter "It's called a neural network"): L0 the diagram tidied into the classic network picture: 2 inputs →
  2 circles → 1 circle; title "neural network". L1 brackets: "layer 1" around D1 and D2, "layer 2" around the final.
  L2 arrows flash left → right, layer to layer. L3 under layer 1 tiny icons of the two lines; under layer 2 the stripe.
- **try1** (pause, chapter "Your turn"): the grid with the two lines and the 4 dots (stripe NOT coloured: don't give
  it away by colour), a new white dot at (2, 2) with "?" and label "(2, 2)". Pause card: "Red or blue?",
  `<Countdown seconds={5}>`.
- **try1-answer**: L0 "2 + 2 = 4", "4 ≥ 3 → 1". L1 "4 < 5 → 0". L2 "1 − 0 = 1 ≥ 1 → red", the dot turns red. L3 the
  stripe tints red around it.
- **try2** (pause): new white dot at (4, 2) with "?", label "(4, 2)". Card: "Final score? Color?", countdown 5.
- **try2-answer**: L0 "4 + 2 = 6", "6 ≥ 3 → 1", "6 ≥ 5 → 1". L1 "1 − 1 = 0 < 1 → blue", dot turns blue. L2 trap card
  (red): "1 + 1 = 2 → red ✗  (minus sign lost)".
- **shapes** (chapter "More lines, more shapes"): L0 a fresh panel, three deciders' lines appear one by one: across = 1,
  up = 1, across + up = 4 (labels "across ≥ 1", "up ≥ 1", "across + up ≤ 4"). L1 the triangle (1, 1), (3, 1), (1, 3)
  fills green, chip "all 3 say yes (sum ≥ 3)". L2 many short lines (e.g. 12, tangent to a circle around (2, 2), radius
  1.5) close in to a round shape. L3 small shapes merge into a bigger shape (two triangles → a diamond, a few circles → a
  cloud-like blob). L4 ep 9 recall strip: "edges → shapes → parts" (three small glowing icons: a line, a triangle, a
  cat ear). Label "roughly".
- **scale** (chapter "From two layers to a thousand"; THE strong motion beat): L0 our network small in the centre,
  counter "2 layers · 3 deciders". L1 zoom out: columns of circles multiply to the right, a counter racing to "152
  layers", credit "ResNet (He et al., 2015)" + "2015". L2 keep zooming until the stack is a glowing band, counter "≈ 1,000
  layers", tag "smaller set of pictures". L3 each column briefly shows a 3×3 filter tile ("× and +"). L4 a hand-drawn
  line on the grid gets a ✗ over a pencil icon: "learned from examples". L5 a yes/no switch morphs into a smooth dial
  showing a number (e.g. "0.8"). L6 ep 6's valley with a ball rolling down a few steps.
- **limit** (chapter "Where it breaks"): L0 a tricky pattern (swirl of red/blue dots) with many lines. L1 counters
  "more layers → more numbers → more examples" (three chips, arrows). L2 a big network with a "why?" bubble. L3 a
  magnifying glass over one corner of it.
- **math-used** (light, chapter "The math you used"): chips one per phrase: "Coordinates (across, up)", "Adding",
  "Comparing ≥ 3", "Lines & regions", "Negative weight −1"; footer "Grade 5–7 math" + the Vantee.ai logo (`BrandMark`).
  L3 chips gather into one row.
- **last-answer / challenge**: rendered from their `data` as in the formula videos (inserted by challenges.py).
- **summary** (chapter "The big idea"): thumbnail a's panel (dots, two glowing lines, red stripe) + text "One decider:
  one line. Layers: shapes." L1: `SignOff` text "Keep stacking!" with a small "Next: 20 questions" chip.

## Thumbnails (`Thumb`, prop `v`, default `"a"`)
See `packaging.md` § Thumbnail variants: a = failed line (dim, ✗) + the two glowing lines and red stripe (✓), hook
"1 Line / ISN'T / Enough"; b = puzzle only with the pencil and three failed lines, same hook; c = a's visual, hook
"Split / THEM?". Render each with
`VNT_ONLY=2026-12-08-ai-layers npx remotion still src/index.ts 2026-12-08-ai-layers-thumb ../videos/2026-12-08-ai-layers/thumb-<v>.jpg --props='{"v":"<v>"}' --image-format=jpeg < /dev/null`
from `studio/`, then the feed test and blind check (SKILL.md § Packaging first, steps 4–5).

## zh twin (`2026-12-08-ai-layers-zh`)
Narration already written (same scene ids and line counts). On screen: "across / up" → "横 / 竖", coordinates stay
"(1, 3)" with the hint "横1、竖3" the first time; "Decider 1/2" → "判断器1/2", "Final decider" → "最后的判断器",
"yes / no" → "是 / 不是", "layer" → "层", "neural network" → "神经网络", "stripe" → "带子", "Impossible!" → "不可能！".
Thumb hooks: a/b "一条线 / 不够", c "分得开 / 吗？". Series label `AI里的数学`.

## Checks before the full render
`node studio/stills.mjs 2026-12-08-ai-layers --out <scratchpad>/2026-12-08-ai-layers --lines --sheets < /dev/null` and look at
every sheet: every said number on screen, nothing over the captions, dots exactly on their grid points, lines through
the stated points, y drawn upward, the try-it answers (red / blue / 0) never shown before their answer scenes, the
challenge answer never shown. Then `.claude/skills/math-explainer/scripts/render.sh 2026-12-08-ai-layers <poster_seconds>`.
