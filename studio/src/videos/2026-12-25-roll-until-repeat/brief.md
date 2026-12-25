# Builder brief: 2026-12-25-roll-until-repeat

Question `amc_practice_amc10_counting_template:c2-011` (AMC 10, level 4).

Bank prompt (question card, exact wording): A fair \(4\)-sided die with faces \(1,2,3,4\) is rolled again and again until a number appears for the second time. The count of rolls includes that last roll. What is the expected number of rolls?

Choices A 71/32, B 103/32, C 7/2, D 15/4, E 17/4. Answer **B, 103/32**. Variant (spinner with three equal colors): **26/9**. `verify.py` asserts every number below.
Core trick: roll n happens exactly when all earlier rolls are different, so add those chances: 1 + 1 + 3/4 + 3/8 + 3/32.
Hook pattern: surprise (as assigned). Three rolls of a four-number die contain a repeat with chance 5/8 (40 of 64), so "probably" is exact. Sign-off: `<SignOff text="Happy solving!" />`. App-first: `"mp4": "pending"`, no mp4 render.
Replace the "CHAPTERS" line in `videos/<slug>/meta.json` with the chapter list from `tts.py`.
`narration.json` has `captions` overrides for lines with fractions, keyed by the exact line text: if you reword a line, change its key too.

**Related, not duplicate:** `2026-12-01-socks-until-a-match` (without replacement, five colors, six socks at most). It adds chances too; here the 32-game dot chart, counted by columns and then by rows, is the main visual. Don't reuse its scenes.

## Packaging
Title + thumb-hook pairs considered:
1. **"How Many Rolls Until a Number Repeats?" + "Seen It Before?"** (chosen)
2. "4-Sided Die: How Soon Will It Repeat?" + "Same Number Again?"
3. "7/2 or 103/32? The Repeat Roll Puzzle" + "Roll. Roll. Stop!"
4. "Roll a Die Until It Repeats Itself" + "How Long?"
5. "3, 1, 4... When Does a Number Come Back?" + "Roll Again?"

Pair 1 beats pair 2 because its title is the phrase people search for (rolls until a number repeats), and the hook shares no key word with it.
Full title: "How Many Rolls Until a Number Repeats? | AMC 10 Probability" (59 chars). Thumb hook: **Seen It Before?** ("Before?" in red).

**Thumb** (`ThumbFrame`): chip "AMC 10 Practice". Figure: the four-sided die big, and a row of four big number tiles 3, 1, 4, ? (the last dashed). No fraction, no STOP, no dot chart, no "different" label.

## Look
- **Die**: a tetrahedron drawn as two flat faces. Local coordinates, y down: apex (0, -120), left (-125, 80), right (95, 95), far right (140, 25). Front face = apex, left, right (green #0cc281); side face = apex, right, far right (darker green #099f69); white 5 px edges. NO number on it: numbers on a real four-sided die are read in different ways, so the result always shows on a tile beside it. A roll = a small hop and wobble, then its tile appears.
- **Number tile**: 110 px rounded square, white digit. 1 green #0cc281, 2 purple #7b61ff, 3 amber #f59e0b, 4 blue #3b82f6. The repeating tile gets a red outline and a small "STOP" tag, and a thin arc joins it to its earlier twin.
- **Dot chart** (from sol1-avg to sol2-chances, and smaller in the traps): 32 columns = games, 5 rows = roll 1 to roll 5. Dot (column c = 0..31, row r = 1..5) at x = 300 + 44c, y = 250 + 85(r - 1), radius 16. So x runs 300 to 1664 and y runs 250 to 590.
  Columns run longest to shortest, so each row is one unbroken strip from the left: columns 0-2 have 5 dots, 3-11 have 4, 12-23 have 3, 24-31 have 2. Row lengths 32, 32, 24, 12, 3, total 103.
  Group colors by length: 2 rolls grey-blue #64748b, 3 rolls green, 4 rolls purple, 5 rolls amber. Leave these group colors off the tiles. Row labels "roll 1" ... "roll 5" right-aligned at x = 250. Row totals centred at x = 1760.
- Fractions use `\dfrac`, digits at least 48 px. Keep the stage above y = 860.
- All rolls and spins are fixed data, no randomness.

## Global rules
- 103/32 is only an unmarked choice until sol1-avg line 3. Badge "B 103/32" and chime at the END of that line. Do not show the total 103 before that line either.
- 7/2, 15/4 and 71/32 appear only as unmarked choices before traps.
- The words "still going", "add the chances" and the row totals stay off screen until Solution 2.
- The dot chart does not appear before sol1-avg.
- 2/3, 2/9 and 26/9 appear only in variant-sol, on their lines. try2 must not give a hint.
- Every spoken number is on screen at that moment. No decimals.

## Scenes (line numbers are 0-based)
**intro** (chapter "The question", at most 8 s). Frame 0: die at centre (520, 430), scale 1.7, with three empty dashed tile slots at the right (x 980, 1130, 1280, y 430).
L0: the slots fill 2, 4, 2; an arc joins the two 2s on "repeat". No "5/8" on screen. L1: the tiles clear to "? rolls".

**question**. The full question card is up from the scene's first frame, die beside it. L0: tiles 1, 2, 3, 4 pop as named. L1: underline "until a number appears for the second time". L2: underline "includes that last roll", then "expected number of rolls". L3: choices A, B, C land on their words. L4: D, E.

**asked**. L1: tiles 3, 1, 4, 1 land one by one; arc from the second tile to the fourth; STOP; counter ticks 1 to 4, "4 rolls". L2: keep the row; the 4 just before the last 1 is ringed grey "not only this one"; all three earlier tiles pulse on "ANY". L3: pill "expected number = average over many games".

**try1** pause: question card, choices, `<Countdown seconds={5}>`.

**sol1-range** (chapter "Solution 1: Roll by roll"). Five numbered slots, roll 1 to roll 5. L0: a tile in slot 1, tag "can't repeat"; slot 2 outlined, "earliest end". L1: tiles 2, 4, 1, 3 fill slots 1 to 4; slot 5 shows small 1, 2, 3, 4, all already used, tag "must repeat". L2: slots 2, 3, 4, 5 glow, bracket "ends here".

**sol1-new**. Same slots; under each, the four numbers as small chips, used ones greyed with a tick. Fixed example rolls 2, 4, 1.
L0: tag "new = not seen yet, keep going". L1: slot 1 "always new", then slot 2: 2 greyed, 1, 3, 4 lit, `\dfrac34`. L2: slot 3: 2 and 4 greyed, `\dfrac24`. L3: slot 4: 2, 4 and 1 greyed, `\dfrac14`. The strip `\dfrac34, \dfrac24, \dfrac14` stays as a small tracker.

**sol1-games**. Flow diagram left to right, no dot chart yet. "Playing" boxes along the top at y = 300, x = 300, 660, 1020, 1380: 32, 24, 12, 3; "over" boxes at y = 600 below the arrows, x = 480, 840, 1200, 1560: 8, 12, 9, 3. Arrow labels roll 2, roll 3, roll 4, roll 5.
L0: the box 32, tag "32 games". L1: `\dfrac14` drops 8 over, 24 go on. L2: `\dfrac24` ("half") drops 12, 12 go on. L3: `\dfrac34` drops 9, 3 go on. L4: all 3 drop; nothing goes on. Each "over" box carries its length: "2 rolls", "3 rolls", "4 rolls", "5 rolls".
The box 24 is games, the fraction 2/4 is a chance: write "24 games".

**sol1-avg** (hold 1.2). The dot chart grows in column groups; working rows below, y 650 to 830. L0: chart outlines only, no totals. L1: the 2-roll group lights, `8 \times 2 = 16`, then the 3-roll group, `12 \times 3 = 36`. L2: `9 \times 4 = 36`, `3 \times 5 = 15`. L3: `16 + 36 + 36 + 15 = 103`, then `\dfrac{103}{32}`, badge B, chime at the end. L4: `\dfrac{96}{32} = 3` small, and `\dfrac{103}{32}` a little more.

**sol2-rows** (chapter "Solution 2: Count the other way"). Same chart, working cleared, all dots one neutral color. L0: one column outlined "1 game", then one dot ringed "1 roll". L1: a vertical arrow (by game) fades to a horizontal one (by row). L2: rows 1 and 2 light, totals 32, 32. L3: row 3 lights, 24; tag "first 2 rolls different". L4: row 4, 12, "first 3 different"; row 5, 3, "first 4 different". L5: totals pulse in turn, then `32 + 32 + 24 + 12 + 3 = 103`.
Tags sit in the empty area right of the short rows (row 3 from x = 1370, row 4 from x = 850, row 5 from x = 450), and row 3's tag must end before x = 1700.

**sol2-chances** (hold 1.2). L0: each row total becomes a fraction over 32. L1: `\dfrac{32}{32} = 1`, `1`, `\dfrac{24}{32} = \dfrac34`, `\dfrac{12}{32} = \dfrac38`, `\dfrac{3}{32}`, each on its words; then the sum row `1 + 1 + \dfrac34 + \dfrac38 + \dfrac{3}{32}`. L2: `= \dfrac{103}{32}`, badge B, chime at the end. L3: pill "average = add the chance that each roll happens". L4: two cards: "who just stopped? 8, 12, 9, 3" and "who is still playing? 32, 24, 12, 3".

**traps** (chapter "Common traps", hold 1). One red card at a time, then parked in a row at the top.
L0: A: `\dfrac{103}{32} - 1 = \dfrac{71}{32}`; tiles 3, 1, 4, 1 with the last one missing. L1: C: `\dfrac{2+3+4+5}{4} = \dfrac{14}{4} = \dfrac72`. L2: bars 8, 12, 9, 3 over 2, 3, 4, 5 rolls; bars 12 and 3 glow as named.
L3: D: same bars; 2 and 3 rolls bracketed `8 + 12 = 20`. L4: `20 \times 3 = 60`, `12 \times 5 = 60`, `60 + 60 = 120`. L5: `\dfrac{120}{32} = \dfrac{15}{4}`; the 8 bar tagged "really 2 rolls", the 9 bar tagged "really 4 rolls"; "D is too big". L6: E: `\dfrac{17}{4} > \dfrac{15}{4}`, crossed out.
The story for D is a ceiling, "even if", not a claim about what students do.

**variant** (chapter "Your turn: a variant"). Spinner, centre (480, 430), radius 230, three 120° parts clockwise from 12 o'clock: red #ef4343 (0° to 120°), blue #3b82f6 (120° to 240°), gold #f59e0b (240° to 360°), each with its name written on it. The arrow rests mid-part: 60°, 180° or 300°.
L0: parts pulse in turn. L1: example chips blue, red, blue; the second blue gets STOP. No count. L2: full variant card with "expected number of spins, counting the last one".

**try2** pause: variant card, `<Countdown seconds={5}>`.

**variant-sol** (hold 1.5). Four rows, spin 1 to spin 4. L0: `1`, `1`, then two chips of different colors, `\dfrac23`. L1: three different chips, `\dfrac23 \times \dfrac13 = \dfrac29`. L2: a fifth row "spin 5: 0", struck. L3: `1 + 1 + \dfrac23 + \dfrac29 = \dfrac{9 + 9 + 6 + 2}{9} = \dfrac{26}{9}`, green badge, chime at the end; small `\dfrac{27}{9} = 3` beside it.

**recap** (chapter "Recap"). L1: pill "average number of steps = add the chance that each step happens". L2: tiles 3, 1, 4, all different, then an arrow "one more roll". L3: `SignOff`.
