# Review

Re-solved first: x⌊x⌋ skips only k(k+1); 2, 6, …, 90 = 9 gaps up to 100, so 91 (D). Variant to 300: 16 gaps, 284. `verify.py` passes. No parent leftovers.

1. MUST `sol2-*`, `recap`: the graph had an open dot at (0, 0), but x = 0 gives 0. Fix: a filled dot of the floor 0 piece on top.
2. MUST `sol1-poscount`, `traps`, `variant-solve`: true equations (x × 0 = 0, 10 × 11 = 110, 17 × 18 = 306) were struck out. Fix: no strike, red text or "past 100".
3. MUST many scenes: results shown before their word (six, nine, 12, 45, 46, 55, 91, ×3 ticks, "9 gaps", 110). Fix: cue `W()` on words.json, which throws on an unknown word.
4. MUST `asked`, `sol1-neg`: ⌊2½⌋ = 2, ⌊−2½⌋ = −3 and 7 = −2⅓ × (−3) stayed under 2 s. Fix: they stay on with the next line.
5. MUST `sol1-neg` L3, `sol2-graph` L3: the moving dot sat on the open end it "never" reaches. Fix: it stops clearly short.
6. MUST `asked`: the floor of 2½ was an open dot ("not reached" later). Fix: filled.
7. MUST `sol1-join`, `sol2-count`, `traps`: cards and sums past x = 1880; 38–46 px text. Fix: narrower column, 48 px, missed numbers in two rows.
8. MUST `sol1-pos`: half-purple cells hinted at negative x too early. Fix: plain green (plain purple in `sol1-neg`).
9. MUST `sol1-join` L0: the sliding cells crossed the "floor 3" label. Fix: shorter slide, on its words.
10. NICE `asked`, `sol1-neg`: arrow shafts stuck out past the heads; "round down" far from its arrow.
11. NICE `question`, `try1`, `try2`: cards touched the chapter pill; the pause card gets the floor definition.
12. NICE `sol2-why`: the purple bar ran 9 → 6 while the voice says six up to nine. Fix: grows from 6.
13. NICE `\tfrac` → `\dfrac`; floor labels next to their rows; recap highlight under the dots.

## Fixed

1. fixed
2. fixed
3. fixed
4. fixed
5. fixed
6. fixed
7. fixed
8. fixed
9. fixed
10. fixed
11. fixed
12. fixed
13. fixed
