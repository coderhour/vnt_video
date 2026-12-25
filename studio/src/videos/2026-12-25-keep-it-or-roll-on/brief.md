# Builder brief: 2026-12-25-keep-it-or-roll-on

Question `amc_practice_amc10_mock_test_template:c1-369` (AMC 10, level 4, no bank figure).
Prompt (question card, exact wording): Kim rolls a fair six-sided die up to three times. After the first or second roll she may stop and keep that number; otherwise she keeps her last roll. If she plays to make her expected score as large as possible, what is her expected score?
Choices A 17/4, B 9/2, C 37/8, D 14/3, E 19/4. Answer **D, 14/3** (correct_index 3). Variant (spinner 1 to 4, up to three spins): **13/4**.
Core trick: work backwards from the last roll (7/2, then 17/4, then 14/3); keep a roll only when it beats the average of rolling on. So a 4 is kept on roll 2 but NOT on roll 1.

`verify.py` asserts every number below (all 4096 keep/roll plans, each over all 216 games). 59 lines: add at most one. Line numbers (L0...) are 0-based within a scene. `narration.json` has `caption_digits` plus a `captions` map: if a line is reworded, change its key too.
Hook pattern: **real-world setup** (game night), as assigned. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.
Related, not a duplicate: `2026-12-15-six-card-stop-game` (cards WITHOUT replacement, so the leftover deck changes each decision). This is the plain die version, where each stage has one value. Keep the look different: dice and boxes, no cards.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from `tts.py`.

## Look
- Dice: `Die` in `studio/src/videos/2026-12-14-dice-sum-duel/Composition.tsx` (white, rounded, dark pips). No die may tumble and settle on a number the line does not mention.
- Colours: kept = green #21c45d border and tag "keep"; roll on = purple #7b61ff border and tag "roll on"; traps = red #ef4343.
- **Stage strip** (sol1-last to sol1-first): three chips at the top, y = 110, x = 460 / 960 / 1460: "roll 1", "roll 2", "roll 3" in playing order, left to right. The current stage is bright. Under each, its value once found: roll 3 `\dfrac72`, roll 2 `\dfrac{17}4`, roll 1 `\dfrac{14}3`. A small arrow points right to left ("backwards").
- **Six boxes** (all of Solution 1, trap C): six equal boxes, one per number rolled, 210 x 190, centre x = 335 + 250(i - 1) for i = 1 to 6 (335 to 1585), centre y = 400. A small die i sits above each box (centre y = 250, size 70). The box holds what that roll is WORTH: the number itself when kept, or the roll-on value. All boxes have the same width, because all six rolls are equally likely.
- Working rows below the boxes, y = 580, 680, 780, one idea per row, `\dfrac`, digits at least 48 px. Stage above y = 860.

## Global rules
- Never show 14/3, 28/6 or a highlighted D before sol1-first L5 / L6 (the neutral choice row is fine). Never show 17/4 as a result before sol1-second L6, or 7/2 before sol1-last L2.
- intro, question, asked, try1: a first-roll 4 appears with two NEUTRAL buttons (Stop / Roll again). No winner, no values.
- Never show 13/4, "3" as a value of two spins, or keep/spin tags in variant / try2.
- Values are averages: tag them "worth ... on average", never "she will score".

## Scenes
**intro** (chapter "The question", at most 8 s). From frame 0: a game table, three dice slots; slot 1 holds a die showing 4, slots 2 and 3 are outlines with "?". L0: "keep just one" chip. L1: the 4 pulses, two neutral buttons "Stop" and "Roll again".

**question** (hold 0.5). Full card on screen from the scene's frame 0. L0: "up to three times" lights. L1: "may stop and keep". L2: "keeps her last roll". L3: "expected score as large as possible". L4 / L5: choices pulse as read, all neutral. L6: name line, no change.

**asked**. L0: "expected score = average over many games", a few small score chips (6, 2, 5, 4, ...) with no average shown. L1: die 4 fades out as a new die outline arrives, tag "gone". L2: two buttons "keep this number" / "roll on".

**try1** pause: question card, choices, `<Countdown seconds={5}>`.

**sol1-last** (chapter "Solution 1: Work backwards", hold 0.5). L0: the stage strip draws in, "roll 3" lights. L1: six boxes with 1 to 6, all green "keep"; row `1+2+3+4+5+6 = 21`. L2: `\dfrac{21}{6} = \dfrac72 = 3\tfrac12`; it flies under "roll 3".

**sol1-second** (hold 1). L0: "roll 2" lights; the boxes are empty, dice 1 to 6 above; a scale "keep" vs `3\tfrac12`. L1: a horizontal number line 1 to 6 at y = 620 (x = 460 to 1460, 200 px per unit) with a purple mark at 3.5 (x = 960); 4, 5, 6 turn green, then 1, 2, 3 purple. L2: the number line leaves; boxes 4, 5, 6 fill with 4, 5, 6. L3: boxes 1, 2, 3 fill with `\dfrac72` each. L4: `4+5+6 = 15`, then `3\times\dfrac72 = \dfrac{21}{2}`. L5: `\dfrac{30}{2}+\dfrac{21}{2} = \dfrac{51}{2}`, then `\dfrac{51}{2}\div 6 = \dfrac{51}{12}`. L6: `= \dfrac{17}{4} = 4\tfrac14`; it flies under "roll 2".

**sol1-first** (hold 1). L0: "roll 1" lights, the intro's die 4 returns with its two buttons. L1: two chips side by side: "1 roll left: 3½" (4 beats it, green) and "2 rolls left: 4¼" (the strong beat). L2: `4 < 4\tfrac14`, the "Roll again" button lights purple; the same number line with the mark at 4.25 (x = 1110): only 5 and 6 are green. L3: boxes 5 and 6 fill, `5+6 = 11`. L4: boxes 1 to 4 fill with `\dfrac{17}{4}`, `4\times\dfrac{17}{4} = 17`. L5: `11+17 = 28`, `\dfrac{28}{6}`. L6: `= \dfrac{14}{3}` on its words, Answer badge "D", chime at the END of the line.

**sol2** (chapter "Solution 2: Play 36 games", hold 1). Three rows, one per roll, centre y = 230, 430, 630. Each row has six cells, 150 x 130, centre x = 290 + 170(i - 1) (290 to 1140), a die i in each cell and "x games" under it; row label at x = 110 ("roll 1", ...). Right panel x 1280 to 1860 for points. L0: "36 games", tag "fair share = what happens on average". L1: row 1 cells "6 games" each; 5 and 6 turn green. L2: panel `6\times5 = 30`, `6\times6 = 36`, "66 points". L3: cells 1 to 4 turn purple, "36 − 12 = 24 games" slides down; row 2 cells "4 games" each. L4: 4, 5, 6 green, panel `4\times(4+5+6) = 60`. L5: "24 − 12 = 12 games" slides down; row 3 cells "2 games" each, all green, panel `2\times21 = 42`. L6: `66+60+42 = 168`. L7: `\dfrac{168}{36} = \dfrac{14}{3}`, tag "divide both by 12", green check, chime. L8: pill "No fractions until the end", then "backwards first → which rolls to keep".

**traps** (chapter "Common traps", hold 0.5). One red card per choice; earlier ones stay small on the left. L0 **C 37/8**: the six boxes with box 4 wrongly green, holding 4. L1: `4+5+6 = 15`, `3\times\dfrac{17}4 = \dfrac{51}4`, `\dfrac{60}4+\dfrac{51}4 = \dfrac{111}{4}`. L2: `\dfrac{111}{24} = \dfrac{37}{8}`, then `\dfrac{112}{24}-\dfrac{111}{24} = \dfrac1{24}`, tag "too low". L3 **A 17/4**: the stage strip with roll 1 missing. L4 **B 9/2**: `4\tfrac14 \to 4` struck in red, `\dfrac{11+4\times4}{6} = \dfrac{27}{6} = \dfrac92`. L5 **E 19/4**: `36\times\dfrac{19}{4} = 171`. L6: `171 > 168`, tag "above the best plan: impossible".

**variant** (chapter "Your turn: a variant"). A spinner with four EQUAL quarters 1, 2, 3, 4, three spin slots with "?". L1: "stop and keep" / "3rd spin: must keep". L2: "largest expected score?".

**try2** pause: variant card and `<Countdown seconds={5}>`.

**variant-sol** (hold 1). Strip "spin 1, spin 2, spin 3" as before and FOUR boxes, 210 x 190, centre x = 585 + 250(i - 1) (585 to 1335), centre y = 400. L0: `\dfrac{10}{4} = 2\tfrac12` under spin 3. L1: boxes 3, 4 green with 3, 4; boxes 1, 2 purple with `2\tfrac12`. L2: `3+4+5 = 12` (show `2\tfrac12+2\tfrac12 = 5`), `12\div4 = 3` under spin 2. L3: box 4 green with 4; box 3 half green, half purple, tag "tie: 3 = 3". L4: boxes 1, 2, 3 all hold 3; `3+3+3+4 = 13`. L5: `\dfrac{13}{4}` on its words, green check, chime at the end.

**recap** (chapter "Recap", hold 1.5). L0: the stage strip fills right to left: 7/2, 17/4, 14/3. L1: "keep" ticks under each: roll 3 "keep all", roll 2 "keep 4, 5, 6", roll 1 "keep 5, 6". L2: SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook (96 px): **"Happy with 4?"**, "with 4?" in red. Figure: one big die showing 4 (about 330 px, tilted 8 degrees) in front of two smaller faded dice with "?" faces. No fractions, no choices, no 14/3, no buttons.
Title: "3 Rolls, Keep 1: Best Average Score? | AMC 10 Probability" (57 characters).
Pairs considered:
1. "3 Rolls, Keep 1: Best Average Score?" + "Happy with 4?" (chosen: the title is the whole game, the thumb is its one hard decision, and no word repeats)
2. "You Rolled a 4. Roll Again?" + "Stop here?" (runner-up: too close to the six-card game's title and thumb)
3. "Stop or Roll Again? The 3-Roll Dice Game" + "Keep the 4?"
4. "When Should Kim Stop Rolling?" + "One more try?"
5. "The Dice Game You Solve Backwards" + "Start at the end" (gives the method away)
Searches it should match: "AMC 10 expected value dice problem", "roll a die up to three times expected score", "AMC 10 probability".
