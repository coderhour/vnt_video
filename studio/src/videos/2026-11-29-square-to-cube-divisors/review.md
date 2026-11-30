# Review: 2026-11-29-square-to-cube-divisors (independent, Opus)

Verdict: **FIXES 1 MUST + 6 NICE**. Math is correct and there are no answer leaks.

## Checks passed
- **Math**: solved blind. (2a+1)(2b+1) = 15 with a, b ≥ 1 gives {1, 2}, so n = p·q² and n³ = p³q⁶, with 4·7 = **28** (C).
  Variant: 21 = 3·7 gives a = 1, b = 3, so n³ = p³q⁹ and 4·10 = **40**. `verify.py` passes (hits 12, 18, 20, 28…; variant 24, 40…).
  Each trap is true as spoken: 24 = 4·6, 45 = 15·3, 30 = 15·2, 20 = (3+1)(4+1) from p³q⁴. The cube check (each factor ≡ 1 mod 3,
  so 28 = 27 + 1 passes, 20 = 18 + 2 fails, 24/30/45 are multiples of 3) is right, and only 28 passes it.
- **Leaks**: nothing before the pause shows 28, 4 × 7, exponents or a grid. The 28 chip turns green at sol1-cube L5. The reveal
  captions ("…is…") hold no number. The variant card has no choices, and 40 first appears at variant-answer L5. There is no
  drawn figure, so the off-scale check doesn't apply.
- **Sync**: every 90 % still that is missing its last number (sol1-square L6 "b = 2", sol1-cube L6 "15", L7 "28", recap L1 "28")
  is missing it because the word is spoken after the 90 % frame. I checked this against words.json (e.g. sol1-cube L7 "twenty-eight"
  at frame 283 > still 269). No drift.
- **Packaging**: the question card and choices are up at frame 234 (7.8 s), and the intro is 7.8 s. The hook is a real-world setup:
  no size claim, no method, no neighbour choice ruled out, and its wording differs from three-prime-products / twos-threes-fives.
  The title is 58 characters, puts the hook first, ends "| AMC 8 Number Theory" and has no answer. The thumb "Now Cube It!" shares
  no key word with the title, reads at phone size and shows no 28 or 4×7 grid. The description has line 1 = the question, the skill
  check link, "(Level 5 of 5)", and chapters 0:00 / 0:59 / 3:06 / 3:54 / 4:35 / 4:58 / 5:33 (all ≥ 10 s).
  pinned_comment is present. Runtime is 5:52. Captions are all ≤ 2 lines, nothing sits below y ≈ 860, and text is ≥ 48 px.

## Fix list

1. **MUST**: sol1-rule L2 caption does not match the voice. The audio says "zero, one or two **twos**, and zero or one **three**"
   (whisper agrees), the on-screen labels say "0, 1 or 2 twos" / "0 or 1 three", but the caption says "0, 1 or 2 factors of 2, and
   0 or 1 factor of 3". In `narration.json` `captions`, change that entry's value to
   `"A divisor of 12 takes 0, 1 or 2 twos, and 0 or 1 three. That's 3 × 2 choices."` (or delete the override and let
   caption_digits produce it). Then regenerate timeline.json. The audio is unchanged, so this costs no TTS.

2. **NICE**: traps, card "20" (Composition `Traps`, the TrapCard at x=980 y=440) is cramped. Three KaTeX rows at y = 88/148/208,
   size 50, in a 280-px card have zero gap, and p³'s superscript nearly touches row 1. Fix: give TrapCard a `h` prop and set
   h = 300 for the two bottom cards, put the rows at y = 84 / 154 / 222 at size 48, and move the green strip (the 3 Chips + 2 arrow
   Labels) from y = 742/738 to y = 768/764. Its bottom (~845) still clears 860. Optionally add a "→" before `p^3 × q^4` so the row
   reads as a step.

3. **NICE**: traps, the title strikes stick out of the red chips. `Strike x={8} w={150}` starts 16 px left of the chip (left 24) and runs
   past the end of the "24" / "45" / "30" chips ("-24-"). Fix: `x={24} w={chipWidth}` (about 110 for a two-digit title), or put the
   strike inside the chip div.

4. **NICE**: traps L1, "4× 6 = 24" spacing is uneven because `4 \times` is one part. Fix: split it into `[T`4`, w(0,'four')], [T`\times`, w(0,'four')+4]`
   so the gap around × is even.

5. **NICE**: sol2 L5 tags. "multiple of 3 ✕" wraps, so the ✕ sits alone on a second line under 24/30/45 (the tag width is 320).
   Fix: put the ✕ in the chip instead (red border + " ✕" after the number, like the ✓ on 28) and keep the tag "multiple of 3" on
   one line (keep 48 px; don't shrink it). Bonus: "24 = 3 × 8", "30 = 3 × 10",
   "45 = 3 × 15" as tags would show the claim, but only if they fit on one line in 340 px.

6. **NICE (kid test)**: sol1-rule L3 "So add one to each exponent, then multiply!" lands as a conclusion, but the screen never ties
   3 × 2 to the exponents 2 and 1. Fix (screen only, no new audio): at `w1(2,'add')` show under `3 × 2` a row
   `(2 + 1) × (1 + 1)`, with the +1s in green, at x = GX+330, y = GY+240 (it ends above 860).

7. **NICE (kid test)**: sol1-square L6 picks 2a+1 = 3 and 2b+1 = 5 without saying why it isn't the other way round. That's fine,
   because p and q are just names, but a sharp kid may ask. Fix (screen only): a small muted label at x=100, y=820 at `w(5,'two',2)`,
   "(the other way round just swaps p and q)". Check that it stays above the caption box. If it doesn't fit, skip it.

Thumb: fine at phone size. Optionally move the "?" box 20–30 px left (its right edge is ~30 px from the frame edge).
Not checked: the loudness of a final mix (app-first, no video.mp4). Chime placement in code is at line end (`lineEnd`), as required.

## Fixed
1. MUST: done (caption override now "twos"/"three"; timeline regenerated, audio unchanged, 352.4 s).
2. done (TrapCard `h`=300 for bottom cards, rows 84/154/222 at 48, "→" added, green strip moved to y=768/764; "q is not cubed" label moved to x=470).
3. done (Strike x=24, w=116).
4. done (4 and × split).
5. done (red ✕ in the chip, appearing with the tag; tags "multiple of 3" on one line).
6. done ((2 + 1) × (1 + 1) row under 3 × 2 at w1(2,'add')).
7. skipped (a 48 px label at y=820 would collide with the caption box).
Thumb "?" box shift: skipped (optional).
