# Review: 2026-12-01-square-factors-not-36

Verdict: **FIXES 2 MUST + 6 NICE**. No math error.

Math (re-solved blind): 1296 = 2⁴·3⁴; its factors below 36 are 1, 2, 3, 4, 6, 8, 9, 12, 16, 18, 24, 27 (12). Of these,
1, 2, 3, 4, 6, 9, 12, 18 divide 36 (8), which leaves 8, 16, 24, 27, so the answer is **4 (B)**. Variant: 900 = 2²·3²·5²; factors below 30
that don't divide 30 are 4, 9, 12, 18, 20, 25, so the answer is **6**. `verify.py`: all checks pass. Every trap story is true as spoken (12 = all
below 36; 8 = the struck ones; 16 = 25 − 9, with 12 of those 16 above 36; 3 = 8, 16, 24 without 27). "Anything else is 36 or
more" (variant) is true (next is 36 = 2²·3²). No answer leak before either pause. Chapters are all ≥ 10 s and the description
timestamps match timeline.json. Duration 5:31. Title is 50 chars. Thumb reads at 320 px and shares no key word with the title. Hook and
sign-off are distinct in hooks.txt.

Intro timing: the hook line is 7.7 s and the scene 8.8 s. The question card fades in at frame 234 (7.8 s) and the choices at 240 (8.0 s),
so it **passes** (≤ 8 s). A shorter hook is optional, see NICE 6.

## Fixes

1. **MUST: sol2 L1 + L3, shown before spoken (`Composition.tsx` Sol2).** words.json gives "one thousand **two** hundred…"
   a token `two`, so `wf(scene, 0, 'two')` hits frame 61 (the "1296"). `2^4 \times 3^4` then pops up with "1296 =", about 2.3 s
   before "two to the fourth" (frame 131). The same happens in L3: `g0 = wf(scene, 2, 'two', 0, 0, 0)` lands on frame 53 (inside "1296"),
   so the purple "divides 36" 3×3 outline appears about 5.5 s before "at most two twos" (frame 217).
   Fix: line 444, `[T\`2^4 \times 3^4\`, wf(scene, 0, 'two', 0, 0, 1)]`. Line 425, `const g0 = wf(scene, 2, 'two', 0, 0, 1);`.
   (L2 `wf(scene, 1, 'two')` and the variant-answer `w(0,'two')` / `w(1,'two')` are fine: no "thousand two" before them.)

2. **MUST: sibling wording clash with `2026-12-01-divisor-pairs-36` (same batch, same day).** Its sol2 opens
   "Here's a faster way. Thirty-six is two squared times three squared." Ours says "Here's a faster way. …" (sol2 L1) and then
   "And thirty-six is two squared times three squared." (sol2 L2), nearly word for word. Re-voice sol2 L1 as:
   "Now a shortcut with primes. One thousand two hundred ninety-six is two to the fourth times three to the fourth."
   (caption: "Now a shortcut with primes. 1296 is 2⁴ times 3⁴."). Its first sentence also explains where 2⁴·3⁴ comes from, see NICE 1 for that option.
   Update the `captions` key in narration.json to match. Leave L2 as is: once L1 changes, the pair no longer reads as copied.

3. **NICE: sibling visuals.** Both videos draw a powers-of-2 (green, across) × powers-of-3 (violet, down) grid. Ours is 5×5, with the
   sibling's exact 3×3 grid as its outlined top-left block, and both have a "When to use it" card. This is mathematically natural and OK
   to keep. To tell them apart, label our grid by exponent to match the "count the twos and threes" chapter: column headers
   `2⁰ 2¹ 2² 2³ 2⁴` with the value under each in grey 48 px, or a small "how many 2s: 0 1 2 3 4" strip above row 0 at y ≈ 150. Other
   shared wording: sol1-pairs L1 "Welcome back! Let's make a list. Factors come in pairs that multiply to…" vs the sibling's
   "Welcome back! First, let's find the divisors of thirty-six, in pairs that multiply to thirty-six." This one is optional; if re-voiced:
   "Welcome back! Let's make a list. Every factor has a partner, and the two multiply to one thousand two hundred ninety-six."

4. **NICE: sol2 L1, kid jump.** 2⁴ × 3⁴ comes with no "where from". The ladder already showed 16 × 81. If you want it shown, add a
   short row and words. Alternative L1 (instead of MUST 2's text): "Now a shortcut with primes. One thousand two hundred ninety-six is
   sixteen times eighty-one: two to the fourth times three to the fourth." Rows: `1296 = 16 \times 81` (y 170), then
   `= 2^4 \times 3^4` (y 170, x right of it, or move row 2 down to y 350 and keep everything above y 860). Caption ≤ 2 lines:
   "Now a shortcut with primes. 1296 is 16 times 81: 2⁴ times 3⁴."

5. **NICE: sol1-cut L3, crowding.** The "they all divide 36" chip (x 1010, y 690, about 75 px tall) touches the teal "12" counter
   (x 1340, y 758–848), and the counter stays up through L3. Fade the counter at L3: in the counter div change
   `(1 - ease(f, L4, 10))` to `(1 - ease(f, at(scene, 2), 10))`. Also move the chip to `x={1450} y={700}` only if it still touches.

6. **NICE: intro "True!" stamp is barely seen.** It pops at frame 206, and `lab` fades it out from SHRINK = 222, so it is on screen about 0.5 s
   at scale < 1. Either drop the stamp, or shorten the hook so it lands earlier. Shorter hook (13 words, about 6.8 s):
   "Pablo says twenty-seven divides one thousand two hundred ninety-six, but not thirty-six. True!"
   (caption "Pablo says 27 divides 1296, but not 36. True!"). Then retime `tr: wf(s, 0, 'true')` and keep SHRINK about 30 frames after it,
   so the card still lands by 8 s. Update the hooks.txt row and narration.json, script.md and the brief to match.

7. **NICE: variant-answer L4, where from.** "Four, twelve and twenty" is listed without "four times three, four times five", so a kid
   may ask why not 8 or 24 (the main problem's answers). Optional re-voice: "Four, four times three, and four times five: twelve and
   twenty. Then nine and eighteen. And twenty-five. Anything else is thirty-six or more." Caption overrides as needed, kept to 2 lines;
   if it wraps to 3, split after "twenty." This is new spoken numbers only, no early answer. The chip timings (`w(3,'twelve')`, `w(3,'twenty')`) still resolve.

8. **NICE: recap L2 background.** The mini 5×5 grid (x 1180, y 190) sticks out above and behind the violet card's top-right
   corner, which reads as a clipped panel. Make it smaller and move it clear of the card (card spans x 260–1660, y 300–630):
   put it above the card, with 40 px cells at `left: 1100 + c*46, top: 62 + r*46` (ends y ≈ 292) and the outline at
   `left 1094, top 56, 142 × 142`. Or drop the background grid entirely: the card text carries it.

## Checked, no change needed
- Pre-pause scenes show only 27, 1296, 36, 9 and the choice values. 48 is not in the intro.
- `12 − 8 = ?` on L4, then the green 4 on "Four!" (L5) with the chime at its end. B turns green ✓ on "choice B".
- Variant: no choices, no 6 or list before its L4/L6. The 6 lands on "Six factors!" with the chime at line end.
- Text ≥ 48 px everywhere I measured; stage stays above y ≈ 860 (sol1-cut chips end at 836); captions are all ≤ 2 lines.
- Thumb: "Small but Sneaky?" + 27 → 1296 ✓ / 36 ✗, no answer, readable at phone size.
- Description: line 1 = question, line 2 = skill check, method line ends "(Level 5 of 5).", chapters present. pinned_comment present.

## Fixed
1. MUST sol2 L1 + L3 `two` cues: done (nth 1 on both).
2. MUST sibling wording clash: done (sol2 L1 re-voiced "Now a shortcut with primes...", caption updated).
3. NICE sibling visuals / sol1-pairs L1: skipped (optional, kept grid and wording).
4. NICE where 2^4 x 3^4 comes from: skipped (MUST 2 wording used instead).
5. NICE sol1-cut counter crowding: done (counter fades at L3).
6. NICE shorter hook / True! stamp: skipped (hook and hooks.txt unchanged).
7. NICE variant-answer L4 where-from: done (re-voiced, chips still resolve).
8. NICE recap mini grid: done (smaller, moved above the card).
