# Review: 2026-12-14-stepped-cut-unfold (Opus, independent)

Verdict: FIXES 1 MUST + 3 NICE. Math correct (re-solved blind: corner 4+3+1+1 = 9, joined at the center, 4 × 9 = 36, E;
unfolded rows 2,4,4,8,8,4,4,2; perimeter 4 × 8 = 32; variant 3+2+2 = 7, 4 × 7 = 28; verify.py passes).
Coincidence ban holds: no 6 × 6 / 36 / whole-square shading / side labels before sol1-layers L7 (only the E chip and the
verbatim "6 by 6" in the card). No answer leak: "= 36" and ✓ only on L7, variant 28 only on variant-answer L4, try2 has no
choices. Figure is drawn exactly on the grid (no off-scale ruler). Intro 6.9 s, card + choices up at 6.9 s. Title 60 chars,
thumb "Think It's 9?" shares no word with the title, no answer. Chapters match timeline (each ≥ 10 s), "(Level 5 of 5)",
pinned_comment present, meta.json valid, duration 4:45. All text ≥ 48 px, nothing below y ≈ 860, captions ≤ 2 lines.

1. **MUST — recap L2 (near-twin wording).** "Copies that touch along a fold open up as one piece." is nearly the near-twin
   `2026-11-18-folded-square-paper` recap line "Bits that meet along a fold open up into one piece." Re-voice as:
   "Pieces joined by a crease stay together when you open the paper."
   and change the recap L2 card text (Composition.tsx recap scene) to "Joined by a crease → stays one piece".

2. **NICE — sol1-layers L2 (near-twin wording).** "Folding in half makes two layers. Folding again doubles that to four." mirrors
   folded-square-paper sol2 "The first fold makes two layers. The second fold doubles that to four." Optional re-voice:
   "One fold gives two layers. A second fold stacks those, so four." (same numbers 2, 4; chips unchanged).

3. **NICE — sol2-open L3–L9: tinted quadrants.** After both unfolds the top-left and bottom-right quadrants carry a light-purple
   tint while the other two are white. It reads as a checkerboard that means something (it doesn't) and competes with the
   purple middle piece. Give all four `Quad`s the same fill (white / no tint) once `f >= s3`, or fade the tint out at
   `w(3, 'inside')`.

4. **NICE — sol1-count L4 caption.** "4 plus 3 plus one plus one makes 9 squares." mixes digits and words while the row shows
   `4 + 3 + 1 + 1 = 9`. If the caption mapper allows it, caption it as "4 plus 3 plus 1 plus 1 makes 9 squares." (voice unchanged).

Checked and fine: question-L2 fold inset shows 12/12 as said; variant L1 shows 10/10 (frames 38–88) then 5/5; sol2 row counts land
on each spoken number (last "2" at line frame 250); trap stories for 9/18/27/32 true as spoken and match their visuals; 36 named
as a coincidence with a counter-example cut; hook (Hedda, trap 9, no method, no size claim) distinct from hooks.txt; brief's
"bottom-right quadrant" for sol2 L1 was a brief slip — the render correctly puts the folded square top-right of the centre.

## Fixed
1. MUST recap L2: re-voiced + card text "Joined by a crease → stays one piece": done.
2. sol1-layers L2 re-voiced ("One fold gives two layers. A second fold stacks those, so four."): done.
3. sol2-open quadrant tint removed (all four Quads white): done.
4. sol1-count L4 caption digits: skipped (caption mapper keeps "one" words; voice unchanged).
Words re-timed, voice check + name_check pass, all stills rendered without FAILED, duration 4:45, chapters unchanged.
