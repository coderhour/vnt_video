# Review: 2026-11-29-last-number-standing (independent, fresh context)

Verdict: **FIXES 2 MUST + 6 NICE**. No math error.

Math: I solved it blind before reading the script and got the same result. Each move swaps a, b (a ≥ b) for a − b, so the total drops by 2b.
The total starts at 36 (even), so the last number is even. A difference is never bigger than its larger number, so the last number is ≤ 8.
All of 0, 2, 4, 6, 8 can be built, so the answer is **5 (B)**. The variant (1–6) has total 21 (odd) and candidates 1, 3, 5, all buildable, so its answer is **3**.
`verify.py`: ALL CHECKS PASS. I checked every build sequence that is spoken or shown (the 0 build, the 6 build, the MiniPairs for 2/4/8, and the 5/3/1 builds in
the variant) by hand. Each trap story matches the bank's `choice_notes` and is true as spoken.
Packaging passes:
- intro scene 6.8 s; question card and choices up at ~7 s
- title 58 chars, hook first, no answer
- thumb "Last One Standing?" shares no key word with the title, reads at 0.25 scale and shows no answer
- chapters all ≥ 10 s (shortest: Your turn, 19 s); "(Level 5 of 5)" present; pinned_comment present; 5:40
- hook wording is distinct in hooks.txt

Answer leaks: none. The B ✓, the "5" badge and the "3" badge all appear on the reveal line, after its pause. The pre-reveal checks only show the argument.
Mid-line animations were checked at frames 50, 2154, 2259, 3593, 4635, 5698, 5955, 6056, 6092, 6658, 8750:
- erase swipes (blur + slide-out) read cleanly
- the −5 card flip is clean
- the ± flicker is fine
- the "even jump" tags land on their flips
- the trap-A 0 tile drops in on "zero"

## Fixes

1. **MUST — sol2, between line 1 and line 2 (kid jump).** "Every step is a subtraction. So the last number is 1 … 8, each with a plus or a minus
   sign" is the whole of Solution 2, and nothing shows why nested differences turn into one sign per number. Add a line after line 1:
   `"Say eight minus seven, then five minus that. That's five, minus eight, plus seven."` On screen, under the "Every step is a subtraction" chip
   (y ≈ 300, centred, before the sign chips appear), build it word by word: `5 - (8 - 7)` on "five minus that", then `= 5 - 8 + 7` on "plus seven".
   Fade it out at line 2's start, when the ±1…±8 chips come in. (Math: 5 − (8 − 7) = 4 = 5 − 8 + 7.) It adds about 4.5 s; the video stays well under 7:00.

2. **MUST — sol1-build line 5 ("Those make 3 ones, plus the 1 already there"), the `ring` label "already there".** At frame 4635 the cyan label sits on the
   board's bottom wooden edge: half of it is on the brown border and it touches the MoveLog row "8 − 7 = 1" just below. It is also drawn inside the
   0.8-scaled Board, so 52 px becomes ~42 px (< 48). Fix: in `Board`, drop the in-board label (`label: false` on the `ring` prop in `Build`) and put a
   separate `<Label x={…tile-0 x…} y={340} size={52} color="#2aa5c9">already there</Label>` **above** the board (board top ≈ y 376), from
   `w(4,'already') - 8` to `w(4,'four') + 6`. Also hide the MoveLog (`to={w(4,'already') - 8}` on the second `MoveLog`) so "8 − 7 = 1" is not left
   on screen during this line. Tile 0 sits at x ≈ 810 when four 1s are on the board; read the x from the still.

3. **NICE — variant-answer line 3 ("For 5: …"), two 5s on the board.** After 6 − 1 there are two 5 tiles, and "5 minus 4" uses one of them without saying
   which. A kid can lose track of which 5 is the answer. Reorder so only one 5 ever exists: `"For five: five minus four, and three minus two, make two
   ones. They cancel. Then six minus one is five."` Reorder `m3` to match: 5−4, 3−2, 1−1, then 6−1, with the new 5 tile born on "five" #3. Replace the
   `5 - 0 = 5` EqSplit with `6 - 1 = 5`, keyed to "six" and "five" #3. Bonus: every number shown is then spoken. Today "5 − 0" puts an unspoken 0 on screen.

4. **NICE — variant-answer line 5 ("For 1: …"), duplicate rows.** At the end of the line, the MoveLog "1 − 0 = 1" (y 640) and the EqSplit "1 − 0 = 1"
   (y 720) show the same equation twice. Drop the EqSplit in the `L(4)–L(5)` Win, or end that MoveLog at `w(4,'one',3)`. The pair moves 2−1, 4−3,
   6−5 also flash in the MoveLog (at `L(4)+32/48/64`), but the voice only says "pair neighbors". Either say them ("two minus one, four minus three,
   six minus five make three ones") or keep the MoveLog hidden until "One minus one".

5. **NICE — traps line 1, card A.** The green 0 tile drops in at x = AX+640, far right of the struck "→ 4", so it reads as a stray chip. Drop it at
   the front of the list: shift `2, 4, 6, 8 → 4` right by ~90 px, put the 0 tile at x = AX+40, y = TY+116, and change the row to read "0, 2, 4, 6, 8"
   (with the 0 tile as the first item). That shows the five numbers A missed.

6. **NICE — sol1-total lines 3–4, KaTeX spacing.** `−7 −3 = −10` and `36− 30 = 6` render with unary-minus spacing (each part is its own KaTeX string).
   Write the parts as `T\`-\\,7\``, `T\`-\\;3\`` or merge them: on line 4, use one row `36 - 30 = 6 = 2 \times 3`, revealed in two EqSplit parts
   (`36 - 30` on "thirty", `= 6 = 2 \times 3` on "six"). Optionally add `= 26` after `36 - 10` in sol2 line 3, so that row is not left hanging.

7. **NICE — sol1-build line 3, "rest → 0" label.** In #8d9ab3 grey on the light background it is the faintest text in the video (sheet 5). Use `C.ink`
   or `VIO`.

8. **NICE — overlap with near relatives (publishing / description, no re-render).**
   - `2026-11-24-parity` (Core Strategy) ex2 is the ±1…±10 sign-flip problem, explained with the same "flip drops by twice the number" line as this
     video's Solution 2. That is fine as a second solution, but it is the same argument. Once the strategy video is published, add one description line:
     "More on this idea: AMC 8 Core Strategies: Parity <link>".
   - `2026-11-29-knight-five-hops` (same batch) also ends "| AMC 8 Parity" and teaches a parity invariant. Space the two apart when publishing, at
     least a few days, not the same day.
   - Stale strings: `narration.json` "title" and the `script.md` heading still say "Erase Two, Write the Difference | AMC 8-Style Level 5". This
     costs nothing on screen, but update them to the meta title for consistency.

## Fixed
1. MUST sol2 kid jump: done. New line 1 "Say eight minus seven, then five minus that. That's five, minus eight, plus seven." with `8 - 7`, `5 - (8 - 7) = 5 - 8 + 7` built on the words, gone at the sign chips; Sol2 line indexes shifted.
2. MUST "already there" label: done. In-board label off, separate 52 px Label above the board; the second MoveLog hidden from the "already" cue. Checked on a mid-line still.
3. NICE variant 5 build: done. Line reworded to one 5 ("...They cancel. Then six minus one is five."), m3 reordered, EqSplit now `6 - 1 = 5`.
4. NICE variant 1 build: done. MoveLog hidden until "One minus one" and ends when the `1 - 0` EqSplit starts (voice unchanged).
5. NICE traps card A: done. 0 tile first in the row at AX+40, other numbers shifted 90 px, strike moved.
6. NICE KaTeX spacing: done. `{}- 3`, merged `36 - 30 = 6 = 2 x 3`, and `6 {}- 0` in the build scene. Optional `= 26`: skipped.
7. NICE "rest -> 0" colour: done (VIO).
8. NICE overlap: title/script heading updated to the meta title; the parity-video description link skipped (publish-time, per instruction); spacing from knight-five-hops is a publish note.
Voice: tts check and name_check pass, words.json rebuilt (49 lines), chapters in meta.json description updated. Duration 10405 frames = 5:47.
