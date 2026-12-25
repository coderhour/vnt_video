# Builder brief: 2026-12-25-spin-until-smaller

Question `amc_practice_amc10_counting_template:c2-013` (AMC 10, level 4).

Bank prompt (question card, exact wording): A spinner lands on \(1\), \(2\) or \(3\), each with chance \(\frac13\). It is spun again and again, and it stops at the first spin whose number is smaller than the number on the spin just before it. What is the expected number of spins, counting the last one?

Choices A 9/4, B 19/8, C 25/8, D 27/8, E 7/2. Answer **D, 27/8**. Variant (four equal parts, stop at the first BIGGER spin): **256/81**. `verify.py` asserts every number below. 60 lines.
Core trick: only the last number matters, so give each last number its own average of extra spins and solve from 3 down to 1; each step multiplies by 3/2, so (3/2)^3 = 27/8.
Hook pattern: trap-first (as assigned): a 3 feels lucky but ends the game fastest. Sign-off: `<SignOff text="Keep exploring!" />`. App-first: `"mp4": "pending"`, no mp4 render.
Replace the "CHAPTERS" line in `videos/<slug>/meta.json` with the chapter list from `tts.py`.
`narration.json` has `captions` overrides (fractions as 27/8, numbers as digits). They are keyed by the exact line text: if you reword a line, change its key too.

**Related, not duplicate:** `2026-11-30-climbing-die-rolls` (a tie stops, at most 7 rolls, solved by adding the chance of each roll with choose numbers). Here ties continue, the game has no longest length, and the method is one average per last number. Don't reuse its grid or Pascal visuals. That method also works here (triangular numbers over powers of 3), but it needs an endless sum, so it is left out.

## Packaging
Title + thumb-hook pairs considered:
1. **"Why a 3 Is Bad News on This Spinner" + "Think It's 19/8?"** (chosen)
2. "Spin Until It Drops: How Long?" + "Think It's 9/4?"
3. "This Spinner Game Has No Longest Round" + "Average = ?"
4. "One Spin Short: The 1-2-3 Spinner" + "Think It's 19/8?"
5. "How Long Until a Smaller Spin?" + "3 Is a Trap"

Pair 1 beats pair 4 because it raises a question by itself, while "One Spin Short" gives away how 19/8 goes wrong.
Full title (after review): "Is a 3 Lucky on This Spinner? | AMC 10 Expected Value". Thumb hook: **Think It's 19/8?**

**Thumb** (`ThumbFrame`): chip "AMC 10 Practice", hook "Think It's" / red "19/8?". Figure: the three-part spinner, big, arrow resting on the 3; under it four number tiles 1, 3, 3, 2 with a small red stop mark on the 2. No 27/8.

## Look
- One `Spinner` component: centre (0, 0), radius R, screen y down, angles clockwise from 12 o'clock.
  Three equal parts of 120°: 1 = 0° to 120° (right), 2 = 120° to 240° (bottom), 3 = 240° to 360° (left).
  Number centres at 0.58R: 1 (0.50R, −0.29R), 2 (0, 0.58R), 3 (−0.50R, −0.29R). White 6 px gaps.
  The arrow rests only in the middle of a part: 60° = 1, 180° = 2, 300° = 3. Spins are fixed data, no randomness.
- Colours everywhere, for sectors, tiles and averages: 1 = green #0cc281, 2 = purple #7b61ff, 3 = amber #f59e0b. Variant's 4 = blue #3b82f6.
- Number tile: 110 px rounded square, white digit. The tile that stops the game gets a red outline and a small "STOP" tag.
- Averages are written `E_1`, `E_2`, `E_3`, each always next to its tag "after a 1 / 2 / 3" in the matching colour. The voice says "the average after a three", never "E three".
- "A third of itself" is always drawn as a chip with a small loop arrow back to the row's own tag.
- Fractions use `\dfrac`, digits at least 48 px. Stage above y = 860. Left panel x 100 to 780 (spinner, tree), right panel x 860 to 1860 (rows).

## Global rules
- 27/8 is only an unmarked choice until sol1-one line 3, where it appears as `E_1`, tagged "after a 1", with NO choice badge, tick or chime.
  The green badge "D 27/8" and the chime come at the END of sol1-start line 3.
- 9/4 (sol1-two) and 19/8 (sol1-start) are also choices: show them as plain working, never next to their letters before the traps.
- No "× 3/2 per step" arrow between rows and no `(3/2)^3` before sol2-compare line 4. In Solution 1, "multiply by 3/2" belongs to a single row.
- Nothing about "only the last number matters" before sol1-memory.
- 4/3, 16/9, 64/27 and 256/81 only in variant-answer, on their lines. try2 must not highlight the 1.
- Every spoken number is on screen at that moment. Don't show decimals except `≈ 3.16` at the end of variant-answer.

## Scenes (line numbers are 0-based)
**intro** (chapter "The question", at most 8 s). From frame 0: spinner R = 270, centre (560, 430), arrow on 3 and that sector glowing. Right: a gold "lucky?" pill.
L0: on "It's a trap!" the pill turns red and shakes once: "trap!". L1: tiles 1, 3, 3 lay down at right, then a grey dashed tile "?" and "average = ?" (no stop, no count).

**question**. Full question card from the scene's first frame, spinner R = 170 beside it. L0: sectors pulse in turn, `\dfrac13` beside each. L1: underline "smaller than the number on the spin just before it". L2: underline "expected number of spins, counting the last one". L3: choices A, B, C land on their words. L4: D, E.

**asked**. L1: "expected = average over many, many games". L2: tiles 1, 3, 3, 2 land one by one on the words; an arrow 3 → 2 labelled "smaller"; STOP on the 2; counter 1 to 4, then "4 spins". L3: ring the pair 3, 3, "tie: keep going"; ring 3, 2, "smaller: stop".

**try1** pause: question card, choices, `<Countdown seconds={5}>`.

**sol1-memory** (chapter "Solution 1: work backwards"). L0: tiles 2, 2, 3 and an empty next slot; the first two tiles fade to 25%, the last glows. L1: three rows appear, top to bottom: `E_3` "after a 3", `E_2` "after a 2", `E_1` "after a 1", each "= ? more spins". The three rows stay as a tracker (top right) through sol1-start.

**sol1-three**. Left: tile 3, then an arrow "1 spin" to three branches, each `\dfrac13`: 3, 2, 1.
L0: the arrow and `E_3 = 1`. L1: branch 3 loops back to the start tile; `+ \dfrac13 E_3` is added on the same row. L2: branches 1 and 2 get STOP and "0 more". L3: the full row `E_3 = 1 + \dfrac13 E_3` glows.
L4: `E_3 - \dfrac13 E_3 = 1`, then `\dfrac23 E_3 = 1`; also a bar cut in three thirds, one third removed, the two left bracketed "= 1". L5: `E_3 = 1 \times \dfrac32 = \dfrac32`; the tracker fills.

**sol1-two**. Same tree from tile 2. L0: `1`; branch 1 gets STOP. L1: branch 2 loops back: `\dfrac13 E_2`. L2: branch 3 points to the tracker's `E_3 = \dfrac32`; side work `\dfrac13 \cdot \dfrac32 = \dfrac12`.
L3: `E_2 = 1 + \dfrac12 + \dfrac13 E_2`, then `\dfrac23 E_2 = \dfrac32`. L4: `E_2 = \dfrac32 \times \dfrac32 = \dfrac94`; the tracker fills.

**sol1-one**. Same tree from tile 1, no STOP anywhere. L0: `1`; tag "no way to stop here". L1: `\dfrac13 \cdot \dfrac94 = \dfrac34`, then `\dfrac13 \cdot \dfrac32 = \dfrac12`.
L2: `E_1 = 1 + \dfrac34 + \dfrac12 + \dfrac13 E_1`, then `E_1 = \dfrac94 + \dfrac13 E_1`, then `\dfrac23 E_1 = \dfrac94`. L3: `E_1 = \dfrac94 \times \dfrac32 = \dfrac{27}{8}`; the tracker fills, no badge.

**sol1-start** (hold 1). L0: `E_1` pulses with its tag "after a 1"; a dashed empty tile "first spin" appears in front. L1: `1 +`, then three branches `\dfrac13` to tiles 1, 2, 3, each linked to its average.
L2: `\dfrac{27}{8} + \dfrac{18}{8} + \dfrac{12}{8} = \dfrac{57}{8}` (show 9/4 → 18/8 and 3/2 → 12/8), then `\dfrac13 \cdot \dfrac{57}{8} = \dfrac{19}{8}`. L3: `1 + \dfrac{19}{8} = \dfrac{27}{8}`, badge D, chime at the end.

**sol2-same** (chapter "Solution 2: spot the pattern"). L0: two cards, "after a 1: 27/8" and "new game: 27/8", joined by "=". L1: left card: tile 1 → next spin, all three outcomes safe; right card: empty start → first spin, all three outcomes safe. L2: the cards merge; tag "new game = after a 1".

**sol2-compare**. Two aligned rows, same columns:
top `E_1 = 1 + \dfrac13 E_2 + \dfrac13 E_3 + \dfrac13 E_1`, bottom `E_2 = 1 + \dfrac13 E_2 + \dfrac13 E_3`.
L0: both rows. L1: matching columns glow as named. L2: the top's last piece `\dfrac13 E_1` gets a red ring. L3: it slides to the left side: `\dfrac23 E_1 = E_2`.
L4: `E_1 = \dfrac32 E_2`; then the same for the next pair: `E_2 = 1 + \dfrac13 E_3 + \dfrac13 E_2` over `E_3 = 1 + \dfrac13 E_3`, giving `E_2 = \dfrac32 E_3`. Small, but on screen, so "each step" is shown.

**sol2-chain** (hold 1). L0: chain `E_3 = \dfrac32` → `E_2 = \dfrac94` → `E_1 = \dfrac{27}{8}`, arrows labelled `\times \dfrac32`; then `\left(\dfrac32\right)^3 = \dfrac{27}{8}`, badge D, chime at the end. L1: pill "rows almost the same? compare first".

**traps** (chapter "Common traps"). One red card at a time, all four parked in a 2 × 2 grid by the end.
L0: B `\dfrac{19}{8}`: the row `1 + \dfrac{19}{8}` with the 1 struck in red, tag "first spin missing". L1: A `\dfrac94`: the chain with its last `\times\dfrac32` missing.
L2: C `\dfrac{25}{8}`: `E_1 = 1 + \dfrac34 + \dfrac12 + \dfrac13 E_1` with `\dfrac12` struck (tag "after a 3"), then small working `E_1 \to \dfrac{21}{8}`, `1 + \dfrac13\left(\dfrac{21}{8} + \dfrac{18}{8} + \dfrac{12}{8}\right) = \dfrac{25}{8}`.
L3: E `\dfrac72`: two solid tiles + `\dfrac32`, `2 + \dfrac32 = \dfrac72`. L4: the second tile flips 1, 2, 3; only the 3 gets the tag `\dfrac32` in green, the 1 and 2 a red cross.

**variant** (chapter "Your turn: a twist"). New spinner with four 90° parts: 1 = 0° to 90° (top right), 2 = 90° to 180° (bottom right), 3 = 180° to 270° (bottom left), 4 = 270° to 360° (top left); arrow rests at 45°, 135°, 225°, 315°.
L0: parts pulse in turn. L1: "BIGGER" in red; tiny example 3 → 4 STOP. L2: full variant card.

**try2** pause: variant card, `<Countdown seconds={5}>`.

**variant-answer** (chapter "The twist: the answer", hold 1). L0: tile 1 with branches 2, 3, 4 STOP and 1 looping back.
L1: `E_1 = 1 + \dfrac14 E_1`, `\dfrac34 E_1 = 1`, `E_1 = \dfrac43`. L2: `E_2 = 1 + \dfrac14 E_1 + \dfrac14 E_2 = E_1 + \dfrac14 E_2`, so `E_2 = \dfrac43 E_1`; then the ladder tiles 1, 2, 3, 4 with `\times\dfrac43` arrows (`\dfrac43, \dfrac{16}{9}, \dfrac{64}{27}`, last one "?").
L3: "new game = after a 4". L4: `\left(\dfrac43\right)^4 = \dfrac{4 \cdot 4 \cdot 4 \cdot 4}{3 \cdot 3 \cdot 3 \cdot 3} = \dfrac{256}{81} \approx 3.16`, green badge, chime at the end.
These `E` belong to the new spinner: clear every Solution 1 value from the screen first.

**recap** (chapter "Recap"). L0: three tiles 1, 2, 3, each with its average. L1: arrow from 3 to 2 to 1. L2: the intro spinner with its arrow on 3, "after a 3: only 3/2 more spins"; `SignOff` from 60% into the line.
