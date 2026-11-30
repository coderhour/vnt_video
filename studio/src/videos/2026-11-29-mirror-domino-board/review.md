# Review: 2026-11-29-mirror-domino-board (independent, SKILL §8)

Verdict: **FIXES 2 MUST + 6 NICE**. Math is right; no answer leak; packaging passes.

## Checked and OK
- **Math**: solved it without looking first. 2 × n coverings go 1, 2, 3, 5, 8, 13, 21, 34. Case 1 (nothing crosses) gives the 2 × 4 count, 5. In case 2, one crossing piece forces the second by parity, which leaves a 2 × 3 block with 3 coverings. 5 + 3 = **8** (choice B). The variant gives 13 + 8 = **21**. `verify.py` passes (34 coverings / 8 mirror / 5 / 3; 233 / 21 / 13 / 8). Every spoken step is valid. The trap stories for 5, 34, 10 and 13 are true as spoken. 5 and 34 come from the bank's `choice_notes`. 10 and 13 are framed as what you would get by a wrong method.
- **Leaks**: before the pause the only covering shown is the one in the intro, and it is asymmetric. No 8 appears before sol1-total L2: the reveal line is just "Eight!", and the ✓ and the badge land on the word. The variant's 21 appears only on variant-answer L5. The staircase stops at 13. This is a counting problem with no lengths, so the off-scale check doesn't apply.
- **Spoken vs shown**: every other number appears on its word (word-timed `wf`).
- **Visual**: no caption runs past 2 lines. Math and labels are ≥ 48 px. Nothing sits below y ≈ 860 except the choice row on sol1-total, which stays clear of the caption. No empty scenes.
- **Packaging**:
  - Timing: the intro is 6.3 s, and the question card and choices are up at 6.3 s. Total length is 5:13.
  - Chapters: the stamps match `timeline.json` (sol2 starts at 158.97 s, so 2:38). Every chapter is at least 10 s; the shortest is "Your turn" at 19 s.
  - Title: 57 characters, hook first, ends "| AMC 8 Counting", no answer.
  - Thumb: "Mirror Image?" shares no word with the title. It reads at phone size and shows no answer.
  - Description: has "(Level 5 of 5)", and the query test passes ("AMC 8 domino tiling problem", "2 by 8 domino coverings symmetric").
  - `pinned_comment` is present. `"mp4": "pending"` is correct.

## Fixes

1. **MUST: sol1-case2 L2, the "7 left" label appears about 1 s before "seven" is spoken.**
   `Txt "7 left"` starts at `wf(scene, 1, 'left', 0, 0, 0)`, which matches the first "left" ("The **left** half", word frame 7). "seven" is at word frame 38.
   Fix: `start={wf(scene, 1, 'seven')}`, or `wf(scene, 1, 'squares left')`.

2. **MUST: sol1-cross L2, the red ✗ sits on top of the lying domino that *can* cross.**
   The ✗ comes in at "can't" (about the standing domino) and stays until L3. The lying-domino slider reaches the crossing spot (col 4–5, amber) at line frame about 411 (`lv0 + 3*ldt`). So for about 1 s, while the voice says "Only a lying domino can", the amber crossing domino sits under a big red ✗.
   Fix: end the ✗ at `wf(scene, 1, 'only')`, which is when the standing slider also ends. In the `Txt` at line 370, set `end={wf(scene, 1, 'only')}` and drop the `f < L3` test.

3. **NICE: traps L5, the 13 trap is stated as fact.** "Thirteen comes from counting…" asserts where 13 comes from, and the bank doesn't explain this choice. SKILL §6 asks for "what you'd get if…" wording here, as the 10 line already has.
   New line: "Thirteen is what you'd get by counting the left side as five columns in case two: eight ways, and five plus eight is thirteen." Caption is the same with digits, about 100 characters. If it wraps to 3 lines, drop "is thirteen" from the end.
   Re-voice this one line. The `wf` keys 'five columns', 'eight ways', 'five plus', 'plus eight', 'is thirteen' all survive.

4. **NICE: the intro hook says "How often…".** It reads as a probability question, but the answer is a count. The same phrase is also in the newest hooks ("How often do they pass each other?", two-lifts-pass). The opening verb "Flip" also matches divisor-reciprocals ("Flip each divisor…").
   New hook (13 words, no size claim, no method): "Mirror this domino board across the dashed line. How many coverings stay unchanged?"
   Code: `Intro` keys on 'over' and 'often'. Change them to `wf(scene, 0, 'across')` and `wf(scene, 0, 'how many')`. Update hooks.txt to match.

5. **NICE: sol1-cross L3, the FlipArrow runs under the "Does a domino cross?" chip.**
   The arc peaks at about y 243 (board-local y −50, r 140, around x = 960). The chip covers about y 200–297 across x ≈ 610–1310, so the middle of the arrow is hidden for about 50 frames.
   Fix: `<FlipArrow mx={(n*cell)/2} y={-14} r={110} … />` (peak about y 300, under the chip). Or move the chip to `y={150}`.

6. **NICE: sol1-total, the 8-covering gallery is on screen for only about 1.5 s** before the scene cuts. It is the payoff: all 8 mirror boards, with 5 green and 3 amber frames.
   Fix: raise the `sol1-total` `hold` from 1.2 to 2.5. Chapter stamps move by 1.3 s, so update the description after re-running tts.py.

7. **NICE: sol2 L3, an unexplained `n`.** `count(n) = count(n−1) + count(n−2)` puts a variable on screen that the voice never mentions.
   Fix: write it as `\text{count}(\text{cols}) = \text{count}(\text{cols}-1) + \text{count}(\text{cols}-2)`, or add a 48 px muted label under it: "n = number of columns".

8. **NICE: traps cards 3 and 4 have uneven KaTeX spacing.** The cards read "5 +5 = 10" and "5 +8 = 13" because the parts `T\`+ 5\`` and `T\`+ 8\`` are separate flex spans with `gap: 14`.
   Fix: make the parts `T\`5\``, `T\`+\ 5\``…, or set the EqSplit gap to 0 and put `\;` in the TeX.

## Fixed
1. done: "7 left" keyed to 'seven'.
2. done: red cross ends at 'only', no L3 test.
3. done: "Thirteen is what you'd get by counting..." re-voiced (caption updated).
4. done: new hook "Mirror this domino board across the dashed line. How many coverings stay unchanged?"; Intro keyed to 'across' / 'how many'; hooks.txt updated.
5. done: FlipArrow y -14, r 110.
6. done: sol1-total hold 2.5.
7. done: formula uses count(cols).
8. done: `\;+\;` spacing in the 10 and 13 trap cards.
Extra: "Your turn!" line changed to "Your turn." because the voice inserted a [laugh]; chapters in meta.json description updated (+1 to +2 s); words.json regenerated. New duration 314.9 s (5:15).
