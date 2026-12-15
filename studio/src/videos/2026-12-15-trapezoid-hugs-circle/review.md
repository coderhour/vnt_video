# Review: 2026-12-15-trapezoid-hugs-circle (Opus reviewer)

Verdict: **FIXES 2 MUST + 4 NICE**. Math is correct: I solved it blind (r² = AP·PD = 36, BC's pieces 12 and 3,
AB = 7 or 16, sum 23) and verify.py passes. Variant: r² = 36, pieces 9 and 4, AB = 7 or 12, sum 19, correct. Every trap
story is true as spoken (28 = AB + CD = AD + BC in both shapes; 19 = 4 + 15).
Things that pass: no answer leak before sol1-both L6 (end-of-line stills at 1.0 show no 16, 23 or second trapezoid
early). Off-scale: AB measures 7 against AD = 13, which is the trap value, never 23. No chip has a letter and no line says
"choice A". Question card and chips are up at 5.9 s, and the intro is 5.9 s. Chapters match timeline.json (all ≥ 10 s), the
description has "(Level 5 of 5)", pinned_comment is present, meta.json is valid, total about 5:10. Title is 59 chars and ends
"| AMC 10 Geometry". Near-twins (`2026-11-07-incircle-cevians`, `2026-12-14-incircle-missing-leg`) share no scenes or wording.
Thumb: "Stop at 7?" is readable at phone size (96 px, red 7) and doesn't leak 23 (no choices on the thumb). It shares no word
with the title. Keep it.

1. **MUST: rename Teodor → Oscar everywhere** (orchestrator: Teodor is not a bank name, and the voice check still mismatches
   it on two lines). Oscar isn't used anywhere else in `hooks.txt`.
   - `narration.json` intro L1 → "Oscar solves this trapezoid puzzle and answers seven. That's the trap." (11 words)
   - `narration.json` traps L1 → "Seven is Oscar's trap. It keeps only the trapezoid with the short top side."
   - `Composition.tsx:317` chip text `Teodor: AB = 7` → `Oscar: AB = 7`
   - `videos/<slug>/meta.json` description: "Teodor answered 7. Can you see what he missed?" → "Oscar answered 7. …"
   - `videos/<slug>/script.md` (lines 5 and 81), `brief.md` (Character, figure heading, intro spec, title pairs 2/4)
   - Thumb has no name (nothing to change there). Update the `hooks.txt` entry for this slug.
   - Re-run TTS for the 2 changed lines (words.json/timeline.json regenerate) and run `--check` until both lines match.
     Re-check that the intro chip `seven` timing (`wf(scene,0,'seven')`) and the TRAP stamp still land on the words.
2. **MUST: variant-answer L3, a lone "?" floats on screen for about 6 s** before "7 + 12 =" appears (`Composition.tsx:682`:
   `[T\`?\`, w(2, 'is')]` matches the FIRST "is", in "A B is", at frame 59, while "7 + 12 =" waits for "sum" at frame 241).
   Fix: `w(2, 'is', 0, 0, 1)` (the second "is", in "Their sum is"), or the same start as the row: `w(2, 'sum')`.
3. NICE: variant-answer L3 rows render as "AB = 3 +4 = 7" / "3 +9 = 12" (the "+" sits in the "+ 4" part, so KaTeX spaces it
   as a unary sign). `Composition.tsx:680-681`: split the parts as `[T\`AB = 3 +\`, three]`, `[T\`4\`, four]`, `[T\`= 7\`, seven]`
   (same for the 9/12 row).
4. NICE (kid test): sol2 L1 says the center's lines "cut those corners in half" with no reason given. Reword:
   "Here's a faster way. The center is equally far from every side, so lines to corners A and D cut them in half."
   (Re-voice only this line.)
5. NICE (kid test): traps L3 "always thirteen plus fifteen" gives no reason why AB + CD = AD + BC. Reword:
   "Twenty-eight adds both parallel sides. They use the same tangent pieces as the slanted sides, so they total thirteen plus fifteen."
   The card stays as it is (`AB + CD = 13 + 15`, `13 + 15 = 28`).
6. NICE: some caption line breaks split spelled letters: question L2 "trapezoid A / B C D", variant L1 "now A / P is 3". Add
   `captions` overrides that put a comma or the line break before the letter group, e.g. "In this AMC 10-style puzzle,
   trapezoid A B C D has side A B parallel to side C D." → "In this AMC 10-style puzzle, trapezoid A B C D / has side A B
   parallel to side C D." (or shorten the first half so "A B C D" stays on one line).

Checked and fine: every line-end still (re-rendered at --at 1.0 for sol1-height, sol1-bc, traps and variant-answer: 5, slide = 9,
13 + 15 = 28, 4 + 15 = 19, chips 9/4 all appear on their words). Nothing is below y ≈ 860, all text is ≥ 48 px, every
caption is ≤ 2 lines, and try1/try2 show their figures.

## Fixed
1. Teodor -> Oscar: done (narration, Composition chip, meta description, script.md, brief.md; hooks.txt row appended with >>); 2 lines re-voiced, check + name_check pass, words.json rewritten.
2. Lone "?" in variant-answer L3: done (`w(2, 'is', 0, 0, 1)`).
3. "3 +4" spacing: done (parts split as `AB = 3 +` / `4` / `= 7`).
4. sol2 L1 "why": done, shortened to fit 2 caption lines: "Faster way! The center is equally far from all sides, so lines to A and D halve the corners." (cue 'cut' -> 'halve').
5. traps L3 "why": done, "Twenty-eight adds both parallel sides. They share tangent pieces with the slanted sides: thirteen plus fifteen." Card unchanged.
6. Caption line-break overrides: skipped (tts captions overrides cannot force breaks; auto-wrap only).
Meta chapters re-copied; duration now ~309.3 s.
