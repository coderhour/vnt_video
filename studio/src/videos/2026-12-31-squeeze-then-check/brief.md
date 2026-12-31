# Builder brief: 2026-12-31-squeeze-then-check (AMC 10 Core Strategies #8: Squeeze, then check)

Read `.claude/skills/math-strategy/SKILL.md` → `math-formula/SKILL.md` → `math-explainer/SKILL.md` and follow
math-explainer steps 4–7 (voice, scenes, render, package) plus the short. `narration.json` and `verify.py` are the
contract: don't change any maths or meaning; reword a line only when TTS mishears it, and list every reworded line.
The `last-answer` / `challenge` scenes are added by `challenges.py` (never by hand; they use `lib/Challenge.tsx`).
Structure, captions, SignOff, Thumb and PauseCard usage: copy from the built `2026-12-31-clever-substitution`.

Voice: default (`ming:achird`), `caption_digits` on. Spoken single letters n, x, y, a, b, c and capital L must caption as
letters, never as words ("why", "see", "ex", "en"); add `captions` overrides where needed. "LCM" is said as three letters.

## Visual language

- **Fixed colours, figures and equations:** the trapped number (x in demo, n in ex1, the root in ex2, L in ex3, a in tip 2) = blue `#3b82f6`;
  walls = ink `#333333`, solid bars; a value still waiting for its test = amber `#f59e0b`; failed = error `#ef4343`;
  works / check / answer = success `#21c45d`. Accent `#0cc281` = frames and step numbers. Everything else is ink.
- **Signature motion, "the squeeze":** a horizontal rail with number tiles (90×90, 40 px type) running off both edges. A wall (bar 14×170) slides in from the
  left and one from the right (18 frames each, soft thud); tiles they pass turn grey (30%) and drop 30 px. The tiles left between them
  bounce once and turn amber. Then the **check**: a small lens moves tile to tile, each turns green with a tick or red with a strike.
  Use it in `intro` 3 (no numbers on the tiles), `demo` 1–4, `ex1` 4–8, `ex2-solve` 1–8, `ex3-solve` 4–10 (left wall only; see there).
- A wall touches the outer edge of the last allowed tile; it never covers an allowed tile.
- Equation rows: centre x 960, 56 px type, 92 px between rows. Keep everything above y 860 (captions).

## Scenes (what is on screen, on which line)

- **intro** (0–1 ≤ 8 s). Frame 0: `? + ? + ? = 100`, 120 px, centre (960, 360), and under it "three different positive whole numbers" (44 px, y 480).
  Line 0, on "LCM": chip `smallest LCM = ?` pops in at (960, 620). Line 1: random triples flicker in the three ? boxes, then two walls clap shut on
  the chip. The triples must not include 60, 30, 10: use 12 + 38 + 50, 7 + 20 + 73, 25 + 35 + 40. Line 2: name line.
  Line 3: title card "Squeeze, Then Check", subtitle "two walls, a few tests"; a blank rail runs the signature motion below it (y 640).
- **signals**: three cards, each 520×420, centres x 380 / 960 / 1540, y 480, one per line, trigger highlighted by a Mark sweep.
  0: `x³ + y² = 100` and "positive whole numbers" (swept); foot "1 equation, 2 unknowns". 1: `(n + 22)/(n² + 2)` stacked fraction on "fraction", `√(n² + 9n + 3)` on "square root",
  foot "must be whole" (swept). 2: "smallest possible value" swept, then "greatest possible value".
- **steps**: four numbered rows, x 360, y 260 / 390 / 520 / 650: ① Pick one number to trap ② Find its walls: too small, too big ③ List what's between,
  test each ④ Least or greatest? Show an example. Rows 1–2 on line 0, row 3 on line 1, row 4 on line 2. A tiny blank rail at the right (x 1250–1750) acts out each row.
- **demo**: `x³ + y² = 100` at y 200 throughout. Rail y 460, tiles 0 to 7, centres x 540 + 120k (0 at 540, 7 at 1380). 0: equation, note "x, y: positive whole numbers".
  1: `y² ≥ 1` then `x³ ≤ 99` (y 310). 2: left wall at x 600 (between 0 and 1), `5³ = 125` in red above tile 5, right wall at x 1080 (between 4 and 5).
  3: under tiles 1–4 the row `100 − x³`: 99, 92, 73, 36 (y 590). 4: lens; 99, 92, 73 red "not a square", 36 green, `x = 4, y = 6`. 5: `64 + 36 = 100 ✓` (y 730).
  Step numbers ①–③ light at the left on lines 1, 2, 3.
- **safe**: one rail, y 460, blank tiles. 0: both outside zones hatch red, label "proved impossible". 1: inside zone, label "every one tested". 2: only a left wall, label "can't go lower";
  a green tile sits right against it, label "it happens".
- **ex1**: 0: stacked fraction `(n + 22)/(n² + 2)`, 90 px, centre (960, 230). 1: chip "whole number → n = ?". 2: `fraction ≥ 1`. 3: `n + 22 ≥ n² + 2`, n² pulsing.
  4: table, columns n = 1…6, centres x 460 + 200k (n = 1 at 460, n = 6 at 1460), rows n (y 480), top (y 570), bottom (y 660); columns 1–4 show only n for now;
  column 5 fills `27 / 27`, column 6 fills `28 / 38` in red. 5: small notes `top: +1`, `bottom: +(2n + 1)`; the right wall closes at x 1360 (between 5 and 6); the left wall is n ≥ 1 at x 360.
  6: column 1 `23 / 3` red, column 2 `24 / 6 = 4` green. 7: `25 / 11`, `26 / 18` red. 8: column 5 `= 1` green; answer chip `n = 2 or 5`.
- **ex2 / try2**: `n² + 9n + 3 = a perfect square`, "sum of all positive whole numbers n = ?", choices A 2, B 7, C 13, D 15, E 22. PauseCard, `<Countdown seconds={5}>`.
- **ex2-solve**. The question's expression stays at y 170. Rail y 400 with five tiles 200×90, centres x 440 / 700 / 960 / 1220 / 1480: `n+1`, `n+2`, `n+3`, `n+4`, `n+5`; title "the root" (lines 5–6 are the n+2 test).
  0: `√(n² + 9n + 3) = whole`, the blank rail. 1: tile n+1, below it `n² + 2n + 1`, compare row `2n + 1 < 9n + 3`; it turns grey, left wall at x 570.
  2: tile n+5, `n² + 10n + 25`, `10n + 25 > 9n + 3`; grey, right wall at x 1350. 3: the three middle tiles amber. 4: counter "n: endless" → "tests: 3".
  5: under tile n+2 (y 520 / 600 / 680): `n² + 4n + 4 = n² + 9n + 3`, then on 6 `5n = 1`, red "not whole". 7: under n+3: `n² + 6n + 9 = n² + 9n + 3`, `3n = 6`, green `n = 2`.
  8: under n+4: `n² + 8n + 16 = n² + 9n + 3`, green `n = 13`. (Show only the active test's long equation, centred at (960, 520); park its result under its tile.)
  9: `n = 2: 25 = 5²`, `n = 13: 289 = 17²`. 10: `2 + 13 = 15`, choice D green (strong beat + chime).
- **ex2-check**: the choice column at the left, notes at the right. 0: A "only the first n", C "only the test n + 4". 1: B `3 + 4 = 7` "from n + 3 and n + 4". 2: E `5 + 17 = 22` "the roots".
- **ex3 / try3**: `? + ? + ? = 100`, "three different positive whole numbers", "smallest possible least common multiple = ?", choices A 40, B 55, C 60, D 64, E 66. PauseCard.
- **ex3-solve**. 0: tag L, note "L = the smallest number all three divide into". 1: a bar for L (x 360–1560, y 260, height 70); below it half (x 360–960, y 350) and a third (x 360–760, y 440),
  labels `L`, `L/2`, `L/3`; small note "divisors of L: L, L/2, L/3, or less". 2: the three bars line up as the biggest possible trio, `sum ≤ L + L/2 + L/3`.
  3: `100 ≤ 11/6 · L`, then `L ≥ 600/11 ≈ 54.5`. 4: bars fade; rail y 300, tiles 52 to 61, centres x 330 + 140k (52 at 330, 61 at 1590); left wall at x 680 (between 54 and 55),
  52–54 grey. Test card at (960, 560), 900×200. 5: `55 + 11 + 5 = 71` red. 6: `56 + 28 + 14 = 98` red, a gap bar "2 short". 7: `57 + 19 + 3 = 79`, `58 + 29 + 2 = 89`,
  `59: only 59 and 1`, one by one, red. 8: `60 + 30 + 20 = 110`, "10 too many" (amber). 9: the 20 flips to 10: `60 + 30 + 10 = 100` green. 10: `LCM(60, 30, 10) = 60`, tile 60 green, choice C green (strongest beat, chime, confetti).
- **ex3-check**: 0: A `20 + 40 + 40 = 100`, the two 40s circled red "not different". 1: B "55: a wall, not an answer" with `71 < 100`. 2: D `4 + 32 + 64 = 100`, E `1 + 33 + 66 = 100`, both with a tick, then "60 is smaller".
- **traps** (red cards). 0: a wall labelled 55 with `55 + 11 + 5 = 71`. 1: `27/27 = 1`, "≥, not >". 2: `x³ + y² = 100`, "positive" struck out; the left wall slides off screen.
  3: `(−5)³ + 15² = −125 + 225 = 100`. 4: `xy + 2x + 3y = 94`, "x, y positive whole". 5: `x = 1, 2, …, 30`: thirty small tiles flood the rail.
  6: `(x + 3)(y + 2) = 100`, label "Core Formula: Simon's Factoring Trick". Don't solve further.
- **tips**. 0: `x³ → 4 tests` (tiles 1–4), `y² → 9 tests` (tiles 1–9). 1: `1/a + 1/b + 1/c = 1`, `a ≤ b ≤ c`. 2: three stacked bars with 1/a the biggest, `1/a ≥ 1/3`, `a ≤ 3`.
  3: `at least 54.5 → 55`, `at most 54.5 → 54`, arrows right and left on a mini rail.
- **summary** (screenshot frame): title "Squeeze, Then Check". SIGNALS: "whole numbers only" · "a fraction or root that must be whole" · "least or greatest".
  STEPS: ① pick a number to trap ② find its walls ③ test everything between ④ least or greatest: show an example. Memory hook: "Squeeze first. Then check."
  Then `SignOff` with text "Have fun squeezing!" on the last line.

Every number the voice says is on screen at that moment; add no numbers beyond those listed here.

## Built differently from the scene list (Dec 31 build)

- signals: three stacked cards instead of three columns. demo rail y 510, ex1 fraction top-left with the table under it, ex1 tests stacked (`23 / 3`) under each tile.
- Every tile that passes or fails gets a tick or cross badge in its corner; the lens floats above the tile.
- ex2-solve 3: `(n + 1)² < n² + 9n + 3 < (n + 5)²` while the middle tiles wait. ex3-solve 5-9: the three divisors are laid end to end on a track to scale, with a wall at 100.
- ex3-check D / E: `60 < 64`, `60 < 66`, "not least" (no tick on a wrong choice).
- tip 2: one bar cut into 1/a, 1/b, 1/c (drawn 1/2, 1/4, 1/4). No rail in tip 3.

## Thumbnail (`Thumb`, ThumbFrame)

Chip "AMC 10 Strategy", hook "How Small Can It Get?", `? + ? + ? = 100` big between two walls, a tag "smallest LCM = ?". Never 60, 30, 10, or 55.

## Short (`short/`, math-short + math-formula "Short" with math-strategy's differences)

Chip "Core Strategy", 30–40 s: `hook` (~3 s): "Math strategy! x cubed plus y squared is one hundred. What are x and y?" with the equation from frame 0 and "positive whole numbers" under it →
`steps` (15–18 s): the demo with the squeeze motion, 5³ = 125 too big, four tests, x = 4 and y = 6 → `use` (~8 s): Example 1's fraction, the wall after 5, green on 2 and 5
on the spoken words → `reveal` (written by `challenges.py`: Example 3 as the question). Last frame = frame 0's equation, same place.
After writing `short/narration.json`, re-run `challenges.py --tts 2026-12-31-squeeze-then-check`.

## Neutral content

The video and short never name a contest: `badge="Core Strategy"`, formula labels "Core Formula: <name>". AMC 10 stays only in title,
description, tags, playlist and the thumbnail chip.
