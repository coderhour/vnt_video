# Build brief: 2026-12-24-ava-bo-cy-races

App-only AMC 8-style explainer, Level 4. Question `amc_practice_amc8_mixed_template:c1-090`. Answer **60** (index 2, C).
Variant (100 m races, gaps 10 and 20; Abe, Dee, Eli): **28**. Written new (NEAR); no parent scenes needed. No bank figure.
`narration.json` and `verify.py` are the contract.

Prompt (verbatim): "In a \(200\) m race, Bo is \(40\) m behind when Ava finishes. In another \(200\) m race, Cy is \(25\) m behind when Bo finishes. Each runner
always runs at the same speed. In a \(200\) m race between Ava and Cy, how many meters behind is Cy when Ava finishes?"
Choices in order: A 50, B 55, C 60, D 65, E 140.

## Rules for every scene
- Question card + A–E chips on screen by the end of `question`; chips stay for asked and try1.
- Shown == said: a number appears with the line that says it. Numbers >= 48 px, KaTeX >= 56 px, `\dfrac` only.
- Error red `#ef4343` for traps, success `#21c45d` for answers, primary `#0cc281`, secondary `#7b61ff`.
- Line numbers (L1, L2...) are 1-based within a scene. Pause scenes: `<Countdown seconds={5}>`, question still visible.
- Reveal lines get the one strong motion beat; chime at the END of the line.

## Figure
Horizontal race tracks 1200 px long, start at x = 360, finish flag at x = 1560. Ava green `#0cc281`, Bo purple `#7b61ff`, Cy orange `#f59e0b`; each a dot with a name tag and a trail.
- **Before the pause: OFF-scale, tag "not to scale".** Race 1: Bo 300 px behind the flag, label "40 m". Race 2: Cy 240 px behind, label "25 m". Race 3: Ava and Cy
  both at the start, gap "?". Never show 160, 175, 140 or a track with all three runners.
- **From sol1-freeze on: true scale, 6 px per metre** (Bo at 160 m = x 1320, Cy at 140 m = x 1200), tag "to scale".

## Scenes
- intro (1): three name dots in a row with ">" between them; "?" arc from Ava to Cy. No numbers.
- question (6): card + figure. L2 race 1. L3 race 2. L4 "same speed every time" chip, race 3 track. L5 "?" gap on race 3. L6 chips.
- asked (2): L1 Bo's tag glows in races 1 and 2; race 3 has none. L2 flag at Ava's finish, "gap = ?" (floating label, Cy not placed).
- try1: countdown.
- sol1-freeze (3): L1 one track, three lanes, all run, freeze as Ava hits the flag; Bo is shown, Cy's lane is covered by a "?" card. L2 `200 - 40 = 160`. L3 Cy's "?" pulses.
- sol1-cy (7): L1 small race-2 inset `200 - 25 = 175`. L2 `200 : 175 = 8 : 7`. L3 a block of 8 (Bo) over a block of 7 (Cy), "1 lost". L4 Bo's 160 m trail cut in 20 blocks of 8.
  L5 `160 - 20 = 140`, Cy appears at 140. L6 bracket Cy to Ava, "?". L7 big "60 m", chip C ticks.
- sol2 (7): L1-L2 bars 200 and 160, `\dfrac{160}{200} = \dfrac{4}{5}`. L3 `\dfrac{175}{200} = \dfrac{7}{8}`. L4 `\dfrac{7}{8} \times \dfrac{4}{5}`. L5 `= \dfrac{28}{40} = \dfrac{7}{10}` (two rows). L6 `\dfrac{7}{10} \times 200 = 140`, then `200 - 140 = 60`. L7 note.
- traps (5): chips row, each turns red in turn. D 65: `40 + 25 = 65` crossed (L1); race 2 with Bo at 200 beside the frozen race with Bo at 160 (L2). E 140 = Cy's trail.
  A 50 and B 55: ghost Cy 10 and 15 behind Bo (L4), then the true 20 (L5).
- variant (4) / try2: two short tracks, labels 10 m and 20 m, "not to scale" (draw both gaps equal), third track with "?". No choices.
- variant-answer (5): true scale 12 px per metre. L1 Dee at 90. L2 `\dfrac{80}{100} = \dfrac{8}{10}`. L3 `\dfrac{8}{10} \times 90 = 72`, Eli appears. L4 `100 - 72 = ?`. L5 big "28 m".
- recap (3): L1 two gap labels with a crossed "+". L2 fraction chain Ava, Bo, Cy. L3 `<SignOff start={at('recap', 2, 0.1)} text="On your marks!" />`.

## Must not be on screen early
60 as a result: before sol1-cy L7 (choice chip only). Cy's spot in the big race: before sol1-cy L5. 90, 72, 28: before variant-answer.

## Thumb
Chip "AMC 8 Practice", hook **"3 Runners, 2 Races"**. Figure: the two off-scale races with labels "40 m" and "25 m", and a third track with "?". No 60, no 65, no fractions, no choices.
