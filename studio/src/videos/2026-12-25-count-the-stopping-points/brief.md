# Builder brief: 2026-12-25-count-the-stopping-points

Question `amc_practice_amc10_number_theory_template:c1-932` (AMC 10, level 4): How many different numbers between 0 and 1 can be written as a/b with integers 1 ≤ a < b ≤ 30 and are terminating decimals?
Choices: A 31, B 43, **C 51** (correct), D 58, E 82. Variant (b ≤ 40): 83. `verify.py` asserts every number below.
Core trick: count each number once by its simplest-form bottom (only 2s and 5s), then count the tops that share no factor with it.
Line refs = `scene[i]`, 0-based. Hook pattern: **trap-first** (82, paid off at `traps[3]`–`traps[4]`).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.

Title + thumb pairs considered:
1. **"Can You Count the Decimals That Stop? | AMC 10 Number Theory" + "Ends or Loops?"** (chosen)
2. "435 Fractions: How Many Stop? | AMC 10 Terminating Decimals" + "Ends or Loops?"
3. "It Looks Easy: Count These Decimals | AMC 10 Number Theory" + "Which Ones End?"
4. "31 or 51 Decimals That Stop? | AMC 10 Number Theory" + "Count Again"
5. "3 Rulers, 1 Fraction Puzzle | AMC 10 Number Theory" + "Do They Line Up?"
Chosen over #2 because #2 reads like the siblings about 400 and 499 fractions, and 435 counts fractions while the question counts numbers.

## Global rules
- Before `sol1-answer[2]`: never show 51 or highlight C. (The choices row on the question card is fine.)
- 82 is on screen in `intro` and in `traps`; 58 first appears at `sol2-overlap[4]`; 43 only in `traps` (besides the choices row).
- Before `sol1-once[1]`: don't state "one simplest form each". Before `sol2-overlap[0]`: no highlight on lined-up marks.
- Before `variant-sol[4]`: never show 83. Before `variant-sol[1]`: no 32 or 40 as an allowed bottom in the variant scenes.
- "Top" = a, "bottom" = b. Fractions as `\dfrac`. Repeating decimals always get a bar or dots.
- Colours: 2s primary `#0cc281`, 5s secondary `#7b61ff`, correct `#21c45d`, traps / struck items `#ef4343`.
- Maths ≥ 48 px, stage above y ≈ 860, long rows end before x ≈ 1880. `<Countdown seconds={5}>` on both pause cards.

## Figures
**Number line** (intro, sol1-once): x = 260 + 1400·v, y = 560, ends labelled 0 and 1.

**Three rulers** (sol2, trap D): 0 at x = 200, 1 at x = 1800, so x = 200 + 1600·v. Baselines y = 220 (sixteenths, step 100 px), y = 420 (twentieths, step 80 px), y = 620 (twenty-fifths, step 64 px). Ticks 50 px tall, 5 px wide; the end ticks 0 and 1 are grey and never counted. Left tag in x 40–170: `\dfrac{1}{16}`, `\dfrac{1}{20}`, `\dfrac{1}{25}`. Compute every tick from k/n, so marks line up only when they are equal. Near misses that must NOT look joined: 1/25 and 1/20 are 16 px apart, 1/16 and 1/20 are 20 px apart, 1/16 and 2/25 are 28 px apart. Rulers 1 and 3 have two pairs only 4 px apart: 7/16 (x = 900) and 11/25 (x = 904), 9/16 (x = 1100) and 14/25 (x = 1096). Never draw a guide line through them; `sol2-overlap[3]` shows a zoom inset.
Lined-up marks: rulers 1–2 at 1/4, 1/2, 3/4 (x = 600, 1000, 1400); rulers 2–3 at 1/5, 2/5, 3/5, 4/5 (x = 520, 840, 1160, 1480).

**Bottoms table** (sol1-bottoms to sol1-answer): eight rows in two columns, left bottoms 2, 4, 8, 16, right bottoms 5, 10, 20, 25. Each row: bottom | its factors | tops | count.

## Scenes
- **intro**: frame 0 shows the number line with one dot at 1/2 (x = 960) and the card `\dfrac12` above it. [0] big "82?" gets a red cross. [1] cards `\dfrac24`, `\dfrac36`, `\dfrac{5}{10}` drop onto the SAME dot, fanned above it.
- **question**: full question card + choices row from the scene's first frame. [0] name line, no wordmark. [1] sweep "integers 1 ≤ a < b ≤ 30". [2] sweep "different numbers between 0 and 1". [3] sweep "terminating decimals".
- **asked**: [0] `\dfrac38 = 0.375` tag "stops", `\dfrac13 = 0.333…` tag "forever". [1] `\dfrac12 = \dfrac24`, "2 fractions, 1 number".
- **try1**: pause card, question and choices still visible.
- **sol1-rule** (rows): [0] "stops = whole number over 10, 100, 1000, …". [1] "10 = 2 × 5", "100 = 2 × 2 × 5 × 5", "1000 = 2 × 2 × 2 × 5 × 5 × 5". [2] `\dfrac{375}{1000} \to \dfrac{3}{8}`, bottom factors struck: all three 5s go, three 2s stay; pill "simplest bottom: only 2s and 5s". [3] "8 = 2 × 2 × 2" under `\dfrac38`. [4] `\dfrac{3 × 5 × 5 × 5}{8 × 5 × 5 × 5} = \dfrac{375}{1000} = 0.375`.
- **sol1-once**: number line returns. [0] `\dfrac12`, `\dfrac24`, `\dfrac36` land on the dot at 1/2. [1] `\dfrac12` glows green with tag "simplest form", the other two fade. [2] `\dfrac36 \to \dfrac12`, "6 → 2, still ≤ 30".
- **sol1-bottoms**: table builds, counts empty. [0] 2, 4 = 2·2, 8 = 2·2·2, 16 = 2·2·2·2; "32" appears struck red. [1] 5, 10 = 2·5, 20 = 2·2·5; "40" struck. [2] 25 = 5·5; "50" struck. [3] "1" struck grey with "whole numbers only"; tag "8 bottoms".
- **sol1-tops**: [0] example `\dfrac{6}{16} = \dfrac{3}{8}`, the shared 2 marked red, "already counted under 8". [1] bottom 16 with chips 1–16, odds lit, evens grey, "half". [2] counts 1, 2, 4, 8 fill in one by one. [3] chips 1 2 3 4, count 4. [4] chips 1–9: lit 1, 3, 7, 9; 5 struck; count 4. [5] odds 1, 3, …, 19; 5 and 15 struck; "10 − 2 = 8". [6] chips 1–24 in rows of 5 so 5, 10, 15, 20 form the last column, struck; "24 − 4 = 20".
- **sol1-answer**: [0] left column "1 + 2 + 4 + 8 = 15". [1] rows 5, 10, 20 "4 + 4 + 8 = 16", then "15 + 16 = 31". [2] "31 + 20 = 51", badge C, chime at the end of the line.
- **sol2-rulers**: [0] three blank bars, only 0 and 1. [1] ruler 1 ticks draw left to right, "15 marks"; the ticks for halves, fourths and eighths pulse taller in turn. [2] ruler 2, "19 marks"; fourths, fifths, tenths pulse. [3] ruler 3, "24 marks". [4] chips under the rulers' right-hand tags: 2, 4, 8, 16 → ruler 1; 5, 10, 20 → ruler 2; 25 → ruler 3.
- **sol2-overlap**: [0] vertical green links join rulers 1–2 at 1/4, 1/2, 3/4 with labels. [1] "divide both 16 and 20: 1, 2, 4", 1 greyed "whole numbers"; "3 repeats". [2] violet links join rulers 2–3 at the fifths, "4 repeats". [3] "16 = 2·2·2·2", "25 = 5·5", "no shared factor"; no link; zoom inset on 7/16 = 0.4375 and 11/25 = 0.44, "close, not equal". [4] "15 + 19 + 24 = 58", then "58 − 3 − 4 = 51 ✓" in the band y 720–850. [5] pill "few rulers → count marks, remove repeats".
- **traps** (one card each): [0] "1 + 2 + 4 + 8 + 4 + 4 + 8 = 31", "missing 25 = 5 × 5: +20". [1] "51 − 8 = 43", "missing 16" (missing 20 instead gives the same number; optional small note). [2] "15 + 19 + 24 = 58", "7 repeats still inside". [3] "1 + 3 + 4 + 7 + 9 + 15 + 19 + 24 = 82" with bottoms 2, 4, 5, 8, 10, 16, 20, 25 over the terms. [4] `\dfrac12 = \dfrac24 = \dfrac48 = \dfrac{5}{10} = \dfrac{8}{16} = \dfrac{10}{20}`, counter 1 to 6 (3/6 is not in this list: 6 isn't one of the eight bottoms).
- **variant**: card "How many different numbers between 0 and 1 can be written as a/b with 1 ≤ a < b ≤ 40 and are terminating decimals?", the 40 highlighted at [0].
- **try2**: pause card, variant card visible.
- **variant-sol**: [0] the eight old bottoms as chips, "51". [1] strip 31–40, only 32 = 2·2·2·2·2 and 40 = 2·2·2·5 light up. [2] "odd tops of 32: 16". [3] odds 1–39 in rows of 5 (1 3 5 7 9 / 11 …), 5, 15, 25, 35 struck; "20 − 4 = 16". [4] "51 + 16 + 16 = 83", chime at the end of the line.
- **recap**: [0] `\dfrac24, \dfrac48 \to \dfrac12`, "count once". [1] pill "simplest bottom: only 2s and 5s". [2] SignOff.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook "Ends or / **Loops?**" (96 px, "Loops?" in red). Figure: a 2 × 2 block of big white fraction tiles, `\dfrac{3}{8}`, `\dfrac{5}{12}`, `\dfrac{7}{25}`, `\dfrac{6}{30}`, all in the same neutral style (no green/red, no decimals, no factors). No 51, no choices.
