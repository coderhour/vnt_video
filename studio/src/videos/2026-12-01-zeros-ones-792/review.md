# Review: 2026-12-01-zeros-ones-792

Math: re-solved blind. 792 = 8 × 9 × 11 (pairwise coprime). ÷8 forces the ending 000 (the only 0/1 three-digit ending
divisible by 8). ÷9 forces the number of ones to be 9, 18, 27, … Nine ones fail ÷11: plus-count minus minus-count is odd,
so it is never 0, and its size is at most 9 < 11. Eighteen ones in a row followed by 000 gives 9 and 9, so 18 + 3 = 21 (D).
Variant: 264 = 8 × 3 × 11, so 000, then 3 ones fail (difference 1 or 3) and 6 ones give 3/3. 111111000 = 264 × 420875,
so 9 digits. `verify.py` passes. Every trap story is true as spoken.
Packaging: the question card is up from frame 0 and the choices by ~7–9 s. Intro 7.2 s. Duration 5:35. Title 54 chars,
hook first, no answer. Thumb "Think It's 12?" shares no word with the title. Description has 7 chapters, each ≥ 10 s, and
"(Level 5 of 5)". `pinned_comment` is present.
Related formula video (2026-11-12-divisibility-rules, ex3 "all ones, multiple of 99"): no copied scenes or wording. That video
cancels the ones in pairs. This one uses +/− buckets and allows zeros in between, so the visuals and argument differ.

## Fixes

1. **MUST** (sol1-build L2, `Composition.tsx` ~line 533/552, `sign = (20 - i) % 2`): the 18-one row shows its markers as
   `+ − + − … + −`, so the **rightmost tile is "−"**. sol1-eleven L1 just taught "mark the places from the right: plus,
   minus", so a kid sees the rule broken. The signs are set for the final 21-digit number, but the 000 isn't on screen yet.
   Fix: from L2 (or L1), draw the three dashed empty slots at the right end, where the zeros will go (same pitch, no digits,
   at `X0 + 18 * TP`), with their markers `+ − +` (sign `(2 - i) % 2`). The markers then count from the true right end. On L3 the 000
   tiles fill those slots. Keep the "+ : 9, − : 9" counter.
2. **NICE** (sol1-build L2): the counter reads "+ : 9 − : 9" with no gap, so it scans as "9 − 9". Put ~60 px between the two parts,
   or set them as two pills ("+ : 9" green, "− : 9" purple).
3. **NICE** (sol1-build L1): at 90% of the line the 9th tile is still flying into the − bucket (small tile at the bucket's
   right edge). Land all 18 tiles by ~70% of the line, so "nine on minus spots" shows 9 there.
4. **NICE** (sol1-eleven L4): the brief's red tag "not a multiple of 11" under `5 − 4 = 1` is missing. Add it (error red,
   ≥ 48 px, beside the row at the row's y ≈ 770, to its right; stay above y 860).
5. **NICE** (sol1-eleven L6): the red card "9 ones always fail" ends at y ≈ 840, almost touching the caption box (top ≈ 850).
   Move "biggest gap" and the card up ~60 px.
6. **NICE** (KaTeX spacing, sol1-split L2 `792 =8× 99`, `99 =9× 11`; variant-answer L1 `33 =3× 11`): the space after "="
   and before "×" is uneven. The row seems to be split into separately animated pieces. Use the same spacing as
   `264 = 8 \\times 33` (one KaTeX string, or `\\;` around the pieces).
7. **NICE** (question L1, ~9 s): during the card-to-top transition "that uses" turns bold while the rest of the prompt is
   regular. Keep one weight until the L2 highlight starts.
8. **NICE** (variant-answer): the ÷ 8 / ÷ 3 / ÷ 11 badges never tick. Tick ÷ 8 on L1 (000 placed), ÷ 3 on L2 and ÷ 11 on L3
   ("balanced"), as Solution 1 does.
9. **NICE** (thumb hook): this batch already has two "Think It's N?" thumbs (nine-dot-segments "Think It's 36?",
   circle-splits-hypotenuse "Think It's 15?") and a "Think It's 20?" title (raise-then-sale). For variety use
   **"12 Digits? Nope!"** ("12" in error red; no word shared with the title). Update the hooks.txt row if you change it.
10. **NICE** (character name): "Nico" is also the hook character of 2026-11-29-toy-car-wheels (the previous batch, not a
    clash inside this batch). If you want unique names, rename to e.g. "Ottilie" everywhere (intro line, traps L1 caption
    "12 is Ottilie's answer", the sticky note, hooks.txt).

## Fixed
1. done: dashed slots for the 3 zeros with + − + markers drawn at the right end of the 18-one row (from L2; words.json timed).
2. done: counter pills "+ : 9" / "− : 9" separated by 70 px.
3. done: bucket tiles land faster (plus step 3, minus step 2 frames), all in by ~line 0's minus word.
4. skipped: the red "not a multiple of 11" chip already exists in code (centered, y 745, size 52, on "No good!"); it shows at line end, not in the sheet frame.
5. done: "biggest gap" moved to y 625, "9 ones always fail" card to y 705 (clear of the caption box).
6. done: `\;` spacing around "=" and "\times" in sol1-split, variant-answer and the variant hook row.
7. done: question card uses a local mark with weight 700 before the highlight (no bold jump on "that uses").
8. done: variant-answer badges tick: ÷8 after the zeros, ÷3 at the end of L2, ÷11 on "balanced".
9. done: thumb now "12 Digits? Nope!" (12 in red); hooks.txt row updated.
10. skipped: renaming Nico would change narration (TTS re-roll); not a clash inside this batch.
