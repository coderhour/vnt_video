# Review: 2026-12-15-lonely-number-tiles (Opus, independent)

Math re-solved blind: P(1 lonely) = 1 − 9/45 = 4/5; middle k: 1/5·7/9 + 4/5·21/36 = 28/45; total 8/5 + 224/45 = 296/45 (D).
Variant: 2·2/3 + 4·(1/3·3/5 + 2/3·3/10) = 44/15. Traps A 450/45 − 296/45, B 10·28/45 = 56/9, C 8/5 + 8·7/12 = 94/15,
E 2·8/9 + 224/45 = 304/45 all check. verify.py: ALL OK. Duration 5:58, intro 5.8 s, card + choices up by ~6.5 s,
chapters match timeline (1:11, 3:10, 4:07, 4:46, 5:43), title 58 chars, no leaks before the pause, thumb clean (no shared
key word with the title, no answer). Hook claim is true (verify.py) and rules out no choice, names no method; "Benedict"
and the hook wording are unique in hooks.txt.

1. **MUST** traps L5 (narration + visual), trap story not true as spoken: "Inside, one has two neighbor spots, and the
   chance is one over five." Given 1 is inside, the chance 2 is next to it is 2/9, not 1/5; 1/5 is the overall chance
   (1/5·1/9 + 4/5·2/9 = 9/45). New line: "That's only true at an end. Inside, it's two over nine, so one over five overall."
   Visual: under the inside tiles "? 1 ?" show `\dfrac29` (violet) at "two over nine", then the green `\dfrac15` with a small
   label "overall" at "one over five overall" (move the green 1/5 to the right of the card, x ≈ 1300, so both fit above y 860).
2. **MUST** traps L1: "= 10" appears at the last word "ten" (line frame 231) and the A window ends at L1 (frame 255), so the
   spoken result is up 0.8 s, then fades. Keep the A card (154/45 label, sum row, "= 10", and the A choice highlight) until
   `wf(scene, 1, 'fifty-six')`, and start the B Eq/tiles/highlight there (Composition.tsx ~l.561–568: `end={L1}` →
   `end={wf(scene, 1, 'fifty-six')}`; B `<Win from=…>` likewise). That gives ≈ 2 s.
3. **NICE** sol1-plan L1–L2, wording near-copied from clean-card-pairs sol1-split ("Expected means the average over all …",
   "That works even though the pairs affect each other"). Reword L1: "Welcome back! Expected is the average lonely count over
   all rows, over three million of them." L2: "Instead, find each number's chance of being lonely, then add the ten chances.
   This adding still works when they're linked." (meaning unchanged; recap "Big idea:" opener is the series pattern, keep.)
4. **NICE** sol2 L3: label "exactly 4, 5, 6 pair:" reads as a three-number pair. Change to "neighbors exactly 4 and 6:".
5. **NICE** sol1-middle L7–L8 tree: the "at an end" label (y ≈ 244) touches the 1/5 numerator under it. Move the label up
   to y ≈ 210 or put it left of the branch (x ≈ 120, y ≈ 330).
6. **NICE** sol1-total L3: choice D turns green but shrinks (its 296/45 renders smaller than the other chips). Keep the chip
   at the row's size and scale it up ×1.1 instead, as the other green-✓ beats do.
7. **NICE** sol1-plan L2: the "+" signs sit on the tile borders (gap too small). Increase the tile gap to ≈ 36 px so each "+"
   sits in clear space.
8. **NICE** sol1-ends L4 mini-card: the red 9 at the far right has no label; add "danger" (48 px, red) under it, matching L1.
9. **NICE** variant-answer L4: 4/3 = 20/15 appears without its "where from" (2/3 + 2/3). Add a row above it
   `\dfrac23 + \dfrac23 = \dfrac43` (tiles 1 and 6) at "four over three" (2/3 was said on L1, so nothing new appears).

## Fixed
1. done: narration "Inside, it's two over nine, so one over five overall"; verify.py asserts 2/9 inside and 1/5 overall (ALL OK); visual 2/9 violet + green 1/5 with "overall" label at x 1560.
2. done: A card/choice highlight held to 'fifty-six'; B starts there.
3. done: sol1-plan L1-L2 reworded (clean-card-pairs overlap removed); chip/cues re-keyed to 'find each' / 'still works'.
4. done: label "neighbors exactly 4 and 6:".
5. done: "at an end" tree label moved to x 100, y 205.
6. done: green D chip scaled x1.1, no shrink.
7. done: plan tiles 90 px with 50 px gap, "+" in clear space.
8. done: "danger" label under the red 9 (already present, keyed to 'danger').
9. done: row 2/3 + 2/3 = 4/3 with tiles 1 and 6 above 4/3 = 20/15.
Also: voice check all lines match, words.json rebuilt, meta description chapters updated (3:13, 4:10, 4:49, 5:46), all stills sheets read.
