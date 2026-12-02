# Review: 2026-12-01-swap-number-halves

Verdict: **FIXES 0 MUST + 4 NICE** (math correct; no leaks; packaging OK).

## Checks done
- **Math**: re-solved blind. N = 100f + b, swap = 100b + f, so N − swap = 99(f − b) = 2475 gives f = b + 25. The new number has
  four digits, so b ≥ 10; f ≤ 99, so b ≤ 74. That gives 65 numbers (B). Variant: 3168 = 99 × 32, so b runs 10…67: 58 numbers. `verify.py` → `OK: answer 65 variant 58`.
  The trap stories hold as spoken: D 75 = back half 0…74 (3005 → 530); A 64 = forgot the +1; C 74 = back half 1…74 (leading zero);
  E 90 = 10…99, and back half 80 → front 105.
- **Leaks**: before the pause there's no figure (nothing off-scale), the choice row is neutral, the More/Fewer pill is unlit and 2574 isn't shown.
  65 first appears on "Sixty-five!" (chip ✓ + badge 6 frames in, chime at line end). The variant card has no choices and 58 first appears on L5.
- **Packaging**: intro 7.6 s; card + choices by 7.6 s; hook = guess-first, splits the choices 2/3, no method or size claim, distinct from hooks.txt.
  Title 59 chars, ends "| AMC 8 Number Theory", no answer; thumb "More Than 70?" shares no word with the title and reads at phone
  size, no answer. Description has the hook, skill-check line, search line ending "(Level 5 of 5)", and chapters that match timeline.json
  (shortest: Your turn 22 s). pinned_comment is present. Duration 5:26.
- **"SWAPS" caption** (question L2): reads fine as one emphasis word (the only all-caps word), no change needed.
- Visual: no overlaps, every caption ≤ 2 lines, stage above y ≈ 860, rows end before x ≈ 1880.

## Fix list
1. **NICE** sol1-count L1 (kid jump): "99 times 25 is exactly that" never says where 25 comes from (the variant does: "Divide by
   ninety-nine"). Reword to "Our gap is two thousand four hundred seventy-five. Divide by ninety-nine: twenty-five, because ninety-nine
   times twenty-five is exactly that." Show `2475 ÷ 99 = 25` (y 340) above the existing `99 × 25 = 2475` row (move it to y 430, which it already uses).
2. **NICE** sol1-count L8: after the swaps the two strips show 1035 and 7499 for most of the line, but the voice only says 3510 and 9974 (the brief
   said not to show unspoken swapped values). Keep a 52 px label "3510" / "9974" above each strip (y ≈ 230) so the starting number stays readable,
   or delay the swap to the end of the line (`swaps={[lineEnd(scene, 7) - 20]}`) so the spoken numbers stay on screen while they're said.
3. **NICE** sol1-count L4: the row `back ≤ 74` appears on the word "seventy-four" (line frame 229) and goes at L5 (frame 255), only 0.9 s.
   Show it about 1 s earlier (start `w(3, 'twenty-five', 0, 20)` for the `back` part), or keep it into L5 until `w(4, 'ten')`.
4. **NICE** KaTeX spacing in split rows: a part that starts with a binary operator renders as unary, so you get "90− 25 = 65" (sol2 L4), "74− 10 = 64"
   (traps L3), "67− 10 = 57" (variant-answer), "back +25", "99 −25", "back +32". Start those parts with an empty group, e.g.
   T`{} - 25`, T`{} + 25`, or put the operator at the end of the previous part ("90 -", "25").

## Fixed
1. done: sol1-count L1 reworded ("Divide by ninety-nine: twenty-five, because ..."); `2475 ÷ 99 = 25` row at y 340 above `99 × 25 = 2475` (y 430). TTS check and name_check pass, words.json re-run, chapters re-copied into meta.json.
2. done: L8 strips now swap at `lineEnd(scene, 7) - 20`, so 3510 / 9974 stay on screen while they are spoken.
3. done: `back ≤ 99 − 25` row starts at "twenty-five" of L4 (about 1 s earlier).
4. done: split-row operators use `{} - 25` / `{} + 25` (sol1, sol2, traps, variant); spacing is better but a small gap remains.
