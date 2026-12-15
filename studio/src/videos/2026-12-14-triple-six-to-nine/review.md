# Review: 2026-12-14-triple-six-to-nine (Opus, fresh context)

Verdict: **FIXES 2 MUST + 7 NICE**. Math is correct. I re-solved it without looking first and got n = 3p² with p ≠ 3, so
n = 12, 75 and the answer is 2 (B). Variant: n = 2p², p odd, giving 18, 50, 98, so 3. `verify.py` prints OK, and every
trap story is true as spoken (d(147)=6, d(441)=9; squares list 3, 12, 27, 48, 75; d(144)=15, d(27)=4, d(48)=10).
No answer leaks before the pauses: the pre-pause scenes show no 12/75/2, the variant card has no choices, and there is
no figure, so scale is not an issue. Packaging: card at 6.1 s, choices by about 8.6 s, intro 6.1 s, total 5:32, every
chapter is at least 10 s, "(Level 5 of 5)" is present, the pinned comment is present, and the title is 56 chars.

## Fix list

1. **MUST: sol2 L3 (spoken plus the "× 2" chip).** "tripling adds a new factor of two" is false as a kid hears it.
   Tripling adds a factor of THREE. It is the divisor *count* that doubles. The violet "× 2" chip sits on the
   3-stack, so it reads as "3 × 2" too.
   New line: "If n has no three, tripling brings in a brand-new prime, so the count doubles. Six divisors become twelve, not nine."
   (Re-voice. Retarget `rs(2, …)` words: `×2` chip parts → `[['count', rs(2,'count')], ['× 2', rs(2,'doubles')]]`.
   Change the chip text to "count × 2" and move it off the stack to x=620, y=560, next to the `6 × 2 = 12` row.
   The `6×2` part start moves to `rs(2,'six')`.)
2. **MUST: Thumb hook "Triple It: Which Ones?"** The plural "Ones" tells the viewer there is more than one n, which
   rules out choice A (1) before they try. "Which Ones Escape?" is also already the thumb of `2026-12-14-squares-miss-gray`.
   Fix: `lines={['Triple', <span style={{color: RED}}>Trouble?</span>]}` ("Triple Trouble?"). It has no title words, no
   plural, and only 2 words, so it reads at phone size. Same idea in the meta description line 1: "Which positive
   integers n under 100 can do that?" → "How many n under 100 can do that?" (NICE).
3. **NICE: sol2 L6, an unexplained jump.** "More threes means three to the fifth" skips the why: with 3ᵃ (a ≥ 3) the
   piece (a+1) must divide 6, so only a = 5 works with nothing else. A kid will ask "why not 3³ × something?".
   New line: "With three or more threes, only three to the fifth has six divisors, and that's too big. So n is three
   times a prime squared, as before." (Same numbers on screen, re-voice. Retarget `rs(5,'fifth')`/`'too'`/`'as'`.)
4. **NICE: sol2 L3/L4 end chips flash too briefly.** "not 9" is visible about 0.7 s and "✓ Yes" about 0.5 s
   before the `Win` fades (`to - 8`). The end-line stills catch them mid-fade. Raise sol2 `hold`
   from 0.6, or simplest: start "not" on `rs(2,'twelve')` and "✓ Yes" on `rs(3,'nine')` so each holds for at least 1 s.
   Also move both chips to x=560 so they sit next to their equation (the gap is now about 320 px).
5. **NICE: sol2 L7 "→ watch only its power"** starts on the last word "in" and is on screen for about 1 s
   before the traps cut. Start it at `rs(6,'gets')`.
6. **NICE: colon rows read as ratios.** `p = 2: 3 × 4 = 12` renders as "2 : 3 × 4" (sol1-list L1–L2,
   variant-answer L3 `p = 3: 18`). Use `T\`p = 2 \\;\\to\\;\`` (an arrow) instead of the colon in both scenes.
7. **NICE: near-twin wording copied from `2026-11-18-divisors-720-six` sol1-recipe.** "uses zero, one or two … twos:
   three options. The … is in or out: two options." / "Three times two is six." / "Which recipes make …? … on its
   own, or …" are nearly word for word. Reword sol1-recipe L2: "A divisor of twenty can take no two, one two, or both
   twos: three choices. It takes the five or skips it: two choices." Update the chips to "0, 1 or 2 twos → 3" (keep)
   and "take or skip → 2". Reword sol1-nine L1 end: "…It has nine divisors. How can a divisor count reach nine?"
8. **NICE: colour rule.** In sol1-recipe L2 the "in or out → 2" chip above the 5-stack is violet. Violet is reserved
   for the prime 3, so make it green `GRN` like the 5-stack.
9. **NICE: hook/sign-off pattern overlap in hooks.txt.** "…and it ends up with nine!" mirrors candy-empty-pile
   ("somebody ends up with none!"), and "…tonight and watch their…" mirrors two-power-tests ("Pick a number
   tonight and watch its powers loop"). Hook: "Tessa triples a number with six divisors. Now it has nine!"
   Sign-off (recap L3): "Triple a few numbers after dinner and count their divisors again. Catch you at the next one!"
   (Re-voice both. The intro badge "9 divisors" start word stays `nine`.)

Checked and OK: captions are at most 2 lines, all text is ≥ 48 px, nothing sits below y≈860 except captions,
try1/try2 show the question/variant cards, the reveal chime and ✓ on B land at the end of sol1-list L4 (the big "2"
pops in right after the line end, as the frame at +20 shows), the variant "3" badge comes only at variant-answer L5,
and the near-twin's 720-divisor list / recipe-on-12 visuals are not reused (block stacks plus the recipe on 20).

## Fixed
1. MUST sol2 L3: done (reworded; chip "count × 2" moved next to the 6 × 2 = 12 row, retargeted).
2. MUST Thumb "Triple Trouble?" + meta description line 1: done.
3. sol2 L6: done (reworded and shortened to keep the caption at 2 lines; dropped "as before").
4. End chips "not" / "✓ Yes" start on twelve / nine, moved to x=560: done.
5. "→ watch only its power" starts at 'gets': done.
6. Colon rows replaced by arrows (sol1-list, variant-answer): done.
7. sol1-recipe L2 and sol1-nine L1 reworded, chips updated: done.
8. "take or skip" chip now green: done.
9. Hook and sign-off reworded; corrected row appended to hooks.txt: done.
Voice check all match, name_check ok, words.json rewritten, meta chapters updated, all stills read, no text under 48.
