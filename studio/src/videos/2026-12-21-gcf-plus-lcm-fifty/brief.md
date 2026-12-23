# Build brief: 2026-12-21-gcf-plus-lcm-fifty

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-422` (difficulty 5). Answer **5** (choice C,
index 2). Variant (GCF + LCM = 46, pairs of different numbers) answer **4**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins: keep visuals different.** `2026-12-21-ten-apart-lcm-gcf` (same batch: pulls out the GCF and uses an
x-by-y RECTANGLE to factor) and `2026-12-14-lcm-six-times-gcf` (LCM vs GCF with 30, prime-by-prime). Do NOT draw an
x-by-y rectangle or area model here. This video's look is a **whiteboard clue + a g-ladder table** (sol1) and **prime
block tiles** dealt to two number cards (sol2).

**No figure, nothing to scale.** No lengths or areas, so there is no off-scale concern.

Bank prompt (verbatim on the question card): "How many pairs of positive integers \(a < b\) have greatest common factor
plus least common multiple equal to \(50\)?"
Choices (in this order): (A) 3 (B) 4 (C) 5 (D) 6 (E) 8.
The full question card AND the choice row must be on screen by ~8 s (they appear on question L1 "Hi, I'm Vantee.").

Hook pattern: **mini-mystery** (one odd clue, then the question): "Lydia's whiteboard has one clue: GCF plus LCM equals
fifty. Which pairs fit it?" No size claim, no method named, no choice ruled out.

## Letters
The puzzle's a, b, g, x, y are lowercase italic in `#7b61ff`; choice chips keep uppercase A–E. Narration avoids saying
"a"/"b" (TTS reads them as articles): it says "the smaller number / the bigger number" while the screen shows a and b.

## Global rules
- Never show 5, a ✓ on the C chip, the pair count per g ("1", "2"), or the full list of 5 pairs before sol1-answer L2.
  Before the pause (intro, question, asked, try1) show NONE of the solution pairs (1,49), (2,48), (5,45), (6,16), (10,40),
  no factor list of 50, no "g(xy + 1)".
- Never show the variant answer 4, its pairs, or 1/2/23/46 as g-values before variant-answer. The variant + try2 cards show
  only "GCF + LCM = 46, a < b. How many pairs?" (no choices).
- Shown == said: each line's NEW numbers are the ones spoken; every spoken result stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880. One equation per row; never chain (`2×24=48+2=50` is
  banned: write "GCF 2", "LCM 48", "2 + 48 = 50" as separate items). Fractions (none needed) would use `\dfrac`.
- Answer reveals (sol1-answer L2 "Five!", variant-answer L5 "Four!"): chime at the END of the line, big success green
  `#21c45d` number. Trap cards use error red `#ef4343`.
- Gcd/lcm notation on screen: "GCF" and "LCM" (not gcd/lcm).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: a whiteboard panel (white, thin grey frame, ~1100×520, centered y ≈ 420) with marker-style text
"GCF + LCM = 50" (big, ~120 px) and under it two face-down number cards "?" and "?" with a small "<" between them.
A sticky note top-left reads "Lydia's clue" (name tag). Cards wiggle gently on "Which pairs fit it?". Numbers: 50 only.

### question, 4 lines
L1: whiteboard shrinks to top-right (scale 0.45); the full prompt card + the choice row (3, 4, 5, 6, 8 with A–E) appear
together. L2–L4: highlight "a < b" (L2 "different"), "greatest common factor plus least common multiple" and "50" (L3),
the choice row pulses (L4).

### asked, 2 lines
L1: two definition chips: "GCF = biggest number dividing both", "LCM = smallest number both go into".
L2: test strip: cards 4 and 6 → "GCF 2", "LCM 12", "2 + 12 = 14" with a grey "≠ 50". (4, 6 is NOT a solution; fine to show.)

### try1 (pause, hold 5), 1 line
Pause card + `<Countdown seconds={5}>`. Question and choices stay visible.

### sol1-setup (chapter "Solution 1: pull out the GCF"), 4 lines
L1: "a = g·x", "b = g·y" (g in brand green `#0cc281`, x/y violet). L2: chip "x < y, no shared factor". L3: "LCM = g·x·y",
then the row "g·xy + g = 50". L4: the row becomes "g(xy + 1) = 50" with the bracket highlighted, and a tag "g goes into 50".

### sol1-table, 8 lines: the g-ladder
A table, one row per g (columns: g | xy | factor pairs x·y | pairs (a, b)), rows appear as spoken.
L1: left column fills 1, 2, 5, 10, 25, 50 (grey, pending).
L2: row g=1: xy 49; pairs "1·49" ✓ and "7·7" ✗ (struck, tag "x = y"); (a, b) cell "(1, 49)".
L3: row g=2: xy 24; "1·24", "2·12", "3·8", "4·6" appear.
L4: "2·12" and "4·6" struck red (tag "share 2").
L5: (a, b) cell "(2, 48)", "(6, 16)"; mini check bubble "GCF 2, LCM 48" (the 50 is not spoken here; do not add "= 50").
L6: row g=5: xy 9; "1·9" ✓, "3·3" ✗; "(5, 45)".
L7: row g=10: xy 4; "1·4" ✓, "2·2" ✗; "(10, 40)".
L8: row g=25: xy 1 → "(25, 25)" struck "a = b"; row g=50: xy 0, struck. Both rows greyed.
Keep the table on screen into sol1-answer.

### sol1-answer, 3 lines
L1: per-row count chips 1, 2, 1, 1 light up next to the rows, "1 + 2 + 1 + 1" row (no total). L2 "Five!": "= 5" big green,
chime at end. L3: C chip ✓ green.

### sol2 (chapter "Solution 2: start from the LCM"), 9 lines: prime blocks
L1: chip "GCF goes into LCM" → "GCF goes into 50". L2: two-column list "GCF | LCM = 50 − GCF": "1 | 49", "2 | 48".
L3: "5 | 45", "10 | 40", and "25 | 25" struck (tag "both 25").
L4: third column "LCM ÷ GCF": 49, 24, 9, 4; each splits into prime-block tiles: [49] (= 7·7, one tile), [8][3], [9], [4].
L5: two number cards (small, big); a block tile slides whole onto one card; a ghost "2" trying to go on both cards turns red ✗.
L6: [49], [9], [4] each go wholly to the big card: "1 pair" chips on rows 1, 5, 10.
L7: row 2: [8][3]: option 1: small card gets nothing; option 2: small card gets [3].
L8: those become (2, 48) and (6, 16); then "1, 2, 1, 1" and "5" green (answer already revealed, fine).
L9: tag "Pick it when the LCM factors fast".

### traps (chapter "Common traps"), 6 lines
L1: A chip red: rule "GCF + a × b = 50" (crossed "LCM"). L2: pairs (1, 49), (2, 24), (6, 8) → "3", label "wrong rule".
L3: B chip red: pairs (1, 49), (2, 48), (5, 45), (10, 40) with "small goes into big"; ghost (6, 16) flashes missing.
L4: D chip red: (25, 25) added to the five pairs → "6", tag "a = b not allowed".
L5: E chip red: "6 + share a factor" — (4, 24) and (8, 12) appear (the g=2 struck pairs), total "8".
L6: (4, 24): "GCF 4", "LCM 24", "4 + 24 = 28" with red "≠ 50".

### variant (chapter "Your turn: GCF plus LCM is 46"), 1 line + try2 (pause, hold 5)
Fresh whiteboard: "GCF + LCM = 46", two "?" cards, "a < b". Countdown 5.

### variant-answer, 5 lines
Same g-ladder table style (smaller).
L1: "46 = 2 × 23", g column 1, 2, 23, 46.
L2: g=1, xy 45: "1·45" ✓ → (1, 45), "5·9" ✓ → (5, 9), "3·15" ✗ "share 3".
L3: g=2, xy 22: (2, 44), (4, 22).
L4: g=23 row "a = b" struck, g=46 row "xy = 0" struck. No total yet.
L5 "Four!": "= 4" green, chime at end.

### recap (chapter "Recap"), 2 lines
L1: summary card: "a = g·x, b = g·y" → "g goes into the total".
L2: `<SignOff start={at(scene, 1, 0.1)} text="Write your own GCF plus LCM clue in the comments, and stump a friend!" />`

## Thumb (`Thumb` export, ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"Lydia's Clue"**. Figure: the intro whiteboard, big: "GCF + LCM = 50" and two "?"
cards. No answer, no choices, no pairs.

## Title options (title / thumb hook)
1. GCF + LCM = 50: How Many Pairs? | AMC 8 GCF & LCM / Lydia's Clue  ← picked
2. One Clue, 50: Find Every Pair | AMC 8 GCF & LCM / How Many Fit?
3. Lydia's Clue: GCF Plus LCM Is 50 | AMC 8 GCF & LCM / Find Every Pair
4. GCF + LCM = 50. Count the Pairs! | AMC 8 GCF & LCM / Only One Clue
5. Two Numbers, One Clue: 50 | AMC 8 GCF & LCM / Who Else Fits?
Picked 1: the exact search phrase ("GCF + LCM = 50") leads; 3 hides the question behind a name.
