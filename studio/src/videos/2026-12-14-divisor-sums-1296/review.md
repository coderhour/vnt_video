# Review: 2026-12-14-divisor-sums-1296 (Opus, independent)

Math: re-solved blind. 1296 = 2⁴·3⁴, d = 2ᵃ3ᵇ, σ(d) = (1+…+2ᵃ)(1+…+3ᵇ), and the first bracket is always odd, so σ(d) is odd ⇔ b ∈ {0,2,4}.
That gives 5 × 3 = 15 (C). Variant: 2000 = 2⁴·5³, c ∈ {0,2}, 5 × 2 = 10. verify.py passes. Every trap story is true as spoken
(9 = squares, 6 = twice-squares, 6 + 9 = 15, 25 = all, 16 = 25 − 9 non-squares; 81 and 3 are correct counterexamples).
No answer leak before either pause. No ✓ or 15 before sol1-count L4. No 10 before variant-answer L4. Off-scale: N/A (no lengths).
Packaging: intro 6.3 s, question card + choices on screen at 6.3 s, title 58 chars, the thumb shows no answer and reads at phone size,
chapters all ≥ 10 s, "(Level 5 of 5)" is there, pinned_comment is there, meta.json is valid, 5:20 long. Builder note: the question-scene
tile change (1296 tile shrunk to the top-left, about (60,130)–(230,220)) is clean and doesn't touch the prompt card (top ≈ 270) in any
question-scene still.

## Fixes

1. **MUST: sol1-grid L1** (shown ≠ said, plus an unexplained jump). The screen shows `1296 = 6⁴ = 2⁴ × 3⁴`, but the voice never says
   1296 and never ties it to "six to the fourth", so the kid hears "six to the fourth" out of nowhere.
   New line: `"Welcome back! One thousand two hundred ninety-six is six to the fourth. In primes, that's two to the fourth times three to the fourth."`
   (about 95 chars, 2 caption lines). Re-cue the EqSplit parts in `Sol1Grid`: `1296 =` → `wd(scene,0,'thousand')`,
   `6^{4} =` → `wd(scene,0,'six')`, `2^{4}` → `wd(scene,0,'two')`, `\times 3^{4}` → `wd(scene,0,'times')`. Re-voice only this line.
2. **NICE: sol1-odd L6.** `27 × 2 = 54` is on screen, but only 54 is spoken. Either say it
   (`"Now move right along a row: twenty-seven times two is fifty-four. Its new divisors all have a two in them."`, keeping the
   cues on 'fifty-four' / 'divisors'), or drop the `27 \times 2 =` part and show just a violet `54` at the same spot (830, 285).
3. **NICE: sol2 L4.** The 7 has no tag, so the two grey "even" pills read as if they cover 7 and 40. Add a green `Tag kind="odd"`
   under the 7 (x ≈ 820, y = the current tag row, start = `wd(scene,3,'seven')`). If that crowds the first "even" pill, move it to x ≈ 960
   (centered under 40).
4. **NICE: near-twin wording (2026-11-30-odd-divisor-sums).** Recap L2 "So every odd prime in the divisor needs an even power, and the
   power of two is always free." nearly copies the twin's "So every odd prime needs an even exponent, and two can have any exponent."
   Reword it to: `"So in each divisor, the threes need an even power, and the twos can be anything."` (true for this problem; the
   on-screen "every odd prime: even power" can stay). Also, sol1-odd L7's "even terms never change odd or even" echoes the twin's
   "Adding an even number never changes odd or even". That's acceptable for the idea, but it's fine to say "the even ones can't flip odd or even".
   The sign-off "Pick a number tonight…" is close to square-factors-not-36's "Pick a square number tonight…". Alternative:
   `"Try it on your house number tonight: shade its odd-sum divisors. See you at the next grid!"`
5. **NICE: intro hook names "Isla", who never comes back** (the question card and narration have no Isla). Either drop the name:
   `"Odd or even? Add up the divisors of every divisor of this number."`, or keep Isla once more in asked L1
   (`"So it's Isla's two steps. …"`). Isla isn't in hooks.txt elsewhere, so there's no clash either way.
6. **NICE: meta.json description, line 4** gives away the key insight before the viewer tries ("shows why only the power of 3 decides
   odd or even") and names the 25 total (choice E). Replace it with: `"Vantee lays the divisors of 1296 out in a grid, checks which divisor sums
   come out odd, then splits the sum into two brackets and explains every wrong choice."`
7. **NICE: caption digit mix.** Captions read "one plus 2 plus 4", "One gives just one. 3 gives one plus 3, 4.", and "3 to the 0, 3², and 3 to the
   fourth". If `caption_digits` allows it, make the "one"s in sums digits ("1 + 2 + 4"-style) and use one style for the powers ("3⁰, 3², 3⁴"
   or all words).

Checked and fine: captions are all ≤ 2 lines; the stage stays above y ≈ 860 (lowest item is the sol2 parity card, ≈ 810); math ≥ 48 px; word-cued
pops land on their words (the faint items in end-of-line stills are last-word pops). The pause cards show the 1296 / 2000 tile and the prompt.
The traps chips turn red in order and C turns green only after "fifteen" in traps L5.

## Fixed
1. done: sol1-grid L1 reworded (says 1296 = six to the fourth), EqSplit cues re-keyed.
2. done: sol1-odd L6 now says "twenty-seven times two is fifty-four"; label cue moved to 2nd "two".
3. done: green "odd" tag under the 7 in sol2 (x=825).
4. done: recap L2 reworded, sign-off reworded, sol1-odd L7 "the even ones can't flip odd or even"; recap cues re-keyed.
5. done: intro hook drops Isla.
6. done: meta description line 4 replaced; chapter times re-copied (recap 5:01).
7. skipped: caption digit mix is generated by the caption_digits pipeline, not cheap to change.
