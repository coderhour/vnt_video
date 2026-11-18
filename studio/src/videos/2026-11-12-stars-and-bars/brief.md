# Build brief: 2026-11-12-stars-and-bars

AMC 10 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). Model videos: `2026-11-11-mean-sum`, `2026-11-11-pythagorean-theorem`. Siblings: `2026-11-12-combinations`
(spoken "n choose k", same `\binom` look) and `2026-11-12-arrangements-with-repeats`. No `question_id`: `meta.json` has
`"contest": "AMC 10"`, `"formula": "amc10-stars-bars"`. Badge (Explainer `badge` prop): `AMC 10 Core Formula`.
`narration.json` (61 lines, ≈ 7.5–8 min) and `verify.py` are the contract: do not change maths or meaning (reword only for
TTS, and list it). `"caption_digits": true`; add a `"captions"` override only where a caption reads badly.
Line numbers below are 1-based within each scene. Spoken `\binom{a}{b}` is always "a choose b".
Chapter check: the intro chapter "The formula" is 2 lines (≈ 10 s). If `tts.py` warns it is < 10 s, remove the `chapter`
key from `says` (so "The formula" covers intro + says) rather than padding the hook.
Likely TTS reword spots (only if `--check` flags them): "Zero and three, one and two…" (says L4), "Cy" (proof L1; if heard
as "sigh"/"see", use "Cal" everywhere, figure labels too), "ten, zero, zero, zero" (ex3-solve L6).

## Colours (one per quantity, whole video, figure AND KaTeX)
- **stars = the identical things** and **n** (candies, cookies, scoops, the 16 / 9 stars left) = amber `C.amber` #f59f0a.
- **bars** and **k − 1** = violet `C.violet` #7b61ff.
- **boxes** and **k** (kids, flavors, x y z, digits) = blue `C.blue` #3c83f6: the under-braces, box labels, `k = 6`.
- **spots** (n + k − 1 empty slots) = slate dashed outline, no fill.
- **ways / answers** (4, 28, 66, 126, 153, 219) = primary green `C.primary` #0cc281.
- Traps red `C.error` #ef4343, correct answers success green.
- Formula card (≥ 96 px): `\dbinom{{\color{#f59f0a}n} + {\color{#7b61ff}k - 1}}{{\color{#7b61ff}k - 1}}` (top = stars + bars).
- **Star** = amber 5-point star (outer radius 0.38 × pitch), **bar** = violet rounded rect (0.16 × pitch wide, 1.0 × pitch tall).
  A piece that moves gets a 3 px dark outline and a brighter tint while it moves (~30 frames per drop, one at a time).

## Figure R: the star-and-bar row (proof, proof2, ex1, ex2, ex3, traps, Thumb, short) — THE key visual
Slots on one line, pitch p, centred on x = 960: slot i (0-based) of L has centre x = 960 + (i − (L − 1)/2)·p, y = 400.
Sizes: L = 8 → p = 130 (1040 px wide); L = 12 → p = 125 (1500 px); L = 9 → p = 130; L = 18 → p = 90 (1620 px); L = 5 → p = 140.
Under each part (the run of stars between bars, even an empty one) a blue under-brace at y ≈ 490, its box name at y ≈ 550
(≥ 48 px) and its count at y ≈ 620 (amber, ≥ 56 px). An empty part = a short blue tick between two adjacent bars + `0`.
Equation rows sit below, y 700–850 (≥ 56 px), never under the captions.

## intro (Figure H, frame 0 already drawn)
Left: ten amber candies (circles 54 px, 2 rows of 5, x 160–620, y 260–380) above three blue bowls labelled 1, 2, 3
(x 160–620, y 470–580). Right: a clipped list window x 1000–1760, y 180–820 of triples, one per row (56 px):
`10, 0, 0`, `9, 1, 0`, `9, 0, 1`, `8, 2, 0`, `8, 1, 1`, `8, 0, 2`, `7, 3, 0` … scrolling up steadily through L1 and fading at
the bottom into "…". NO counter and NO 66 anywhere in the intro. L2: title card "Stars and Bars" (≥ 96 px) top centre; the
list dims.

## says
- L1 Figure H shrinks to the top-left corner; the title card fades out. Nothing else new.
- L2 amber `n` "identical things" (n amber dots) and blue `k` "different boxes" (k blue bowls), one of the bowls empty,
  pill "a box may be empty".
- L3 the formula card, big, built term by term: `n` → `+ k − 1` → fraction-free binomial bracket → bottom `k − 1`.
- L4 left: 3 amber candies, 2 blue bowls "kid 1 / kid 2"; four pairs appear one per spoken pair: `0, 3`, `1, 2`, `2, 1`,
  `3, 0`; then green counter `4 ways` on "Four ways".
- L5 rows `3 + 2 - 1 = 4` (amber 3, blue 2), then `\dbinom{4}{1} = 4` ✓ (green 4). Hold this list: traps L2 reuses it.

## proof (Figure R, L = 8; kids Ava, Ben, Cy)
- L1 six amber cookies (stars) in a loose pile at top, three blue labels Ava, Ben, Cy along the bottom (no braces yet).
- L2 the six stars slide into a row (left-aligned in the 8-slot layout: stars at slots 0,1,3,4,5,7 after the bars arrive);
  then two violet bars drop from above into slots 2 and 6, one at a time; the stars part around them. Row = `★★|★★★|★`.
- L3 blue braces appear under part 1 (on "first bar … Ava"), part 2 ("Ben"), part 3 ("Cy"), with the names.
- L4 counts `2`, `3`, `1` pop under the braces as said; chip `(2, 3, 1)`.
- L5 the bar in slot 6 slides left to slot 3 (stars re-flow) → `★★||★★★★`; Ben's brace shrinks to a tick, count `0`,
  Cy's `4`; chip "empty is fine". (Optional 1 s flash of `||★★★★★★` = `(0, 0, 6)` then back.)
- L6 arrow "row → sharing" lights first; then chip `(3, 1, 2)` appears on the right and the row rebuilds piece by piece as
  said: Ava's 3 stars, a bar, Ben's 1 star, a bar, Cy's 2 stars (`★★★|★|★★`); arrow "sharing → row" lights.
- L7 the row turns into 8 empty slate slots numbered 1–8 (stars/bars fade out), chip `6 + 2 = 8 spots` (amber 6, violet 2).
- L8 two violet bars drop into slots 3 and 6, then amber stars fill the other six slots one by one; the two bars swap
  places (arc) and the row looks the same: chip "bars look the same"; row `\dbinom{8}{2}`.
- L9 row `\dfrac{8 \times 7}{2} = 28` — green 28 on "twenty-eight", soft chime at END of line. Do NOT show 28 before L9.
- L10 general rows: `k \text{ boxes} \to k - 1 \text{ bars}` (blue k, violet k − 1), then
  `n + (k - 1) \text{ spots}` and the formula card glows. Hold 0.5 s.

## proof2
- L1 back to Figure H's ten candies → they slide into a 12-slot row (p = 125) with two bars, e.g. `★★★★|★★★|★★★`
  (4, 3, 3); chip `10 + 2 = 12 spots`.
- L2 rows `\dbinom{12}{2} = \dfrac{12 \times 11}{2} = 66` — green 66 on "sixty-six": strong motion beat (the 66 pops, the
  intro's list window flashes back small with a green `66` badge), chime at END of line. Do NOT show 66 earlier.
- L3 tie-back card: "Choosing where the bars go." Hold 1.5 s.

## Example 1: ice cream (ex1, ex1-solve; bank c1-257, choices hidden)
- ex1 L1 six flavor tubs in a row (blue outlines, pale tints, names Vanilla, Choc, Mint, Berry, Mango, Lemon at ≥ 40 px —
  or tub icons with 1–6), a cup with four empty scoop circles. L2 two example cups side by side: `Mint, Mint, Choc, Lemon`
  and `Choc, Mint, Lemon, Mint` with "=" (same cup); "?" chip. Do NOT show 126 before ex1-solve L5.
- ex1-solve L1 the four scoops turn into four amber stars; pill "how many of each". L2 the six tubs become six blue
  boxes; chips `n = 4` (amber), `k = 6` (blue), `k - 1 = 5 \text{ bars}` (violet).
  Figure R with L = 9, p = 130: example row `★||★★|||★` = (1, 0, 2, 0, 0, 1) with flavor names under the braces.
- L3 chip `4 + 5 = 9 spots`; the four star slots flash amber (choosing them fixes the five bar slots, which flash violet);
  row `\dbinom{9}{5} = \dbinom{9}{4}` (the 9-choose-4 big).
- L4 row `\dfrac{9 \times 8 \times 7 \times 6}{4 \times 3 \times 2 \times 1}`.
- L5 row `= \dfrac{3024}{24} = 126` — green 126, chime at END of line.

## Example 2: minimums first (ex2, try2, ex2-solve; bank c1-251, our own choices)
- ex2 L1 question card (≥ 52 px): `x + y + z = 20`, "ordered triples of integers". L2 conditions appear as said:
  `x \ge 3`, `y \ge 1`, `z \ge 0` (blue x, y, z). L3 choice chips A–E: 120, 153, 171, 210, 231.
- try2: pause card, question + chips visible, `<Countdown seconds={5}>`.
- ex2-solve L1 three blue boxes x, y, z; a pile "20 stars" (show as `20` amber with a small star cluster, not 20 drawn stars).
- L2 three amber stars drop into box x (locked, labelled `3`), one into box y (`1`).
- L3 row `20 - 3 - 1 = 16` (amber 16); pill "now any box may be 0".
- L4 Figure R, L = 18, p = 90: 16 stars + 2 bars, e.g. `★★★★★|★★★★★★|★★★★★` ; chip `16 + 2 = 18 spots`; row `\dbinom{18}{2}`.
- L5 row `\dfrac{18 \times 17}{2} = 153` — green 153, chip B green, chime at END of line. Do NOT show 153 earlier.
- L6 chip 231 grey + red tag `\dbinom{22}{2}` "no minimums". L7 chip 210 grey + tag `\dbinom{21}{2}` "forgot x ≥ 3"; chip 171
  grey + tag `\dbinom{19}{2}` "forgot y ≥ 1". L8 chip 120 grey + red `\dbinom{16}{2}` ✗ (only the 16 stars outlined as spots).
- L9 pill "at least 1 each? hand out 1 per box first" (small three-box picture, one star in each).

## Example 3: digit sums (ex3, try3, ex3-solve; bank c1-276, choice 216 replaced by 84)
Four blue digit boxes `□□□□` (120 px, labels "1st 2nd 3rd 4th" at ≥ 40 px) top-left, x 160–700, y 180–300.
- ex3 L1 question card + boxes + `\text{digit sum} = 10`. L2 chips 84, 219, 220, 282, 286.
- try3: pause card.
- ex3-solve L1 boxes glow blue; amber `10` → "10 stars". L2 red chip "1st ≠ 0"; one star drops into the 1st box (locked),
  row `10 - 1 = 9` (amber). L3 Figure R, L = 12, p = 125: 9 stars + 3 bars e.g. `★★|★★★|★|★★★`; row `\dbinom{12}{3}`.
- L4 rows `12 \times 11 \times 10 = 1320`, `3 \times 2 \times 1 = 6`, `1320 \div 6 = 220` (220 neutral ink, NOT green).
- L5 chip "9 stars left"; the 2nd, 3rd, 4th boxes each get a green `≤ 9` tag; the 1st box gets a red `?` (its locked star + up to 9).
- L6 the row becomes `★★★★★★★★★|||`; under it the digits `10  0  0  0`, the 10 red; the locked star + 9 stars flash in box 1.
- L7 red strike through the digits `10  0  0  0`, tag "not a 4-digit number"; row `220 - 1 = 219` — green 219, chip B green, strong motion
  beat, chime at END of line. Do NOT show 219 earlier.
- L8 chip 220 grey + tag "kept 10, 0, 0, 0"; chip 286 grey + tag `\dbinom{13}{3}` "1st digit 0 allowed".
- L9 chip 282 grey + tag `286 - 4` "still a 0 in front". L10 chip 84 grey + tag `\dbinom{9}{3}` "no zeros at all".

## traps
- L1 red title "Trap 1: a bar for every box"; the says list (3 candies, 2 kids, `0, 3 … 3, 0`, `4 ways`) small at left.
- L2 Figure R, L = 5, p = 140: `★|★★|` with THREE braces, the third labelled "kid 3?" in red; red row
  `\dbinom{5}{2} = 10` ✗ next to the green `4`. Then one bar fades: `★|★★` ✓ (2 parts).
- L3 red title "Trap 2: different things"; three distinct toy tiles (ball, car, kite icons or tiles B, C, K in three neutral
  tints) and two blue kid bowls.
- L4 a 2 × 2 × 2 tree or 8 rows of assignments; row `2 \times 2 \times 2 = 8`; red chip `\text{stars and bars: } 4` ✗.
- L5 three sharings `{ball, car} | {kite}`, `{ball, kite} | {car}`, `{car, kite} | {ball}` all map to the one row `★★|★`
  (three arrows into it); pill "counts only HOW MANY". Hold 0.5 s.

## summary (the screenshot frame)
Card: formula big + "n identical things → k different boxes (empty OK)" + the row `★★|★★★|★` with braces. L2 three mini
reminders "Ice cream: \binom{9}{4}", "Minimums first", "Digit sums: 1st ≥ 1, no 10s". Last line =
`<SignOff start={at(scene, 2, 0.6)} text="Line up the stars, drop in the bars!" />` (`at` is 0-based: line 3).

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 10 Formula`, hook lines `Sharing =` / `Choosing?` (96 px; check the 560 px column), figure: the row
`★★|★★★|★` big (p ≈ 110) with blue braces and the names Ava, Ben, Cy, NO counts. The formula card may appear small under it.
Never 28, 66 or an example's answer (126, 153, 219).

## Meta
`videos/2026-11-12-stars-and-bars/meta.json` is written; add the chapter list from `tts.py` in place of `<chapters>`.
Poster: from `Thumb`. Render: `.claude/skills/math-explainer/scripts/render.sh 2026-11-12-stars-and-bars <sec>` (step 7).

## Short (`short/narration.json`, 1080×1920; chip "AMC 10 · Core Formula", no challenge number)
Use the mean-sum short's header (`style` brisk, `line_gap` 0.15, `scene_tail` 0.4, `caption_digits` true). Lines (reword
only for TTS):
```
hook:   "AMC ten formula! Six cookies, three kids. How many ways to share?"
proof:  "Line up six stars. Drop in two bars to cut the row into three parts."
        "Two, three, one: Ava gets two, Ben three, Cy one. Bars side by side? Someone gets zero."
        "Every row is one way to share. Six stars plus two bars: eight spots."
        "Pick the two bar spots: eight choose two. Twenty-eight ways!"
use:    "Four scoops from six flavors: four stars, five bars, nine spots."
        "Nine choose four: one hundred twenty-six cups!"
reveal: "Save this for the AMC 10! Which formula should I do next? Tell me below!"  (hold 0.8)
```
- **hook** frame 0: six amber stars (≈ 120 px) in a row centred at y ≈ 760, three blue labels Ava, Ben, Cy under them, the
  formula card (96 px) at y ≈ 385. No fade-in.
- **proof** (Figure R re-laid out for 9:16: L = 8, p = 120 → 960 px wide, y ≈ 760). L1 the two bars drop in (whoosh each).
  L2 braces + counts 2, 3, 1; then the second bar slides next to the first → Ben `0`. L3 the row empties into 8 numbered slots,
  chip `6 + 2 = 8`. L4 bars drop into 2 slots, stars fill (`SFX.click` on every 2nd), row `\binom{8}{2} = 28` (zoom 1.3 on 28).
- **use** six tubs → blue boxes; row L = 9 (p = 105) `★||★★|||★`. L1 chips `4 ★`, `5 |`, `9 spots`. L2 row `\binom{9}{4} = 126`;
  answer chip `126` pops on "one hundred twenty-six" (riser 31 frames before, chime at line end).
- **reveal** `<CtaPill start={at(scene, 0)} />`; the last frame returns to frame 0's figure (six stars + names + card, same
  place) for a clean loop.
Every number in the short comes from the long video (6, 3, 2, 1, 0, 8, 28, 4, 5, 9, 126), checked in verify.py.
