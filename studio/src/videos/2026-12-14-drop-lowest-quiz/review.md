# Review: 2026-12-14-drop-lowest-quiz (Opus reviewer, 2026-12-14)

Verdict: **FIXES 3 MUST + 7 NICE**. No math error.

Math: re-solved blind. 9 x 7 = 63, 8 x 7.5 = 60, so the lowest is 3. Slot 5 = 8, slots 5 + 6 = 18, so slot 6 = 10.
The smallest fill is 3,3,3,3,8,10,10,10 = 50, so the top is 13 (C). verify.py passes (main 13, variant 19). The variant
(56 - 54 = 2, slot 5 = 11, 2+2+2+9+11+11 = 37, 56 - 37 = 19) is right. Trap stories are true as spoken: E (9 in slot 6 gives
47 and 16, and 8 with 9 averages 8.5), D (49 < 50), A/B (lists sum to 63, medians 8 and then 9). No answer leak: pre-pause
scenes show only "?" cards, the "?" turns into 13/19 on the reveal line, and the reveal captions end "which is". Packaging:
intro 6.1 s, choices up by about 7 s, title 60 chars, chapters all at least 10 s, "(Level 5 of 5)", pinned_comment there,
5:11 total.

## Fixes

1. **MUST: thumb hook** (`Thumb` in Composition.tsx, ThumbFrame hook). "Median 8 → 9?" repeats "Median" from the title
   ("… | AMC 8 Median"). Change the hook to **"Middle 8 → 9?"**: "Middle" is not a title word, and no thumb in hooks.txt has the same
   wording (three others use "Middle", but in a different shape: "Average = Middle?", "Ring = Middle?", "Middle or Corners?").
   It keeps the 8 → 9 visual and it reveals no answer. Keep the figure as it is.
   Update hooks.txt and brief.md.

2. **MUST: copied wording from the named near-twin `2026-12-01-median-drops-and-climbs`** (sol1-left L2–L3 there).
   sol1-medians L3 and L4 are the same sentences with new numbers ("Their middle two are slots … Those average …, so they
   add to … / Slot … is …, so slot … is … minus …, which is …"). Re-voice:
   - L3: "Eight scores have no single middle, just a middle pair: slots five and six. Their average is nine, so together they make eighteen."
   - L4: "Slot five already holds eight. Eighteen take away eight leaves ten for slot six."
   Keep the visuals keyed to "average", "eighteen" and "ten" (wf phrases: L3 `'middle'`→`'pair'`, `'add'`→`'together'`;
   L4 `'which is ten'`→`'leaves ten', 1`).

3. **MUST: caption "raise 1 3 to a 5"** (traps L5). With caption_digits this reads "1 3", which looks like 13. Add a
   `captions` override in narration.json for that line: "Choices A and B, 11 and 12, really can happen: raise one 3 to a 5,
   or to a 4." Then re-run tts.py for the timeline only (the audio is unchanged).

4. NICE: caption "4 threes, 1 8 and 3 tens make 50" (sol1-fill L4) reads badly. Add a `captions` override: "Add the 8 small
   scores: four 3s, one 8 and three 10s make 50."

5. NICE: sol2 L4 "Nine plus eight plus thirty" gives no "where from" for 9 and 30. L3 said "ten, ten" (two tens), but 30 is
   three tens (the pair's 10 too). No re-voice: under the 8-card row (y ≈ 560, 48 px, violet) add a brace under cards 1–3
   labelled "9" at `g(3,'nine')` and a brace under cards 5–7 labelled "30" at `g(3,'thirty')`. Also colour the bar's
   30-segment like the cards (one green 10 + violet 20), or label it "10 + 10 + 10".

6. NICE: the captions "Take away slot one" (sol1-medians L2) and "Without slot one" (variant-answer L2) don't match the "slot 1"
   card labels. Add `captions` overrides with "slot 1".

7. NICE: near-twin wording, recap L2 "push every other score as low as its place allows" is close to
   `2026-12-14-toss-the-smallest` recap ("push every other number as high as the rules allow"). And asked L3 "make the highest
   score as big as it can be" is close to `2026-12-14-drop-any-number` asked L2 ("We want the biggest number to be as big as
   it can be"). Suggested: recap L2 "Each median pins a middle slot. Then every other score takes the smallest value its
   place allows."; asked L3 "Our goal: give the top slot as many points as we can." (Update the recap row-3 text to match.)
   The sol2 "Pick this way when…" also echoes the twin's "Pick this one when…", which is fine as a series pattern.

8. NICE: uneven spacing in the split equation rows: "63  − 60 =", "63  − 47", "56  − 37", "3 + 3 + 3 + 3  + 8  + 10". The
   EqSplit flex `gap: 14` sits on top of KaTeX's binary-op space from the leading `{}-` / `{}+`. Set `gap: 0` on EqSplit
   (or give the parts a `\,` lead-in instead of `{}`) so every gap matches.

9. NICE: the recap row-1 icon renders as an empty white square left of "63 − 60" (looks like an unticked checkbox). Draw the
   small sliding card (folded corner, faded "3") as the brief asks, or drop the box and keep only "63 − 60".

10. NICE: in traps L6 the "13" chip with its up-arrow floats alone at x ≈ 1640, y ≈ 230–360, far from the lists. Move it to
    x ≈ 1150, y ≈ 230 (right after the A/B tags) with the arrow pointing up from the "12" list, so it reads as "12 → 13".

Checked and fine: the timing of every lock-in (the 0.93 line stills catch the last word just before it lands; the
end-of-line frames 2323, 3130, 3553 and 3738 show 3, 10, the threes and the tens in place). No text under 48 px, nothing
below y ≈ 860, no caption over 2 lines. The pause cards have no figure (the question has none). The hook "Umar" and its
wording are unique in hooks.txt. Solution 2's bar is proportional only after the pause.

## Fixed
1. done: thumb hook "Middle 8 → 9?" (hooks.txt row appended, brief.md updated).
2. done: sol1-medians L3/L4 re-voiced; visuals re-keyed ('pair', 'together', 'leaves ten').
3. done: captions override "11 and 12 ... one 3 to a 5, or to a 4".
4. done: caption override for the fill sum line.
5. done: braces "9" and "30" under sol2 cards; bar's 30 split into green 10 + violet 20.
6. done: captions "slot 1" for both lines (plus digits).
7. done: recap L2 and asked L3 re-voiced; recap row text and asked cue/label updated.
8. done: EqSplit gap 0, 14 px margin only between parts not starting with `{}`.
9. done: recap icon is now a faded card with a folded corner and a "3".
10. done: "13" chip + arrow moved to x 1300 (x 1150 collided with the "works, but not the greatest" chips).
Also: meta.json description chapters re-copied (+4 s from 2:36 on); duration 5:15.6.
Also: sol1-medians L3 split into two lines (<= 2-line captions); cues shifted, chapters 3:54 / 4:20 / 4:55, duration 5:16.
