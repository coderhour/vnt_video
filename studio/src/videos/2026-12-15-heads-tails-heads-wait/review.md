# Review: 2026-12-15-heads-tails-heads-wait (Opus reviewer)

Math: re-solved blind (states TT/TH/HT/HH: y = 1 + F/2, z = 1 + y/2, x = 1 + z/2 + y/2, F = 1 + F/2 + x/2 → F = 34/5);
verify.py passes (sim 6.79 / 5.32). Sol 2 tree (HH, HTH, TH stop; HTT, TT fresh; round length 9/4; 3/8 fresh) correct.
Variant HHT/HTT = 16/3 correct (z = 2, x = 10/3, +2). Trap stories true as spoken (B 6 = 2 + 4, E 8 = 4 + E/2,
D rounded 6⅘, A: P(still going after 5) = 15/32). No answer leak found: 34/5 / ✓ first at sol1-solve L6, 10/3 at
variant-answer L4, 16/3 at L5; pre-pause scenes show no "H ? H", boxes or equations. Duration 5:30, chapters all ≥ 10 s,
intro 6.2 s, question card + choices up at 6.2 s. No copied wording from three-double-heads / last-coin-stops /
flip-doubles-tie / tails-never-lead.

## Fixes

1. **MUST — intro hook repeats the batch's "Guess …!" opener** (hooks.txt: one-reroll "Guess her best chance!",
   five-spot "Guess its chance…", pair-product "Guess their total now!", square-49 "Guess its area…", polynomial
   "Guess f of ten!"). Replace intro L1 with (12 words, no leak):
   "Joaquin's coin stops on two patterns. How many flips should he expect?"
   and change the pill at Composition.tsx:277 from "Guess the average!" to "Comment your guess!" (start = word "expect"); keep the "? flips" counter. Re-voice intro only; keep ≤ 8 s.

2. **MUST — title clones last-coin-stops' frame** ("3 Friends Flip Till Heads: How Long? | AMC 10 Expected Value" vs
   ours "Flip Until HTH or HHH: How Long? | AMC 10 Expected Value"). New meta.json title (56 chars):
   "HTH or HHH: How Many Coin Flips? | AMC 10 Expected Value" (also narration.json "title").
   Thumb hook "Guess the Wait" also repeats batch thumbs ("Guess the Odds!", "Guess Ann's Odds"), and our coin-disc
   thumb looks like flip-doubles-tie / last-coin-stops (same green/grey disc rows, no accent). New thumb hook:
   "When Does It Stop?" with "Stop?" in red `#ef4343` (no word shared with the new title), and add a red "STOP"
   chip (size ≥ 48) between the two target pills and the coin row so it is not just another coin row.

3. **MUST — sol1-solve KaTeX rows collide** (left stack: 3/2 + 1/4 F denominators touch 9/4 + 3/8 numerators;
   same on the right reference rows). `\dfrac` at 56 px is ~146 px tall but rows are 140 apart.
   Left EqSplits (Composition.tsx ~420–427): y 130/270/410/550/690 → 80/235/390/545/700 (bottom ≈ 846 < 860) and move the "−11/16 F" chip to y 470.
   Right RR rows (size 52, ~136 px tall): y 130/260/390/520 → 90/240/390/540; coins + "start = F" stay at 690.

4. NICE — sol1-solve choice row: `ChoiceRow y={740}` bottom ≈ 880 (> 860). Use y={690} (left rows have faded by L6).
   Also chip C disappears for a few frames at `greenAt` (end-of-L6 still shows a gap between B and D before the green
   ✓ chip pops): cross-fade the green chip over the neutral one instead of unmounting it.

5. NICE — sol1-eqs L3/L4: TH_T label "T ½" sits on its own diagonal arrow (line 213 `lx: 565, ly: 395`).
   Change to `lx: 555, ly: 335` (left of the T H box, above the arrow's start at y 390).

6. NICE — sol2 L6: the "9/4 flips" chip (x 1250, y 620) touches the "3/8" chip above it (bottom ≈ 620).
   Move it to y={665}.

7. NICE — traps L2 "Two flips, then four more": the "four" has no "where from". Line → "Two flips, then four tries
   for a one in four chance. But neighbouring checks share flips." (≤ 100 chars, 2 caption lines.) On screen keep `2 + 4`.

8. NICE — variant-answer L3/L4: why the first heads lands in box x (T H) is never said, and the "2" in
   `x = 1 + ½·2 + ½y` is unlabelled (the H H box is gone by then). Add a small amber tag "H H = 2" (48 px) under the
   "·2" term at L3, and an arrow "first H → box x" next to the x box at L4 (word "first"). Optional voice tweak for L4:
   "That gives x equals ten thirds. The first heads lands in box x, so add two, and the answer is…"
   (caption ≤ 2 lines; still no 16/3 before L5).

9. NICE — recap SignOff text wraps with "time!" alone on line 2. Shorten line + `text`:
   "Next time you flip coins, watch two flips back. Catch you then!"

10. NICE — captions mix words and digits for chances ("a one in 2 chance", "one in 8, and one in 4",
    "a fresh one in 4 chance"): make them read "1 in 2", "1 in 8", "1 in 4" (caption override), matching the on-screen chips.

## Fixed
1. done: intro re-voiced ("Joaquin's coin stops on two patterns. How many flips should he expect?"), pill "Comment your guess!" at "expect".
2. done: title "HTH or HHH: How Many Coin Flips? | AMC 10 Expected Value" (56 chars, meta + narration); thumb "When Does It Stop?" with red "Stop?" and a red STOP chip; hooks.txt row appended.
3. done: sol1-solve left rows y 130/268/406/544/682 at size 52 (kept x=100 clear of the chapter pill), right rows 90/240/390/540, chip y 470.
4. done: ChoiceRow y=690; green chip scale clamped so C no longer vanishes at greenAt.
5. done: TH_T label moved to 555,335.
6. done: 9/4 flips chip y=665.
7. done: traps L2 reworded ("Two flips, then four tries for a one in four chance. But neighbouring checks share flips.").
8. done: "H H = 2" tag under the 2 term (L3), "first H → box x" label (L4), L4 voice reworded; cue 'for' changed to 'add'.
9. done: SignOff text shortened.
10. done: captions overrides "1 in 2 / 1 in 8 / 1 in 4" (5 lines).
Voice check all match, name_check ok, words.json rebuilt, all sheets re-read.
