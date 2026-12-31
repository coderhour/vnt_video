# Review: 2026-12-31-clever-substitution

Checked: verify.py and challenge_verify.py, every line still at 0.93 and 0.5, frame bursts around 20 reveals, the poster, word cues, every caption on screen. The maths is right; the poster leaks nothing.

1. MUST · safe 1: "t = −2  no fakes" has no strike (CSS line-through skips KaTeX), so it reads as a solution. Fix: draw the strike.
2. MUST · ex3-solve 6: the "allowed" box goes blank. Fix: change it on "from one root".
3. MUST · ex1 3–4, demo 2: the box says "allowed:" with nothing after it, for about 8 s in ex1. Fix: "t = ?" until the answer is spoken.
4. MUST · ex2-check 2: 60 comes from nowhere. Fix: show (4 − 2)(4 + 26) = 60.
5. MUST · summary 2: the memory line is complete for only 0.8 s. Fix: the sign-off starts on "and see you soon".
6. NICE · ex1 9: "keep −5: 4 + 4 = 8" doesn't say what the second 4 is. Fix: "keep −5: 4 more", then 4 + 4 = 8.
7. NICE · signals 1, ex2-solve 0: the distance brackets use the "correct" green. Fix: grey, black numbers.
8. NICE · signals 1: x + y is cramped, the letters touch the plus after the swap. Fix: wider.
9. NICE · traps 0: "= 3" and "= 9" come about 0.4 s before their words. Fix: key them to the words.
10. NICE · tips 0, steps 1: the pulsing x touches its neighbours; "x again" touches its frame. Fix: smaller pulse, wider frame.
11. MUST · intro 3: caption is three lines. Caption edit below.
12. NICE · three captions break or read badly. Caption edits below.

Open spots from the builder, all kept: 2t⁴ + 48t² = 104 comes with "Subtract 32"; (x − 6)(x + 2) = 0 comes between "is zero" and "So x is six"; 2 | 2 comes with "evenly"; the unspoken table values come with their column's word.

Caption glyphs: x², x³, −, ≥ and ⌊x⌋ are clean. √ and ⁴ come from a fallback font, a little thinner and smaller but readable (shared caption font, not changed here).

Caption edits proposed (spoken line -> caption), not applied, they need tts.py:
- intro 3 -> "Clever substitution: give the messy piece a short name. Contest problems use it a lot."
- ex2-solve 7 -> "Now t² is the repeated piece. Call it u. A square, so u can't be negative."
- ex3-check 0 -> "Choice A, 104, finds only the whole solutions, 2 and 10."
- last-answer 3 -> "A flat line strictly between 0 and 8 cuts the hill twice, and each arm once: 4 points."

## Fixed
1. Strike drawn across t = −2.
2. The box changes straight to 2 ≤ n ≤ 10.
3. "t = ?" fills the box until the answer.
4. (4 − 2)(4 + 26) = 60 replaces "keeps u = −26", which is spoken, captioned and followed by t² = −26.
5. The full memory line now stays 1.7 s.
6. Chip has two lines: "4 more", then 4 + 4 = 8.
7. Brackets grey, numbers black.
8. x + y spaced wider.
9. "= 3" and "= 9" appear on their words.
10. Pulse smaller, frame wider.
11. Not applied: caption edit above.
12. Not applied: caption edits above.
