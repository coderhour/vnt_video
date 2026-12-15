# Review: 2026-12-14-prime-square-plus-prime (Opus, independent)

Verdict: FIXES 2 MUST + 5 NICE. Math is correct.

Checked: re-solved blind (q = 2: r ∈ {3, 7, 13, 19, 37, 43, 67, 79} → 8 primes; r = 2: 11 (dup), 27, 51; total 8 = D).
Variant: 8 + r for r ∈ {3, 5, 11, 23, 29, 53, 59, 71, 89} = 9, plus 3³ + 2 = 29 (new), 2³ + 2 = 10 not prime → 10. verify.py passes.
Every trap is true as spoken (stop at 40 → 5, stop at 50 → 6, drop 79 → 7, 11 twice → 9). No answer leak before either pause
(machine shows only `?`, chips plain until sol1-count L2, no 10 / 29 before variant-answer). Intro 5.5 s, card + choices at 6.6 s.
Chapters match timeline (0:54, 2:46, 3:22, 3:57, 4:17, 5:15; all ≥ 10 s), duration 5:35, "(Level 5 of 5)", pinned_comment, valid JSON.
Title 52 chars, hook first, ends "| AMC 8 Number Theory"; thumb hook "How Many Under 100?" shares no word with the title.
Hook / name "Cosmo" not used elsewhere in hooks.txt. Captions all ≤ 2 lines (traps L5 90 chars and variant-answer L1 107 chars both
wrap to 2 lines). No copied scenes from the near-twins (no prime cards / product rows).

## Fixes

1. **MUST · traps L5 (Composition.tsx ~L580–590)**: "stop at 50" (`Label x={1700} y={705}`) sits on the bottom border of the
   A/B card (`Card x={980} y={450} w={880} h={310}` → bottom y = 760); the text is cut by the red line.
   Fix: card `h={310}` → `h={370}` (bottom 820, still above 860); "stop at 40" → `x={1519} y={650}` (centered on the first cut,
   `1010 + 5*104 - 11`); "stop at 50" → `x={1680} y={725}` (right of the second cut, clear of the card edge at 1860).
2. **MUST · traps L3 (Composition.tsx L576)**: "primes, not ways" (`x={530} y={308}`, 48 px) runs into the E · 9 card's right
   border at x ≈ 920 (last letter touches/clips the border). Fix: move it up beside the title: `x={300} y={180}`
   (the "E · 9" title ends at x ≈ 230; the merged 11 chip stays at y 300).
3. **NICE · recap L1 (Recap, L664)**: the "it's 2" chip starts on the last word `w(0,'two')` and ends at `L2`, so it is on screen
   for ~10 frames (the arrow above it points at nothing for the whole line). Fix: `start={w(0, 'even', 0, 1)}` (the second "even",
   "only even prime"), and give all five L1 elements `end={w(1, 'split')}` instead of `end={L2}`.
4. **NICE · sol1-parity L2 → L3**: the rows `q² = odd`, `odd + odd = even` fade out right as "even" lands (the row's "even" shows
   ~10 frames). Fix: extend that row group's window to `L3 + 45` and push the L3 row `3^2 + 3 = 12` + its label down 110 px so they
   don't collide during the overlap (the cell "even" already carries the idea, so this is polish).
5. **NICE · sol1-q2 L6 wording**: "Every other try lands on…" can be heard as "every second try" (alternate ones). Spoken:
   "All the other tries land on numbers like nine, fifteen or thirty-five. Not prime!" (re-roll TTS; caption follows by digits).
6. **NICE · traps L4–L5**: `79 + 4` in the C · 7 card disappears 40 frames after "four", leaving the card half-empty through L5.
   Fix: drop its `end=` (keep it to scene end), optionally add a red "8 − 1 = 7" row at y 690 on `w(3,'seven')`.
7. **NICE · sol2 grid**: 48 px numbers with `letterSpacing: -1` in 64 px cells make neighbours read together ("1112", "2122").
   Fix: `letterSpacing: 0`, `GC` 64 → 68 and `GY` 190 → 170 (grid right edge 1150 + 680 = 1830 < 1880, bottom 170 + 680 = 850
   < 860); keep size 48.

Builder note confirmed: traps L5 caption is 90 chars and renders on 2 lines. The label move for traps L5 IS in the current source
(stills render from source) and is what items 1–2 address.

## Fixed
1. done: traps card h 370, "stop at 40" x1519 y650, "stop at 50" x1680 y725.
2. done: "primes, not ways" moved to x300 y180.
3. done: recap L1 "it's 2" chip starts on second "even"; all five L1 elements end at w(1,'split').
4. done: parity row group window to L3+45; L3 row and label pushed down 110.
5. done: sol1-q2 L6 reworded ("All the other tries land on numbers like nine, fifteen or thirty-five. Not prime!"), TTS re-rolled, name_check ok, words.json rewritten.
6. done (drop end= only): 79 + 4 stays to scene end; optional red "8 - 1 = 7" row skipped (no room above the card edge).
7. done: grid letterSpacing 0, GC 68, GY 170.
