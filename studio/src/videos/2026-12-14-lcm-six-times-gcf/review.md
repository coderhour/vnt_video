# Review: 2026-12-14-lcm-six-times-gcf (Opus, independent)

Verdict: **FIXES 1 MUST + 6 NICE**. No math error.

Math: re-solved blind (prime by prime: |a_p − 1| must be 1, 1, 0 for 2, 3, 5 and 0 elsewhere → 2·2·1 = 4: n = 5, 20, 45, 180).
`verify.py` passes (`OK [5, 20, 45, 180] variant [1, 4, 9, 36, 49, 196, 441, 1764]`). Variant 8 is right. All four trap stories
are true as spoken (A: ≤ 30 gives 5, 20; B: GCF < 30 gives 3; D: multiples of 5 to 30 = 6, G = 20 → n = 80, GCF 10; E: 8 factors,
G = 2 → 4/5). No answer leak: no 4 / ✓ / count before sol1-reveal L2, no 8 before variant-answer L4, pause cards show only the
question. Sync checked at 0.5 / 0.93 / 1.0 of every line: every element lands on its word. Intro 5.8 s, question + choices
on screen at 5.8 s, duration 6:05, chapters all ≥ 10 s and match the timeline. Title 59 chars, thumb hook shares no key word,
reads at phone size, no answer. Hook/name unique in hooks.txt. Near-twin 2026-11-18-product-3600-gcf-30: no copied scenes
(only the shared template lines).

## Fixes

1. **MUST — sol2 L4 (and L5), kid jump "gap one → 0 or 2".** The voice goes from "the gap must be one" straight to "no twos,
   or exactly two twos"; a kid can't see why 0 and 2 (and not 1 or 3). Fix (visual only, no TTS): under the two "power in n"
   chips of the 2-column (chips' midpoint x ≈ 830, chips at y ≈ 624 on the 1920×1080 frame) add a grey 48 px label
   `1 − 1  or  1 + 1` centered at x ≈ 830, y ≈ 690, fading in on the word "no" of "no twos"; same under the 3-column
   (x ≈ 1180) on L5 at "no threes". Keep "other primes: none" (L6) clear of it: move that note to y ≈ 760 (still < 860). Optional reword of L4 if you re-voice anyway:
   "Prime two: thirty has one two, so the gap is one. So n has one less or one more: no twos, or two twos."
   (check it stays ≤ 2 caption lines).

2. NICE — sol1-check L3 / L4: rows 3 and 4 leave the last column blank (rows 1–2 show `30 = 6 × 5`, `60 = 6 × 10`). The kid has
   to trust "90" and "180" are 6 × G. Reword L3 "…GCF fifteen, LCM ninety. Six times fifteen. Yes!" and L4 "…GCF thirty, LCM one
   hundred eighty. Six times thirty. Yes!", and add `90 = 6 \times 15` / `180 = 6 \times 30` in that column at those words
   (same x/size as rows 1–2). Requires a TTS re-run of those 2 lines + chapter re-copy.

3. NICE — sol1-solve L3: "G times G must be a multiple of five. So G must be a multiple of five." has no reason. Reword the second
   sentence to "Five is prime, so G must be a multiple of five." and change the purple tag text to
   "5 is prime → G must be a multiple of 5".

4. NICE — sol2 L4 / L6 captions read oddly with `caption_digits`: "30 has 1 2" and "exactly 1 5". Add caption overrides:
   "Prime 2: 30 has one 2, so the gap must be one. So n has no twos, or exactly 2 twos." and
   "5 needs a gap of zero, so exactly one 5. Any other prime would add a gap, so none."

5. NICE — traps L4 (D card): chips run 5, 10, 15, 30, 20, 25. Reorder to 5, 10, 15, 20, 25, 30 (20 and 25 still red-highlighted
   on "twenty or twenty-five") so the list reads as "multiples of 5 up to 30".

6. NICE — traps L6 (E card): the 8 factor chips are crammed: 10 / 15 / 30 touch each other and the chip row touches the bottom of
   the "E · 8" pill. Move the chip row down ~12 px and space the chips evenly across the card width (step ≈ 52 px at half scale,
   i.e. ≈ 104 px full-scale for 8 chips across a ~860 px card), keeping chip text ≥ 48 px; shift the `2×2/5 = 4/5` row down by the
   same amount (card bottom still above y ≈ 840).

7. NICE — variant-answer L1–L2: the table drops the "power in 42" row that sol2 had, so "every prime needs a gap of one" loses its
   link to "42 has one of each". Add a "power in 42: 1 · 1 · 1" row above "gap needed" (move the two rows down 55 px; the
   `2 × 2 × 2` row stays above y ≈ 860), fading in on "two times three times seven".

## Fixed
1. done: "1 − 1 or 1 + 1" labels under 2- and 3-columns on "no twos"/"no threes"; "other primes: none" moved to y 760 (L4 not re-voiced).
2. done: sol1-check L3/L4 reworded ("Six times fifteen/thirty"), `90 = 6 × 15`, `180 = 6 × 30` added.
3. done: sol1-solve L3 "Five is prime, so G must be a multiple of five"; tag text updated.
4. done: caption overrides for sol2 L4 and L6.
5. done: D chips reordered 5..30.
6. done: E chips d 84, step 106, moved down 12 px, fraction row shifted; fits card.
7. done: "power in 42: 1 · 1 · 1" row in variant-answer, other rows moved down; stays above y 860.
