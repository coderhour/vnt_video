# Review: 2026-12-14-pairs-product-six (Opus, independent)

Math: re-solved blind (45 pairs, 9 with a 6 + 2×4 without = 17, P = 17/45, choice C; complement 21 + 10 − 3 = 28,
45 − 28 = 17; variant 9 + 4 = 13 → 13/45). `verify.py` passes. Every trap story (A 9/45, B 3×5 grid with (6,6) and
missed {6,1},{6,5},{6,7}, D 10 + 8, E 22½) is true as spoken. No answer leak: 17 / 45 first appear in sol1-answer, chip C
✓ only on L2, variant cards show no 13. Question card + choices up at 6.2 s; intro 6.2 s; runtime 5:18; chapters all
≥ 10 s and match timeline; title 60 chars; thumb hook shares no word with the title; meta.json valid, pinned_comment
present, "(Level 5 of 5)" present.

Verdict: FIXES 2 MUST + 6 NICE

1. **MUST: character name.** "Sammy" is too close to "Sam" in `2026-12-14-sam-says-red` (same batch, also probability).
   Rename to **Zane** (1 syllable, clear for TTS, 0 hits in hooks.txt). Change everywhere:
   - narration `intro` L1: "Zane counts the pairs with a six and gets one over five. Agree?" (+ its `captions` key/value:
     "Zane counts the pairs with a 6 and gets 1/5. Agree?")
   - narration `traps` L1: "Zane's one over five is nine out of forty-five: only the pairs with a six." (+ caption
     "Zane's 1/5 is 9 out of 45: only the pairs with a 6.")
   - Composition.tsx line 260: `<Chip …start={wf(scene, 0, 'zane')}…>Zane</Chip>` (the `wf` word key changes too).
   - Thumb (line 687): `lines={['Zane Says', …1/5?]}`.
   - brief.md (Character / Thumb / titles) and the hooks.txt row (`Zane counts…`, thumb `Zane Says 1/5?`).
   Re-voice the two changed lines with tts.py (+ `--check`), then re-check words.json timings for `wf` keys.
2. **MUST: sol2 L8 "same answer" chip clipped at the right edge** (x 1500, ends ≈ x 1915, touches the frame).
   Composition.tsx line 476: move to `x={1130} y={750}` (right of "17 good", which ends ≈ x 1090; nothing else there).
3. NICE: sol2 L8 replaces the `21 + 10 − 3 = 28 bad` row with `45 − 28 = 17 good`; keep the 28 row visible (shift the
   45 − 28 row down to y ≈ 800, still above 860) so the "28" in the new row has its "where from" on screen.
4. NICE: traps L5–L6 (D): the grey "+ 8 (case 2)" chip shows an 8 the voice never says. Change L6 to "That's what you'd
   get if six paired with all ten numbers, itself included, plus case two's eight." (caption "…all 10 numbers, itself
   included, plus case 2's 8.") or drop the chip and show only `10 + 8 = 18` after "ten".
5. NICE: sol1-six L2 and variant-answer L1: the counter row "6 × 10   9 pairs" / "10 × 9   9 pairs" reads like a
   false equation (6 × 10 = 9). Put the counter on its own line under the slide (y + 90): "9 pairs" only, or prefix
   "count:".
6. NICE: sol1-six L1 row `6 × n`: the voice says "six times any number", never "n". Show `6 × \text{any number}` or
   `6 × ?`.
7. NICE: sol2 L3: at the line's end only 5 of the 7 tiles (1, 2, 4, 5, 7) are in the "no factor 3" pile; 8 and 10
   land during L4. Finish the drops by the word "seven" in L3.
8. NICE: sol2 L6 "one, five and seven are odd and skip three" — "skip three" is vague for a kid. Reword: "But some
   pairs sit in BOTH piles: one, five and seven are odd with no factor of three. That's three pairs." (≤ 2-line caption).

## Fixed
1. done: Sammy -> Zane (narration, captions, Composition chip + wf key, Thumb, brief.md, script.md, hooks.txt row appended). Possessive "Zane's" failed the voice check, so traps L1 is now "Zane said one over five. That's nine out of forty-five: only the pairs with a six."
2. done: "same answer" chip moved to x=1130, y=812.
3. done: 28 row stays; 45 - 28 = 17 row moved to y=810.
4. done: traps L6 reworded (plus case two's eight); +8 / =18 / chip keyed to "eight" / "plus".
5. done: Sweep counter on its own line "count: N pairs" (Six and VarAnswer); case chips moved down.
6. done: "6 x any number".
7. done: sol2 L3 tile drops start earlier, finish by "seven".
8. done: sol2 L6 reworded ("odd with no factor of three").
Duration 319.9 s; chapters re-copied into meta.json.
