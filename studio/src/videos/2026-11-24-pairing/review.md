# Review: 2026-11-24-pairing
1. MUST captions: 3 lines on intro 3, signals 2, ex2-check 2, summary 0 (over the summary card); "the 2 multiply", "the leftover 3: 2", "one minus 2" read badly. Fix: caption overrides, voice unchanged.
2. MUST traps 6: true sums (1+8=9, 2+4=6 …) struck out, and the strikes too short. Fix: no strike, "no equal pairs" stays.
3. MUST traps 3: the strike hid the minus of (1−2)=+1. Fix: ✗ mark. Traps 2: strike longer than "40 pairs". Fix: width.
4. MUST ex2: choices came after frame 240 of the scene. Fix: keyed to "three squared".
5. MUST tips: "= 9" stayed about 1 s and 144^(15÷2) = 12¹⁵ about 1 s. Fix: the next tip comes in on its own words.
6. MUST ex2-check, ex3-check, summary, the ex2 formula card: reveals on fractions of a line. Fix: keyed to words. Traps 5: 5050 came 2 s early.
7. MUST intro: "x + y = ?" ran under the caption. ex2-solve: arrow touched −7, tags touched their neighbours. Fix: moved.
8. MUST signals and summary cards under the chapter pill / badge. Fix: moved down.
9. MUST summary step 4 left out "multiply"; "1 − 2 + ⋯ → −20" also fits example 1 (51). Fix: "Multiply, add leftover", "1 − ⋯ − 40 → −20".
10. MUST text under 48 px: trap labels 44, summary headings 40. Fix: 48.
11. NICE ex3-check: x/y order opposite to B/C; 90 without 60 + 30. ex3: orphan "x + y?", empty first seconds.
12. NICE steps icons and the ex3 leftover tag off centre; trap 2 half empty; thumb loop crossed the inner arc.
13. MUST (open) the two hook lines last 13.1 s, the limit is 8 s. Needs shorter lines and a new recording.
14. NICE (open) challenge line 1 has a 3-line caption; last-answer shows 36 − 6 = 30 one line early (lib/Challenge.tsx). Out of scope here.

## Fixed
- 1–3: captions overridden (timeline.json updated by hand from `captions`, no audio touched), true sums unstruck, ✗ on trap 3, strike width on trap 2.
- 4–6: Example 2 choices, tips, check rows, summary and 5050 keyed to words.
- 7–10: overlaps moved, summary wording corrected, small text raised to 48 px.
- 11–12: ex3-check order and 60 + 30, question line break, row from frame 4, icons centred, chips on trap 2, thumb loop removed.
- NOT fixed, 13: hook 13.1 s (needs a new recording, which the voice rules forbid for now). NOT fixed, 14: shared Challenge scenes.
- Checked after the last change: 73/73 stills at --lines and at --at 0.5, verify.py, folder type-check, chapters.
