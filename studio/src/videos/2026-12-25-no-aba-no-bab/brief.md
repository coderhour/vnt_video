# Builder brief: 2026-12-25-no-aba-no-bab

Question `amc_practice_amc10_mock_test_template:c2-041` (AMC 10, level 4, no bank figure).
Prompt: How many strings of \(12\) letters, each A or B, contain neither ABA nor BAB as three letters in a row?

Core trick: a good string ends in a match (copy the last letter of a string one shorter) or a switch (copy, then switch, from a string two shorter), so each count is the sum of the two before it.
Choices: A 233 | B 288 | C 466 | D 754 | E 932. Answer **C, 466**. Variant (ten letters, begins with AB) → **34**.
Contract: `narration.json` (60 lines; `caption_digits: true` + `captions` overrides, keep both; if TTS forces a reword, update that line's key in `captions`) and `verify.py` (brute force over all strings).
App-first (`"mp4": "pending"`): do NOT render an mp4. Replace the `CHAPTERS` line in `videos/<slug>/meta.json` after step 4.
Hook pattern: **real-world setup** (as assigned): a row of amber and blue beads, amber = A, blue = B.
Not a duplicate: `2026-10-30-no-three-in-a-row` / `2026-12-24-six-flips-no-triple` forbid AAA and BBB (runs too LONG); here inside runs of one are forbidden (runs too SHORT). `2026-12-24-hidden-aba-key` counts strings that contain ABA, with three letters.
Line refs L0, L1… are 0-based within each scene.

## Global rules
- 466, 233, 288, 754, 932 appear only as plain, equal-weight choices until spoken in the solution: 288 at `sol1-table` L3, 466 at the END of `sol1-table` L5, 233 at `sol2-total` L0, 754 and 932 in `traps`.
- Table totals land one at a time, on the spoken number. Never show an empty table slot filled ahead of the voice, and never a counting-up readout.
- Variant: 34 only at the END of `variant-answer` L4. Do not show "1, 1" or the word Fibonacci in `variant` / `try2`.
- Colors all video: A = amber bead, B = blue bead, letter always written inside (never color alone). Match / copy green `#0cc281`, switch / star purple `#7b61ff`. Red `#ef4343` only for forbidden patterns and traps.
- Never show a string with ABA or BAB unless it is marked red with a cross in the same beat. Grow strings by adding a bead at the right end; never morph one string into another.
- Digits and letters ≥ 48 px, stage above y = 860. Chimes at the END of the two answer lines.

## Shared drawings
- `BeadRow`: 12 beads, radius 48, centers x = 245 + 130·i (i = 0…11, so 245…1675), y = 430, on a thin thread. Letter 52 px bold inside. Shorter strings use the same pitch, centered at x = 960 unless a scene says otherwise.
- `GapMarks`: under the row at y = 540, at the 11 midpoints x = 310 + 130·i (i = 0…10): purple star = the letters switch, small grey dot = they match.
- `CountTable`: 12 columns, "letters" 1…12 on top, "good strings" below; column width 135, x centers 217 + 135·i, y about 330 / 440. Two arrows from columns n−1 (green, "copy") and n−2 (purple, "copy, switch") into column n.
- Main good example: **ABBAAABBBBBA** (runs 1, 2, 3, 5, 1: both end letters stand alone, which is allowed).

## Scenes
**intro** (chapter "The question", 2). Frame 0: BeadRow already drawn as ABBAAABBBBBA, as beads without letters. L0: a light sweep along the row, tag "12 beads". L1: on "alone", a small separate trio amber-blue-amber drops in below, middle bead ringed red with a cross; on "how many", tag "rows = ?".

**question** (4). Full prompt card from the scene's first frame, choice row under it, numbers plain. L0: letters appear in the beads (amber → A, blue → B), "A string = 12 letters in a row". L1: ABA and BAB marked in the prompt. L2–L3: chips A–E light one by one, equal weight.

**asked** (4). L0: name line, BeadRow with letters. L1: trios ABA and BAB, middle bead ringed red, cross on each. L2: BeadRow; brackets around the inside runs BB, AAA, BBBBB (green): every inside bead has a same-letter neighbor. L3: rings on the first A and the last A, tag "alone is OK at the ends".

**try1** pause, `hold: 5`, `<Countdown seconds={5}>`, question and choices visible.

**sol1-small** (chapter "Solution 1: Grow the String", 3). L0: BeadRow shrinks away, one bead left. L1: list A, B → `2`; then AA, AB, BA, BB → `4`. L2: all eight: AAA, AAB, ABA, ABB, BAA, BAB, BBA, BBB; ABA and BAB crossed out in red; `8 - 2 = 6`. Keep the lists small at the left for later.

**sol1-copy** (4). L0: "…AA / …BB" = match (green) beside "…AB / …BA" = switch (purple). L1: good string ABBA (4 beads); a copy of the last A slides out as bead 5: ABBAA. L2: bracket the last three, BAA: ends in a match; beside it ABA and BAB with their last two letters marked "switch". L3: `match endings for n letters = count for n − 1 letters`, green arrow.

**sol1-switch** (5). L0: "…? ? A B": the last two marked switch, the pair before (? A) lit green, it must be A A. L1: show the bad options B A B and A B A in red with a cross, two purple switch marks each. L2: good string ABB: copy → ABBB, then switch → ABBBA, two beads added one after the other. L3: `switch endings for n letters = count for n − 2 letters`, purple arrow.
L4: `new count = last count + the one before it` (the one strong motion beat of this chapter: the green and purple arrows join).

**sol1-table** (6). CountTable with 2, 4 filled (columns 1, 2). L0: `4 + 2 = 6` in column 3, with the six-string list from sol1-small and a check. L1: `6 + 4 = 10`, `10 + 6 = 16`. L2: 26, 42, 68, 110 into columns 6–9, each on its word, with the sums `16+10`, `26+16`, `42+26`, `68+42` small above. L3: 178 (`110+68`), 288 (`178+110`); ring "11 letters". L4: `288 + 178` with no result, column 12 pulses. L5: `= 466`, chip C green, chime at the line END.

**sol2-code** (chapter "Solution 2: Mark the Switches", 6). BeadRow = AAAABBBBAAAA from the start.
L0: the 11 gaps numbered 1–11 under the row. L1: GapMarks land: stars at gaps 4 and 8, dots elsewhere. L2: small trios ABA and BAB, each with two stars under it. L3: rule pill "no two stars side by side". L4: hide the beads except the first; they come back left to right as each mark is read. L5: the same marks with first letter B give BBBBAAAABBBB below; tag "× 2 first letters". No total here.

**sol2-count** (8). L0: nine grey dots in a line, ten outlined seats: one before, eight between, one after (dot x = 330 + 140·i for i = 0…8, seats x = 260 + 140·j for j = 0…9). L1: stars drop into seats 4 and 7 (this is AAAABBBBAAAA again); `10 \times 9`. L2: the two stars trade places, same picture; `\dfrac{10 \times 9}{2} = 45`.
L3: table headers: stars | dots | seats | patterns. Table rows on the right words:
| stars | dots | seats | working | patterns |
| 0 | 11 | 12 | | 1 |
| 1 | 10 | 11 | 11 | 11 |
| 2 | 9 | 10 | (10×9)/2 | 45 |
| 3 | 8 | 9 | (9×8×7)/6 | 84 |
| 4 | 7 | 8 | (8×7×6×5)/24 | 70 |
| 5 | 6 | 7 | (7×6×5×4×3)/120 | 21 |
| 6 | 5 | 6 | | 1 |
L4: rows 0, 1, 2. L5: row 3, with a side note listing three numbered stars in their 6 orders (123, 132, 213, 231, 312, 321). L6: rows 4 and 5; side note "4 stars: 4×3×2×1 = 24 orders", "5 stars: 120 orders". L7: row 6; then a grey row "7 stars, 4 dots, 5 seats" crossed out. The dots column always equals 11 − stars.

**sol2-total** (2). L0: `1 + 11 + 45 + 84 + 70 + 21 + 1 = 233`, then `2 \times 233 = 466`, check beside the 466 of Solution 1. L1: two pills: "Grow: fast for long strings" / "Stars: a fixed number of switches".

**traps** (chapter "Common traps", 4). One card at a time, red border, choice chip at the top left.
- A (L0): `233` with "starts with A" and its twin "starts with B" greyed; `233 + 233`.
- B (L1): CountTable end, column 11 ringed: `288`, "11 letters".
- D (L2): `466 + 288 = 754`, column 13.
- E (L3): `2 \times 466 = 932`; then column 1 of the table, `2`, opens into "A" and "B".

**variant** (chapter "Your turn: a variant", 2). L0: ten bead slots, the first two filled A, B, the rest "?". L1: ABA and BAB with red crosses, "strings = ?".
**try2** pause, `hold: 5`, `<Countdown seconds={5}>`, variant card visible, no numbers from its table.

**variant-answer** (5). New table with columns 2…10. L0: AB → 1. L1: ABA crossed out, ABB → 1. L2: green and purple arrows into column 4, `1 + 1`. L3: 2, 3, 5, 8, 13, 21 into columns 4–9, on the words. L4: `13 + 21 = 34`, green, chime at the line END.

**recap** (chapter "Recap", 3). L0: a long good string, the last two beads lit. L1: "copy" (green) and "copy, switch" (purple), then `new = last + one before`. Small print: "for this rule". L2: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.

## Title and Thumb
Pairs considered (title hook / thumb hook):
1. "12 Beads, None Stuck Alone: How Many?" / "Find the rule-breaker" (chosen)
2. "No ABA, No BAB: Can You Count Them?" / "12 letters long"
3. "A or B, 12 Times, With Two Patterns Banned" / "Which rows survive?"
4. "4, 6, 10… How Far Does It Go?" / "What comes next?"
5. "4,096 Strings: How Many Avoid ABA?" / "Spot the bad three"
1 beats 2: beads are something you can picture, and the thumb is a small puzzle of its own that needs no reading of the title. 4 gives away the method.

`Thumb` (`ThumbFrame`): chip "AMC 10 Practice", hook 96 px "Find the rule-breaker", "rule-breaker" in red. Figure: two rows of six big lettered beads joined by one thread (a snake: the second row runs right to left), string **AABBBABBAAAA**; exactly one bead breaks the rule (the 6th, an A between two B's, at the right end of row 1; make the thread to the 7th bead clear). If the turn looks unclear at phone size, use one row of 12 instead. Do not ring it. No numbers from the choices.
Searches it should match: "AMC 10 counting strings no ABA BAB", "AMC 10 recursion counting", "strings of A and B Fibonacci".
