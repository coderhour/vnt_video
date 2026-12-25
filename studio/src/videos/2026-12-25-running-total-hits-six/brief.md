# Builder brief: 2026-12-25-running-total-hits-six

Question `amc_practice_amc10_mixed_template:c4-112` (AMC 10, level 4).
Prompt: A fair six-sided die is rolled again and again, and a running total of the numbers rolled is kept. What is the probability that the running total is exactly \(6\) at some point?
Choices: A 1/6, B 2/7, **C 16807/46656** (correct), D 117649/279936, E 1/2.
Core trick: p_n = (1/6)(1 + p_1 + … + p_{n−1}), so each step up multiplies by 7/6: p_6 = 7⁵/6⁶. Other way (shown first): list the ways by number of rolls, 1, 5, 10, 10, 5, 1 (cuts in 5 gaps).
Variant: a fair 4-sided die, total exactly 4 → 1/4 · (5/4)³ = **125/256**.
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4.
`verify.py` asserts every number below. Hook pattern: **which is bigger / guess first** (as assigned): total 6 or total 7? Answered in `traps[5]`: 6 (≈ 36%) beats 7 (≈ 25.4%).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.

Title: "Easier to Hit: 6 or 7? | AMC 10 Dice Probability". **Thumb hook: "Land or Skip?"**
Pairs considered: (1) the chosen one; (2) "Will the Total Land on 6? | AMC 10 Probability" + "Or Jump Over?"; (3) "Keep Rolling: Do You Ever Hit 6? | AMC 10 Probability" + "It's Not 50-50"; (4) "One Die, One Target: 6 | AMC 10 Dice Problem" + "Think It's 1/6?"; (5) "The 7/6 Dice Pattern | AMC 10 Probability" + "Look Back Once".
(1) beat (2) because it is a question anyone can guess at a glance, and the video opens with exactly it.

Line refs are `scene[line]`, 0-based.

## Global rules
- Colours: token and current total purple `#7b61ff`; hits and the target 6 green `#0cc281`; jumps over and traps red `#ef4343`; list pieces: "start" (the 1 for total 0) grey, new piece orange.
- **Never show 16807, 46656 or 36% as a result, or highlight C, before `sol1-add`** (46656 at `[1]`, 16807 and C at `[2]`). The plain choice row with all five choices is fine from `question[3]`.
- **Never show any chance for total 6 or 7 (number or bar) before the lines that give it**: 6 at `sol1-add[2]`, 7 at `traps[5]`. The hook stays unanswered: no bar or size hint in `intro`.
- **Never show ×7/6 before `sol2-small[3]`.** Never show 7⁵ before `sol2-finish[1]`.
- **Variant: no 5/4 before `variant-a[2]`, no 125 or 256 before `variant-a[3]`.**
- The token hops tile to tile in one arc per roll (from 0 to 2 in ONE arc for a roll of 2). It never slides or touches the tiles in between: a touched tile would look like a hit.
- Animated example rolls are fixed, never "random", and never presented as data about how often 6 is hit.
- Fractions with `\dfrac`, digits ≥ 48 px, rows end before x ≈ 1880, stage above y ≈ 860. In JS strings double the KaTeX backslashes.

## Figures
- TRACK: 10 square tiles for totals 0–9, 120 px wide, centers x = 240 + 160·k (240 … 1680), one row; y = 560 when it is the only figure, y = 760 in a scene that also has rows. Tile 0 is labelled "start" below. Arc heights grow with the roll (about 70 + 25·roll px), a die-face chip with the roll at the top of each arc. Keep arcs below the header (top of the highest arc y ≥ 180).
- DOTS: 6 big dots at x = 460 + 200·k (k = 0…5), y = 420, 5 gaps between them; a cut is a vertical bar in the middle of a gap (x = 560, 760, 960, 1160, 1360). Group sizes are written below each group.
- BARS (sol2, traps): heights to scale from a common baseline, 1000 px per 1.0: totals 1–6 = 167, 194, 227, 265, 309, 360 px; total 7 = 254 px. One bar under each total's number; a bar grows only when its chance has been found.

## Scenes
**intro** (≤ 8 s). Frame 0: TRACK with the token on 0 and a die. Line 0: roll 3, then roll 2: arcs 0 → 3 → 5, token stops on 5. Line 1: tiles 6 and 7 glow the same (same size, same colour), a "?" over each.

**question**: FULL question card (prompt + choice row) up from line 0, small TRACK below. Line 0 underlines "rolled again and again", line 1 "running total", line 2 "exactly 6 at some point" and tile 6 gets a green ring. Line 3 lights A, B and E as read. Line 4 lights C and D (16807/46656 and 117649/279936), tag "wait for it". Line 5 (name line) nothing new.

**asked** (TRACK)
- line 0: arcs 0 → 2 → 5 → 6 with rolls 2, 3, 1; visited tiles 2, 5, 6 light as said; 6 gets a green tick, "hit".
- line 1: clear. Arcs 0 → 4 → 9 with rolls 4, 5; the second arc passes over 6 in red, "jumped over".
- line 2: a single right-pointing arrow along the track, "only up".

**try1** (pause): `<Countdown seconds={5}>`, question + choices visible.

**sol1-ways** (chapter; a table fills: rolls | ways | chance of each)
- line 0: table header; the word "add up to 6".
- line 1: die face 6; row 1 | 1 | 1/6.
- line 2: the pairs pop as read: (1,5), (2,4), (3,3), (4,2), (5,1).
- line 3: row 2 | 5 | 1/36 ; side note 1/6 × 1/6 = 1/36.

**sol1-gaps** (DOTS on top, the table below grows)
- line 0: 6 dots; the 5 gaps blink one by one with 1–5.
- line 1: cuts in gap 1 and gap 4: groups of 1, 3, 2 dots; 1 + 3 + 2 = 6.
- line 2: "2 cuts": first cut "5 choices", second cut "4 choices".
- line 3: 5 × 4 = 20 ; cutting gap 1 then 4 = cutting gap 4 then 1 (same picture) ; 20 ÷ 2 = 10 ; row 3 | 10.
- line 4: 3 cuts, the 2 whole gaps glow; row 4 | 10.
- line 5: row 5 | 5, then row 6 | 1 (every gap cut: 1,1,1,1,1,1).

**sol1-add**
- line 0: last column fills: 1/6, 1/36, 1/216, 1/1296, 1/7776, 1/46656 may only be written as 1/6, 1/6², 1/6³, 1/6⁴, 1/6⁵, 1/6⁶ here (46656 waits for line 1). Then the row 1/6 + 5/6² + 10/6³ + 10/6⁴ + 5/6⁵ + 1/6⁶.
- line 1: 6⁶ = 46656 ; the sum becomes (7776 + 6480 + 2160 + 360 + 30 + 1)/46656, with small working notes 1·6⁵, 5·6⁴, 10·6³, 10·6², 5·6, 1. Fits as two rows if needed; the tops are not read aloud, so keep them on screen to the scene's end.
- line 2: 16807/46656, answer chip **C**, light confetti, chime at the END of the line.

**sol2-back** (chapter; TRACK)
- line 0: the sum from sol1 shrinks away; a "look back 1 roll" arrow curls left from tile 6.
- line 1: tiles 0, 1, 2, 3, 4, 5 light in turn as said.
- line 2: six arcs into tile 6 from tiles 0…5, die chips 6, 5, 4, 3, 2, 1. Tag "each 1/6".
- line 3: row: chance(6) = (chance(0) + chance(1) + … + chance(5)) ÷ 6. Small note "only ONE total comes right before 6, so we add".
- line 4: chance(0) = 1, tile 0 "start: 1".

**sol2-small** (BARS left, rows right)
- line 0: chance(1) = 1 ÷ 6 = 1/6 ; bar 1 grows.
- line 1: list for 2: [1] + [1/6] = 7/6.
- line 2: 7/6 ÷ 6 = 7/36 ; bar 2 grows.
- line 3: arrow from bar 1 to bar 2 labelled ×7/6 ; row 1/6 × 7/6 = 7/36.

**sol2-why** (two rows of blocks, aligned left)
- line 0: list for 2: [1][chance 1] ; list for 3: [1][chance 1][chance 2], the last block orange "new".
- line 1: list for 2 ÷ 6 = chance 2.
- line 2: so the old list = 6 × chance 2 (six equal orange blocks) ; one more = 7 × chance 2 ; ÷ 6 → chance 3 = 7/6 × chance 2. Bar 3 grows with ×7/6. Don't draw the six blocks to the widths of [1] and [chance 1]; morph the whole old list into six equal blocks of the same total length.
- line 3: arrows ×7/6 from 3 to 4, 4 to 5, 5 to 6; bars 4, 5, 6 grow (6 is known since sol1).

**sol2-finish**
- line 0: 1/6 × 7/6 × 7/6 × 7/6 × 7/6 × 7/6, a counter 1…5 with the bars 2…6 pulsing.
- line 1: 7⁵ = 16807 (small working: 7, 49, 343, 2401, 16807).
- line 2: 6 × 6⁵ = 6⁶ = 46656.
- line 3: 16807/46656 ✓ C ; ≈ 0.360, "about 36%".
- line 4: two tip cards: "small total: list the ways" / "long list: look back one roll".

**traps** (chapter): choice row on top from the first frame, C green. Order A, B, E, D.
- line 0, A: ✗ 1/6: only the big arc 0 → 6. Beneath it 2 + 4, 3 + 3, … faded, "missing".
- line 1, B: ✗ 2/7: average roll (1+2+3+4+5+6)/6 = 7/2, so 1 ÷ 7/2 = 2/7. Card "far away totals: ≈ 2/7 ≈ 0.286" and "total 6: ≈ 0.360". Word it "very close to", not "equal to".
- line 2, E: ✗ 1/2: two boxes "hit" 36% and "miss" 64%, drawn to scale.
- line 3, D: ✗ 16807/46656 × 7/6 = 117649/279936, dashed arrow ×7/6 from bar 6 toward a "?" over total 7.
- line 4: list for 7: [0 crossed out][1][2][3][4][5][6] ; the arc 0 → 7 with a die chip "7" crossed out ; 117649/279936 − 1/6.
- line 5: = 70993/279936 ≈ 0.254, bar 7 grows (254 px, below bar 6 at 360 px). Bar 6 gets a small crown. "about 25%".

**variant-q** (chapter): new card with the full text: "A fair four-sided die (1, 2, 3, 4) is rolled again and again, and a running total is kept. What is the probability that the running total is exactly 4 at some point?" TRACK with tiles 0–7, token on 0, ring on 4.

**try2** (pause): `<Countdown seconds={5}>`, variant card visible.

**variant-a**
- line 0: chance(1) = 1/4.
- line 1: old list = 4 × last chance ; + 1 more = 5 × ; ÷ 4 (block picture from sol2-why with 4 blocks). Don't write 5/4 yet.
- line 2: ×5/4 arrows 1 → 2 → 3 → 4 with counter 1, 2, 3 ; 1/4 × (5/4)³.
- line 3: 5³ = 125 ; 4 × 4³ = 4⁴ = 256.
- line 4: **125/256** chip, chime at END of line.

**recap** (chapter): line 0: TRACK with the six arcs into 6. Line 1: the two aligned lists, new piece orange. Line 2: `SignOff`.
Check that this chapter is ≥ 10 s after TTS (raise the hold if not).

## TTS notes
Risky: "two threes" (`sol1-ways[2]`), "Six" / "seven" near "SIX of them" (`sol2-why[2]`). If a line changes, change its key in `captions` too. Keep the maths.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Land or Skip?" at 96 px, "Skip?" in red. Figure: tiles 3–8 only, big; tile 6 green with a ring; a token on 4 with two arcs, one landing on 6 (green) and one jumping over it to 8 (red); a die beside it. No fractions, no percentages, no choices.
