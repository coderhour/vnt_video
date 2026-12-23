# Build brief: 2026-12-21-all-eights-list

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-670` (difficulty 5). Answer **14** (choice C,
index 2). Variant (six numbers, mean 10, median 10, range 12, 10 the unique mode) answer **18**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins: keep visuals different.** `2026-12-14-toss-the-smallest` (mean/median/range, remove the smallest; its
brief: a flat five-slot list row, no bar, no seesaw), `2026-12-14-drop-lowest-quiz` (how high can the top score go; cards
+ a horizontal "points budget" bar) and `2026-11-24-push-to-extreme` (ex3: seven numbers, mean/median/mode). Here the
signature visuals are **an 8-slot shelf of VERTICAL value-proportional blocks** (after the pause) and **a seesaw around 8**.
No flat equal-size card row, no horizontal budget bar.

**No geometry figure.** The bank has no SVG. Nothing is drawn as a ruler; the seesaw's arm lengths are only shown AFTER the
pause (sol2), where the 7-vs-3 and 6-vs-6 lengths are the point. Before the pause the shelf shows only empty slots and "?"
blocks, no heights that suggest any value.

Bank prompt (verbatim on the question card): "A list of eight positive whole numbers has mean \(8\), median \(8\) and
range \(8\). The number \(8\) appears more often than any other number. What is the largest possible number in the list?"
(The narration calls it Elena's list; put a small "Elena's list" tag above the card, the card text stays verbatim.)
Choices (in this order): A 12, B 13, C 14, D 15, E 16.

Hook pattern: **direct challenge to the viewer** ("How high can you push Elena's top number?"). It names no method,
makes no size claim and rules out no choice.

## Global rules
- Never show 14 (as the answer), a ✓ on choice C, "4M + 8", "56", or the list 6, 6, 6, 8, 8, 8, 8, 14 before
  sol1-bound L5. (The choice row's plain "14" chip is fine.)
- Never show the variant's answer 18, "3M + 6", "54" or the list 6, 6, 10, 10, 10, 18 before variant-answer (L3/L4/L5/L6
  respectively). The variant and try2 cards show only the variant question (no choices).
- Pre-pause scenes (intro, question, asked, try1): no 64-based arithmetic beyond "8 × 8 = 64" (asked L1), no M, no seesaw.
- Shown == said: numbers listed per line are the full set of NEW numbers on that line; nothing else new appears.
- Every spoken result stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One equation per row; never chain
  (write `3(M − 8) + 16 + 8 + 8 + M` on one row and `= 4M + 8` on the NEXT row, aligned on "="). Use `\dfrac` if any fraction.
- M in italic secondary violet `#7b61ff` everywhere (it is "the biggest number").
- Answer reveals (sol1-bound L5, variant-answer L5): their own line; chime + strong motion beat at that line's START
  (the number is the whole line). sol1-check L4 just ticks choice C.
- Trap cards use error red `#ef4343`; the correct answer success `#21c45d`.
- Full question card AND the choice row on screen by ~8 s: BOTH appear at `question` L1 ("Hi, I'm Vantee.", ~5 s) and
  stay; later lines only highlight/pulse.

## TTS notes
- "four M" / "three M" / "two times M" may be heard as "for M" / "tree M": if `--check` flags it, reword minimally
  ("four times M") and list the change.
- "three times M minus eight" (sol1-bound L1) and "two times M minus twelve" (variant-answer L3) are ambiguous aloud: the
  screen row `3(M − 8)` / `2(M − 12)` carries the brackets; highlight the bracket group as it's spoken.

## Shared visual: the sorted shelf
Eight tall slots in a row, centred, ~150 px wide, 24 px gap, x from ≈ 300 to ≈ 1620; slot labels under them "1st … 8th"
(small grey, 36 px). Slots 4 and 5 share a bracket labelled "middle pair". A dashed horizontal "8" line runs across the
shelf at a fixed height (the mean/median level). Blocks are rounded rectangles holding a value; block HEIGHT ∝ value
(scale 34 px per unit, floor at y ≈ 820), so 6 is 204 px, 8 is 272 px, 14 is 476 px. Pre-pause: blocks are all the same
neutral height with "?" (no proportions). Reuse it scaled 0.6 (top, y ≈ 120–420) during sol1-bound and the traps.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the shelf with eight "?" blocks; three chips across the top: "mean 8", "median 8", "range 8". On "How high can
you push…" the 8th block gets an up-arrow and wobbles upward a little (no number). Numbers: 8.

### question, 5 lines
Shelf shrinks to the top (scale 0.6). Full prompt card under it AND the choice row A–E (12, 13, 14, 15, 16) below
the card, both from L1 ("Hi, I'm Vantee."), so the whole question is on screen by ~5 s.
- L2: highlight "eight positive whole numbers". L3: highlight "mean 8", "median 8", "range 8".
- L4: highlight "8 appears more often than any other number" and the question sentence.
- L5: pulse each choice chip as it's said (the row is already on screen from L1).

### asked, 2 lines
"What we know" panel, three rows:
- L1: `8 × 8 = 64` ("total 64"), then on the shelf the middle-pair bracket gets "average 8". Numbers: 8, 64.
- L2: row "biggest = smallest + 8" (arrow from block 1 to block 8 with "+8"); row "Goal: biggest as big as possible".
  Numbers: 8.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice row still visible, calm.

### sol1-push (chapter "Solution 1: push the rest down"), 5 lines
Shelf full size, now value-proportional.
- L1: block 8 labelled `M` (violet). Block 1 labelled `M − 8`. Numbers: 8.
- L2: a "total 64" jar at the right; down-arrows appear on blocks 2–7 ("as small as the rules allow").
- L3: blocks 2 and 3 slide DOWN until level with block 1; all three read `M − 8`. Numbers: 8.
- L4: middle-pair bracket on 4–5 with `4th + 5th = 16`. Numbers: 16.
- L5: block 5 shows `≥ 8`, then blocks 6 and 7 slide down to the dashed 8 line, labelled `≥ 8`. Numbers: 8.

### sol1-bound, 5 lines
Shelf at top (0.6). Equation rows below:
- L1: `3(M − 8) + 16 + 8 + 8 + M` (each term lights its blocks on the shelf as it's said).
- L2: next row `= 4M + 8` and a tag "lowest possible total". Numbers: 4, 8.
- L3: `4M + 8 ≤ 64`, then next row `4M ≤ 56`. Numbers: 64, 56.
- L4: next row `M ≤ ?` (a "?" box). No 14 yet.
- L5: the "?" flips to **14** (success green), big strong beat + chime. Numbers: 14.

### sol1-check, 4 lines
Shelf full size again.
- L1: block 8 = 14, block 1 = 6 (`14 − 8 = 6`); the jar reads "lowest total = 64 exactly". Numbers: 14, 6, 64.
- L2: all blocks fill with their values one by one as spoken: 6, 6, 6, 8, 8, 8, 8, 14 (heights proportional).
- L3: three ticks: "mean 8 ✓", "median (8 + 8) ÷ 2 = 8 ✓", "range 14 − 6 = 8 ✓"; then tally "8: four times" vs "6: three times", mode ✓.
- L4: choice row returns; C (14) gets the green ✓.

### sol2 (chapter "Solution 2: balance around eight"), 8 lines
A seesaw: horizontal beam with the pivot labelled 8 in the middle (x ≈ 960, y ≈ 600). "Above 8" weights go on the RIGHT
arm, "below 8" on the LEFT arm; each weight = one unit block 40 px wide stacked along the arm.
- L1: seesaw appears, level; caption chips "above 8" / "below 8". Numbers: 8.
- L2: two blank blocks tagged "4th" and "5th" (no example values: they'd be unsaid numbers), one slightly left, one
  equally right; they cancel (fade to grey). Row `4th + 5th = 16`. Numbers: 16, 8.
- L3: "6th", "7th" tags sit on the right side at 0 or more (grey); "1st, 2nd, 3rd" tags on the left. Numbers: none new.
- L4: put 15 on top: 7 unit blocks on the right arm, label "15 is 7 above 8" (`15 − 8 = 7`). Then a SEPARATE tag at
  the left: "smallest = 7", then "8 − 7 = 1 below". Keep the two 7s visually apart (right arm vs left tag).
  Numbers: 15, 7, 1.
- L5: 3 unit blocks on the left (1 each from 1st, 2nd, 3rd), label "3 at most". Beam tips right (red). Numbers: 3, 7.
- L6: reset; 14 on top: 6 blocks right (`14 − 8 = 6`); smallest 6 → 2 below each, `3 × 2 = 6` blocks left. Numbers:
  14, 6, 2, 3.
- L7: beam swings level, green glow "6 = 6". Numbers: 6.
- L8: small card "Pick it when: the mean is fixed, the choices are close". No numbers.

### traps (chapter "Common traps"), 5 lines
Red trap cards, shelf (0.6) on top showing each list.
- L1: card "E: 16 = 8 + 8 (range + mean)". Numbers: 16, 8.
- L2: shelf: block 8 = 16, block 1 = 8, all others on or above the 8 line; "mean > 8 ✗". Numbers: 16, 8.
- L3: card "D: 15 → smallest 7"; shelf 7, 7, 7, 8, 8, 8, 8, 15 and `= 68`, "68 − 64 = 4 too many ✗". Numbers: 15, 7, 68,
  4. (The list is shown on screen as the minimum list; the line names 68 and 4.)
  Note: the eight values appear on the shelf as a picture, not spoken; keep their text small (block labels only).
- L4: card "A: 12 works": shelf 4, 8, 8, 8, 8, 8, 8, 12 (grey-green, not success green). Numbers: 12, 4, 8.
- L5: "B: 13 works": shelf 5, 7, 7, 8, 8, 8, 8, 13; then "14 > 13 > 12" with C highlighted. Numbers: 13, 5, 7, 8, 14.

### variant (chapter "Your turn: a variant"), 2 lines
Card: "Six positive whole numbers: mean 10, median 10, range 12. 10 appears more often than any other number. Largest
possible number?" A six-slot shelf with "?" blocks (same neutral heights). No choices.

### try2 (pause, hold 5)
`<Countdown seconds={5}>`, variant card visible.

### variant-answer (chapter "Variant: the answer"), 6 lines
Six-slot shelf, value-proportional.
- L1: `6 × 10 = 60`; bracket on slots 3–4 `3rd + 4th = 20`. Numbers: 6, 10, 60, 20.
- L2: block 6 = `M`, blocks 1–2 `M − 12`, block 5 `≥ 10`. Numbers: 12, 10.
- L3: row `2(M − 12) + 20 + 10 + M`, next row `= 3M + 6`. Numbers: 2, 12, 20, 10, 3, 6.
- L4: `3M + 6 ≤ 60`, next row `3M ≤ 54`, next row `M ≤ ?`. Numbers: 60, 54.
- L5: "?" flips to **18** (chime, strong beat). Numbers: 18.
- L6: shelf fills 6, 6, 10, 10, 10, 18; tally "10: three times" vs "6: twice" ✓. Numbers: 6, 10, 18, 3, 2.

### recap (chapter "Recap"), 3 lines
- L1: card "Total fixed? Make one number big → push the others as low as the rules allow."
- L2: second row "Then build the list and check every rule (mode too)."
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />`

## Thumb (`Thumb`, ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"How Tall Can It Get?"** Figure: the eight-slot shelf with "?" blocks and one tall
block on the right with an up arrow, three chips "mean 8 · median 8 · range 8" small above. No answer, no choices.

## Title + thumb-hook candidates
1. "Mean 8, Median 8, Range 8: How High? | AMC 8 Statistics" / "All Eights. Top = ?"
2. "Mean, Median and Range All 8: Biggest Number? | AMC 8 Stats" / "How Tall Can It Get?" ← picked
3. "Eight Numbers, All Rules 8: Biggest One? | AMC 8 Stats" / "Push It Up"
4. "How Big Can the Top Number Get? | AMC 8 Mean Median Range" / "8, 8, 8 ... ?"
5. "One Number Climbs, Seven Hold Still | AMC 8 Statistics" / "Mean 8. Max?"
Pick 2: "mean median range" + 8 are the searchable hook; 1 had the exact shape of the near-twin's title ("Mean 20, Median
21, Range 10: … | AMC 8 Statistics"). Thumb words share no word with the title.
