# Review: 2026-11-29-repdigit-product (independent, fresh context)

Verdict: **FIXES 3 MUST + 4 NICE.** The math is correct: answer 3, variant 4. The only blocker is length. The build is
**7:04 (424.0 s)**, over the 7:00 cap. The cuts below bring it to about **6:42**, and none of them touches a trap line.

## Checks done
- **Math**: re-solved blind. DDD = 3·37·D, and 37 is prime and can't go into C ≤ 9, so AB is 37 or 74. That gives 6
  equations. 111 (C = A), 333 (D = A) and 444 (D = B) are out, so the answer is **3**. The variant: the other factor is
  at most 999/37 = 27 < 37, so CD holds the 37. CD = 37 gives AB = 12, 18, 24 (15, 21 and 27 clash). CD = 74 gives AB = 12.
  That makes **4**. `verify.py` passes. Every trap story is true as spoken: 6 if repeats are allowed, 5 if D isn't checked
  (333 and 444 come back), 4 if C isn't checked (111 comes back), 2 if you count distinct products.
- **Leaks**: none. Nothing shows 37 before the pause. The 3 chip and the ✓ wait until the end of sol1-check L5. 12, 18,
  24, 888 and 4 don't show before variant-answer. The hook names no method.
- **Choice chips**: unlettered everywhere (2 3 4 5 6). No "choice A" is spoken. ✓
- **Packaging**: the intro is 6.5 s, and the question card and chips are up by about 6.9 s. Title is 50 chars, ends
  "| AMC 8 Number Theory", no answer. The thumb "Crack the Code?" shares no word with the title, reads at phone size and
  has no answer. The description has "(Level 5 of 5)" and chapters ≥ 10 s. pinned_comment is present. Not a twin of
  2026-11-17-repeating-37 (a different question, a decimals-to-fractions topic, and a different hook).

## Fix list

1. **MUST: duration 7:04 > 7:00. Target ≤ 6:45.** Shorten these repeated or non-trap lines (exact new text below; all
   are in `narration.json`). The estimates use this video's own speech rate. Trap lines (traps L1–L6) and every count's
   "where from" stay untouched.

   | # | where | old (s) | new line text | est. saved |
   |---|---|---|---|---|
   | a | question L2 | 10.3 | `The two-digit number A B, times the digit C, equals the three-digit number D D D.` | ~2.5 s |
   | b | asked L2 (repeats question L3) | 7.3 | `So A, B, C and D are four different digits.` | ~3.5 s |
   | c | sol1-factor L1 | 6.3 | `Welcome back! Let's look inside D D D.` (matches the on-screen "Look inside DDD") | ~3.1 s |
   | d | sol1-list L5 | 4.5 | `Six equations. Now check the different-digits rule.` | ~1.0 s |
   | e | sol1-check L1 (product already on screen as tiles) | 8.3 | `In thirty-seven times three, C is three, and so is A. Out!` | ~2.7 s |
   | f | sol1-check L2 | 7.9 | `In thirty-seven times nine, D is three, the same as A. Out!` | ~1.6 s |
   | g | sol1-check L3 | 7.7 | `In seventy-four times six, D is four, the same as B. Out!` | ~1.6 s |
   | h | sol2 L1 | 7.3 | `Another way: work backwards. D D D can only be nine different numbers.` | ~2.5 s |
   | i | sol2 L6 | 6.4 | `When would you pick this one? When the answer side can only be a handful of numbers.` | ~1.3 s |
   | j | recap L3 (sign-off, repeats recap L1) | 6.0 | `Next time, go find the hidden prime. Happy multiplying!` | ~2.2 s |
   | k | holds | | `sol1-check` hold 1.2 → 0.8; `traps` hold 1.0 → 0.6 | ~0.8 s |

   The total is about 22.8 s saved. Item 2 below adds about 0.5 s, so the net is about 22 s and the result is about
   **6:42**. If the new takes still come out over 6:45, cut this next: sol1-ab L2 →
   `Just two options: thirty-seven or seventy-four.` (cue `wf(scene,1,'thirty seven')` still matches). Don't shorten
   anything in `traps`.
   Follow-ups in the same pass:
   - `captions` overrides: re-key them for a, c and h (the text without the spaces between letters): "The two-digit
     number AB, times the digit C, equals the three-digit number DDD." / "Welcome back! Let's look inside DDD." / "Another
     way: work backwards. DDD can only be 9 different numbers." Delete the stale keys for the old lines.
   - Composition cues: most new lines keep their cue phrases ('two digit number', 'six equations', 'different digits',
     'c is three', 'so is a', 'd is three', 'the same as a', 'd is four', 'the same as b', 'out', 'nine different
     numbers', 'only be a handful'). One change: in `Asked`, change `wf(scene, 1, 'no digit used twice')` to
     `wf(scene, 1, 'four different digits')` (the `'a b c and d'` cue still matches).
   - Re-run `tts.py --check` and `name_check.py`. Copy the new chapter times into the meta.json description; every
     chapter after 0:00 moves.

2. **MUST: sol2 L4 is not exactly true as spoken.** "can't be split with a single digit" is false: 555 = 5 × 111, which
   *is* split with a single digit. The claim that matters is that none of them is a two-digit number times a digit.
   New line: `Five hundred fifty-five, seven hundred seventy-seven, eight hundred eighty-eight and nine hundred ninety-nine can't be a two-digit number times one digit.`
   In `Sol2`, change `const nop = wf(scene, 3, 'be split')` to `wf(scene, 3, 'can't be a')`. Change the grey cell label
   "no digit partner" to "not AB × C" (keep 48 px). The caption should stay ≤ 2 lines; if it wraps to 3, add a
   `captions` override "555, 777, 888 and 999 can't be a two-digit number times one digit."

3. **MUST: meta.json description chapters.** After fix 1, replace all seven chapter timestamps with the new tts.py
   output (1:00 / 3:30 / 4:23 / 5:11 / 5:35 / 6:40 will all move earlier). Keep each chapter ≥ 10 s. The shortest now is
   "Your turn" at about 15 s, and it stays above 10 s because none of its lines change.

4. **NICE: sol1-check L5, the "3 ways" badge and confetti.** The badge (x 960, y 430) sits against the right end of
   the green 37 × 6 = 222 survivor frame, and confetti covers its last "2" tile. Move the badge to `y={470}` with a
   slightly smaller radius, or start the confetti at `x={960} y={470}`, so all three survivor rows stay fully readable
   at the reveal.

5. **NICE: variant-answer L3, kid jump.** It doesn't say why AB starts at 12: AB = 3 × E needs E ≥ 4 to have two
   digits. If time allows after fix 1 (it costs about 1 s, so do it only if the total is ≤ 6:44), use
   `If C D is thirty-seven, A B is three times E, so E is at least four: twelve, fifteen, eighteen, twenty-one, twenty-four or twenty-seven.`
   Otherwise put a small static label "E ≥ 4" (≥ 48 px) next to `AB = 3 × E`. Showing it unspoken is a minor
   shown/said gap, so the spoken version is better.

6. **NICE: sol1-factor L4.** At about 90% of the line only the 37 → AB arrow is drawn, and the 37 → C arrow appears on
   the very last word. Start both arrows on "land inside" (`wf(scene, 3, 'land inside')`) so "inside AB, or inside C"
   shows both paths while it is spoken.

7. **NICE: hook and title pattern.** "How many ways?" also ends the hooks and titles of ann-gets-most, round-trip-roads,
   zero-one-even-grid and lea-shelf-books in this batch. It's acceptable because the opening clause is distinct. When
   publishing, keep these "How Many Ways?" titles a few slots apart.

## Fixed
1. Duration: done (items a-k applied, plus "Welcome back! Let's peek inside D D D." and "That's out!" on sol1-check L1/L3, because tts re-rolls misheard "look inside DDD" and "Out!"). New duration 12175 frames = 6:45.8. Captions re-keyed; cues updated ('four different digits').
2. sol2 L4 wording, 'can't be a' cue, label "not AB × C": done (caption fits 2 lines).
3. meta.json chapters: done (0:00 / 0:55 / 3:17 / 4:07 / 4:55 / 5:19 / 6:25).
4. Badge and confetti moved to y=480: done (survivor rows fully readable).
5. variant-answer L3 "E at least four": skipped, total is above 6:44.
6. sol1-factor arrows both start at "land inside": done.
7. Title pattern: noted for publishing, no change.
words.json regenerated; tts --check all lines match (name_check flags only the shared "Hi, I'm Vantee." clip, unchanged).
