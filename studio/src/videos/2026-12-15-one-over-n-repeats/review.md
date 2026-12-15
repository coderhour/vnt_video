# Review: 2026-12-15-one-over-n-repeats (Opus reviewer, 2026-12-15)

Verdict: **FIXES 1 MUST + 6 NICE**. Math is correct.

Re-solved blind: 1/n = 0.(abc) ⟺ n | 999 = 3³·37, divisors 1, 3, 9, 27, 37, 111, 333, 999, sum σ = 40·38 = 1520,
drop n = 1 → **1519 (D)**. Variant: n | 99, σ(99) = 13·12 = 156, −1 → **155**. verify.py passes. Trap rows check:
1520 = 1519 + 1, 1519 − 12 = 1507, 1519 − 999 = 520, 1519 − 1011 = 508. Every trap story is true as spoken.
Packaging: intro 7.4 s, question card + chips up at 7.4 s; chapters 0:00 / 1:04 / 3:25 / 4:06 / 4:45 / 5:34 match
timeline.json (all ≥ 10 s), duration 5:55; title 58 chars, no answer; thumb "Three Digits, Forever?" shares no word with
the title and reads at phone size; description has "(Level 5 of 5)"; pinned_comment present; meta.json valid.
Hook names one working n (27) but rules out no choice and names no method: OK. No answer leaks before either pause;
the end-of-line stills where 333 (sol2 L3) and the 99 tile (variant-answer L1) look missing are only sampled before
the word lands (frames 239 < 244, 278 < 281); they appear on the word.

## Fixes

1. **MUST: intro + question, `Calc` readout shows false decimals.** Once `slide` starts, `off` scrolls the digit strip
   by a non-multiple of one 3-digit group, so the panel right after the fixed "0." reads `0.370370…`, `0.703703…`
   (seen at intro end and all through the question scene's mini calculator), with half-clipped digits at the left edge.
   1/27 is 0.037037…, so this is a wrong number on screen next to "1 ÷ 27". Fix in `Calc` (Composition.tsx ~line 179):
   simplest: drop the scroll (`off = 0`) and on "repeats forever" pulse the groups left to right (scale 1.08 /
   brighten) in a loop; or snap `off` to whole groups (`Math.floor(raw / (3 * DW)) * 3 * DW`, a hop every ~0.7 s).
   Either way, a still at any frame must read `0.037037…`.

2. NICE: traps L5, card A label `what you'd get if you dropped` dangles (no object). Change the Label text to
   `drops 3, 9 and 999` (same 56 px). Optionally reword the line so the trap has a "why":
   "Choice A, five hundred eight, makes both mistakes: it drops three, nine AND nine hundred ninety-nine." (re-voice).

3. NICE: sol1-partners L1, kid jump: why does "three steps" mean "1000"? The ring 1 → 10 → 19 → 1 doesn't show that each
   step multiplies the remainder by ten. Reword (re-voice) to: "Each step times ten, so after three steps the
   remainder is what one thousand leaves." and keep the existing ⟺ rows.

4. NICE: sol1-fraction L4 row `1000 = 27 × 37 + 1`: the `+1` is a pale lavender on the light background, hard to read.
   Use full `#7b61ff` (VIO), not the tint.

5. NICE: sol1-check L1 / variant / recap rows mixing `Frac` with a plain-text `=` (`1/9 = 111/999`, `1/n = 0.ab`,
   `0.abc = abc/999`): the sans "=" is smaller and bolder than the KaTeX "=" next to it. Render the joining "=" with
   `<Tex tex="=" size={same} />`.

6. NICE: sol1-partners L3 caption "For Georgina, that's 1/27 = 37/999." shows "1/27 =", which is not spoken. Either
   caption "For Georgina, that's 37/999. Padded with zeros, the block is 037." or say "one over twenty-seven is …".

7. NICE (near-twins): recap L1 "The big idea: a decimal that repeats the block a b c is that block over nine hundred
   ninety-nine." is close to 2026-11-17-repeating-37's recap ("The big idea: a repeating three-digit block equals that
   block over nine hundred ninety-nine."). Reword, e.g. "Remember: three repeating digits make the block over nine
   hundred ninety-nine." The variant's divisor list of 99 (1, 3, 9, 11, 33, 99) and the long-division "back to one"
   loop also appear in 2026-12-01-six-digit-repeat-block (variant-answer, sol2 "remainder clock"); visuals here are
   different (ladder + chain, 4×2 grid), so acceptable as is. The hook's "repeats forever" echoes "forever" in three
   other batch hooks (shuffle-loops-44, last-coin-stops, spheres-stacked-in-cone); fine, but "never stops" would be more distinct.

## Fixed
1. MUST Calc readout: done (offset snaps to whole 3-digit groups; every still reads 0.037037…).
2. Trap A: done (label "drops 3, 9 and 999"; line re-voiced "makes both mistakes. It drops three and nine, AND 999").
3. "Why three steps = 1000": done (re-voiced sol1-partners L1 + new label "each step × 10, so 3 steps = × 1000").
4. `+1` tint: skipped, already full #7b61ff (pale only mid-fade on the end-of-line still).
5. Frac `=` signs: done (Tex "=" at matching size in check, variant, recap).
6. Georgina caption: done ("37/999", no "1/27 =").
7. Recap near-twin: done ("Remember: three repeating digits a b c make the block a b c over 999"; cues re-keyed). "never stops" hook: skipped (fine as is).
