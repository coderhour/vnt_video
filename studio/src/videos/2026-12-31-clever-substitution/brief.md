# Builder brief: 2026-12-31-clever-substitution (AMC 10 Core Strategies #3: Clever substitution)

Read `.claude/skills/math-strategy/SKILL.md` → `math-formula/SKILL.md` → `math-explainer/SKILL.md` and follow
math-explainer steps 4–7 (voice, scenes, render, package) plus the short. `narration.json` and `verify.py` are the
contract: don't change any maths or meaning; reword a line only when TTS mishears it, and list every reworded line.
The `last-answer` / `challenge` scenes are added by `challenges.py` (never by hand; they use `lib/Challenge.tsx`).
Structure, captions, SignOff, Thumb and PauseCard usage: copy from `2026-11-22-casework` and the built `2026-11-24-parity`.

Voice: default (`ming:achird`), `caption_digits` on. Spoken single letters x, y, t, u, n, s, p must caption as italic-looking
lower-case letters, never as words ("you", "tea", "pea"); add `captions` overrides where needed. 78 lines, ≈ 8 min.

## Visual language

- **Fixed colours, figure and equations:** old variable x (and y) = blue `#3b82f6`; first new name t = purple `#7b61ff`;
  second new name u = teal `#14b8a6`; n (floor) = amber `#f59e0b`; s = purple and p = teal (tips only; same roles as t and u).
  Accent `#0cc281` = frames and step numbers. Error `#ef4343` = rejected value or wrong choice; success `#21c45d` = kept value,
  check, answer. Numbers and signs in equations stay ink-coloured.
- **Signature motion, "the name tag":** a messy piece in an equation gets a purple rounded outline (10 frames), shrinks into its spot
  (scale 1 → 0.2, 14 frames) and pops back as the letter on a tag of the same colour; the rest of the row slides together. Going
  back plays it in reverse: the tag flips open and the x-piece grows out. Use forward in `intro` 1, `steps` 0, `demo` 1 and 3,
  `ex1` 2, `ex2-solve` 1 and 7, `ex3-solve` 0; reverse in `demo` 6, `ex1` 8, `ex2-solve` 10, `ex3-solve` 2.
- **The gate:** a card "allowed: …" (420×110, top-right, centre (1610, 230)) in the new letter's colour, with a small horizontal ruler
  below it (x 1410–1810, y 330): allowed part green, forbidden part red. Candidate values drop onto the ruler: green tick, or red strike.
- Equation column: centre x 720, first row y 300, 92 px between rows, 56 px type; at most 6 rows, older rows fade to 35%.
  Keep everything above y 900 (captions).

## Scenes (what is on screen, on which line)

- **intro** (0–1 ≤ 8 s). Frame 0: `x⁴ + (x − 4)⁴ = 136`, 110 px, centre (960, 440). Line 0, on "Expand": it unrolls below (y 640, 52 px)
  into `2x⁴ − 16x³ + 96x² − 256x + 120 = 0`, shaking a little, red tint. Line 1: the long row crumples away and a purple tag "t" drops
  beside the first equation, at (1500, 440). Don't write what t is. Line 2: name line. Line 3: title card "Clever Substitution", subtitle "name it, solve it, go back".
- **signals**: three cards, each 520×420, centres x 380 / 960 / 1540, y 500; one per line, trigger highlighted by a Mark sweep.
  0: `(x² − 4x)² − 7(x² − 4x)`, both pieces swept. 1: a mini number line with dots x − 4 and x and a middle tick; under it
  `x + y,  xy` with x and y swapping places. 2: `√x` and `⌊x⌋`, with "⌊x⌋ = x rounded down".
- **steps**: four numbered rows, x 360, y 300 / 430 / 560 / 690: ① Name the messy piece t ② Write the values t may have
  ③ Rewrite with t, solve ④ Go back to x, check. Rows 1–2 on line 0, rows 3–4 on line 1, each on its own "Step …".
  A blob "messy" becomes the tag t beside row 1.
- **demo**: rows, one per line. 0: `x − √x = 6`. 1: outline √x → tag, side note `t = √x`. 2: gate `t ≥ 0`, ruler −3…4 with 0 marked.
  3: `x = t²`, then `t² − t = 6`. 4: `t² − t − 6 = 0`, `(t − 3)(t + 2) = 0`. 5: 3 and −2 drop on the ruler; −2 struck red.
  6: `√x = 3`, `x = 9`, then green `9 − 3 = 6 ✓`. Step numbers ①–④ light at the left on lines 1, 2, 3, 6.
- **safe**: two panels, "x" (centre (560, 500)) and "t" (centre (1360, 500)), arrow → "rename", arrow ← "go back". Line 0: demo's two equations
  in the panels, "=" sign between them reads "same thing". Line 1: "every allowed t" pulses, then "every x that makes it".
- **ex1**: 0: `(x² − 4x)² − 7(x² − 4x) = 60`. 1: question chip "sum of all real solutions = ?". 2: both pieces outlined together, both → t,
  `t = x² − 4x`. 3: `t = (x − 2)² − 4`. 4: gate `t ≥ −4`, ruler −6…13; a bracket under (x − 2)² reads "never negative". 5: `t² − 7t − 60 = 0`.
  6: `(t − 12)(t + 5) = 0`, `t = 12 or −5`. 7: −5 lands just left of −4: red strike, "no real x". 8: `x² − 4x − 12 = 0`,
  `(x − 6)(x + 2) = 0`, `x = 6 or −2`. 9: `6 + (−2) = 4` green chip; on "eight" a red chip "keep t = −5: 4 + 4 = 8".
- **ex2 / try2**: `x⁴ + (x − 4)⁴ = 136`, "product of all real solutions = ?", choices A −52, B −2, C 2, D 4, E 60. PauseCard, `<Countdown seconds={5}>`.
- **ex2-solve**. 0: number line (x 460 to 1460, y 300); dot `x − 4` at x 660, dot `x` at x 1260, middle tick `x − 2` at x 960; two equal
  brackets labelled 2. 1: the middle becomes tag t; the LEFT dot becomes `t − 2`, the RIGHT dot `t + 2`; equation `(t + 2)⁴ + (t − 2)⁴ = 136`.
  2: gate "any real t" and tiles 1 4 6 4 1. 3: row A, five columns (x 420, 690, 960, 1230, 1500; y 520): `t⁴  +8t³  +24t²  +32t  +16`.
  4: row B (y 610): `t⁴  −8t³  +24t²  −32t  +16`; on "cancel", columns 2 and 4 collide and vanish (red then grey).
  5: `2t⁴ + 48t² + 32 = 136`. 6: `2t⁴ + 48t² = 104` briefly, then `t⁴ + 24t² = 52`. 7: both t-powers outlined teal: `u = t²`, `u² + 24u = 52`,
  gate `u ≥ 0`. 8: `u² + 24u − 52 = 0`, `(u − 2)(u + 26) = 0`. 9: u = 2 kept, −26 struck; `t = √2 or −√2`.
  10: `x = t + 2`, `x = 2 + √2 or 2 − √2`. 11: `(2 + √2)(2 − √2) = 4 − 2 = 2`, choice C green (strong beat + chime).
- **ex2-check**: A `2 × (−26) = −52` "the u values"; B `√2 × (−√2) = −2` "the t values"; D `(2 + √2) + (2 − √2) = 4` "sum, not product";
  E `(4 − 2)(4 + 26) = 60` "also keeps u = −26", then `t² = −26` struck, "no real t".
- **ex3 / try3**: `x² − 12⌊x⌋ + 20 = 0`, small note "⌊x⌋ = x rounded down to a whole number", "sum of x² over all real solutions = ?",
  choices A 104, B 268, C 348, D 468, E 536. PauseCard.
- **ex3-solve**. 0: ⌊x⌋ → amber tag n, "n = whole number". 1: `x² = 12n − 20`, gate `n ≥ 2`. 2: a number line piece from n (filled dot, left) to n + 1
  (open dot, right), blue x sliding inside; `n ≤ x < n + 1`. 3: `n² ≤ x² < (n + 1)²`, then x² swaps for `12n − 20`.
  4: left half boxed "①": `n² ≤ 12n − 20`. 5: `n² − 12n + 20 ≤ 0`, `(n − 2)(n − 10) ≤ 0`. 6: ruler with roots 2 and 10, green between them; `n = 2, 3, …, 10`.
  7: right half boxed "②": `12n − 20 < (n + 1)²`; the equation rows fade and the table appears (left x 330, column step 150, rows y 480 / 570 / 660):
  n: 2 3 4 5 6 7 8 9 10; 12n − 20: 4 16 28 40 52 64 76 88 100; (n + 1)²: 9 16 25 36 49 64 81 100 121. Column 2 green ✓ `4 < 9`.
  8: columns 3 to 7 turn red one by one (3 and 7 marked "="; 4, 5, 6 marked ">"). 9: columns 8, 9, 10 green. 10: 4, 76, 88, 100 fly out as
  `x² = 4, 76, 88, 100`. 11: `4 + 76 + 88 + 100 = 268`, choice B green (strongest beat, chime, confetti).
- **ex3-check** (table stays at 60%): A `2² + 10² = 104`; C `268 + 16 + 64 = 348`, then n = 3: `x = 4, ⌊4⌋ = 4 ≠ 3`, and n = 7: `x = 8, ⌊8⌋ = 8 ≠ 7`;
  D "all nine columns = 468"; E `2 × 268 = 536`, a dot x < 0 with "⌊x⌋ < 0", against the gate n ≥ 2.
- **traps** (red cards). 0: `t = 3` → "not done" → `x = 9`. 1: `t = −2 → x = 4`. 2: `4 − √4 = 4 − 2 = 2 ≠ 6`. 3: `x² = 9 → x = 3 or −3`.
  4: `x² − 7x + 5 = 0`, "sum of the roots = ?". 5: label "Core Formula: Vieta's formulas", `r + s = 7` (here r and s are ink-coloured).
- **tips**. 0: `t² − 4x = 0` with the leftover x blinking, "x left over: try another piece". (Unspoken; it's a sample row, no solving.)
  1: `s = x + y`, `p = xy`. 2: `x² + y² = s² − 2p`. 3: `s² − 4p = (x − y)² ≥ 0`, so gate `s² ≥ 4p`.
- **summary** (screenshot frame): title "Clever Substitution". SIGNALS: "a piece that repeats" · "balance: a middle, or x ↔ y" · "a root or a floor".
  STEPS: ① name it ② allowed values ③ solve ④ back to x, check. Memory hook: "Name it. Solve it. Come home to x."
  Then `SignOff` with text "Happy solving!" on the last line.

Every number the voice says is on screen at that moment; add no numbers beyond those listed here.

## Thumbnail (`Thumb`, ThumbFrame)

Chip "AMC 10 Strategy", hook "One New Letter", the equation `x⁴ + (x − 4)⁴ = 136` big, with a purple "t = ?" tag. Never x − 2, u or the answer 2.

## Short (`short/`, math-short + math-formula "Short" with math-strategy's differences)

Chip "Core Strategy", 30–40 s: `hook` (~3 s): "Math strategy! x minus the square root of x is six. What is x?" with the equation from frame 0 →
`steps` (15–18 s): the demo with the name-tag motion, the gate striking −2, back to x = 9 → `use` (~8 s): Example 1's
equation, both pieces → t, gate `t ≥ −4`, sum 4 on the spoken word → `reveal` (written by `challenges.py`: Example 3 as the question).
Last frame = frame 0's equation, same place. After writing `short/narration.json`, re-run `challenges.py --tts 2026-12-31-clever-substitution`.

## Neutral content

The video and short never name a contest: `badge="Core Strategy"`, formula labels "Core Formula: <name>". AMC 10 stays only in title,
description, tags, playlist and the thumbnail chip.

## As built (where the scenes differ from the plan above)

- Rows are left-aligned at x 140; the example's own equation stays on top as the "home" row, and its blocks shrink to the letter and open again there. At most four work rows below it; pages change instead of piling up.
- signals: three full-width rows instead of three columns. traps / tips: stacked cards. ex2-check / ex3-check: one row per wrong choice (no table in ex3-check).
- intro: the t tag drops under the equation, not beside it. safe: also shows t = 3, x = 9 and the struck t = −2 from the demo.
- ex2-solve: the 1 4 6 4 1 tiles sit above the columns they multiply; the two solutions are also shown on a number line around 2.
- traps 5: "sum of the roots = 7" instead of r + s = 7.
