# Builder brief: 2026-12-24-roll-one-two-three

Question `amc_practice_amc10_mock_test_template:c1-364` (AMC 10, level 4): "A fair six-sided die is rolled until each of 1, 2 and 3 has appeared at least once. What is the expected number of rolls?"
Choices A 9, B 10, C 11, D 12, E 18. Answer **C, 11**. `verify.py` asserts everything below. 57 lines.
Hook pattern: trap-first (as assigned). Sign-off: "You have got this!". App-first: `"mp4": "pending"`, no mp4 render.
Replace the "CHAPTERS" line in `videos/<slug>/meta.json` with the chapter list from `tts.py`.

## Look
- One shared `Die` component: rounded white square with pips (standard layouts). Colours everywhere: 1 = green #0cc281, 2 = purple #7b61ff, 3 = amber #f59e0b. Faces 4, 5, 6 = grey.
- "Lucky faces" strip: the six faces 1–6 in a row. Lucky = full colour with a glow ring; not lucky = grey, 35% opacity.
- "Collected" tray: three slots labelled 1, 2, 3. Empty = dashed outline, filled = the coloured die.
- Fractions use `\dfrac`, all digits at least 48 px. Stage above y = 860.

## Global rules
- Never show 11 as a result, 2 + 3 + 6 as a sum, or C highlighted before sol1-add line 1 (0-based: "Two, plus three, plus six…"). In particular no roll counter that passes through 11, and no simulated game of 11 rolls. The neutral choice row is fine.
- Never show 25 or the waits 3, 4, 6, 12 in variant / try2.
- Every number of rolls in the solutions is an average: label it "rolls on average" the first time in each scene.
- All example rolls are fixed data (below). No randomness.

## Scenes (line numbers are 0-based)
**intro** (chapter "The question", at most 8 s). From frame 0: dice 1, 2, 3 in colour, big, at x = 560, 960, 1360, y = 360.
L0: "6 rolls" appears under each die in step with the words, then `6 + 6 + 6 = 18?` below. L1: red ✗ over the 18; the three "6 rolls" become three bars that all start at the same left edge, one above the other (they overlap in time), label "waits overlap". Bars are equal length (each is an average of 6).

**question** (hold 0.5). Full question card visible from frame 0 of the scene, exact bank wording, 1/2/3 coloured. L0: the die rolls. L1: collected tray (empty) appears. L2: highlight "expected number of rolls". L3: choice row A 9, B 10, C 11, D 12, E 18, all neutral. L4: name line, no change.

**asked**. L0: "expected = average over many games". L1: tray with ticks, two sample orders such as `2 → 1 → 3` and `3 → 1 → 2`; small note "repeats are OK".

**try1** pause: question card, choices, `<Countdown seconds={5}>`.

**sol1-wait** (chapter "Solution 1: Stage by stage"). Faces strip top-left; equations on the right panel, one row per line.
L0: title "Tool: waiting for a lucky face". L1: only 3 lit, `\dfrac16`. L2: "W = average wait"; first term `1` with the tag "this roll".
L3: arrow loop from "miss, 5/6" back to "start"; add `+ \dfrac56 W`. L4: `W = 1 + \dfrac56 W`, then `W - \dfrac56 W = 1`, then `\dfrac16 W = 1`. L5: `W = 6` "rolls on average".
L6: light two faces (1 and 3); second short column: `W = 1 + \dfrac46 W`, then `\dfrac26 W = 1`, then `W = 3`.
L7: boxed rule `\text{average wait} = \dfrac{6}{\text{lucky faces}}`. Keep it in a corner for sol1-stages.

**sol1-stages** (hold 0.5). Three stage columns, left to right, centres x = 380, 960, 1540; faces strip on top, tray bottom.
L0: strip lights 1, 2, 3; column 1 header "Stage 1: 3 lucky faces". L1: `\dfrac63 = 2`. L2: 2 flies into the tray and goes grey in the strip; column 2 "2 lucky faces" (1 and 3 lit). L3: `\dfrac62 = 3`.
L4: 1 flies into the tray; only 3 lit; column 3 "1 lucky face", `\dfrac61 = 6` on "six more rolls". L5: underline 3 → 2 → 1 across the headers; tiny note "any order". Do not write plus signs or a total yet.

**sol1-add** (hold 1). L0: three bars placed end to end on one line, lengths to scale 2 : 3 : 6 (110 px per roll: x = 355 to 575, 575 to 905, 905 to 1565), with "2", "3", "6" inside; no total label. L1: `2 + 3 + 6 = 11` appears at the word "eleven", Answer badge "C · 11", chime at the END of the line. L2: pulse the 6 bar, label "6 of 11".

**sol2-game** (chapter "Solution 2: Fix the overlap"). L0: `18` with a small wrench or "repair" pill.
L1: seven dice in a row, numbered roll 1–7 underneath, appearing with the words: **5, 3, 6, 1, 3, 4, 2**. Centres x = 360 + 200·(k−1), y = 230.
L2: ring the FIRST 3 (roll 2), the 1 (roll 4), the 2 (roll 7). The second 3 (roll 5) stays un-ringed.
Three bars start at the row's left edge x = 260 and end at x = 260 + 200·t for t = 2, 4, 7: "3: 2", "1: 4", "2: 7", stacked at y = 360, 430, 500.
L3: `2 + 4 + 7 = 13`, red "too many"; tint the first two dice (counted 3 times).
L4: three pair chips, one after another: `{3, 1} → 2`, `{3, 2} → 2`, `{1, 2} → 4` (the earlier time). L5: `2 + 2 + 4 = 8`, `13 − 8 = 5`.
L6: `5 + 2 = 7` with a green check and "= 7 rolls". L7: general row, words not letters: `(first + middle + last) − (first + first + middle) + first = last`; cancel matching terms one by one (strike every cancelled term: on the left first and middle; in the bracket first and middle; then the remaining "− first" with "+ first").

**sol2-avg** (hold 1). Same three-part row, now with averages. L0: "true in every game → true on average". L1: three single dice, `3 \times 6 = 18`. L2: three pair chips {1,2}, {1,3}, {2,3}, each `\dfrac62 = 3`, then `3 \times 3 = 9`. L3: {1,2,3}, `\dfrac63 = 2`. L4: `18 - 9 + 2 = 11` with a green check. L5: pill "use it for the LAST of several waits running side by side".

**traps** (chapter "Common traps"). One card per choice, red border, letter and value; earlier cards stay small.
- L0–1 **E 18**: `6 + 6 + 6 = 18` as three bars end to end; L1: the bars slide back to one shared start (overlap).
- L2 **A 9**: `? + 3 + 6 = 9`, the stage 1 bar "2" missing (dashed red).
- L3–4 **B 10**: `1 + 3 + 6 = 10`; L4: faces 4, 5, 6 with "nothing new", then `1` corrected to `2`.
- L5–6 **D 12**: `11 + 1 = 12`; L6: last die = "game over", the extra roll struck out.

**variant** (chapter "Your turn: a variant"). Twelve-sided die drawn as a regular dodecagon outline with "12" (label "12-sided die"), plus a strip of numbers 1–12 with 1–4 coloured (4 = blue #3b82f6). L1: tray with four empty slots 1–4.
**try2** pause: variant card and `<Countdown seconds={5}>`.

**variant-sol** (hold 1). L0: strip, four stage columns "4, 3, 2, 1 lucky faces". L1: `\dfrac{12}{4} = 3`, `\dfrac{12}{3} = 4`, `\dfrac{12}{2} = 6`, `\dfrac{12}{1} = 12`. L2: `3 + 4 + 6 + 12 = 25` on "twenty-five", chime at the end.

**recap** (chapter "Recap", hold 1.5). L0: tray filling 3 → 2 → 1 still needed, "Break the wait into stages". L1: `\dfrac63 + \dfrac62 + \dfrac61 = 11` and "add the average waits". L2: `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook (96 px, red): **"6 + 6 + 6?"**. Figure: three big dice 1, 2, 3 in their colours, tilted slightly, with one grey die (5) rolling in behind. Never 11, no choice row, no 18.
Title: "Roll Until 1, 2 and 3 Show Up | AMC 10 Expected Value".
Pairs considered: (1) "Roll Until 1, 2 and 3 Show Up" + "6 + 6 + 6?" (chosen: the title states the whole puzzle and the thumb shows the wrong sum a viewer wants to argue with);
(2) "Roll a 1, 2 and 3: It's Not 18!" + "How Long?" (runner-up: the trap is in the title, but the thumb says nothing concrete);
(3) "Collect 1, 2 and 3 With One Die" + "18 Rolls?"; (4) "How Many Rolls to See 1, 2, 3?" + "Not 18!"; (5) "Waiting for Three Dice Numbers" + "Think It's 18?".
