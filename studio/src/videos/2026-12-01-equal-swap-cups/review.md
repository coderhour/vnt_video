# Review: 2026-12-01-equal-swap-cups

Verdict: **FIXES 1 MUST + 5 NICE**. The math is correct.

Math: I solved it blind. Cup A ends with 0.1(300 − x) + 0.6x = 30 + x/2 juice. The whole mix is 150/500 = 30%, so A needs 90 mL, and x = 120 (choice 3).
Variant: 60 + x/4 = 0.2 × 600 = 120, so x = 240. `verify.py` passes ("answer 120 (index 2), variant 240").
Every trap story checks out as spoken: 60 adds net 30; 100 gets A to only 80; 150 aims at 35%; pouring B into A one way takes 200 mL; swapping 200 leaves B at 10%.
Packaging: the intro is 7.9 s and the card and chips are up on "Hi, I'm Vantee." (about 8 s). The hook leaks nothing and its wording differs from the others in hooks.txt.
The title is 57 chars and ends "| AMC 8 Mixture". The thumb hook "Same Strength?" shares no word with the title and reads at phone size.
The description has 7 chapters at the right times (all ≥ 10 s) and "(Level 5 of 5)". `pinned_comment` is there. The video runs 5:37.
Leak checks:
- Before the pause the cups are off-scale (1.25 : 1), plain tints with no ruler.
- 120 first shows on sol1-solve L4 and 240 on variant-answer L3. Both pop at the start of their line.
- All font sizes are ≥ 48.

## Fixes

1. **MUST** (sol1-swap L3, `Composition.tsx` line 344, the `A gains ½x juice` Chip at `x={1130} y={755}`):
   the chip with its `\dfrac` is about 150 px tall, so it spans y ≈ 756–906. It pops in while the L3 caption is on screen
   (caption box top ≈ y 850), so the caption covers its bottom half. In the line-end still it is half hidden behind the caption.
   Fix: move it into the empty space left of the cup: `x={40} y={600}`. It then ends about x 510, y 750, clear of cup A (x ≥ 552) and of the caption.
   Or keep x and use `y={640}` after moving the 4 rows above it up by 40 px.
   Re-check the frame at the end of the line (≈ 3830).
2. **NICE** (traps L2, narration): "But each mL swapped brings in only half a mL of juice" is only true net: each mL brings in 0.6 and takes out 0.1.
   Reword to "But each milliliter swapped adds only half a milliliter of juice. Sixty adds just thirty." Then re-run `tts.py --check`.
3. **NICE** (traps L3, the dashed red empty slot): it sits to the right of `= 90`, cut off from the equation.
   Put it where the missing term belongs, between `30 +` and `\dfrac{6}{10}x` (or right after `30`), so it reads as "30 [− ⅒x missing] + ⁶⁄₁₀x = 90".
4. **NICE** (variant-answer L4–L5, kid test "where from"): 60, 140, 36 and 84 appear with no source.
   Fix only together with the narration, so shown == said. For example, L4: "Check: ten percent of six hundred is sixty, thirty-five percent of four hundred is
   one hundred forty. Two hundred out of one thousand, twenty percent." Show rows `10\% \times 600 = 60` and `35\% \times 400 = 140`.
   L5 can stay as it is: 36 and 84 are the same percents of 360 and 240, so this is optional.
5. **NICE** (asked L1): the question card reflows from the narrow layout (w 1120) to a wider one (w 1240). The text jumps between question L6 and asked L1.
   Keep the same `w` in both scenes, or cross-fade.
6. **NICE** (thumb): the brief asked for "10%" on cup A and "60%" on cup B. They are missing.
   Add them at 64 px inside or under each cup (no 30%, no 120).

## Fixed
1. done: chip moved to x=40 y=600, clear of the caption.
2. done: traps L2 reworded ("adds only half a milliliter ... Sixty adds just thirty"), tts check + words.json re-run.
3. done: dashed empty slot now sits between `30 +` and `6/10 x`.
4. done: variant-answer L4 narrated and shown with `10% x 600 = 60` and `35% x 400 = 140`; L5 unchanged.
5. done: asked QCard now the same x/w (40/1120) and ChoiceRow y as the question scene.
6. done: thumb shows 10% under cup A and 60% under cup B.
Chapters re-copied into meta.json (mp4 stays pending).
