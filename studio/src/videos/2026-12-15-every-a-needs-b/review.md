# Review: 2026-12-15-every-a-needs-b (Opus, independent)

Verdict: FIXES 1 MUST + 4 NICE. Math is correct.

Math: I solved it without looking first. Pieces B / AB / BC / ABC, f = 1,1,3,6,13,28,60,129,277,595,1278. Solution 2: sum of C(2k, 10-k) for k = 4..10
= 28+252+495+364+120+18+1 = 1278. Lorna's rule f(n-1)+2f(n-2) gives 683 at n = 10, f(11) = 2745, 2^10 = 1024.
Variant: pieces B / AB / CAB, h = 1,1,2,4,7,13,24,44,81. All the trap stories are true as spoken, and verify.py passes.
The 4 TTS rewordings all keep the meaning ("ten-letter word", "Two letters: …", "Six B's up to ten B's", "for B B or A B").
Packaging: the intro is 6.3 s, and the card and choices are on screen at 6.3 s. The title is 55 chars, and it shares no
word with the thumb. The thumb "Is 683 Right?" reads at phone size. It only casts doubt on the trap choice and doesn't
narrow the other choices. The name Lorna and the hook wording are unique in hooks.txt. The chapters are each ≥ 10 s and
match the timeline, the description has "(Level 5 of 5)", the pinned comment is present, and the duration is 6:16.
Letters: no chip carries a letter. Twins: no copied wording from 2026-11-12-recursion or 2026-12-14-heads-need-tails
(no glue, domino or last tile). No other 2026-12-15 video asks this question.
No answer leaks: 1278, the sequence values and 81 all appear only on their own lines.

## Fixes

1. **MUST: sol1-teams L4→L5, the piece lengths vanish in under 1 s.** The "3" badge pops on "three" (scene frame ≈ 944)
   and the whole pieces window ends at L5 (frame 967), about 0.8 s later. The rule is that a spoken result stays ≥ 2 s,
   and L5 says "these pieces" when none are on screen.
   Fix in `Teams`: change `<Win from={L4} to={L5}>` to `<Win from={L4} to={L5 + 60}>`, and change `<Win from={L5}>`
   to `<Win from={L5 + 60}>` (the "one way only" label already starts later, on "exactly").

2. **NICE: sol1-run L1, show where 6 + 6 + 1 and 13 + 12 + 3 come from.** sol1-start L3 showed the grey
   `f(2) + 2f(1) + f(0)` above `3 + 2 + 1 = 6`, but n = 4 and n = 5 jump straight to the numbers (12 = 2 × 6 is never
   visible). Add the same small grey rows above each sum: `f(3) + 2f(2) + f(1)` above `6 + 6 + 1 = 13`, and
   `f(4) + 2f(3) + f(2)` above `13 + 12 + 3 = 28` (56 px, grey, the same allowed exception as on sol1-start L3). Re-space
   the two sums so the rows don't touch.

3. **NICE: sol2 L5, the rows for 6–10 B's have no "where from".** The seats/choose cells stay blank, so 495, 364, 120,
   18 and 1 appear without working. Fill those cells in grey (48 px) on the same word cue as each count: 12 | 4,
   14 | 3, 16 | 2, 18 | 1, 20 | 0. This is the same kind of exception as "554 = 2 × 277", and the table columns already fit.

4. **NICE: sol2 L2, the "between two B's" seats are ringed in red.** Red is the trap color here, so a kid may read those
   two seats as wrong. Ring them in amber `#f5a524` instead (keep the dashed style).

5. **NICE: the captions write small numbers two ways.** caption_digits leaves "one" as a word next to digits:
   "n minus one … n minus 2" (sol1-rule L2/L3), "6 plus 6 plus one is 13" (sol1-run L1), "one, one, and 2"
   (variant-answer L3). Make the caption text use "1" in those spots (caption only, the audio is unchanged).

## Fixed
1. MUST sol1-teams pieces window extended to L5 + 60: done (checked on stills).
2. NICE sol1-run grey f(3)+2f(2)+f(1) / f(4)+2f(3)+f(2) rows above the sums: done.
3. NICE sol2 L5 seats/choose cells filled in grey (48 px) for 6-10 B's: done.
4. NICE sol2 L2 between-B seats ringed amber instead of red: done.
5. NICE caption digits ("1" for n minus 1, 6 plus 6 plus 1, 18 and 1, 1 1 2): done via narration.json "captions"; audio unchanged, so no TTS/words.json rerun.
