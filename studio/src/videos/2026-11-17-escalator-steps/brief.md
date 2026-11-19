# Build brief: 2026-11-17-escalator-steps

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-106` (difficulty 5). Answer **80 steps, choice D**
(escalator speed 3 steps per second; Kim rides 20 s, Lee 16 s).
`narration.json` (52 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
it). `caption_digits` is on. Line numbers below are 1-based within each scene.
Coordinates are px on the 1920×1080 frame (y down on screen). Keep the stage above y ≈ 860 (captions).
Hook pattern: **real-world setup**.

The bank has **no figure**. Choices (letters fixed): A 48, B 64, C 72, D 80, E 96 (KaTeX, ≥ 56 px).
Question card text: "An escalator moves up at a steady speed. Kim walks up the moving escalator at 1 step per second
and takes 20 steps to reach the top. Lee walks up it at 2 steps per second and takes 32 steps. How many steps are visible
on the escalator when it is stopped?"

## Colours (one meaning each, whole video, shapes AND text)
- **Kim** = secondary violet `#7b61ff` (her figure dot, her footprints, her count row, "Kim" chips).
- **Lee** = primary green `#0cc281`.
- **Escalator's share** (steps the escalator carries you) = amber `#f59e0b` (step blocks, `20x`, `16x`, `60`, `48` …).
- Variable `x` (escalator speed) = amber too, in every equation.
- Final answer = success `#21c45d`; traps = error `#ef4343`; Mark sweeps = primary.

## Figure A: the escalator (intro, question, asked, sol1-picture, variant, Thumb)
A side-view staircase on the left half: a diagonal rail from bottom-left (x 140, y 780) to top-right (x 860, y 240), with
the steps drawn as a sawtooth of **8 visible steps as a schematic** (never draw 80 steps, and never draw a number of steps
equal to a choice; label it "steps" only). Handrail line above it, landing platforms at both ends, a small up arrow
`↑ moving` beside the rail.
A rider dot (r 24) with a name chip rides up. In the intro: two riders, Kim (violet) and Lee (green), go up one after the
other at a believable pace (Lee's trip visibly shorter), each with a step tally chip that ticks up as they step:
Kim's ends at `20 steps`, Lee's at `32 steps` (the hook says these two numbers). **No speed labels, no time, no answer.**
In the question scene the chips gain `1 step/s` (Kim, on L3) and `2 steps/s` (Lee, on L4).

## Figure B: the step bar (sol1-picture, sol1-times, sol2, traps, variant-answer, recap)
The staircase, unrolled into a horizontal bar of the stopped escalator's N steps: x 980–1840, y ~ 300 (per rider one bar,
Kim's bar above Lee's when both are shown), height 70. Each bar splits into two parts:
- left part = the rider's own steps (rider colour, footprint icon), labelled with the count;
- right part = the escalator's share (amber, small up-arrow icon), labelled with its expression or value.
Both bars always have the SAME total length (same staircase); a bracket over the bar reads `stopped steps` (no number until
the answer). To scale for the real numbers: 80 steps → 860 px (10.75 px per step): Kim 20 | 60 (215 px | 645 px),
Lee 32 | 48 (344 px | 516 px). Before the answer is revealed, keep these proportions but show only the labels said so far.

## Scene by scene

**intro** (chapter "The question"; ONE line, 14 words; ≤ 8 s) — Figure A from frame 0, Kim then Lee riding up, tallies
ticking to `20 steps` and `32 steps` on the words.

**question** (no chapter) — question card up at the START of this scene (during L1, the name line), right side
(x 980–1860); Figure A shrinks to the left (x 80–900). Full question on screen by ~8 s.
- L2 Mark `moves up at a steady speed`; `↑ moving` arrow pulses.
- L3 Mark `1 step per second` and `20 steps`; Kim chip `1 step/s · 20 steps`.
- L4 Mark `2 steps per second` and `32 steps`; Lee chip `2 steps/s · 32 steps`.
- L5 Mark `How many steps are visible … when it is stopped?`
- L6 choice row `(A) 48 (B) 64 (C) 72 (D) 80 (E) 96`, each chip lighting as it's read.

**asked** (no chapter)
- L1 Figure A's arrow greys out, tag "switched off"; bracket along the stairs `? steps, bottom to top`.
- L2 the two rider chips side by side; Lee's chip tag "faster → shorter ride". No times yet.

**try1** pause card `<Countdown seconds={5}>`, question card + choice row still visible.

**sol1-picture** (chapter "Solution 1: count the steps two ways")
- L1 one generic rider (grey) on Figure A; the full staircase highlights bottom to top, tag "you rise the whole staircase".
- L2 split the climb: some steps light in grey-footprints "your feet", the rest amber "escalator carries you". Then Figure B
  appears (one grey bar) mirroring the split.
- L3 equation card (KaTeX, big): `stopped steps = your steps + escalator's steps` (the second term amber).
- L4 card `escalator speed = x steps per second` (x amber).

**sol1-times** (no chapter) — two rows on the right; Figure B bars for Kim (top) and Lee (bottom) under them.
- L1 row `Kim: 20 ÷ 1 = 20 s` (the voice says "twenty steps at one per second… twenty seconds").
- L2 row `Lee: 32 ÷ 2 = 16 s`.
- L3 Kim's bar: violet `20` | amber `20x`; card `Kim: 20 + 20x`. Small tag under amber part `20 s × x`.
- L4 Lee's bar: green `32` | amber `16x`; card `Lee: 32 + 16x`. Tag `16 s × x`. Both bars end at the same right edge.

**sol1-solve** (no chapter) — equation rows stack, one per line (left of the bars or replacing the time rows).
- L1 the shared right edge flashes ("same staircase"); row `20 + 20x = 32 + 16x`.
- L2 row `20 + 4x = 32` (the `16x` travels off both sides, small `−16x` tags).
- L3 row `4x = 12` (`−20` tags), then row `x = 3` (boxed, amber) + tag "3 steps per second".
- L4 Kim's amber part fills in `20 × 3 = 60`; row `20 + 60 = 80`; `80` in success green, chip (D) lights green, chime
  at the END of the line (the one strong motion beat). The bracket over the bars now reads `80`.
- L5 Lee's amber part fills `16 × 3 = 48`; row `32 + 48 = 80 ✓`.

**sol2** (chapter "Solution 2: compare the rides") — clear equations; the two bars (Kim over Lee) stay, values hidden
except the riders' own steps and (until L6) no `80`. Right-aligned, same total length.
- L1 title chip "compare the rides"; bars side by side, labels `Kim 20` and `Lee 32`.
- L2 the 12-step overhang of Lee's green part past Kim's violet part highlights; tag `32 − 20 = 12 more`.
- L3 the matching strip of Kim's amber part (the part Lee's amber lacks) highlights; tag `escalator: 12 fewer for Lee`.
- L4 time strip under each bar: `20 s` and `16 s`; difference tag `20 − 16 = 4 s shorter`.
- L5 card `12 steps in 4 s → 12 ÷ 4 = 3 steps per second`.
- L6 Kim's amber part `20 × 3 = 60`; row `60 + 20 = 80` (green, no chime this time).
- L7 card "Two trips, one total? Look at what changed." with the `+12 steps` / `−4 s` tags.

**traps** (chapter "Common traps") — choice row at the top; Lee's bar (`32 | 48`, total 80) small at the top right.
- L1 chip A `48` red; Lee's amber part alone highlights; row `16 × 3 = 48`.
- L2 Lee's green `32` part flashes, tag "his own steps count too"; row `48 + 32 = 80`.
- L3 chip E `96` red; row `32 × 3 = 96` (red).
- L4 strike the WHOLE row `32 × 3 = 96` (strike the result too); tag `3 = steps per second`, tag `Lee rode 16 s, not 32` (no 48 here: not said on this line).
- L5 chip B `64` red; tag "Lee's speed 2 used for the escalator".
- L6 row `32 + 16 × 2 = 64` (the `2` red with tag "Lee's feet"), then strike the whole row.
- L7 chip C `72` amber-outlined "test"; row `72 − 32 = 40` → "escalator, 16 s".
- L8 row `40 in 16 s = 10 every 4 s`; row `20 s = 5 × 4 s → 5 × 10 = 50`.
- L9 row `72 − 20 = 52`; `50 ≠ 52` (red), chip C red.

**variant** (chapter "Your turn: two new riders") — new question card (no choices): "An escalator moves up at a steady
speed. Ava walks up it at 2 steps per second and takes 30 steps. Max walks up it at 3 steps per second and takes 36 steps.
How many steps are visible when it is stopped?" Figure A with chips `Ava · 2 steps/s · 30 steps` (violet) and
`Max · 3 steps/s · 36 steps` (green), riders at the bottom, NOT moving.
- L1 Mark `2 steps per second`, `30 steps`. L2 Mark `3 steps per second`, `36 steps`. L3 Mark the question.
- Nothing about the answer: no bars with values, no times, no speed before the pause.

**try2** pause card `<Countdown seconds={5}>`, the variant card still visible.

**variant-answer** (chapter "New riders: the answer") — Figure B bars re-scaled: 60 steps → 860 px; Ava `30 | 30`,
Max `36 | 24`.
- L1 rows `Ava: 30 ÷ 2 = 15 s`, `Max: 36 ÷ 3 = 12 s`.
- L2 overhang tag `36 − 30 = 6 more` on Max's bar, `escalator: 6 fewer`.
- L3 `15 − 12 = 3 s shorter`; card `6 ÷ 3 = 2 steps per second`.
- L4 Ava's amber part `15 × 2 = 30`; row `30 + 30` (no total yet).
- L5 `= 60` in success green + chime at the END of the line; row `36 + 12 × 2 = 60 ✓` (Max's amber part `24`).

**recap** (chapter "Recap")
- L1 card row 1: "Count the stopped steps two ways. Set the counts equal." (two equal-length bars icon).
- L2 card row 2: "Walking up: your steps + the escalator's steps during your ride." (bar split violet | amber).
- L3 card row 3: "ride time = your steps ÷ your walking speed".
- L4 `<SignOff start={at(scene, 3, 0.1)} text="Count every step!" />` (0-based line index 3).

## Numbers that must be on screen per line (shown == said)
- intro 20, 32. question L3 1, 20; L4 2, 32; L6 48, 64, 72, 80, 96. asked: none.
- sol1-picture L4 x. sol1-times L1 20, 1, 20 s; L2 32, 2, 16 s; L3 20 s, 20x, 20 + 20x; L4 16 s, 16x, 32 + 16x.
- sol1-solve L1 20 + 20x = 32 + 16x; L2 16x, 20 + 4x = 32; L3 20, 4x = 12, x = 3; L4 20 + 20 × 3, 20 + 60, 80, (D);
  L5 32 + 16 × 3, 32 + 48, 80.
- sol2 L2 32, 20, 12; L3 12; L4 20 − 16, 4; L5 12, 4, 3; L6 20 × 3, 60, 20, 80; L7 none new.
- traps L1 48 (A), 16, 3; L2 32; L3 96 (E), 32, 3; L4 3, 16, 32; L5 64 (B), 2; L6 32 + 16 × 2 = 64, 2;
  L7 72 (C), 32, 40; L8 40, 16, 10, 4, 20, 5, 50; L9 72 − 20 = 52, 50 ≠ 52, 72.
- variant L1 2, 30; L2 3, 36. variant-answer L1 30 ÷ 2 = 15, 36 ÷ 3 = 12; L2 36 − 30 = 6, 6; L3 15 − 12 = 3, 6, 3, 2;
  L4 15, 15 × 2 = 30, 30; L5 60, 36 + 12 × 2 = 60.
- recap: none.

## Thumb (`lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px): **"How many steps?"** Figure: Figure A big, the moving escalator with Kim (violet) and
Lee (green) on it, chips `1 step/s · 20 steps` and `2 steps/s · 32 steps`, a `?` bracket along the stairs.
Never 80, 3 or any choice value; no bars with escalator shares, no captions, no choice row.

## meta.json text (step 7)
- **title** (69 chars): `AMC 8 Practice: Escalator Rate Problem — Two Walkers, How Many Steps?`
- **description**:
  ```
  AMC 8 practice problem on rate and time: two people walk up a moving escalator, solved by counting the steps two ways and by comparing the two rides. (Level 5 of 5)
  Kim walks up at 1 step per second and takes 20 steps. Lee walks up at 2 steps per second and takes 32. How many steps does the escalator have when it's stopped?
  Vantee splits each trip into your own steps and the escalator's steps, shows why each wrong choice is tempting, and gives you two new riders to try.

  <chapter lines from tts.py>

  Vantee is not affiliated with the MAA. AMC is a trademark of the Mathematical Association of America.

  Sound effects: Freesound (CC0).
  ```
- **pinned_comment**: `An escalator moves up at a steady speed. Kim walks up it at 1 step per second and takes 20 steps. Lee walks up it at 2 steps per second and takes 32 steps. How many steps are visible when the escalator is stopped?\n(A) 48  (B) 64  (C) 72  (D) 80  (E) 96\n\nComment your answer before you watch the solution!`
