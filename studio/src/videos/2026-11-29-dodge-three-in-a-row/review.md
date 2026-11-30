# Review: 2026-11-29-dodge-three-in-a-row (independent, SKILL §8)

Verdict: **FIXES 1 MUST + 7 NICE**. The math is right. I re-solved it blind: the largest set with no 3 consecutive is 1,2,4,5,…,22,23,25 = 17, and blocks
{1–3}…{22–24} + {25} cap it at 8·2+1 = 17, so the answer is 18 (D). The variant: blocks {1–3}…{16–18} + {19,20} give 6·2+2 = 14, so the answer is 15. `verify.py`
passes. Every trap story is worded "what you'd get if…" and holds as spoken. There's no answer leak. The choice row only goes green at the
end of "Eighteen!" (and of "Fifteen!" in the variant), and nothing shows 18 or 15 before then except the spoken "could a smarter dodger reach eighteen?" question, which is fine.
Packaging: the intro is 6.8 s, the question card is up at about 6.8 s and the choices at about 7.3 s. The title is 57 chars, starts with the hook, ends "| AMC 8 Counting" and doesn't give the answer. The thumb
hook "Can You Dodge It?" shares no word with the title and reads at 320 px. The description has the hook line, the skill-check link, "(Level 5 of 5)" and 7 chapters,
each ≥ 18 s. `pinned_comment` is there. The video runs 5:02.

## Fixes

1. **MUST: sol1-blocks, the "alone" brace label reads as "22–24 alone".** `Brace a={25} b={25} … label="alone" lx={tx(25) + TW - 122}`
   puts "alone" on the same baseline right after the violet "22–24" label, so the two read as one phrase ("22–24 alone"), which is false: 25 is the lone one,
   and it's visible from line 3 to the end of the scene. Fix: draw the 25 brace above the strip, with its label above it:
   `<Brace a={25} b={25} below={false} start={wf(scene, 2, 'alone')} color="#8a91a0" label="25 alone" lx={tx(25) + TW - 190} ly={-82} />`
   (the strip top is at y = 190, so the label lands at about y 108, clear of the chapter pill on the left and the "run!" tag at tile 13). Keep the "≤ 1" tag
   under tile 25. Check that line 4's red "run!" at `tx(13)+20` doesn't touch it (it ends at about x 1000 of the strip, and the label starts at about x 1600).

2. **NICE: intro hook wording (the builder asked).** It works: it's 6.8 s, tiles 1 and 25 ring on the words, and the "3 in a row?" chip doesn't leak. But (a) it shares
   "tiles" + "three … in a row" with the same batch's `zoe-red-blue-tiles` hook ("Four red tiles, four blue, and never three alike in a row"), and both are
   "AMC 8 Counting". (b) "drawn" can be heard as "sketched", and "until" + "three in a row" hints at three draws in a row. Suggested line (14 words, no name, so
   there's no "June" risk): `"Pick numbers from one to twenty-five. How many picks guarantee a run like seven, eight, nine?"`.
   Intro.tsx: `draw = wf(scene, 0, 'picks')`; chip text `a run like 7, 8, 9?` at `wf(scene, 0, 'run')`; also ring tiles 7–9 red from
   `wf(scene, 0, 'seven')`, the same way the question scene does. Caption override: `"captions": {"<line>": "Pick numbers from 1 to 25. How many picks guarantee a run like 7, 8, 9?"}`.
   If you keep the current line, update the stale `hooks.txt` entry, which still says "Jun draws tiles…".

3. **NICE: mixed digits and words in the captions** (tts.py leaves a lone "one" as a word). Several read badly: "Take one and 2.", "one to 3, 4 to 6",
   "2 in, one out", "one to 24", "from one to 20", and worst, trap line 7's "if you gave 25 2 spots". Add `"captions"` overrides in narration.json, e.g.
   - `"Take one and two. Three would finish a run, so skip it."` → `"Take 1 and 2. 3 would finish a run, so skip it."`
   - `"Take four and five, skip six. The pattern is two in, one out."` → `"Take 4 and 5, skip 6. The pattern is 2 in, 1 out."`
   - sol1-blocks L2 → `"Cut 1 to 24 into blocks of 3: 1 to 3, 4 to 6, up to 22 to 24."`
   - traps L7 → `"19 is what you'd get if you gave 25 two spots, like a full block: 8 × 2 + 2, plus 1."`
   - variant-answer L1 → `"Blocks of 3 again: 1 to 3, up to 16 to 18. That's 6 blocks."`; variant L1 → `"Your turn! Now the numbers run from 1 to 20."`
   - intro, question L2 and recap L3: "one to 25" → "1 to 25".

4. **NICE: variant-answer skips the "no dodger can do better" half.** Line 3 only shows that 14 can be reached, and then line 4 adds one. Also, at line 2 ("Both are safe…")
   19 and 20 are green while 18 is still not marked as skipped, so "safe" has no reason on screen yet. Fix: (a) reword line 3 to
   `"Six times two, plus two, is fourteen. No dodger can pick more than that."` (same length, and it keeps the cap), and show "≤ 2" tags under the six blocks and under 19–20 at
   `wf(scene, 2, 'two')`, as in sol1-blocks. (b) Start `fillT` at line 2 instead of line 3, so 18 shows as skipped when "safe" is said, or drop the
   "2 in a row: safe" chip until line 3.

5. **NICE: number-strip text under 48 px.** In the question scene the strip shrinks to `scale 0.7` (34 px digits), on try1 to `scale={0.5}` (24 px) and on try2 to `0.62`
   (30 px). They are a decorative repeat of the line, so drop them on the two pause cards (the question card carries the numbers), and in the question scene
   keep the strip at scale 1 above the card (`y = 120`, card `y = 215`) or remove it.

6. **NICE: sol2 line 7, "When to use it" sits tight under the long 56 px row** (row at y 580, label at y 655). Move the `Label` to `y={700}` and the `Chip` to `y={775}`
   (bottom about 849 < 860). The "fits" chip at y 672 has already ended by then (`end={L7}`).

7. **NICE: `pinned_comment` reads ambiguously.** "…consecutive, like 7, 8, 9: 13, 16, 17, 18 or 19?" makes the choices look like a continuation of the example.
   Use: `"Different whole numbers are chosen from 1 to 25. What is the fewest numbers that must be chosen to be sure that three of them are consecutive, like 7, 8, 9? Is it 13, 16, 17, 18 or 19? Comment your answer before you watch the solution!"`

8. **NICE: thumbnail grid.** In a 5×5 grid, "7 8 9" ringed in one row hints at a tic-tac-toe "row" more than at consecutive numbers, and 7–9 aren't picked, so
   the red ring isn't clearly "the run you must dodge". Option: make 7 and 8 green and ring 9 red with a small red "✕" (dodge it), or keep it as is. It's readable,
   doesn't show the answer, and the hook is fine.

## Checked and fine
- Spoken vs shown: every number fades in on its word (word-timed `wf`), there's no early 17/18 row, and the "18" in `17 + 1 =` appears with "Eighteen!" with the chime at the line end.
- Kid test: every count has its "where from" (8 pairs from 1–24, plus 25; blocks; walls → stretches). All four wrong choices are explained. "Consecutive" and "to be sure" are defined.
- Layout: no overlaps found besides item 1. Captions are ≤ 2 lines, the stage stays above y ≈ 850, and the trap cards end at y 825.
- Off-scale: none (equal tiles, no lengths).

## Fixed
1. MUST sol1-blocks "25 alone" brace: done (above the strip, label "25 alone", clear of "run!").
2. Intro hook: done ("Pick numbers from one to twenty-five. How many picks guarantee a run like seven, eight, nine?", no name); chip "a run like 7, 8, 9?" on 'run', tiles 7-9 ringed on 'seven', draw lifts on 'picks'; hooks.txt line updated.
3. Caption digits: done (captions overrides for the lone "one" lines).
4. Variant-answer: done (line 3 reworded, "<= 2" tags under blocks and 19-20, tiles fill from line 2 so 18 is skipped at "safe").
5. Strip digits under 48 px: done (question strip at scale 1 above the card; strips dropped on try1/try2).
6. sol2 L7 spacing: done (label y 700, chip y 775).
7. pinned_comment: done (new text from the review).
8. Thumbnail grid: skipped (optional, reviewer said fine as is).
Also: meta.json chapters re-copied (duration 9116 frames = 5:04); no font sizes under 48.
