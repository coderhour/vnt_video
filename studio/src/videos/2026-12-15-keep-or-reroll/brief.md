# Builder brief: 2026-12-15-keep-or-reroll

Question `amc_practice_amc10_counting_template:c2-027` (AMC 10, level 5). Answer **245/432, choice E** (index 4).
`verify.py` asserts everything below (run it: `python3 studio/src/videos/2026-12-15-keep-or-reroll/verify.py`).
Hook pattern: **which is bigger / guess first** ("Keep a 3, or roll again?"). Sign-off: "Keep exploring!".
60 narration lines (`caption_digits: true`). App-first: `meta.json` has `"mp4": "pending"`; do NOT render video.mp4.

## Thumb hook (chosen with the title)
Title: "Keep a 3 or Roll Again? A Dice Duel | AMC 10 Probability" (56 chars).
Thumb hook: **"Stay or Risk It?"** (no word shared with the title).
Pairs considered: (1) chosen; (2) "One Reroll Each: Who Wins the Dice Duel?" / "Who Wins?" (too long, 62);
(3) "Alice Rolls a 3. Should She Keep It?" / "Risk It?"; (4) "Bob Sees Her Roll, Then Rolls" / "Who Wins?";
(5) "The Dice Game Where a 4 Barely Wins" (gives the rule away). (1) beat (3): it names the real decision
in the words a parent types ("roll again", "dice").

## Characters / colours
- Alice = primary green `#0cc281` (her die, her labels). Bob = secondary purple `#7b61ff`.
- Dice: big rounded squares (~180 px) with pips (not digits). A "?" die (dashed outline) = a roll not made yet.
- Two buttons under Alice's die: "Keep" (green outline) and "Roll again" (purple outline, curved-arrow icon).

## Global rules
- Never show 245/432 or the word "rerolls a 3" before `sol1-compare` line 1 (the hook's answer: a 3 is rerolled, revealed on sol1-compare line 1).
- Never show "keep 4, 5, 6" before sol1-compare line 3.
- Never show 245/432 (or 735) before `sol1-total` line 5 ("Two hundred forty-five over ..."); chime at the END of that line.
- Tie goes to Alice: whenever a tie is mentioned, show "tie → Alice" in green.
- 91/216 is NOT the answer (it is choice A): when it appears as the reroll value, keep it neutral grey/purple, never in the green answer style.
- All fractions with `\dfrac`, ≥ 48 px. Stage above y ≈ 860.

## Scenes

**intro** (frame 0): Alice's die showing **3** pips, centre-left (x≈640, y≈420), label "Alice". The two buttons "Keep" | "Roll again" under it, with a large "?" between them. Small "Guess first!" pill top right. Nothing else.

**question**: full prompt text card (left, ~1100 px wide) + the five choices row (A 91/216, B 187/432, C 349/648, D 365/648, E 245/432) visible by ~8 s. Right side: mini timeline diagram: [Alice: roll → keep / roll once more] → [Bob sees it → keep / roll once more] → "Bob wins if bigger". Highlight each part as it is read (line 1 Alice's die, line 2 the two buttons, line 3 Bob's die + eye icon, line 4 "bigger → Bob, otherwise → Alice", line 5 "Both play their best" + the question).

**asked**: line 1 name line (no visual change). Line 2: "at most 1 second chance each" chip, and "tie → Alice" chip in green. Line 3: goal box "P(Alice wins), both play their best".

**try1** (pause, hold 5): PauseCard with `<Countdown seconds={5}>`, question card and choices still visible.

**sol1-bob** (chapter "Solution 1: Work backward from Bob"):
- L1: arrow sweeping right→left over the timeline ("work backward"), Bob highlighted.
- L2: Alice's final die shows **4**. Bob's first die rolls to a 5 (bigger, green check, "keep it, he wins").
- L3: Bob's first die shows a 2 (≤ 4): "keep = sure loss" in red; it greys out; a "?" second die appears ("a new roll can only help").
- L4: text "Alice wins ⇔ BOTH of Bob's rolls ≤ 4", "BOTH" emphasised.

**sol1-grid**: 6×6 grid (cell 70 px, top-left at x≈200, y≈180; columns = Bob's 1st roll 1–6 labelled across the top, rows = Bob's 2nd roll 1–6 labelled down the left; row 1 at the TOP so "four or less" is the top-left block).
- L1: grid draws in, caption "6 × 6 = 36".
- L2: shade the top-left **4×4** block green (16 cells), label "4 × 4 = 16 of 36". These are the pairs where Alice (on 4) wins.
- L3: on the right panel, formula `P(\text{Alice wins} \mid a) = \dfrac{a^2}{36}`; quickly flash the a×a block for a = 1..6 (1, 4, 9, 16, 25, 36 cells), stepping one size at a time, then show the row of six values 1/36, 4/36, 9/36, 16/36, 25/36, 36/36.

**sol1-reroll**:
- L1: Alice's die becomes a "?" die, six faces fanned out, each "1/6".
- L2: `\dfrac{1+4+9+16+25+36}{6 \times 36}`.
- L3: the numerator adds term by term to **91**.
- L4: `= \dfrac{91}{216}` in purple, label "roll again", "a bit under 1/2" with a small bar at ~0.42 next to a 1/2 tick.

**sol1-compare** (the hook payoff; one strong motion beat): two-pan balance or two bars side by side: "Keep" vs "Roll again = 91/216".
- L1: die shows 3: Keep bar `\dfrac{9}{36}`.
- L2: it converts to `\dfrac{54}{216}`; bar 54 vs 91: Roll again wins → stamp "3: ROLL AGAIN".
- L3: die shows 4: Keep `\dfrac{16}{36} = \dfrac{96}{216}`.
- L4: bar 96 vs 91, "just barely!" → stamp "4: KEEP". Then a strip of six dice 1–6 tags: 1, 2, 3 "roll again" (purple), 4, 5, 6 "keep" (green).

**sol1-total**:
- L1: dice 1, 2, 3 grouped: "3 of 6 = 1/2" → worth `\dfrac{91}{216}`.
- L2: row `\dfrac{1}{2} \times \dfrac{91}{216} = \dfrac{91}{432}`.
- L3: dice 4, 5, 6 grouped: `\dfrac{16}{36} + \dfrac{25}{36} + \dfrac{36}{36} = \dfrac{77}{36}`.
- L4: row `\dfrac{1}{6} \times \dfrac{77}{36} = \dfrac{77}{216} = \dfrac{154}{432}`.
- L5: `\dfrac{91}{432} + \dfrac{154}{432} = \;?`
- L6: Answer reveal `\dfrac{245}{432}`, choice E highlighted (success green), chime at line end.
- L7: "≈ 57%" chip; small callback to the hook: die 3 → "roll again".

**sol2-board** (chapter "Solution 2: One scoreboard"): a table with 6 columns (first roll 1–6) and 3 rows: "Keep (out of 216)", "Roll again", "Best".
- L1: empty table appears, header "everything out of 216".
- L2: `\dfrac{a^2}{36} = \dfrac{6a^2}{216}` (×6 on top and bottom shown with arrows).
- L3: Keep row fills one cell at a time: 6, 24, 54, 96, 150, 216.
- L4: Roll-again row fills: 91 in every cell.
- L5: Best row: circle the bigger of each column (91, 91, 91, 96, 150, 216), then sum `= 735`.
- L6: `\dfrac{735}{6 \times 216} = \dfrac{735}{1296}`.
- L7: `\dfrac{735 \div 3}{1296 \div 3} = \dfrac{245}{432}` with a green check "matches!".
- L8: tip card "Every choice has a score → take the bigger one".

**traps** (chapter "Common traps"): one red trap card per choice, each with its working.
- L1: A `\dfrac{91}{216}`: "always keep first roll"; show the table with the Keep row used for all six: 6+24+54+96+150+216 = 546, 546/1296 = 91/216.
- L2: B `\dfrac{187}{432}`: "Bob's chance".
- L3: `432 - 245 = 187`; "who are you rooting for?".
- L4: C `\dfrac{349}{648}`: "also keeps a 3".
- L5: scoreboard best row with the 3-column swapped to 54 (red): 91+91+54+96+150+216 = 698 → `\dfrac{698}{1296} = \dfrac{349}{648}`.
- L6: D `\dfrac{365}{648}`: "rerolls a 4".
- L7: best row with the 4-column swapped to 91 (red): 91+91+91+91+150+216 = 730 → `\dfrac{730}{1296} = \dfrac{365}{648}`.
- L8: number line showing 698, 730, 735 out of 1296 close together; 735 green, "compare exactly".

**variant** (chapter "Your turn: a four-sided die"): a d4 (tetrahedron or a 4-face strip) labelled 1–4, same rules card, question "P(Alice wins)?" No choices.
**try2** (pause, hold 5): `<Countdown seconds={5}>`, variant card visible.

**variant-answer** (chapter "Four-sided die: the answer"):
- L1: 4×4 grid (top-left block idea) with `\dfrac{a^2}{16}`.
- L2: `\dfrac{1+4+9+16}{4 \times 16} = \dfrac{30}{64} = \dfrac{15}{32}`.
- L3: `\dfrac{a^2}{16} = \dfrac{2a^2}{32}`; Keep row: 2, 8, 18, 32.
- L4: Roll-again row 15, 15, 15, 15; tags: 1, 2 roll again; 3, 4 keep.
- L5: Best row 15, 15, 18, 32 → 80, over `4 \times 32 = 128`.
- L6: `\dfrac{80}{128} = \dfrac{5}{8}` revealed AFTER the `<short pause>`, chime at line end.

**recap** (chapter "Recap"): L1 card "Solve the LAST player first." L2 card "Compare keeping with the average of rolling again → take the better one." L3 `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Thumb (`<slug>-thumb`, `ThumbFrame`, chip "AMC 10 Practice")
Hook **"Stay or Risk It?"** at 96 px. Figure: big die (≈ 380 px) showing **3** pips in green on the left; a curved purple arrow from it to a dashed "?" die on the right. Small Bob die (purple, "?") behind/below is optional. No numbers other than the 3 pips, no fractions, no answer, no choices.
