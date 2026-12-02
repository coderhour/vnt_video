# Build brief: 2026-12-01-sofia-climbing-digits

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-306` (difficulty 5). Answer **14** (third choice,
**C**, index 2). Variant (three-digit numbers with climbing digits that are multiples of 9) answer **10**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin warning:** `2026-11-18-multiples-9-increasing` (number_theory bank c1-055) is the SAME problem. This video
deliberately differs: list by the SMALLEST digit (not the biggest), Solution 2 is the 10 − d flip (not the staircase),
variant = three digits (not falling digits), no 4-vs-5-digit recap. Don't borrow its visuals or wording.

**No figure.** Number/counting video: visuals are digit tiles (a "climbing" 4-step staircase of tiles), digit-set lists
built line by line, and equation rows. Nothing is to scale, so no off-scale concern.

Bank prompt (verbatim on the question card): "How many four-digit numbers have each digit larger than the one before it,
like \(1357\), and are divisible by \(9\)?"
Choices (in this order, lettered A–E): 11, 12, 14, 15, 17.

Hook pattern: **person + question** ("Sofia likes climbing digits, like 1357. How many are multiples of nine?"). No size
claim, no method named, no choice ruled out.

## Global rules
- Never show 14, a ✓ on choice C, "11 + 3", or "3 sets" for 27 before the line that says them. "11 sets" first appears
  in sol1-18 L8; "3 sets" (for 27) in sol1-27 L4; 14 in sol1-27 L6 ONLY (L5 "Eleven sets plus three sets. The answer is…"
  shows `11 + 3 =` with an empty box, no 14).
- Pre-pause scenes (intro, question, asked, try1) must not show 18, 27, "10 to 30", any digit sum or any set list.
- Never show the variant's answer 10, "3 + 7", or its targets 9 / 18 before variant-answer. variant / try2 show only the
  variant question (no choices).
- Shown == said: the numbers on screen per line are exactly the numbers that line speaks.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` if any fraction (none expected).
  Never `\tfrac`. No chained equations: one "=" per claim (e.g. `1 + 2 + 3 + 4 = 10` is one row; `40 − 27 = 13` its own row).
- No "mod", no "≡". Use "+", "−", "=", words.
- Answer reveals (sol1-27 L6, variant-answer L6): chime + green pop on the answer line itself.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`.
- Digit sets on screen: four small digit chips in a row (e.g. `1 2 6 9`), not one 4-digit number, so a set reads as a set.
  The number 1357 in the prompt stays "1357".

## TTS / caption notes
- Digit sets are read as "one two six nine" (one word per digit). If `--check` drops a digit, add commas ("one, two, six,
  nine") and list the change.
- caption_digits renders "one three five seven" as "1 3 5 7". Add `captions` overrides so the question line shows "1357"
  and the variant line shows "147" (question L2, variant L1); sets may stay "1 2 6 9".
- `<short pause>` tags are in sol1-27 L5 and variant-answer L5 (lead-in lines); the answers are their own lines.

## Shared visual: the climbing staircase
Four digit tiles (~130 px) stepping up left to right, each one ~40 px higher than the one before, with a small up-arrow
between tiles. Used in intro/question with 1 3 5 7 in the tiles; reused (scale ~0.6, top-left, y ≈ 130) as a scene badge
in solution scenes with "?" tiles.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the staircase 1 3 5 7 big, center, a small "Sofia" name tag with a simple kid avatar silhouette at left, a
"÷ 9 ?" chip at the top step. Tiles pop in one by one on "climbing digits". Numbers: 1, 3, 5, 7, 9.

### question, 3 lines
Full prompt card AND the A–E choice row appear on L1 ("Hi, I'm Vantee.") so both are on screen by ~6–8 s; staircase
shrinks to top-left.
- L2: highlight "each digit larger than the one before it" and "1357". Numbers: 1357.
- L3: highlight "divisible by 9"; then pulse each choice chip as it is said: 11, 12, 14, 15, 17. Numbers: 9 + the choices.

### asked, 2 lines
Right panel "What we know".
- L1: row "Each digit bigger → no repeats". Row "No 0: it could only go first" with a 0 tile trying the first slot, then
  fading. Numbers: 0.
- L2: row "Test for 9: digits add up to a multiple of 9". Numbers: 9.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row visible.

### sol1-key (chapter "Solution 1: count digit sets"), 5 lines
- L1: four loose chips 8, 2, 5, 1 drop in scattered. Numbers: 8, 2, 5, 1.
- L2: they slide into the staircase in order 1 2 5 8 (green outline); caption row "1 set → 1 number". Numbers: 1, 2, 5, 8.
- L3: row `1 + 2 + 3 + 4 = 10` labelled "smallest". Numbers: 1, 2, 3, 4, 10.
- L4: row `6 + 7 + 8 + 9 = 30` labelled "biggest". Numbers: 6, 7, 8, 9, 30.
- L5: number line 10 → 30 with ticks; green dots at 18 and 27 (labels). Two target pills "total 18", "total 27".
  Numbers: 10, 30, 9, 18, 27.

### sol1-18, 8 lines
Left column titled "Total 18", grouped by smallest digit, group colors: smallest 1 = purple `#7b61ff`, 2 = teal `#0cc281`,
3 = amber. 11 rows max, compact (≤ 58 px each) or two sub-columns.
- L1: header "Total 18 · list by smallest digit". Numbers: 18.
- L2: group label "smallest 1: rest = 17"; rows {1,2,6,9}, {1,2,7,8}. Numbers: 1, 17, 2, 6, 9, 7, 8.
- L3: rows {1,3,5,9}, {1,3,6,8}, {1,4,5,8}, {1,4,6,7}; bracket "6". Numbers: those digits, 6.
- L4: group "smallest 2: rest = 16"; rows {2,3,4,9}, {2,3,5,8}. Numbers: 2, 16, 3, 4, 9, 5, 8.
- L5: rows {2,3,6,7}, {2,4,5,7}; bracket "4". Numbers: those digits, 4.
- L6: group "smallest 3: rest = 15"; row {3,4,5,6}. Numbers: 3, 15, 4, 5, 6.
- L7: red row `4 + 5 + 6 + 7 = 22` with tag "22 > 18, too big" (no strike: the sum is true). Numbers: 4, 5, 6, 7, 22.
- L8: row `6 + 4 + 1 = 11`, green pill "11 sets · total 18". Numbers: 6, 4, 1, 11, 18.

### sol1-27, 6 lines (hold 1.2)
Right column "Total 27"; keep the 18 column (dimmed) on the left.
- L1: red row `2 + 7 + 8 + 9 = 26` tag "26 < 27, too small" (smallest digit 2 or less). Numbers: 27, 2, 7, 8, 9, 26.
- L2: label "smallest 3: rest = 24"; row {3,7,8,9}. Numbers: 3, 24, 7, 8, 9.
- L3: rows {4,6,8,9}, {5,6,7,9}. Numbers: 4, 6, 8, 9, 5, 7.
- L4: red row `6 + 7 + 8 + 9 = 30` tag "too big"; bracket "3 sets". Numbers: 6, 7, 8, 9, 30, 3.
- L5: row `11 + 3 =` with an empty answer box. Numbers: 11, 3.
- L6: box fills `14`; choice C chip turns green ✓ (strong beat). Numbers: 14.

### sol2 (chapter "Solution 2: the flip trick"), 6 lines
- L1: row `digit → 10 − digit`. Numbers: 10.
- L2: a 1–9 ruler with arrows 1↔9, 2↔8 (then the rest fade in). Numbers: 1, 9, 2, 8.
- L3: rows `4 digits: total → 40 − total` and `40 − 27 = 13` (two rows). Numbers: 4, 40, 27, 13.
- L4: column "Total 13": {1,2,3,7}, {1,2,4,6}, {1,3,4,5}. Numbers: 13 + those digits.
- L5: each row card-flips (each chip d → 10 − d) into {3,7,8,9}, {4,6,8,9}, {5,6,7,9}, matching the sol1-27 column
  (show it at the right with ✓ links). Numbers: those digits, 3.
- L6: "When to use it" pill: "Total near the top? Flip it to the bottom." No numbers.

### traps (chapter "Common traps"), 5 lines
One red card per wrong choice, headed "A · 11" etc.; voiced card full opacity, others dimmed.
- L1 (A, 11): mini "Total 18 · 11 sets" pill, then a green "Total 27 forgotten!" tag. Numbers: 11, 18, 27, 9.
- L2 (B, 12): row `11 + 1 = 12`, set {3,7,8,9} with a "stopped here" flag. Numbers: 12, 3, 7, 8, 9.
- L3 (D, 15): row `14 + 1 = 15`; set {5,5,8,9} with the second 5 red, tag "5 → 5 doesn't climb". Numbers: 15, 5, 8, 9.
- L4 (E, 17): label "zero first + total 9". Numbers: 17, 9 (and 0).
- L5: sets {0,1,2,6}, {0,1,3,5}, {0,2,3,4} in red, row `14 + 3 = 17`, a 0 in the first tile struck. Numbers: 0, 1, 2, 6,
  3, 5, 4, 14, 17. (The row 14 + 3 = 17 is a trap product, so striking it is fine.)

### variant (chapter "Your turn: three digits"), 1 line
Three-tile staircase 1 4 7 + card "How many three-digit numbers with climbing digits are multiples of 9?". Numbers: 1, 4,
7, 9. No choices.

### try2 (pause, hold 5)
PauseCard over the variant card, Countdown 5.

### variant-answer (chapter "Three digits: the answer"), 6 lines
- L1: rows `1 + 2 + 3 = 6` and `7 + 8 + 9 = 24` (smallest / biggest). Numbers: 3, 6, 24 (+ the digits).
- L2: pills "total 9", "total 18"; column 9: {1,2,6}, {1,3,5}, {2,3,4}, bracket "3". Numbers: 9, 18, those digits, 3.
- L3: column 18: {1,8,9}, {2,7,9}, {3,6,9}, {3,7,8}. Numbers: 18 + digits.
- L4: {4,5,9}, {4,6,8}, {5,6,7}; bracket "7". Numbers: digits, 7.
- L5: row `3 + 7 =` with empty box. Numbers: 3, 7.
- L6: box fills `10`, green badge (chime). Numbers: 10.

### recap (chapter "Recap"), 3 lines (hold 1.5)
- L1: card "Climbing digits: 1 set → 1 number" (staircase badge). Numbers: 1.
- L2: card "Find every reachable total, then count the sets for each." No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Catch you on the next climb!" />`.

## Titles (5 pairs; pick #1)
1. `Climbing Digits Like 1357: Divisible by 9? | AMC 8 Counting` (59) · thumb **"Up, Up, Up… ÷ 9?"**
2. `Sofia's Climbing Digits: Multiples of 9? | AMC 8 Counting` (57) · thumb "Every Step Higher"
3. `Digits That Climb, Divisible by 9: How Many? | AMC 8 Counting` (61) · thumb "Like 1357?"
4. `1357 Climbs. How Many Climbers Split by 9? | AMC 8 Counting` (59) · thumb "No Repeats Allowed"
5. `Like 1357: Rising Digits, Multiple of 9? | AMC 8 Number Theory` (62) · thumb "Count Them All?"
#1 wins: "1357" + "divisible by 9" are what a parent types and the hook reads in 40 chars; #2 leads with a name that
search never uses. #5 is over 60.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Up, Up, Up… ÷ 9?"**. Figure: the climbing staircase of 4 tiles big, digits
**? ? ? ?** in the tiles, with up-arrows between them, and a "÷ 9" badge. Never 14, no choice
row, no 18/27.
