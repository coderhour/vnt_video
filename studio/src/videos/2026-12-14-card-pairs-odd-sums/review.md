# Review: 2026-12-14-card-pairs-odd-sums (Opus, independent)

Verdict: **FIXES 1 MUST + 7 NICE**. No math error.

Math: I re-solved it without looking first. With k odd–odd pairs (k = 0..5), there are k even–even pairs and 10 − 2k mixed pairs, so the possible counts are {10, 8, 6, 4, 2, 0}: 6 values (B).
Variant: 7 odd cards, k = 0..3, so 7 − 2k ∈ {7, 5, 3, 1}: 4 values. `verify.py` passes. Every trap story (E, C, D with the 7 example, A) is true as spoken.
The grand-total arguments are right (210 is even, 105 is odd).

Leaks: none found. Cards stay neutral until sol1-rule L2. The 6 appears before sol1-check L5 only as a table count. The ✓ on B lands on the word "B".
Variant: no choices, and "4 values" first shows on "Four!". The question card and choices are up at about 7.5 s, and the intro is 7.4 s. Duration is 5:23.
Chapters are 0:00 / 0:50 / 2:45 / 3:31 / 4:09 / 4:30 / 5:04, all at least 10 s. Every caption fits in 2 lines, all text is at least 48 px, and the stage stays above y ≈ 860.
The title has 56 characters, puts the hook first and ends "| AMC 8 Parity". The thumb hook shares no word with the title, has no answer and reads at phone size.
The description has the chapters and "(Level 5 of 5)". `pinned_comment` is present. "Bram" is the only character with that name in hooks.txt.

## Fixes

1. **MUST: sol2 L1, the "grand total" bar label is on screen for only about 0.5 s** (`Sol2`, `Label … start={tog + 8}`).
   "together" is at frame 149 of the line, so the label fades in at 157. The window then fades out at 173–181 for L2.
   In stills the label reads as a ghost on the blue bar, yet it is the key idea of the chapter.
   Fix: start the bars at `w(scene, 0, 'giant')`, which puts them in for `add + k*3` at the latest, and set `merge = ease(f, w(scene, 0, 'add'), 14)`.
   Start the label at `w(scene, 0, 'add') + 10`. Also carry a small "grand total" chip into L2 at the top right: `<Chip x={1560} y={380} … size={56}>grand total</Chip>`, which is clear of the rows that end near x ≈ 800.
   That way the label is on screen for at least 2 s.
2. NICE: **near-twin wording.** sol2 L4 "the flips must come in twos" is nearly the parity video's line "the flips must come in pairs".
   Reword it (TTS one line): "To land on an even total, the odd sums must pair off. So the count of odd sums is always even."
   Keep the label "odd sums come in twos → count is even".
3. NICE: **sol1-example L4 says "always match" without a reason** (kid test, "where from").
   Reword (TTS one line): "Mixed pairs use one odd and one even card, so the leftovers match. Here, four and four." (about 85 characters, 2 lines).
   The chip "odd pairs = even pairs" and `4 = 4` stay.
4. NICE: **sol1-rule L3 shows numbers 7 and 12 that are never spoken** (shown == said).
   Draw the two cards without numbers: the same purple and teal card style with an empty face, or put a "?" on each. The labels "odd card" and "even card" already say what they are.
5. NICE: **thumb hook "Guess First!" nearly repeats 2026-11-29-six-divisors-124's "Guess It First!"**
   Use "Deal & Add!" instead: it shares no word with the title, has no answer and is 3 words at 96 px.
6. NICE: **traps L4, `\text{odd} \neq 210` reads as a strange equation.**
   Replace the EqSplit with a Label at (960, 650), 64 px, red: "odd total ≠ 210 (even)".
7. NICE: **traps D, the number-line track under the 11 dots never shows** (`zIndex: -1` puts it behind the scene).
   Remove `zIndex: -1` and render the track `<div>` before the dots map so the dots still sit on top.
   While there, use VIO (`#7b61ff`) instead of `C.blue` for the dots that are still possible. Blue isn't in the video's palette, and the bar in sol2 L1 can use VIO or MET as well.
8. NICE: **variant-answer L5, the confetti bursts over the "4 values" text** (`Confetti x={960} y={560}`).
   Move it beside the badge, as sol1-check does: `x={1400} y={560}`.

## Fixed
1. done: sol2 L1 bars start at "giant", label at "add"+10, "grand total" chip carried into L2 and L3 (top right); bars VIO.
2. done: sol2 L4 reworded ("the odd sums must pair off"); cue 'twos' -> 'pair'.
3. done: sol1-example L4 reworded with the reason; cue 'always' -> 'match'.
4. done: sol1-rule L3 cards drawn blank (new `blank` prop).
5. done: thumb hook "Deal & Add!".
6. done: traps D L4 red Label "odd total ≠ 210 (even)".
7. done: number-line track rendered before dots, no zIndex; dots VIO.
8. done: variant-answer confetti moved to x=1400.
Voice check passes, words.json rebuilt, chapters re-copied (duration 5:2x), all sheets read, no text under 48.
