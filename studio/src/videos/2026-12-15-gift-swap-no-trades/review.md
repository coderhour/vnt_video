# Review: 2026-12-15-gift-swap-no-trades (Opus, independent)

Math: re-solved blind. Loop types for 7 people with every loop of at least 3 are 7 (6! = 720) and 3+4 (35 × 2 × 6 = 420), so 1140 (B).
The recursion a_n = (n−1)a_{n−1} + (n−1)(n−2)a_{n−3} gives 2, 6, 24, 160, 1140. Variant: 8 (7! = 5040) + 4+4 (35 × 36 = 1260) = 6300.
verify.py passes (it must be run from the repo root). The 1854 trap (D7) is true. The E story (960 + 6 × 180) matches choice_notes.
Packaging: the card and chips are up at 6.6 s and the intro is 6.3 s. Title is 53 characters, chapters all ≥ 10 s, total 5:28,
"(Level 5 of 5)" is there, pinned_comment is there, and meta.json is valid. Thumb hook and title share no key word.

## Fix list

1. **MUST: sol2 L4 picture contradicts L5.** The "fresh loop of 3" demo is 5→2→4→5, with halo + "the rest" tag on {1, 3}.
   That rest is a 2‑person party, which can never be good, and L5 then says "the count for two, which is zero".
   Fix: do the L4 demo on 6 people. Set `showAt[6]` / `n` to 6 at `wf(scene, 3, 'newcomer')`. Draw the newcomer loop
   6→2→4→6 (at `w2`, `o2`, `ord`) and the rest {1, 3, 5} as a real loop 1→3→5→1 (HB halo, at `wf(scene,3,'rest')`).
   Change the chip to "the rest: still good". At `L5`, drop back to 5 avatars with no arrows, as now.
2. **MUST: sol1-sizes L2, the 7‑loop flashes.** The arrows finish at ~f82 and the loop is removed at `orT` (f91). The L7 halo has
   `t0: one + 56` (f88) and `end: orT`, so it shows for 3 frames. From f91 to "three" (f119) the ring is empty.
   (Checked at frames 2232/2250/2262/2290.) Fix: `arr7 = cyc(L7, one, 6, { dur: 14, end: three })` and the halo
   `{ m: L7, color: HA, t0: one + 50, end: three }`.
3. **MUST: hook build repeats `five-numbers-squeeze`.** That hook is "Cedric's five numbers cancel out to zero, yet their
   squares still make thirty!", which has the same "…, yet … still …!" build. New intro line (12 words):
   "Honor's gift swap bans two moves, and over a thousand ways survive!" Re‑time the chips to `wf(scene,0,'bans')` and
   `wf(scene,0,'moves')`, and the green chip to `'over'`. Update the `captions` key, script.md and the hooks.txt row.
4. **MUST: thumb ✗ sits on gift 3.** The 3→6 chord runs through the ring centre (y ≈ 397 local), and its gift at `fix: 0.5`
   lands under the ✗ at (350, 350). Gift 1 (`fix 0.55`) sits on the red swap arc near 2. Fix: arrows
   `{a:1,b:3,fix:0.35}`, `{a:3,b:4,fix:0.5}` (replacing 3→6) and `{a:6,b:7,fix:0.5}`. Move the XMark to the swap chord midpoint
   (387, 379). Check that no gift is within 40 px of the ✗.
5. **MUST: copied wording from twin `2026-11-30-gift-trade-pairs`.** That video says "Let's draw each gift as an arrow, from the
   giver to the friend who gets it." Our asked L1 is almost the same: "Let's draw an arrow from each gift's owner to the person
   who gets it." New line: "Picture each handoff as an arrow: from the owner to the receiver." (Keep the `'owner'` /
   `'arrow'` cues.)
6. **MUST: the sign-off repeats `2026-11-18-gifts-at-least-one`.** That one is "Next time you swap gifts, check whose is whose." recap L2
   opens the same way. hooks.txt already records the planned line. Use it: "At your next gift swap, trace who gives to whom
   and find the loops. Happy swapping!"
7. **MUST: trap A story is not true as spoken.** If four people really had 3 good ways, the 5‑ and 6‑person rows would change
   too, and 960 would not stay. The bank's slip is only in the last step. traps L3 → "One thousand fifty is what you'd get if,
   in the last step, four people had only three good ways." (Keep the card row "4 people: 3 ways ✗ really 6".)
8. NICE: sol1-split L2, the "other direction" ghost (1→6→4→1, faint, bend 0.3) is drawn on the same chords as the real
   loop, so it reads as clutter, not as a second loop. Draw it as dashed with `bend: 0.7` outward, or as a mini trio
   (r ≈ 60) at x ≈ 1700, y ≈ 420 next to "trio loops: 2", for `two2` → L3.
9. NICE: traps L1–L2, the "swap!" chip at (480, 530) covers the arrows next to avatar 6 in the crowded ring. Move it to (800, 650),
   which is empty space right of avatar 4 and left of the card.
10. NICE: sol2 L3 slip‑in. The newcomer 5 appears at the ring position between 4 and 1, then slips in between 2 and 3, so the
    chords cross and the kid can't tell who is new. Add a glow on 5 from `t5` to `slip + 30` (as on 2).
11. NICE: KaTeX `×` spacing is uneven ("6 ×5 ×4", "7 ×6 ×5 ×4×3×2×1") because each EqSplit part loses binary‑op spacing.
    Write the parts as T`{}\times 5` (sol1-seven, sol1-split, sol2 rows, traps, variant-answer L2). Make the
    variant-answer L2 row use the same split for every factor.
12. NICE: the recap icons "they form loops" and "count by loop sizes" are the same drawing. For icon 3, show the two halos
    side by side (a 3‑ring and a 4‑ring, no digits) so it reads as "sort by sizes".

Checked and fine: the sol1-seven L2 `×1` and the 7→4 arrow land on "one" (f3043–3052). The forced 4→1 draws early in L3 with
"last gift: forced". sol1-split L4 nudges are on screen and there is no overlap. No answer leaks: 1140 first appears at sol1-total L2,
and 6300 only at variant-answer L6. 8988 is never shown. Captions are ≤ 2 lines, all text is ≥ 48 px, and the stage stays above 860.

## Fixed
1. done: sol2 L4 demo now on 6 people (6→2→4→6, rest 1→3→5→1 with halo, chip "the rest: still good"); L5 back to 5 avatars (Ring `vfn` override hides 6 until "six people").
2. done: sol1-sizes 7-loop arrows and halo now last until "three".
3. done: new hook "Honor's gift swap has two banned moves, and over a thousand ways still work!" (TTS misheard "bans"/"survive"); chips on banned / moves / over; hooks.txt row appended.
4. done: thumb arrows 1→3, 3→4, 6→7; XMark at the swap chord (380,372), s=120; no gift touches it.
5. done: asked L1 "Picture each handoff as an arrow: from the owner to the receiver."
6. done: sign-off "At your next gift swap, trace who gives to whom and find the loops. Have fun swapping!" (a laugh in the "Happy swapping!" take); SignOff text updated.
7. done: traps L3 reworded to "in the last step, four people had only three good ways"; card row cues moved to "ways".
8. done: ghost loop replaced by a mini trio (other direction, violet) at (1700, 300), kept until the end of the scene.
9. done: "swap!" chip moved to (800, 650).
10. done: glow on newcomer 5 from t5 to slip + 30.
11. done: every EqSplit × part now `{}\times`; variant-answer L2 split per factor, size 48 at x=960; sol1-seven/sol2 rows resized to fit.
12. done: recap icon 3 = two separate halos, a 3-ring and a 4-ring, no digits.
