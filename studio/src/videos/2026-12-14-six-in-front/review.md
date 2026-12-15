# Review: 2026-12-14-six-in-front (Opus reviewer, 2026-12-14)

Verdict: **FIXES 2 MUST + 4 NICE**. The math is right: re-solved blind (600 + N ≡ 0 mod N ⇔ N | 600; the two-digit divisors are
10 12 15 20 24 25 30 40 50 60 75 → **11**, C). Variant 400: 10 16 20 25 40 50 80 → **7**. `verify.py` passes. All four trap
stories are true as spoken (B = only the 5 both-two-digit pairs → 10; A = drop 10 and 75 → 9; D = +100 → 12; E = +100 +8 → 13).
No answer leaks: nothing shows 11 before sol1-pairs L9, and nothing shows 7, 400 or a divisor list before variant-answer.
The reveal captions ("eleven!", "seven numbers!") are their own lines after the pause. There is no figure, so the off-scale
check doesn't apply. The question card and all 5 choices appear together at 8.47 s. Chapters 0:00 / 0:56 / 2:46 / 3:45 /
4:29 / 4:49 / 5:23 all match timeline.json, and each is ≥ 10 s. Total 5:43. The title is 57 chars, the thumb ("Which N
Survive?") shares no key word with the title, and the pinned_comment is present. No copied wording or layout from the
near-twins (write-it-three-times, reversed-product).

1. **MUST: sol1-pairs L9, answer beat (Composition.tsx `SolPairs`, `<ChoiceRow x={1000} y={160} …/>`).** At the reveal the
   choice row runs off the right edge (E 13 is clipped at x ≈ 1920). The green "C 11 ✓" chip also wraps onto 2 lines
   ("C 11" / "✓"), and that makes every chip in the row double height. Fix: in `ChoiceRow`'s chip div add
   `whiteSpace: 'nowrap'`, and in SolPairs move the row to `<ChoiceRow x={1000} y={700} size={44} start={end} greenAt={end} />`
   (below the badge, which spans y 400–640, and above y 860). Check with `--frames 4975`.
2. **MUST: character name "Maya" clashes in hooks.txt.** It is already the character in `2026-11-29-wedge-equal-sticks` and
   `2026-12-01-mirror-decimal-sum`. Every other row in the 12-14 batch uses a name that appears nowhere else. Rename to a name
   with 0 hits in hooks.txt that TTS says cleanly, e.g. **"Rafael"** (or "Ivo"). Lines to re-voice: intro L1 ("Rafael writes a
   six before twenty-five. …") and its `captions` key/value, sol1-split L5 ("Check Rafael's number: …"). Also the
   `// L5: Maya's 25` comment and script.md. Then update this slug's row in hooks.txt. That row is also stale: it still says
   "Six twenty-five", but the narration now says "Six hundred twenty-five".
3. **NICE: sol1-split L6 (eleven).** The line shows that 611 and 600 both leave remainder 6, but nothing on screen says
   "so 11 fails". Add a red chip under the two rows: `<Chip x={960} y={680} center start={w(5, 'alone')} color={RED} soft size={52}>11 ✗</Chip>`
   (no narration change).
4. **NICE: intro length.** The intro is 254 frames (8.47 s), slightly over the ≤ 8 s target. Set intro `"hold": 0.3` → `0`.
   That brings the question card in at about 8.1 s. Don't cut words.
5. **NICE: variant-answer L2.** The pair list starts at 5 × 80 with no "where from" for skipping 1, 2 and 4, so a kid may
   wonder. Reword L2 to "Pairs with a two-digit number: five times eighty, eight times fifty, ten times forty, sixteen times
   twenty-five, twenty times twenty." (same numbers, so the visuals don't change).
6. **NICE: sign-off wording.** "go hunting for …" is already the sign-off of 6 other rows in hooks.txt. Consider "Pick any
   digit, stick it in front, and see which numbers still divide it!" and update the `SignOff` text to match ("Pick a digit,
   see what still divides!").

## Fixed
1. done: ChoiceRow nowrap; answer-beat row moved to x=420 y=800 (size stays 48, fits the frame, clear of the caption).
2. done: Maya -> Tobin (intro, captions key, sol1-split L5, comment, script.md, hooks.txt row incl. "Six hundred twenty-five").
3. done: red "11 ✗" chip added in sol1-split L6.
4. done: intro hold 0.3 -> 0.
5. done: variant-answer L2 reworded ("Pairs with a two-digit number: ...").
6. done: sign-off "Pick any digit, stick it in front, and see which numbers still divide it!" (SignOff "Pick a digit, see what still divides!"); hooks.txt row updated.
