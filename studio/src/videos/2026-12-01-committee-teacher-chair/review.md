# Review: 2026-12-01-committee-teacher-chair

Verdict: **FIXES 3 MUST + 4 NICE**. Math is correct.

Math: re-solved blind. 2P: C(4,2)·C(6,3)·3 = 6·20·3 = 360; 3P: 4·15·2 = 120; 4P: 6·1 = 6; total 486 (D).
Sol 2: 6·(126 − 5 − 40) = 6·81 = 486. Variant: 6·10·2 + 4·5·1 + 0 = 140. `verify.py`: all checks passed (brute force 486, variant 140).
Traps as spoken all true: 480 = 360 + 120; 186 = 120 + 60 + 6 (no chair); 930 = 5 × 186 (anyone chair); 336 = 6 × C(8,3) = 6 × 56,
and a 3-parent committee is counted once per choice of the "first two" parents = 3 times.
Leaks: none. 486 / ✓ only at sol1-total L2 (own caption "486!"); 140 only at variant-answer L5; variant + try2 cards show no
choices or pieces. No figure, so no off-scale issue.
Packaging: intro 7.1 s; prompt card + choice row up at 7.1 s; title 59 chars, hook first, ends "| AMC 8 Counting", no answer;
thumb "Who Runs It?" shares no word with the title, readable, no answer; description has hook line, skill-check link, search
line ending "(Level 5 of 5)", chapters match timeline.json (0:00, 0:53, 2:21, 3:14, 4:06, 4:28, 5:00, each ≥ 10 s);
pinned_comment present; runtime ≈ 5:20. Hook wording is distinct in hooks.txt (no name clash for "Diaz").

## Fixes

1. **MUST: sol1-three L2, "fifteen pairs" has no where-from.** Case 1 earns its 20 carefully, then 15 appears from nowhere.
   New line: "Six teachers make fifteen pairs: six times five, halved. Either one can be chair. Four times fifteen times two
   is one hundred twenty." Caption: "6 teachers make 15 pairs: 6 times 5, halved. Either one can be chair. 4 times 15 times 2 is 120."
   On screen: replace the bare "15 pairs" label (x 1290, y 280) with a row `6 × 5 ÷ 2 = 15` at x 95, y 160 region
   (above "chair: either one → 2"), each part keyed to its word (`wf(scene,1,'six times')`, `'five'`, `'halved'`, `'fifteen pairs'`).
   Re-voice the line.

2. **MUST: sol2 L4–L5, 126 and 10 have no where-from** (and "four of the five teachers, five ways" is only half-explained).
   Solution 2 stands on these three counts. Split L4 into two lines and reword L5:
   - L4a: "Any four of the nine: nine times eight times seven times six, over twenty-four orders. That's one hundred twenty-six."
     Row: `9 × 8 × 7 × 6 ÷ 24 = 126` (replaces "any 4 of 9: 126" at the same spot; label "24 = orders of 4" in muted 50 px to its right).
   - L4b: "No parents at all: leave out one of the five teachers. Five ways." (row unchanged: `no parents: 4 of 5 teachers = 5`).
   - L5: "Exactly one parent: four choices. Three of five teachers means leaving out two: ten ways. Four times ten is forty."
     Row unchanged `1 parent: 4 × 10 = 40`; change the side label to "10 = pairs left out".
   Keep "bad" chips keyed to the new words; re-voice; tts.py retimes the chapter list (update meta description chapters).

3. **MUST: traps L7 (B 336), "8 others" label sits under only 5 tokens.** The 3 picks fly (`fl` = 'any three', frame 140)
   before the label appears ('the eight', frame 155), so the 8 are never all visible with their label; a kid counts 5.
   Fix in Composition.tsx (~line 564): start the fly after the label, `const fl = wf(scene, 6, 'others', 0, 10);`, and start the
   label with the tokens, `start={wf(scene, 6, 'then')}`. If the line's hold is too short for the 22-frame fly, raise the
   traps scene's per-line gap or shorten the fly to 14 frames.

4. **NICE: sol1-cases L2, the red strike on "5 parents" rides above the text** (crosses the top of the letters).
   `<Strike x={x + 60} y={y + 52} …>` in `CaseCard` → `y={y + 64}` (check it centres on the 56 px title).

5. **NICE: traps L5 (E 930), 930 is never tied to a number on screen.** Add the step a kid needs:
   line "Nine hundred thirty is what you'd get if you let anyone be chair: five choices in every case. One hundred eighty-six times five."
   Caption "... 186 times 5." Row `186 × 5 = 930` at x 960 centred, y 690 (under "5 choices in every case"), keyed to 'times five'.
   Re-voice.

6. **NICE: sol1-cases L1, the "4 parents" card slides in over the right edge of the "3 parents" card** (card 4 at x ≈ 1230
   mid-slide vs card 3 ending at 1230). Slide it in from the right (start x 1300 → 1260) or fade only.

7. **NICE: recap L2, the warning pill "no one left for the role" is success green.** It's a caution, not a result: use
   amber `#f5a524` (outline + text) to match the red headline's meaning.

## Fixed
1. done: sol1-three L2 reworded ("six times five, halved"), row `6 × 5 ÷ 2 = 15` at x 95, y 325 (y 150 collided with the case pill), chair label moved to y 445; keyed to words.
2. done: sol2 split into 8 lines (any 4 of 9 row `9×8×7×6÷24=126` + "24 = orders of 4"; no-parents line; exactly-one line reworded, "10 = pairs left out"); indices and chapter times in meta.json updated.
3. done: traps B 336 fly starts at 'others' + 10; "8 others" label appears with the tokens ('then').
4. done: Strike y + 64.
5. done: traps L5 line extended ("186 times 5"), row `186 × 5 = 930` at y 690 keyed to 'times five'.
6. done: "4 parents" card slides in from the right (sl = 60).
7. done: recap warning chip amber (GOLD).
