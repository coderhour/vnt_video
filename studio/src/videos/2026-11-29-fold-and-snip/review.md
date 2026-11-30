# Review: 2026-11-29-fold-and-snip

Verdict: **FIXES: 7 MUST + 6 NICE.** The math is right.

Math: I solved it blind. Three right-onto-left folds take 16 → 8 → 4 → 2 wide, and the top fold makes a 2 × 8 stack. The across
cut doubles once (2 lines) and the down cut doubles three times (8 lines), so (2+1)(8+1) = 27, choice E. Variant: the across cut
doubles three times (8 lines) and the down cut twice (4 lines), so 9 × 5 = 45. `verify.py` passes (27 and 45). The trap
products A 2×8, C 2×9, D 3×8 and B 2×8+1 are right. Packaging is fine: the question card and choices are up at 7.6 s, the
intro is 7.6 s, the title has 58 chars and ends "| AMC 8 Geometry", the thumb "Open It Up?" shares no word with the title and
shows no answer, all 7 chapters are ≥ 10 s and match the timeline, the description has "(Level 5 of 5)", `pinned_comment` is
there, and the video runs 5:37. Before the pause there is no answer leak, no grid and no layer count.

Re-voice the 6 lines changed in items 1–4 with tts.py and run --check. Then regenerate timeline.json and words.json. The cue words
these lines use stay in the new wording ('mirror', 'two', 'undoing', 'four', 'eight', 'double', 'stretch', 'undo', 'each',
'choice', 'but', 'belongs'), except in the intro (item 1).

## MUST

1. **intro L1: the hook pattern.** "Four folds, two straight snips." is the "<number> <things>, <number> <things>" pattern
   again (hooks.txt: "Twenty-five dots, two picked", "Forty campers, three activities", "Ten candies, four kids").
   New line: **"Sam snips a folded paper stack twice, then opens it. How many pieces?"** (12 words, real-world setup,
   no size claim, no method named; "opens", not "unfolds"). Caption: same text.
   Backup: "Snip a folded stack of paper twice, then open it up. How many pieces?"
   Composition `Intro`: drop the "4 folds" chip (the new line never says four). Rename the second chip to "2 snips" and start
   it on `wf(scene, 0, 'twice')`. Start the "?" on `wf(scene, 0, 'pieces')` (unchanged). Put the scissors cues on
   'snips' (down cut) and 'snips' + 14 (across cut). Keep the folding animation in the first ~1.8 s.
   Also replace the intro line in the meta description's first line, script.md and the hooks list.
2. **sol2 L7: the rule is false as worded.** "plus one for each crossing point on it" fails on the finished picture: each line
   across has 8 crossing points, which would give 1 + 2·9 + 8·3 = 43. It counts only crossings with cuts already made.
   New line: **"Each new edge to edge cut adds one piece, plus one for each earlier cut it crosses."**
   Caption: "Each new edge to edge cut adds 1 piece, plus 1 for each earlier cut it crosses."
   Label (line ~656): "Each new edge-to-edge cut: +1, plus 1 per earlier cut it crosses".
3. **"along the crease" in sol1-topfold L2, variant-answer L1 and recap L1.** In plain English "along the crease" means *on*
   the crease, and a cut on the crease does not get a twin. The recap rule must be exactly true. Use "parallel to":
   - sol1-topfold L2: "The side to side cut runs parallel to the crease, so it gets a mirror twin. Now there are two."
   - variant-answer L1: "The side to side cut runs parallel to the top-fold creases. Undoing them makes two, four, then
     eight lines across."
   - recap L1: "The big idea: undo one fold at a time. Cuts parallel to the crease double. Cuts across it stretch."
   - recap chip (`Recap`, x 420): "parallel to the crease: DOUBLE" at size 52, so it stays inside x 20–820.
   Update the three captions to match, with digits.
4. **traps L5: B's story is stated as fact.** The bank has no note for 17, so per SKILL it must be "what you'd get if…".
   New line: "Choice B, seventeen, is what you'd get from two times eight, plus one. But the extra one belongs to each
   direction, not the total." That makes the caption 3 lines, so split it into two lines:
   "Choice B, seventeen, is what you'd get from two times eight, plus one." and
   "But the extra one belongs to each direction, not the total." Move the `tr2`/'but' and 'belongs' cues to scene line
   index 5.
5. **variant-answer L1: the unfolds overlap and run ahead of the counter.** 'two' (f 163) and 'four' (f 171) are 8 frames
   apart. `u(a2)` runs over 141–163 and `u(a4)` over 149–171, so two flaps flip at the same time. At f 160 the strip already
   shows 4 lines across while the counter reads "2" (I checked frames 8754, 8764 and 8774).
   Fix: drive the three top unfolds from fixed windows that each end on their word, one after another. In `VarAnswer`:
   `const k = wf(scene, 0, 'undoing');` then unfold 1 over `[k, a2]`, unfold 2 over `[a2 + 2, max(a4, a2 + 22)]`, and
   unfold 3 over `[a8 - 22, a8]`. Each counter part appears when its unfold ends (2 at the end of unfold 1, 4 at the end of
   unfold 2). Never let two flips run at once.
6. **sol1-count L3: the 9th column never gets tinted.** The tint starts at 'nine' (f 115 in the line) and takes 9 × 6 =
   54 frames, but the fill stops at L4 (115 + 48). At the end of the line only 6 of the 9 columns are coloured (frame 4829).
   Fix: `const tc = wf(scene, 2, 'make');` (f 49), so all 9 are tinted by about f 103, before "nine" is said. Make the same
   change for rows: `tr = wf(scene, 1, 'make')`.
7. **The choice numbers are below 48 px.** `ChoiceRow size={46}` at lines ~447, 475 and 593. Set them to 52. The row is
   about 830 px wide at 52 and still fits (question: x 900–1740; result row: x 1000–1860, check that the E ✓ chip ends
   before 1880).

## NICE

8. **The QCard prompt text is 40 / 42 px** (lines ~446 and 474). The other batch videos use 48. Go to 44 and widen the
   question-scene card to x 860, w 1020, then check that it ends above the choice row at y 742 (move the row to y 770 if
   needed, which is still under 860).
9. **sol1-topfold L1 and sol1-sidefolds L1: the mirror cuts are fully red before the line that explains them.** It is true
   to the paper (the flap carries the cut), so keep the cuts there, but draw each mirror copy at 0.3 opacity until its flash
   cue: `tA` 'mirror' in the topfold, and t2, t4, t8 in L2 of the sidefolds. Then bring it to full red with the flash. The
   original cut stays full red the whole time.
10. **sol1-stack: the cuts vanish and are drawn again.** In `asked`/try1 the stack has both cuts and offset edges, but
    sol1-stack L1 opens on a plain stack with no cuts (frame 2082), and the cuts are drawn again on L3. Keep the cuts at
    `rev = {d: 1, a: 1}` from frame 0. On L3 only run the scissors along the existing cuts with a short red pulse
    (scale or brightness).
11. **variant L1: the folded result is tiny.** At the end of the line the 4 × 2 stack is about 100 × 50 px in the bottom-left.
    Scale the fold animation up (about 40 px/unit for the final stack, as in L2) and centre it at about x 230, y 560.
12. **traps C/D: the red "forgot" ring is drawn over its digit** (the ring on "2" in the C card and on "8" in the D card cuts
    through the glyph). Raise the ring radius by about 8 px and centre it on the digit's box.
13. **The title has the same number-pair shape** as "25 Dots, 2 Picks" and "7 Votes, 3 Leaders". Optional alternative:
    "Snip Folded Paper Twice: How Many Pieces? | AMC 8 Geometry" (58 chars; no word shared with "Open It Up?"). Also
    the narration.json `title` ("…| AMC 8-Style Level 5") doesn't match meta.json. Align it.

## Fixed
1. done: intro L1 re-voiced ("Sam snips a folded paper stack twice, then opens it. How many pieces?"); "4 folds" chip dropped, "2 snips" on 'twice', scissors on 'snips'; meta description line 1, script.md updated (hooks.txt left alone).
2. done: sol2 L7 voice, caption and label now say "each new ... plus one for each earlier cut it crosses".
3. done: "parallel to" in sol1-topfold L2, variant-answer (L1 and the side-crease line), recap L1; recap chip "parallel to the crease: DOUBLE" at 52 px, x 450 (stays inside the frame). Variant-answer L1 split into two lines so the longer caption stays at 2 lines.
4. done: traps B now "what you'd get from two times eight, plus one" + a separate "But the extra one belongs..." line; but/belongs cues on line 5.
5. done: three top unfolds run one after another, each ending on its word (2, 4, 8); counter parts and flashes keyed to those ends.
6. done: row and column tints start on 'make'; all 9 columns tinted before 'nine'.
7. done: ChoiceRow size 52 (question, pause, count).
8. done: QCard 44 px; question card x 860 w 1020 y 104, choice row moved to y 762 (pause card row to y 690).
9. done: mirror cuts drawn at 0.3 opacity until their flash (topfold y=3; sidefolds all but the first down cut); new `m` flag on Cut.
10. done: sol1-stack keeps both cuts from frame 0; L3 runs the scissors and a red flash pulse along them.
11. done: variant L1 fold scales up to 40 px/unit, stack at about (230, 560).
12. done: C and D rings enlarged by about 8 px.
13. done (narration title only): aligned narration.json title with meta.json; meta title kept as is (task said keep title).
Also: words.json regenerated, voice check all lines match, name_check ok, stills FAILED = 0; duration 337.2 s (chapter times unchanged except 1:08 / 4:20 / 4:47 re-copied into the description).
