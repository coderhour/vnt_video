# Builder brief: 2026-12-08-ai-creativity-dial ("The Math Inside AI" ep 8)

Read `.claude/skills/math-ai/SKILL.md` (series rules), then follow `.claude/skills/math-explainer/SKILL.md` steps 4–7
(voice + voice checks + name check, scenes, stills, render). `narration.json` + `verify.py` are the contract: no maths
or meaning changes; reword only lines TTS mishears, and list each rewording. Run
`python3 .claude/skills/math-formula/scripts/challenges.py 2026-12-08-ai-creativity-dial` first (it inserts `last-answer`
(ep 7's challenge) + `challenge` before `summary`; this episode's challenge data is `videos/<slug>/challenge.json`, merged
into `.claude/skills/math-ai/challenges*.json` by the orchestrator). Render both with `lib/Challenge.tsx` as in ep 1's
`Composition.tsx`. After TTS, run `challenges.py --tts 2026-12-08-ai-creativity-dial` once to refresh the meta.json
chapter list. Reuse ep 1's structure (`studio/src/videos/2026-12-07-ai-pixels/Composition.tsx`): `AIPanel`,
`AIThumbFrame`, `AI` colours, `Glow` from `lib/AIView.tsx`; `SignOff`, `BrandMark` from `lib/Brand.tsx`.

## Data (copy from verify.py, never retype differently)
- Story start "Once upon a time, there was a…" → next word chances (dial 1): **dragon 1/2, cat 1/3, toaster 1/6**
  (in sixths 3 + 2 + 1 = 6). Always in this order, always these colours: dragon = `AI` green, cat = blue, toaster = amber.
- Spinner slices: dragon 180°, cat 120°, toaster 60° (of 360°). Expected out of 60 spins: 30 / 20 / 10.
- Simulated run (`RUN` in verify.py, 60 chars, D = dragon, C = cat, T = toaster):
  `DCDTDCDDCCTTCCDCCDDDDTTDCDDCCCDDDCCDTCCDCDDDDTDDDDDDCTDDTCDD` → totals **32 dragons, 19 cats, 9 toasters**.
  The first three spins (D, C, D) are the ones narrated in `spinner` L4: use the same sequence, don't randomise in TSX.
- Try-it 1 "For lunch, I'll have…": pizza 2/5, noodles 1/2, salad 1/10 (in tenths 4, 5, 1) → dial 0 picks **noodles**.
- Dial 1/2 ("cool"): parts 3, 2, 1 → squares 9, 4, 1 → 14 parts → **dragon 9/14, cat 4/14, toaster 1/14**
  (≈ 64 %, 29 %, 7 %). Compare: dial 1 dragon 1/2 = 7/14.
- Dial 2 ("hot", square roots): **≈ 42 %, 34 %, 24 %**. Dial 1 in percent: 50 %, 33 %, 17 %.
- Dial 10: **≈ 35 %, 34 %, 31 %** (all near 1/3). Dial 0: dragon 100 %, others 0.
- The exact rule for any dial T (use it for the continuous slice animation in `hot`): share_w ∝ p_w^(1/T), re-shared to
  add up to 1. verify.py checks that the top share only falls and the toaster share only rises as T goes up, so a smooth
  sweep never shows a wrong state. Only the labelled stops (0, 1/2, 1, 2, 10) carry numbers.

## Look
- **Two worlds**: the AI's view (chance bars, the spinner, the dial's effect) on the dark `AIPanel`, glowing; teaching
  cards (fraction comparisons, the parts table, pause cards, math-used, challenge, summary text) on the light Vantee
  background. The chat app in `intro` is a plain generic chat window (white bubbles, grey header, no logo, no product
  name, no avatar of a real product).
- **The dial** (one component, reused everywhere): `knob.jpg` rotated around its centre, an arc of tick marks around it
  from −135° ("0", left) to +135° ("MAX", right) with labelled stops "0", "½", "1", "2", "10" (spaced for legibility, not
  to scale; say nothing about the spacing). The pointer at a stop = the image rotated so its pointer line points there.
  Glowing amber arc fill from 0 to the current stop.
- **The spinner** (one component): a circle ≈ 520 px, slices in the word colours with the flat icons (dragon, cat,
  toaster; ≥ 64 px) and the word under each icon; an arrow pivot in the centre. A spin = the arrow turns several fast
  turns and eases to the landing angle inside the right slice (never stop on a slice border).
- **Chance bars** (one component): three horizontal bars (icon + word, the bar, the value at ≥ 48 px), used in
  `chances` (fractions), `cool` (fourteenths), `hot` (percent). When the dial turns, spinner slices and bars morph together.
- Every said number on screen at that moment; answers hidden until the answer scene. Captions bottom; keep stage above
  y ≈ 860. Fractions on screen as stacked TeX (`\tfrac`) at ≥ 56 px.
- **One strong motion beat**: `hot` L2–L5: the knob turns from 1 to 2 to 10 while the spinner's slices and the bars
  morph continuously (dragon's slice shrinks, toaster's grows) until the spinner looks almost even. Second-strongest:
  the intro knob turn + first spin.

## gen_image stills (in `studio/public/2026-12-08-ai-creativity-dial/`; exact prompt in `videos/<slug>/packaging.md`)
- `knob.jpg` (1:1): used by the thumbnail, intro, dial0, cool, hot, name, summary. Check: straight-on, perfectly round,
  pointer straight up, no text. Re-run if not.
- Icons are flat SVG (packaging.md), not generated.

## Thumb (`Thumb`, prop `v`, default **b**; details in packaging.md)
- **b** (default): knob photo left turned toward MAX with the amber tick arc → glowing spinner right, arrow on the
  TOASTER slice; hook "Dragon or TOASTER?" ("TOASTER" amber), `chip={false}`.
- **a**: two identical question bubbles, two different endings ("…dragon." / "…toaster!") with icons, small
  glowing spinner; hook "Same Story, 2 ENDINGS".
- **c**: spinner alone with 1/2, 1/3, 1/6 big, arrow mid-spin, small knob bottom-left; hook "AI Spins a WHEEL?".
Never show 2/3 (challenge answer), "noodles" or "20" big.

## Scene by scene (line numbers 0-based within the scene)
- **intro** (light chat window on the left 55 %, dark panel right): frame 0 = the chat window already showing the user
  bubble "Finish the story: Once upon a time, there was a…". L0: the reply types in "…dragon who loved to sing.",
  then the SAME user bubble again, and the second reply types "…toaster who wanted to fly!" (both visible, the two
  endings highlighted: dragon green, toaster amber). L1 at "a dial": `knob.jpg` slides in on the right and turns from 0
  toward MAX; as it turns the spinner fades up beside it, spins, and stops on the toaster slice. Done by ≈ 0:09. No numbers yet.
- **hello**: name line; L1 three small icons in a row: a fraction "½", the spinner, the knob.
- **recall**: L0 ep 7's idea as a small card: a short word row with tally marks → a fraction (draw "counts → chances",
  no specific ep 7 story). L1 a big "?" over three bars: "which one does it write?"
- **chances** (dark): L0 the story start as a big line "Once upon a time, there was a ___". L1 three empty chance bars
  appear under it with a chip "chances, like last time". L2 a faint cloud of many small word tiles behind the bars,
  fading to leave three: chip "real AI: a chance for every piece · here: 3". L3 the bars fill one per word as said:
  dragon ½, cat ⅓, toaster ⅙ (icons + values). L4 the toaster icon wobbles, "possible, not likely". L5 the three values
  turn into "3/6 + 2/6 + 1/6" (light card or under the bars). L6 "= 6/6 = 1" with a green check: "something always comes next".
- **dial0**: L0 card "Plan 1: always the biggest chance". L1 the dragon bar glows, "½ is the biggest" → the story line
  fills "…dragon". L2 three story lines stack, each "…dragon" (L2 "again", "again"). L3 the cat and toaster bars dim
  with a "never" stamp. L4 the knob appears, pointer at "0", label "dial 0 = always the top word".
- **try1** (pause, light card): "For lunch, I'll have…" + three chips: pizza $\tfrac25$, noodles $\tfrac12$, salad
  $\tfrac1{10}$ (pizza first, so the "2" sits in front); "Dial 0: which word?"; `<Countdown seconds={5}>`. No answer.
- **try1-answer**: L0 "$\tfrac25 = \tfrac4{10}$", "$\tfrac12 = \tfrac5{10}$" (and salad "$\tfrac1{10}$") as three
  tenths bars of 10 cells each, cells filling 4, 5, 1. L1 the noodles bar glows, "noodles, every time" (chime at end).
  L2 two fraction strips: a strip cut in 5 with 2 shaded vs a strip cut in 2 with 1 shaded; the "2" in 2/5 circled,
  label "fifths are smaller pieces".
- **spinner** (dark): L0 card "Plan 2: let chance decide" → an empty circle. L1 slices appear in turn as said
  (dragon half, cat third, toaster sixth) with icons. L2 a 360° arc sweeps around the circle, label "360°". L3 the
  slice angles appear on each slice as said: "180°", "120°", "60°". L4 three spins: dragon, cat, dragon (RUN[:3]); each
  result drops into a small story line "…dragon", "…cat", "…dragon". L5 the two endings from the intro flash
  beside the spinner: "same start, new answer".
- **try2** (pause): the spinner (slices, no angles needed) + "60 spins: about how many cats?" + `<Countdown seconds={5}>`.
- **try2-answer**: L0 "$\tfrac13 \times 60 = 20$" (60 dots in 3 rows of 20, one row lit in blue). L1 a three-column
  tally "≈ 30 | ≈ 20 | ≈ 10" under the icons. L2 the spinner spins fast 60 times (≈ 3 s, use RUN) with live counters
  ticking. L3 the final counts "32 · 19 · 9" next to "30 · 20 · 10" (each pair side by side, differences small).
  L4 a chip "more spins → shares usually closer to the slices" (no new numbers).
- **cool** (knob + spinner + bars, dark; the parts table on a light card): L0 the knob at "1", the spinner as before,
  label "dial 1 = the plain spinner". L1 the knob turns down to "½". L2 the rule card: "square each chance → make them
  add up to 1 again". L3 a table row "parts: 3 · 2 · 1" under the icons. L4 "3 × 3 = 9", "2 × 2 = 4", "1 × 1 = 1",
  each as said. L5 "9 + 4 + 1 = 14 parts". L6 the bars and spinner slices change to $\tfrac9{14}$, $\tfrac4{14}$,
  $\tfrac1{14}$ as said; "before: $\tfrac12 = \tfrac7{14}$" beside dragon with an up arrow. L7 toaster "$\tfrac16 \to
  \tfrac1{14}$", its slice visibly shrinks. L8 "3 : 1 → 9 : 1" with the dragon part growing as a bar.
- **hot** (dark, the strong beat): L0 the knob turns up from ½ back past 1 to "2"; rule chip "square roots (the
  opposite of squaring)". L1 a small "computer" chip does it (a plain box with a progress tick, no robot). L2–L3 bars
  in percent: dragon "50% → ≈ 42%", toaster "≈ 17% → ≈ 24%" (cat "33% → ≈ 34%" small, not said), slices morph with
  them. L4 a chip "closer together → odd words more often". L5 the knob turns to "10", bars "≈ 35% · 34% · 31%", the
  spinner almost three equal slices, chip "almost fair". The morph between stops follows the exact rule (Data).
- **name** (light card with the knob): L0 the word "temperature" appears on the dial's arc ("0 … low … high"). L1 two
  cards: "low: careful, predictable" (blue, knob near 0) vs "high: surprising, wild" (amber, knob near 10). L2 a tiny
  science icon: a box of dots jiggling slowly (cold) vs fast (hot). L3 small chip "every setting: its own rule". L4 a
  generic chat reply being written piece by piece, a tiny spinner flicking beside each new piece, a counter "spins:
  1, 2, 3 …" running past 100 ("hundreds of spins" said; show "100s"). L5 the 3 bars dissolve into a wall of tiny
  knobs/numbers: chip "billions of numbers → chances"; the dial stays the same. L6 a long bar list where the shortest
  bars are cut off with scissors: "many apps skip the least likely pieces".
- **real-use** (light): L0 "Which setting?" L1 a math / facts card with the knob low. L2 a story / jokes / ideas card
  with the knob high. L3 a generic app settings slider "temperature" (no product name), a hand icon moving it.
- **limit**: L0 dial at MAX, a story line with odd words in amber piling up ("…toaster spoon purple…", the words
  scrambled on purpose, struck through: "stops making sense"). L1 dial at 0: the same sentence repeated three times,
  greyed. L2 "likeliest ≠ true" chip. L3 a checklist icon "check important facts".
- **math-used** (light): chips as said: "Comparing fractions $\tfrac25 < \tfrac12$", "Slices of a circle: 120°",
  "About how many: $\tfrac13 \times 60 = 20$", "Squares: $3 \times 3 = 9$"; footer "Grade 5–7 math" + `BrandMark`. L3
  chips gather into one row.
- **challenge** (and `last-answer`): rendered from their `data` as in the formula videos.
- **summary**: thumb b style (knob + spinner), text "The AI spins a spinner of chances. Temperature sets how wild it
  is." L1 the dial sweeps 0 → MAX once. L2: `SignOff` text "Keep spinning!" with a small "Next: edges in a photo" chip.

## Checks before the full render
`node studio/stills.mjs 2026-12-08-ai-creativity-dial --out <dir> --lines --sheets < /dev/null` and look at every sheet:
every said number on screen, nothing over the captions, no overlapping labels, answers (noodles, 20, 2/3) never shown
early, the spinner landing inside slices, the dark / light worlds consistent, no brand UI in the chat. Then
`.claude/skills/math-explainer/scripts/render.sh 2026-12-08-ai-creativity-dial <poster_seconds>`.

## zh twin (`2026-12-08-ai-creativity-dial-zh`)
The zh story start is "从前，森林里住着……" and the next pieces are "一条龙 / 一只猫 / 一台烤面包机" (the measure word
is part of each piece, so grammar never decides the blank); the lunch try-it is 披萨 / 面条 / 沙拉 after "午饭我想吃……".
Labels: 旋钮 (dial), 转盘 (spinner), 可能性 (chance), 温度 (temperature), 份 (parts). Same scenes, same numbers.
