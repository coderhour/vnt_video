# Review: 2026-12-14-cube-from-divisors (Opus, independent)

Math: re-solved blind. 24 = 2^3·3, 8 divisors, 4 pairs, P = 24^4 = 2^12·3^4, n = 3^2 = 9 (C). Variant: 48 = 2^4·3,
10 divisors, P = 48^5 = 48^3·48^2, 48^2 = 2^8·3^2, n = 2·3 = 6; 6·2304 = 13824 = 24^3. verify.py passes. Every trap
story checks (3P = 2^12·3^5; 24^8 = 2^24·3^8 → 3; 18P = 2^13·3^6; 6P = 2^13·3^5; 24P = 24^5 = 2^15·3^5). No leaks:
pre-pause scenes show no 24^4, pairs or factorisation; 9 / ✓C first at sol1-primes L7, 6 first at variant-answer L5.
Packaging: card + choices solid by 8.0 s; title 59 chars, no answer; thumb "What's Missing?" shares no title word,
reads at phone size, no answer; chapters match timeline (all ≥ 10 s); duration 4:52; pinned_comment present.

## Fixes

1. **MUST** (intro L1, hook): "Cyrus multiplied every divisor of twenty-four…" is the same opener as
   `2026-12-14-multiply-factors-72` in this batch ("Jarrah multiplied every factor of seventy-two…"). Reword to e.g.
   "Cyrus fed all of twenty-four's divisors into one product. What turns it into a cube?" (13 words; keeps the
   Cyrus pill and visual; update hooks.txt line 193).
2. **MUST** (traps L1 caption): with caption_digits, "adds just one three" renders "adds just 1 3." which reads as
   "13". New line: "Now the traps. Choice A, three, adds only a single three. That makes three to the fifth: not a cube."
   (caption "…adds only a single 3…").
3. **MUST** (recap L1 + its on-screen line): "divisors pair up, so their product is a power of the number" is not
   exactly true for perfect squares (16: 1·2·4·8·16 = 16^2.5), and the sign-off invites "your favorite number".
   New line: "The big idea: divisors pair up, and each pair multiplies to the number." On screen replace
   "product of divisors = a power of the number" with "each pair multiplies to the number" (same 48+ px size).
4. **NICE** (traps L2): screen shows `24^8 = 2^24 × 3^8` and "needs just one more 3" but the voice says neither, so
   the kid hears no "where from" for 3. Split into two lines: "Counting eight pairs gives twenty-four to the eighth,
   which needs just one more three." / "But each pair uses two divisors, so there are only four!" (keep the 1–24
   bracket on the second line).
5. **NICE** (sol1-primes L3 rule chip, and every reuse): the "⇔" glyph renders ~20 px and reads as a dash. Replace
   the chip text with "cube when the exponent is a multiple of 3".
6. **NICE** (Thumb): the cube's top face touches the bottom of the 8 / 12 tiles (cube top ≈ y 368, tiles end ≈ y 372
   at 1280×720). Move the cube down 24 px (or scale it 0.92) so there's a clear gap.
7. **NICE** (intro, frame 0): only the Cyrus pill is on screen; the tiles pop in from ~0.5 s. Show the eight tiles,
   "= P" and the "?" cube already at frame 0 (SKILL §3: figure from frame 0), keep the pop on the "24" highlight.

## Fixed
1. done: hook reworded ("Cyrus fed all of twenty-four's divisors into one product. What turns it into a cube?"), hooks.txt row appended.
2. done: traps L1 "adds only a single three".
3. done: recap L1 + on-screen "each pair multiplies to the number".
4. done: traps L2 split into two lines (24^8 / one more three; each pair uses two, only four); cues re-keyed.
5. done: chip now "cube when the exponent is a multiple of 3" (only one use).
6. done: thumb cube scaled 0.9 anchored bottom-right, clear gap under the tiles.
7. done: intro shows tiles, "= P" and the "?" cube from frame 0; 24 highlight still pops on its word.
Extra: bracket under the 1 / 24 tiles realigned. Chapters in meta description re-copied (duration 4:52.8).
