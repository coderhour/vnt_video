# Builder brief: 2026-12-31-pick-an-easy-number (AMC 8 Core Strategies #13: Pick an easy number)

Read `.claude/skills/math-strategy/SKILL.md` → `math-formula/SKILL.md` → `math-explainer/SKILL.md` and follow its steps 4–7.
`narration.json` and `verify.py` are the contract: don't change maths or meaning; reword a line only when TTS mishears it, and
list every reworded line. The `last-answer` / `challenge` scenes are added by `challenges.py`, never by hand.
Structure, captions, SignOff, Thumb and PauseCard: copy a built sibling (`2026-11-24-parity`). `caption_digits` is on; 80 lines, ≈ 8 min.
Canvas 1920×1080; keep everything above the caption band (y < 900). Line numbers below count from 0 in each scene.

## Visual language

- **The picked number** is always gold `#f59e0b`: a round "pick" token. Nothing else is gold.
- Fixed colours: singers / small rectangle / Ana / girls = teal `#14b8a6`; dancers / big rectangle / Ben / boys = purple `#7b61ff`;
  "both" = teal-purple stripes with a gold outline (it is the picked amount). Error `#ef4343`, right answer `#21c45d`.
- **Signature motion, "the pick drops in"**: a figure waits grey with a dashed "?" size tag; the gold token drops onto the tag (~12 frames,
  small bounce), the tag becomes the number, and the figure's parts fill with their amounts from left to right (~8 frames each).
  Use it in demo 2, ex1 3, ex2-solve 3, ex3-solve 3, traps 5 and 6.
- Fractions as stacked fractions everywhere on screen.

## Scenes (what is on screen, on which line)

- **intro**. 0 (from frame 0): two bars, one above the other: singers, 5 equal blocks, y 330–430, "singers: 2/5 dance" with the last 2 blocks striped;
  dancers, 4 equal blocks, y 560–660, "dancers: 3/4 sing" with the first 3 blocks striped. Use the ex2 x-coordinates. 1: "both = ? of the club", a dashed
  tag "how many kids? not given". 2: name line. 3: title card "Pick an easy number", the gold token drops in.
- **signals**: three question snippets, trigger swept. 0: "**1/3** of…, **60%** of…, in the ratio **5 : 7**". 1: "**What fraction** / **what percent** of…?"
  2: a checklist with three crossed-out tags: "number of kids", "$", "inches".
- **steps**: four numbered rows, two per line: ① No real amount? ② Pick one number that divides well ③ Work it through
  ④ Back to a fraction, percent or ratio. Rows light up as spoken.
- **demo**: round pizza, centre (560, 500), radius 270; work column x 1000–1760. 0: 1/3 and "1/4 of what's left" as chips; pizza has no slices.
  1: "What fraction is left?". 2: 12 drops in; the pizza is cut into 12 equal slices. 3: 4 neighbouring slices slide out (teal): `1/3 × 12 = 4`, `12 − 4 = 8`.
  4: 2 slices slide out (purple): `1/4 × 8 = 2`, `8 − 2 = 6`. 5: `6/12 = 1/2` green. Step number ①–④ lights at lines 2 (① and ②), 3 (③), 5 (④).
- **safe**: two pizzas, centres (520, 480) and (1400, 480), radius 220: left 12 slices, right 24. Table between them: total 12 | 24, Ana 4 | 8, Ben 2 | 4,
  left 6 | 12, each row with a "×2" arrow (0 total; 1 the other rows). 2: `6/12 = 12/24 = 1/2`. 3: chips "no real amount" + "one pick decides the rest" →
  "every amount × the same number". 4: `(6 × 2)/(12 × 2) = 6/12` with the 2s cancelling.
- **ex1**: 10×10 grid of kid dots, x 200–760, y 220–780. 0: chips "60% girls", "the rest: boys". 1: "20% of the girls", "40% of the boys" with a glasses icon.
  2: question chip. 3: 100 drops in. 4: 6 columns teal "60 girls", 4 columns purple "100 − 60 = 40 boys". 5: 12 teal dots get glasses, `20% × 60 = 12`.
  6: 16 purple dots, `40% × 40 = 16`. 7: `12 + 16 = 28`, `28/100 = 28%` green. 8: red `20% + 40% = 60%`, crossed: "percents of different groups".
- **ex2 / try2**: the question text and the two bars. Choices A 6/23, B 3/10, C 6/17, D 23/40, E 11/17. PauseCard, 5 s.
- **ex2-solve**: 1 kid = 60 px. Singers bar x 450–1350 (5 blocks of 180 px); dancers bar x 990–1470 (4 blocks of 120 px). They line up over x 990–1350:
  the singers' last 2 blocks and the dancers' first 3 blocks, both striped. 0: signal chips. 1: a dashed gold box round x 990–1350 across both bars,
  label "both". 2: "2 of 5 parts" above it, "3 of 4 parts" below. 3: `6 ÷ 2 ✓  6 ÷ 3 ✓`, 6 drops onto the box.
  4: singers blocks fill with 3 each: `6 ÷ 2 = 3`, `5 × 3 = 15`. 5: dancers blocks fill with 2 each: `6 ÷ 3 = 2`, `4 × 2 = 8`.
  6: `15 + 8 = 23`, the box flashes twice, "6 counted twice". 7: the bars slide together into one bar x 450–1470: 9 + 6 + 2 kids, `23 − 6 = 17`
  (the 9 and the 2 are written on it). 8: `6/17`, choice C green (strong beat + chime).
- **ex2-check**: one card per choice. A `6/(15 + 8) = 6/23`. B `2/5 × 3/4 = 6/20 = 3/10`, "different groups". D `(2/5 + 3/4) ÷ 2 = 23/40`. E `(9 + 2)/17 = 11/17`, "only one".
- **ex3 / try3**: a square, x 220–780, y 240–800, one vertical cut at x 420, tag **"not to scale"** (so nobody measures the answer). Left rectangle teal, right
  purple, "perimeters 5 : 7". Choices A 1/4, B 1/3, C 5/12, D 5/7, E 3/4. PauseCard, 5 s.
- **ex3-solve**: same square; work column x 960–1760. 0: signal chips, "side = ?". 1: a teal pen traces the left rectangle, a purple pen the right one, slightly
  inside its edges; the square's four sides glow, then the cut glows twice ("×2"). 2: "4 sides + 2 cuts = 6 sides". 3: `5 + 7 = 12 parts`, a strip
  of 12 blocks (5 teal, 7 purple), 2 drops onto the side tag, `6 × 2 = 12`. 4: "perimeter 5", "perimeter 7" on the rectangles; the cut slides to its true place,
  **x 360**, and the "not to scale" tag leaves. 5: left side and cut labelled 2 and 2, `2 + 2 = 4`. 6: `5 − 4 = 1`, top and bottom of the
  left rectangle labelled 1/2 each. 7: `2 × 1/2 = 1`, `2 × 2 = 4`. 8: three more copies of the teal strip (140 px each) fill the square: `1/4`, choice A green (strong beat).
- **ex3-check**: 0: B `1/3`: small 1, big 3. 1: C `5/12` and D `5/7`: "perimeters, not areas". 2: E `3/4`: "the bigger rectangle". 3: a second square with
  side 4: areas "4" (small) and "16" (square), `4/16 = 1/4`; tag "lengths × 2, areas × 4, same fraction".
- **traps** (red cards). Trap 1 "a real amount is given": 1: "2/5 are boys", "12 boys". 2: `2/5 × 100 = 40`, `40 ≠ 12`, crossed. 3: a 5-block bar,
  2 blocks = 12, `12 ÷ 2 = 6`, `5 × 6 = 30`; label "Core Formula: Ratios". Trap 2 "a fixed amount is added": 4: a half-full jar, "+ 3 cups", "What fraction is full?".
  5: jar of 12: `6 + 3 = 9`, `9/12 = 3/4`. 6: jar of 6: `3 + 3 = 6`, `6/6 = full`. 7: `3/4 ≠ 1`, red stamp "you can't pick: the size of the jar is missing". Trap 3 "two linked
  numbers": 8: two tokens, "10 singers", "8 dancers". 9: `2/5 × 10 = 4 both`, `3/4 × 8 = 6 both`, `4 ≠ 6`. 10: one token stays, arrows from it to the rest.
- **tips**: 0: "% → 100"; "1/3 and 1/4 → 3 × 4 = 12". 1: `1/3 of 10 = 10/3`, "right, but messy", arrow to 12. 2: "test a second number": the jar's `3/4` and `full` side by side, ✗.
- **summary** (screenshot frame): title "Pick an easy number"; SIGNALS: only fractions, percents or ratios · asks for one too · no real amount. STEPS: ① No real
  amount? ② Pick one number that divides well ③ Work it through ④ Back to a fraction, percent or ratio. Three small reminders: "100 kids", "6 do both", "side 2".
  Memory hook: "No amount given? You choose it." Last line: `SignOff` with text "Pick wisely!".

Every number the voice says is on screen at that moment; add no others beyond those above.

## As built (differs from the plan above)

- demo: Ana's 4 and Ben's 2 slices slide out as one piece each. safe: pizzas at (330, 410) and (1550, 410), r 210, table between them.
- ex1: before the pick the class is one block split 60 : 40, not dots. ex2-solve: the whole figure sits 25 px higher.
- ex3-solve: the two 1/2 labels are inside the small rectangle. try3: small countdown at the lower right.
- ex3-check, line 3: side 2 and side 4 squares drawn 1 : 2. traps, line 7: `3/4 ≠ full`. Trap 1 line 1 already shows the 5-block bar, without kids.
- A coin marked "#" stands for "the number you pick" where no number is spoken (intro, steps, trap 3).

## Thumbnail (`Thumb`, ThumbFrame)

Chip "AMC 8 Strategy", hook "What Fraction Do Both?", the two bars with 2/5 and 3/4, a big gold "?" token over the striped part. Never 6, 15, 8, 17 or 6/17.

## Short (`short/`, math-short + math-formula "Short" + math-strategy)

Chip "Core Strategy", 30–40 s. `hook` (~3 s): "Math strategy! Ana eats a third of a pizza, Ben a quarter of the rest. What's left?", whole pizza from frame 0 → `steps` (15–18 s):
the demo with 12 slices, then 24 slices giving the same half → `use` (~8 s): Example 1 with 100 kids, 12 + 16 = 28% → `reveal` (written by `challenges.py`:
the cut square question). Last frame = frame 0's pizza. Run `challenges.py --tts` for this slug after writing `short/narration.json`.

## Neutral content

The video and the short never name a contest: badge `"Core Strategy"`, "Core Formula: Ratios", short hook "Math strategy! …". AMC 8 lives only in title,
description, tags, playlist and the thumbnail chip.
