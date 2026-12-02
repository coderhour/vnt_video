# Review: 2026-12-01-z-fold-strip

Verdict: **FIXES 2 MUST + 6 NICE** (math correct).

Checked: re-solved blind (folds at the ends: middle 16, flaps 24, overlap 24 − 16 = 8; layer count 40 − 2·16 = 8;
variant 50/18 → 32 − 18 = 14 ✓), verify.py OK (also lists the loose-reading values 8–12). Timeline: intro 6.8 s, card at
6.8 s, choice row at ~7.5 s, total 5:05, every chapter ≥ 10 s and matches the description. Title 58 chars. No answer leak:
8 first on sol1-overlap L7, 14 first on variant-answer L4. Lead-ins show only "= ?". Pre-pause figure is off-scale (drawn
overlap 11/16 → nearest 12, not 8). Variant figure drawn 9/18 (not 14). Fold reading: asked L2 ("The two folds are the two
ends of the Z, sixteen centimeters apart. Nothing pokes out past them.") with the "fold" labels + stoppers at both ends
makes the folds-at-the-ends reading explicit before the pause, so the answer is well-defined. Good.
Near-twin 2026-11-18-strip-folded-thrice: a different problem (crease directions) with different visuals (top-view flat
strip + arrow chips vs this side-view Z). Nothing imported or copied. Only the chapter name "Solution 2: count the layers"
is the same (item 7).

## Fixes

1. **MUST: traps L6 (trap D), the explanation isn't true as spoken.** "But a Z fold makes three layers, and halves never show
   up in it." Halves do show up: the answer 8 is half of 16, and the 12/12 split is half of 24. A sharp kid will notice.
   New line: "But nothing here is folded in half. Twenty ignores the sixteen centimeter length, and the thick part depends on it."
   Card subtitle (L6): "Halving ignores the 16 cm length." (The unchanged 40 ÷ 2 = 20 row and the amber band are fine.)
   Re-run tts for traps:5 only.
2. **MUST: try1, the countdown ring is clipped by the 2-line caption.** The bottom of the ring (≈ y 850) sits under the caption box.
   `<Countdown … x={1550} y={625}>` → `y={590}` (the "Pause & try it!" label above it has room). try2 is fine (1-line caption).
3. NICE: asked L3. "3 layers = ?" (≈ y 185–245) touches the top strip "40 cm strip · folded into a Z · 16 cm long"
   (y 125–185). Move the "3 layers = ?" label 25 px down (top ≈ 210). The "?" bracket below it starts ≈ 330, so it still clears.
4. NICE: sol2 L2. The cells already count up to 3 during L2, before "a third" is spoken on L3. Cap `cnt(k)` at 2 until
   `wf(scene, 2, 'third')`, then let the band cells tick to 3 (or start the second flap fill at L3).
5. NICE: sol1-overlap L9. The 16/8 split shows a green "8" flap label that isn't spoken on that line. It can be mistaken for
   the "8 cm" overlap readout next to it. Either drop the flap labels on the 16/8 slide (keep only "each flap ≤ 16"), or
   say it: "Any split works, sixteen and eight too, as long as neither flap is longer than sixteen."
6. NICE: thumb. The "40 cm" label floats above the top flap and reads as the top flap's length. Change it to "40 cm strip",
   or move it off the figure to the left above the hook. Hook "Where's It Thickest?" is fine (no title word). It does open
   like corners-meet-crease's "Where's the Fold?". Optional: "Thickest Spot?".
7. NICE: chapter "Solution 2: count the layers" is the same as the near-twin strip-folded-thrice. Rename it to
   "Solution 2: layer by layer" (narration.json `chapter` + the description's chapter line).
8. NICE: meta.json `pinned_comment` uses the loose bank wording alone. Add the clarifier the video gives:
   "…is folded at two places into a Z shape (the two folds are the two ends of the Z). The folded strip is 16 cm long…"
   This stops commenters from arguing 9–12.

## Fixed
1. done: traps L6 reworded (re-voiced, check passed), card subtitle "Halving ignores the 16 cm length."
2. done: try1 Countdown y 625 -> 590.
3. done: "3 layers = ?" moved 25 px down.
4. done: sol2 cell counts capped at 2 until "third" is spoken.
5. done: flap labels (12/16) hidden once the 16/8 split starts; only "each flap <= 16" remains.
6. done: thumb label "40 cm strip".
7. done: chapter renamed "Solution 2: layer by layer" (narration.json + description).
8. done: pinned_comment clarifier added. Chapter timestamps re-copied (3:57, 4:19, 4:45); words.json rerun.
