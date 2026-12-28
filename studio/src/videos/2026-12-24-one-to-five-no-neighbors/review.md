# Review: 2026-12-24-one-to-five-no-neighbors
Maths, chip letter, trap sums, map lines, all rows and the variant's 36 rows check out. No parent leftovers, no early answer, thumb clean.
1. MUST variant-sol:2: `12 + 12 = 24` disappears 1.1 s after "twenty-four" is spoken, and "24" then comes back in line 4 with no source. Fix: keep it until "twenty-four" is spoken again in line 4.
2. MUST sol2:0: the stage is empty for the first 2.8 s. Fix: show the tiles 1 to 5, which give way to the dots at "put each digit on a dot".
3. NICE sol1-ends:2 and :4: "3, 1, 4 forces 2" gives no reason. Fix: show the clash beside each row (5 can't touch 4, 4 can't touch 5, 2 can't touch 1, 1 can't touch 2).
4. NICE sol1-middle:3-4: the two "can't touch" chips leave just when the rows need them. Fix: keep them until line 5.
5. NICE sol2:6: tile 3 clips the corner of the glued 1-5 box on its way to the end spot. Fix: finish the slide before it drops.
## Fixed
1. `12 + 12 = 24` now stays until just before `24 + 12` appears in line 4.
2. Tiles 1 to 5 fill the stage from the scene start and fade out as the dots appear.
3. Each forced row shows its clash ("5 can't touch 4", …) from the word "forces".
4. The two red chips stay through the front and center rows.
5. Tile 3 slides over fully, then drops into the end spot.
