# Review: 2026-12-14-tunnel-double-paint

Verdict: FIXES 2 MUST + 6 NICE (math correct).

Math: re-solved blind. 6×6×6 with a 2×2 hole in columns/rows 3–4 gives 12 edges × 4 = 48 two-face cubes on the outer edges, plus the 8 hole-side cubes in the top layer and the 8 in the bottom layer: 64 (E). Middle-layer hole-side cubes and the hole-corner cubes have 1 face. Variant: 12 × 6 + 16 + 16 = 104. verify.py: `OK: answer 64 (choice E, index 4); variant 104` (counter 1:104, 2:64, 0:16, 3:8). Every trap story is true as spoken (B 48, C 48+8, D 12×5, A 4×4+16). Layer-by-layer gives 24+24+16 = 64. No answer leak before the pause: no highlights by paint count, the E chip only pulses as "sixty-four" is said, and the 64 ✓ first shows on sol1-total L2. No variant number shows before variant-answer. Packaging: the card and choices are up at about 6 s, the intro is 5.4 s, the title is 56 chars, and the thumb ("Spot Every Double Coat?") shares no key word with the title, reads at phone size and shows no answer. The description has the chapters (each ≥ 19 s) and "(Level 5 of 5)". pinned_comment is present, meta.json is valid, and the video runs 4:59.

## Fixes

1. **MUST: intro hook wording.** `Oakley bets you can't count every cube with two painted faces here.` uses the same pattern as
   `2026-12-14-half-circle-on-leg` ("Talia bets you can't find…") in this batch's hooks.txt. Replace it with (12 words, no
   size claim, no method):
   `Oakley drilled this cube, then painted it. Which pieces got two coats?`
   Re-key the intro "?" pulse (Composition.tsx line ~384, `q`) to the word `which`. Update hooks.txt, script.md and narration.json, then re-voice intro:0.

2. **MUST: sol1-tunnel L4/L5, the zoom pair (≈ x 470–560, y 150–280 in the half-scale still; Composition.tsx around line 549).**
   The two green cubes are a diagonal pair (x+1, y+1), and in this projection that pair lands straight above/below itself. It reads as
   two cubes STACKED, which share a whole face, the opposite of what the line says. The upper "cube" also stands in for the
   hole, which holds no cube at all. Fix: draw the pair along the x−y diagonal, so they sit side by side: cell (0,1) as the hole
   (fill `#2a2f3a` at 0.35 opacity, dashed outline, a small "hole" label at 50 px) and cell (1,0) as the green corner cube.
   Draw the shared vertical edge at grid point (1,1) as the thick red line (stroke 14). Keep the label "edge only →
   1 painted face (top)" under it.

3. **NICE: traps L1, the B card row `12 × 4 = 48`.** It shows 12 and 4, which L1 doesn't say (the builder flagged this). Either change the
   EqSplit to a single label `outer edges only` (52 px, VIO) followed by the 48 at `forty-eight`, or change the line to
   "Choice B, forty-eight, is twelve edges times four. It leaves out the tunnel." and re-voice it.

4. **NICE: sol1-edges L2, the edge sweep runs late.** `times = t12 + i*3` starts on "twelve", the line's second-to-last word, so
   the 3 vertical edges and the dashed hidden edges only finish about 11 frames after the line ends (the line-end still shows just 6 lit edges).
   Start at `wd(scene, 1, 'cube')` with `i * 2`, so all 12 are lit as "twelve edges" is said.

5. **NICE: copied wording from the near-twins.** asked L2 "…exactly two faces. Not one, not three." is word for word
   `2026-12-14-eighteen-bare-cubes` asked L2. asked L1 closely paraphrases `2026-11-18-cube-tunnel` asked L1 ("…on the outside,
   or on a wall of the tunnel"). sol1-tunnel L4 repeats cube-tunnel's "touch the hole only along an edge". Suggested rewrites:
   asked L2 → "We want cubes painted on exactly two faces. One or three won't do."
   sol1-tunnel L4 → "What about the four cubes on the hole's corners? They meet it at just one edge."
   (asked L1 can stay if re-voicing budget is tight.)

6. **NICE: figures below y ≈ 860.** The main iso cube bottoms out at about y 920–935 in question, sol1-edges, variant and recap, and the
   sol2 L7 small-map row reaches y ≈ 940. Nothing hits the caption box (top ≈ 965), but this breaks the stage rule. Move the
   main cube up (cy 300 → 250, u 52 → 48) and the sol2 L7 row up (y 820 → 760).

7. **NICE: the dashed tunnel arrow (question L3, variant L2, thumb).** It is drawn on top of the cube, so below the hole it
   runs down the front vertical edge and reads like "down the outside edge". Clip it to the hole's opening, or fade it to 0.3
   opacity once it passes the top face, so it reads as going down through the hole.

8. **NICE: recap L1 card.** The single text line sits at the top of a 160 px-tall card with empty space below. Centre it vertically,
   or cut the card height to fit the line.

## Fixed
1. done: intro line re-worded ("Oakley drilled this cube, then painted it. Which pieces got two coats?"), "?" pulse keyed to `which`, re-voiced, script.md/hooks.txt updated.
2. done: sol1-tunnel zoom pair drawn side by side (dashed hole cell labelled "hole" + green corner cube, thick red shared edge).
3. done: traps L1 re-voiced ("is twelve edges times four"); 12 x 4 row now keyed to twelve / four.
4. done: sol1-edges edge sweep starts at "cube", step 2 frames, all 12 lit by "twelve".
5. done: asked L2 and sol1-tunnel L4 reworded; asked L1 kept.
6. done: main cube moved up (u 48, cy 440) in sol1-edges/recap, sol2 L7 row moved up to y 500.
7. done: DownArrow fades to 0.3 once below the top face (question, variant, thumb).
8. done: recap L1 card cut to 200 px tall, text centred in it.
