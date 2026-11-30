# Review: 2026-11-29-list-adds-its-place (independent, fresh context)

Verdict: **FIXES 4 MUST + 6 NICE**. Math is correct. Runtime 6:44, and nothing below adds more than about 0.5 s.

## Checked and OK
- **Math.** I solved it blind: extra = number − place gives the extras rule e(n) = e(n−1) − e(n−2) + 1. The extras run 0,0,1,2,2,1 and repeat every 6. The sum is 5050 + 16·6 + 3 = **5149 (C)**. `verify.py` passes. Variant (start 1, 3; first 40 numbers) = 820 + 36 + 5 = **861**. Every trap story is true as spoken: A = first 99 (−102), B = 1+…+100, D = place+1 (the last 4 extras give 3, not 4), E = first 101 (+103).
- **No answer leak.** Choice C turns green only on "choice" in sol1-blocks L10. 5149 appears only on the spoken "five" in L10. The L9 caption ends on "makes…". In sol2 the ledger stops at "5050 + 96 + 3" until L10. The variant's 861 appears only in L5. There is no figure to measure.
- **Packaging.**
  - Intro is 6.1 s. The question card and choices are up at about 6.4 s.
  - Chapters are 0:00 / 1:04 / 3:10 / 4:40 / 5:26 / 5:45 / 6:29 (all ≥ 10 s, and they match the timeline).
  - The description has "(Level 5 of 5)", the skill-check link and a search line.
  - `pinned_comment` is present, and the title is 54 chars.
  - Query test passes: "AMC 8 sequence sum" and "recursive sequence sum" both hit.
  - The hook doesn't leak and is distinct in hooks.txt.
  - The twin `step-lists-to-100` is distinct in title ("Start at 1, Add to 100: How Many Lists?") and thumb hook ("Equal Steps Only?").
- **Text size.** A grep of Composition.tsx finds no size below 48: the smallest are 48 (QCard, place labels, Extra chips, choice letters, the "extra" label), and EqSplit clamps to ≥ 52. No caption goes past 2 lines, and nothing sits below y ≈ 860.

## Fix list

1. **MUST — Thumb (`Thumb` in Composition.tsx): it repeats the title and misstates the question.**
   - The title already says "1, 2, 4, 6, …: Sum of the First 100?". The thumb shows the same 1 2 4 6 … tiles, plus a "Sum = ?" pill (the title's key word "Sum") and a "100th [?]" box.
   - The "100th ?" box reads as "find the 100th number", which is the wrong question.
   - With the hook, that is about 6 words on the thumb (the limit is 3–4).
   - Fix:
     - Delete the amber "Sum = ?" pill and the `100th` + `?` row.
     - Keep the 1 2 4 6 tiles. After them, add three ghost "?" tiles (same 112×136 size, `MET` text, 0.5 opacity), then the "…".
     - Under the whole row, add one teal bracket (8 px stroke) labelled just "×100" in 72 px `GRN`.
     - Keep the hook "Add Them All?".
     - Re-check at 0.25 scale.

2. **MUST — sol2 L4 (219.5 s), kid test: "The extras have their own rule" is stated without a reason.** Solution 1 promised "Solution 2 shows why", but the "why" is only asserted. Fix on screen only (no re-voice):
   - Add a second row under the purple rule (y = 650, size 52, `MET`, starting at `w(3,'plus')`): `places: (p − 1) − (p − 2) + p = p + 1` and then, in VIO, `→ the extras get the + 1`.
   - It fits before x ≈ 1500 and stays above y 860.

3. **MUST — sol2 L5 (226.6 s), the line "That's why the blocks climb by six!" is not exactly true.** In Solution 1 the block *sums* climb by 36. The *numbers* are 6 more than the ones six places back.
   - Re-voice the line as: "So the extras run zero, zero, one, two, two, one, again and again. That's why the numbers climb six per block!"
   - It is about the same length (+1 word).
   - Re-key `pulse1` and the "places 6 apart" label to the new words.json, then re-run `tts.py --check` and copy the chapter times again if they shift.

4. **MUST — traps L1 and L5: the captions don't match the audio.** The audio says "It's missing the one hundredth number: one hundred two." and "…the hundred-first number, one hundred three." Fix the `captions` map in narration.json (no re-voice):
   - `"5047 adds only the first 99 numbers. It's missing the 100th number: 102."`
   - `"5252 adds one number too many: the 101st number, 103."`

5. **NICE — sol1-blocks L6 (154.7 s): why do all 8 pairs make 594, and where does 8 come from?** The frame is empty from y 200 to 800.
   - During L6, keep the "27 ⋯ 567" row (end the L5 `Win` at `L(6)` instead of `L(5)`).
   - Add a second arc row at y 480: `63 + 531 = 594` (size 56, starting at `w(5,'pairs')`).
   - Add the chip `16 ÷ 2 = 8 pairs` (GRN soft, 50) at x 1000, y 400, starting at `w(5,'eight')`.

6. **NICE — sol1-blocks L7 (162.0 s): "96 more" has no "where from" on screen.**
   - Change the label "the 4 leftovers" to "the 4 leftovers: 16 blocks later, 16 × 6 = 96 more".
   - Keep it at size 50 and x 100, and check that it ends before x 1880.

7. **NICE — sol1-blocks L2 (120.3 s), "where from" for 36.** Change the violet chip text "block sum +36" to "6 numbers × 6 = +36 per block".

8. **NICE — intro: values 4 and 6 show before they're spoken, then vanish.** The intro tiles show 4 and 6. The question scene then shows tiles 3 and 4 empty until L4 fills them, so the values visibly disappear and come back.
   - In `Intro`, give places 3 and 4 `v: '?', ghost: true`, like places 5–7.

9. **NICE — sol2 L5, the label wraps with an orphan "back".** Shorten it to: `places 6 apart → same extra → number + 6` (size 50, `w={1700}`), so it fits on one line.

10. **NICE — recap L1: the "then add the blocks" chip pops in on the last word ("add", frame 193).** It is still mid-pop when the SignOff covers it at frame about 231, so it is barely readable.
    - Start it at `wd(scene, 0, 'blocks') - 20` (about frame 152).

## Fixed
1. Thumb: done (Sum pill and 100th box removed; 1 2 4 6 + 3 ghost "?" tiles + "...", teal bracket + "x100"; tiles shrunk to 82x108 so the row fits the 660 px panel; checked on stills).
2. sol2 L4 "why" row: done (on screen only, `places: (p-1)-(p-2)+p = p+1` + violet "the extras get the + 1", from the word "plus").
3. sol2 L5 re-voice: done ("...That's why the numbers climb six per block!"), voice check passes, words.json regenerated; pulse1 and the label stay keyed by word.
4. Traps captions: done (100th number: 102 / 101st number, 103).
5. sol1-blocks L6: done (27 ... 567 row kept through L6, "63 + 531 = 594", chip "16 / 2 = 8 pairs").
6. sol1-blocks L7 label: done.
7. Block-sum chip: done as "6 x 6 = +36 per block" (shortened so it ends before x 1880).
8. Intro tiles 3 and 4 ghosted: done.
9. sol2 L5 label shortened to one line: done.
10. Recap chip start at 'blocks' - 20: done.
Duration 404.1 s (6:44, unchanged); chapter 5:26 -> 5:25 in meta.json description. name_check flags only the shared en-hi-im-vantee.wav (not touched).
