# Review: 2026-12-21-three-tunnel-cube (independent, Opus)

Verdict: **FIXES 3 MUST + 3 NICE**. The math is correct.

Checked: I solved it blind (bare = no coordinate equal to 3 → {2,4}³ = 8; 27 − 7 − 12 = 8; variant: no 4 → 4³ = 64,
exactly one 4 with the others in {2,6} → 3·4 = 12, total 76). verify.py OK. Every trap story is true as spoken (20 = 27 − 7,
12 = edge middles, 15 = 27 − 12, 27 = hidden block). Word timings: 27, 7, 12, 8, 64, 12 and 76 never show before they are
spoken (frames 2120, 2790, 3200, 4140, 4925, 7560, 7860 checked). Every result stays up ≥ 2 s (76 is up 3.0 s). The question
card and choices are up by 6.5 s; intro 6.5 s. Chapters 0:00/1:00/2:06/2:54/3:29/3:53/4:33 match timeline.json (recap 13.6 s).
Duration 4:47. Title is 60 chars; the thumb ("Vivian Circled 20?") shares no word with the title and shows no answer;
meta.json is valid, with "(Level 5 of 5)" and pinned_comment. Near-twin check passes: no bread slices or flat plus sign, it is all 3D voxels and rulers.

## Fixes

1. **MUST: sol2 L6–L7 (and L8): only 7 of the 8 bare cubes can be seen.** In the iso projection, (2,2,2) sits exactly behind
   (4,4,4), so a kid hears "2 × 2 × 2 = 8 again!" and counts 7 green cubes. The 8 pips don't explain the missing cube.
   Fix: build the 8 cubes in two layers. First the bottom layer (y = 2, all 4 visible) with pips 1–4, then the top layer (y = 4) with
   pips 5–8. Draw the (4,4,4) cube at opacity 0.45 with a dashed dark outline so the (2,2,2) cube shows through it, and keep that look
   to the end of the scene.
2. **MUST: sol2 L3–L8: the label "bare: 2, 3, 4" stays on screen after 3 is ruled out.** From L6 the rulers cross out 3 and the
   line says "A bare cube needs no 3 at all", but the text row still reads "bare: 2, 3, 4", which is false as shown.
   Fix: at the start of L6 (`at('sol2', 5, 0.1)`), draw a red strike through the "3" in that row (same stroke as the ruler
   strike), then fade the "3," out over 10 frames so the row reads "bare: 2, 4". As an alternative, label the L2 row "not outside: 2, 3, 4".
3. **MUST: intro hook wording copies another video in this batch.** "…and circled twenty. Where's her slip?" uses the same "circled N +
   slip" pattern as `2026-12-21-fifth-powers-eleven` ("Felipe circled ten … find the slip"), and `dice-four-divisors` also
   uses "slip". New line (11 words, ≤ 8 s): **"Vivian drilled three tunnels, painted everything, and got twenty. Spot the snag!"**
   Revoice the intro, update the caption and hooks.txt. The thumb "Vivian Circled 20?" can stay.
4. **NICE: variant-answer L3–L7: the 64 shows as 7 green 2 × 2 × 2 blocks, not 8.** The centre front block hides the back one,
   the same way as in item 1. The narration never counts the blocks, so this is less serious. Same fix: draw the (5–6, 5–6, 5–6) front block at
   opacity 0.45 with a dashed outline so the hidden (2–3, 2–3, 2–3) block shows through.
5. **NICE: variant-answer rulers are crowded.** With s = 44 the ruler circles (D = 42) are smaller than the 48 px digits, so
   "3 4 5 6" on the two bottom axes touch and overlap. The figure takes only the left third of the frame (x ≈ 100–700).
   Fix: set `A7 = { n: 7, s: 58, ox: 560, oy: 470 }` (and `A7P` to match). Check that the top stays under the chapter chip
   (y ≥ 90) and the bottom stays above y ≈ 860, and lower s to 54 if it doesn't fit. Move the right-hand column ("each way", the rows,
   "3 directions") from x ≈ 830 to x ≈ 1040.
6. **NICE: sol1-peel L3: not all 8 grey corners are visible** in the exploded 3 × 3 × 3 (about 6 show). No count is spoken here,
   but sol1-reveal later asks the kid to see 8. Widen the explode gap in this scene from 0.25 s to 0.4 s, or start a slow
   ±10° sway, so the back corners come out from behind.

## Fixed
1. done: sol2 bare cubes built in two layers (y=2 then y=4); (4,4,4) cube is a ghost (0.6, dashed outline) and the top layer lifts 46 px so the hidden (2,2,2) cube shows (a plain 0.45 ghost over it still read as 7 cubes); 8 countable at L6-L7.
2. done: ThreeX strikes the "3" in "bare: 2, 3, 4" at the start of L6, then collapses it to "bare: 2, 4".
3. done: intro revoiced "Vivian drilled three tunnels, painted everything, and got twenty. Spot the snag!"; caption, 'snag' cue, hooks.txt (appended row), words.json updated; chapter 4:34.
4. done: variant-answer front (4..5) block is a 0.45 dashed ghost over the back block.
5. done: A7 s=50 ox=560 oy=440 (58 collided with the 2-line caption), right column moved x 830 to 1040, "3 directions" chip x 1500.
6. done: sol1-peel: non-corner cubes fade to ~0.22 when "corners" is said so all 8 grey corners show (gap was already 1.0).
