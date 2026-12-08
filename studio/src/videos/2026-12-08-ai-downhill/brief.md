# Builder brief: 2026-12-08-ai-downhill ("The Math Inside AI" ep 6, gradient descent)

Read `.claude/skills/math-ai/SKILL.md` (series rules), then follow `.claude/skills/math-explainer/SKILL.md` steps 4–7
(voice + voice checks + name check, scenes, stills, render). `narration.json` + `verify.py` are the contract: no maths
or meaning changes; reword only lines TTS mishears, and list each rewording. Run
`python3 .claude/skills/math-formula/scripts/challenges.py 2026-12-08-ai-downhill` first (it inserts `last-answer`
(ep 5's challenge) + `challenge` before `summary`; the challenge data is `videos/2026-12-08-ai-downhill/challenge.json`,
merged into `.claude/skills/math-ai/challenges*.json` by the orchestrator). Render both with `lib/Challenge.tsx` as in
ep 5's `Composition.tsx`. After TTS, run `challenges.py --tts 2026-12-08-ai-downhill` once to refresh the meta.json
chapter list. Reuse ep 5's structure (`studio/src/videos/2026-12-07-ai-best-line/Composition.tsx`): `AIPanel`,
`AIThumbFrame`, `AI` colours, `Glow` from `lib/AIView.tsx`; `SignOff`, `BrandMark` from `lib/Brand.tsx`.

Voice note: the letter "w" is said "double-u" ("w equals four"). If TTS says it oddly, keep "w" on screen and in the
caption, and put a spoken form in `captions` (spoken → shown) rather than changing the screen.

## Data (copy from verify.py, never retype differently)
- Plant: `DATA = [(1, 3), (2, 6)]` (day, height cm). Rule: guess = w × day. Score E(w) = sum of squared errors.
- w = 0: guesses 0, 0; errors 3, 6; squares 9, 36; total 45. w = 1: guesses 1, 2; errors 2, 4; squares 4, 16; total 20.
  w = 4 (try-it 1): guesses 4, 8; errors 1, 2; squares 1, 4; total 5. w = 3: guesses 3, 6; errors 0, 0; total 0.
- Valley `VALLEY` w = 0..8: 45, 20, 5, 0, 5, 20, 45, 80, 125 (= 5 × (w − 3)²: draw the smooth curve with that formula).
  The dial goes from 0 to 8; it can't go below 0.
- Slopes (change for one step right): 0→1: −25, 1→2: −15, 2→3: −5, 3→4: +5.
- The blindfold rule: peek one step each way (inside the dial); if a side is lower than where you stand, step there;
  if neither is lower, stop. Walk, steps of 1 from 0: 0 → 1 → 2 → 3, stop (2 and 4 both 5). Steps of 4 from 0 (try-it 2):
  0 → 4 (5 < 45), then 0 has 45 and 8 has 125: stop at 4, error 5. Steps of 0.1 from 0: reaches 3 after 30 steps.
- Two-dip valley (limit, made up, w = 0..6): `TWO = [16, 9, 7, 10, 4, 1, 5]`; the walk from 0 stops at w = 2 (error 7:
  left 9, right 10); the deeper dip is w = 5, error 1.
- GPT-3 (Brown et al. 2020): 175 billion adjustable numbers (parameters), step-size setting (learning rate) 0.00006
  (= 0.6 × 10⁻⁴), trained on about 300 billion tokens ("small pieces of text").

## Look
- **Two worlds**: the AI's view (the error valley chart, dots, ball, steps, fog) on the dark `AIPanel`, glowing; teaching
  cards (data card, score table, pause cards, the rule card, math-used, challenge, summary text) on the light Vantee
  background.
- **The valley chart** (one component, reused everywhere): x = w from 0 to 8 (ticks every 1, label "w"), y = error 0 to
  50 (ticks every 10, label "error"), ≈ 1000×600 px. Values above 50 (80 at w = 7, 125 at w = 8) are drawn as a dot
  pinned at the top edge with an up-arrow and its number ("80 ↑", "125 ↑"). Tried spots = green glowing dots with their
  error number above (≥ 44 px). Untried spots are hidden under a **fog** (a dark, softly noisy band covering the curve
  area): the blindfold. Each peek clears a small window in the fog around one x (dot + number), so the kid sees the AI
  only knows where it has looked. The ball = a glowing amber circle (≈ 36 px) sitting on the tried dot where the AI
  stands; a step = the ball hopping (an arc) to the next dot, never sliding through in-between spots (steps are discrete).
  Peeks = a dashed short arrow from the ball to the peeked x, and a small "peek" eye icon.
- A small **rule card** (light, top-right corner or under the chart) once the rule is said: "1. Peek one step each way
  2. Lower? Step there. 3. Neither lower? Stop." Keep it on screen in walk, try1, try1-answer, try2, try2-answer, and
  (re-shown) in limit.
- Every number said is on screen at that moment; no answer on screen before its answer scene. Captions bottom; keep
  stage above y ≈ 860.
- **One strong motion beat**: `reveal` L0–L1: the fog lifts left to right in one sweep and the full glowing valley curve
  draws itself through all nine values, the 4 tried dots pulsing as the curve passes them. Second (small): `scale` L1, the
  one dial multiplying into a wall of tiny dials, each with its own little arrow turning.

## gen_image stills (in `studio/public/2026-12-08-ai-downhill/`; exact prompts in `videos/2026-12-08-ai-downhill/packaging.md`)
- `hiker.jpg` (1:1): thumbnail. `hiker-wide.jpg` (16:9, `hiker.jpg` as reference): intro + summary.
- Check: the blindfold is a soft scarf over the eyes only, the hiker is calm and smiling, the slope is gentle grass
  (re-run otherwise). No "AI-generated" label on screen: the description footer declares it.

## Thumb (`Thumb`, prop `v`, default **b**; details in packaging.md)
- **b** (default): `hiker.jpg` left 60 %, scan line, the hill's line continuing as the glowing valley curve on the dark
  right side, a ball with 2 amber hop arrows going down; hook "Can't SEE the Bottom?" ("SEE" amber), `chip={false}`.
- **a**: photo left → arrow → chart right with dots 45, 20, 5, 0 (numbers ≥ 64 px) and hop arrows; hook "Feel the SLOPE".
- **c**: chart only, the two-dip valley, ball stuck in the small dip with a red "?"; hook "STUCK in a Dip?".
Never a "6" (the challenge answer) on any thumbnail.

## Scene by scene (line numbers 0-based within the scene)
- **intro** (dark): frame 0 = `hiker-wide.jpg` full frame, hiker in the left third. L0: slow push-in on the hiker.
  L1 "feel which way the ground slopes down": a soft glow under the forward foot and a small white arrow pointing
  down the slope; at "take a small step" the arrow hops once. L2 "that's the trick most AIs use": a green scan line sweeps
  left→right over the dark right half and leaves the glowing valley curve (5 × (w − 3)², no axes numbers yet), a ball
  appears high on the left and takes two hops down (thumb b in motion). Done by ≈ 0:10. No numbers in this scene.
- **hello**: name line; then L1 two small icons: a ball hopping down a curve (hand-walk) and a short vs. long step arrow.
- **recall**: L0 ep 5's loop card "measure → nudge → keep what helps" (green arrows, as in ep 5's `learn`). L1 two
  question chips appear over the "nudge" arrow: "which way? ←→" and "how far? ↔".
- **setup** (light): L0 a simple drawn bean pot (or a small crop of ep 5's `bean.jpg` if reused; flat SVG is fine) with a
  data card: "Day 1: 3 cm", "Day 2: 6 cm", each row appearing as said. L1 rule card "guess = w × day". L2 under it
  "w = weight" with a tiny ep-4 decider icon (inputs × weights). L3 the "w" turns into a dial knob labelled "w", marks 0…8,
  and a target chip "smallest error".
- **score** (light): a score table: columns Day | Real | Guess | Error | Squared. L0 header "score = square each error,
  then add". L1 dial at 0; "0 × 1 = 0", "0 × 2 = 0" fill the Guess column, a tiny cartoon plant guess of 0 vs. real height
  ("way too short"). L2 Error 3, 6; Squared 9, 36. L3 "9 + 36 = 45", total cell "45" boxed.
- **valley** (dark chart): L0 axes draw: "w" across, "error" up. L1 a green dot at (0, 45) with "45". L2 a faint ghost of
  the whole valley curve shows for ≈ 1 s (dashed, very dim), a flag at its bottom (no number shown), then L3 the fog rolls
  over everything except the dot at w = 0, and a blindfold icon appears on the ball (placed at w = 0). L4 a small card:
  "our toy: 1 dial" vs. "big AIs: billions of dials" (a wall of tiny dial icons).
- **walk** (dark chart + light rule card): L0 rule card line 1 "Peek one step each way". L1 rule card lines 2–3. L2 the
  ball at w = 0; a red "✗" at the left edge ("dial stops at 0"); a dashed peek arrow to w = 1. L3 fog clears at w = 1:
  a small side table "w = 1: 1 × 1 = 1, 1 × 2 = 2". L4 "errors 2, 4 → 4 + 16 = 20", dot at (1, 20) with "20". L5
  "20 < 45 ✓", the ball hops 0 → 1. L6 peek arrows both ways: left shows "45" (already known, dot stays), fog clears at
  w = 2: "5"; "5 < 20 ✓", ball hops to 2. L7 peek right: fog clears at w = 3: "0"; ball hops to 3.
- **try1** (pause, light card with the chart thumbnail on the side): "At w = 3. Peek right: error at w = 4?" with the data
  card "Day 1: 3 cm, Day 2: 6 cm", "guess = w × day", "square each error, then add", `<Countdown seconds={5}>`. The fog
  still covers w = 4. Don't show 5 yet.
- **try1-answer**: L0 "4 × 1 = 4", "4 × 2 = 8" (table rows). L1 Real 3, 6; Error 1, 2. L2 Squared 1, 4; "1 + 4 = 5";
  fog clears at w = 4: dot "5". L3 an amber "uphill ↑" tag on the 3→4 peek; then the left peek: fog clears at w = 2's
  dot (already "5"), highlight it. L4 both peek arrows get "✗"; the ball stays at 3, a flag "bottom" + "0". L5 "3 × 1 = 3 ✓",
  "3 × 2 = 6 ✓" beside the data card: "perfect fit". L6 a small inset: a messy-data valley whose bottom floats above the
  floor (a dashed gap labelled "above 0"), no numbers.
- **slope** (dark chart, the 4 tried dots + w = 4): L0 four little step brackets between neighbouring dots. L1 bracket
  0→1 labelled "45 → 20: −25" with a down arrow. L2 "20 → 5: −15", "5 → 0: −5", each a down arrow, arrows getting
  visibly shorter. L3 the three negative labels glow green, word "downhill". L4 bracket 3→4 "0 → 5: +5", up arrow in amber,
  word "uphill". L5 the word card "slope = change for one step"; the arrows' lengths compared: "steep … gentle". L6 title
  card on light: "gradient descent" with "gradient = slope", "descent = going down" under it.
- **reveal** (dark, the strong motion beat): L0 the blindfold icon flies off, the fog lifts left→right in one sweep. L1
  the curve draws through every dot; the numbers 45, 20, 5, 0, 5, 20, 45 pop in order with the voice. L2 the curve climbs
  off the top at 7 and 8: pinned "80 ↑" and "125 ↑". L3 the 4 tried dots pulse once ("found without seeing"). L4 a step
  ruler under the x-axis: "step = 1", then "step = 4?" with a long hop arc.
- **try2** (pause): the full valley (the numbers 0–8 visible: 45, 20, 5, 0, 5, 20, 45, 80, 125), ball at w = 0, chip
  "step = 4", the rule card, "Where does it stop?", `<Countdown seconds={5}>`. No hop drawn yet.
- **try2-answer**: L0 long peek arrow 0 → 4, "5 < 45 ✓", the ball makes one big hop to 4. L1 peek arrows from 4 to 0
  ("45") and to 8 ("125 ↑"). L2 both "✗", ball stays at 4, label "stops at 4, error 5". L3 a ghost hop arc from 4 over the
  bottom (3) highlighted, the bottom flag at 3 with "missed!".
- **tiny**: L0 zoom the chart in on w = 0…3, a step chip "step = 0.1". L1 the ball takes many tiny hops (ticks "0", "0.1",
  "0.2" labelled, then a counter climbing 1 … 30 as it hops to 3, quick). L2 three cards side by side: "too big: jumps
  over", "too small: crawls", the middle "just right" with the step-1 hop. L3 a small chart: step size shrinking over
  time (a staircase of hop arcs getting smaller), caption-like label "steps often shrink as training goes on" (no numbers).
- **scale** (dark): L0 the dial icon from setup. L1 the dial multiplies into a wall of tiny dials, each turning by its own
  little amount (different arrow lengths): "billions of dials", all moving at once. L2 the peek eye icon gets a "✗",
  replaced by a small formula-ish chip "calculus" with "slope = …" (no real formula needed). L3 a plain rounded box "AI
  (2020)" with "175,000,000,000 adjustable numbers"; small credit "GPT-3 · Brown et al., 2020". L4 "step-size setting:
  0.00006" with a microscopic hop arc. L5 the hop arc repeats many times along a long path ("a huge number of steps"; no number: the 300-billion-tokens fact is ep 7's).
- **limit** (dark chart, the two-dip valley, w 0..6, y 0..20): L0 the curve through 16, 9, 7, 10, 4, 1, 5 (smooth, two
  dips), under the fog except the start; rule card re-shown. L1 the ball at 0 ("16"), hops to 1 ("9"), to 2 ("7"); then
  peeks: left "9", right "10", both "✗", "stop". L2 the fog lifts: the deeper dip at w = 5 glows with "1". L3 the ball in
  the small dip with a red "?" and a label "stuck in the small dip". L4 a small card "tricks help · still studied" (a
  wrench icon + a magnifier icon).
- **math-used** (light): chips appear per phrase: "Multiplying & squaring: 3² + 6² = 45", "Negative numbers: 20 − 45 = −25",
  "Comparing: 5 < 20", "Step sizes: 1, 4, 0.1"; footer "Grade 5–7 math" + `BrandMark`. L3: chips gather into one row.
- **last-answer / challenge**: rendered from their `data` (inserted by challenges.py).
- **summary**: thumbnail-b style split (`hiker-wide.jpg` half, the glowing valley with the ball at the bottom half), text
  "AI gets better by finding the slope and stepping downhill." L1: `SignOff` text "Eyes open on real hills!" with a small
  "Next: how a chatbot picks its next word" chip.

## Checks before the full render
`node studio/stills.mjs 2026-12-08-ai-downhill --out <scratchpad>/2026-12-08-ai-downhill --lines --sheets < /dev/null` and look at
every sheet: every said number on screen, the ball only ever on a tried dot, fog covering every untried spot until
`reveal`, nothing over captions, answers (try1: 5, try2: stops at 4, challenge: 6) never shown early. Then
`.claude/skills/math-explainer/scripts/render.sh 2026-12-08-ai-downhill <poster_seconds>`.

## Sources (real-world facts)
- [GPT3] Brown et al. 2020, "Language Models are Few-Shot Learners", arXiv:2005.14165 v4 (fetched by the main session,
  2026-12-08): §1 "a 175 billion parameter autoregressive language model" → "about one hundred seventy-five billion
  adjustable numbers"; Table 2.1 row GPT-3 175B, learning rate 0.6 × 10⁻⁴ → "step-size setting 0.00006" (a setting that
  scales the steps; the paper trains with Adam, which adjusts each number's step, so we never say every step was that
  long); Table 2.1 caption "All models were trained for a total of 300 billion tokens" → "about three hundred billion
  small pieces of text".
- "most AIs use [this trick] to learn" / "billions of dials, each nudged by its own slope, all at the same time" / "they work
  out each slope with calculus": general method facts of neural-network training (gradient descent with gradients computed
  by backpropagation); no number claimed.
- "the steps often shrink as training goes on": learning-rate schedules that decay over training are common practice;
  hedged "often", no number.
- "This can happen in real training … scientists still study it": getting stuck in a poor dip is a known risk; hedged
  ("can"), no claim that it always or never matters.

## zh twin (`2026-12-08-ai-downhill-zh`)
`narration.json` is written (same scene ids and line counts). Terms on screen: 误差, 平方, 权重w, 旋钮, 山谷, 谷底,
坡度, 上坡 / 下坡, 步子大小, 梯度下降 (梯度 = 坡度, 下降 = 往下走), 小判断器 (ep 4's name), rule card "① 往两边各探一步
② 更低？走过去 ③ 都不低？停下". Thumb hooks: b "看不见谷底？", a "摸一摸坡度", c "卡在小坑里？". SignOff text
"真的山路要睁眼走！". Series label `AI里的数学`. Images: same `hiker*.jpg` (copy or link into `studio/public/<slug>-zh/`).
