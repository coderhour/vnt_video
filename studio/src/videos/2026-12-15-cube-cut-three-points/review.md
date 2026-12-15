# Review: 2026-12-15-cube-cut-three-points (Opus reviewer)

Math: re-solved blind. Plane 2x − 2y + 3z = 6 (M, N, P, H, Q all on it); A/C/D side = 81 − 3 − 3 = 75, other = 141.
Sol 2 checked: top cone QRP→H = 24; B-wedge is a frustum of a cone with apex 2 below B: 24 − 3 = 21; 72 − 21 + 24 = 75.
Variant: plane x − y + 3z = 6, DX = DY = 18, apex on DH at 6, corners 12 each → 300 (other 1428). verify.py ALL OK.
Traps 81/78/72/69 arithmetic true as spoken. No answer leak before either pause (no 75/81/X/Y/pyramid pre-pause; variant
cards show no section beyond M N; CP looks like 1/6 of 12). Card + choices on screen at 6.5 s; intro 6.5 s; duration 5:33;
chapters 0:00/1:12/3:01/3:58/4:21/5:19 match timeline; title 59 chars; thumb hook shares no word with the title, no answer,
3-line hook reads fine at phone size; pinned_comment present; meta valid.

## Fixes

1. **MUST** sol2-slab (Composition.tsx L610–614): the wedge row's `1/3` denominator "3" touches the tip row's `1/2`
   numerator "1" (x ≈ 1140, y ≈ 395 on the frame). Re-space the stack: tip row `y={390}` → `y={430}`, `24 − 3` row
   `530` → `565`, `72 − 21` row `625` → `655`, `51 + 24` row `715` → `745` (bottom stays ≈ 810, above 860).
   (sol1-vol and variant-answer stacks checked at full size: no overlap there.)

2. **MUST** recap L2 sign-off copies `2026-12-15-cheese-cube-cut` ("Next time you slice a block of cheese, aim for the
   middle of an edge. Happy slicing!"). Replace the line with: "Next time you stack blocks in a corner, picture the
   hidden pyramid. See you soon!" and `<SignOff text="See you soon!" />`; update this video's row in hooks.txt.

3. **MUST** spoken result on screen < 2 s: sol1-floor "DX = 9 / DY = 9" appears on the last word "nine" and the scene
   ends 1.7 s later; sol2-top "= 24" appears on the last word and the scene ends 1.6 s later. Set `"hold": 0.9` on
   `sol1-floor` and `sol2-top` in narration.json (re-time only, no re-TTS).

4. **NICE** near-twin wording vs `2026-12-15-pyramid-midpoint-plane` sol1-extend ("M B equals B N, so the line slants at
   forty-five degrees. It meets line D A at X … So D X and D Y are both three."). Reword (re-TTS):
   sol1-floor L1 → "Welcome back! Extend the floor cut M N. Since B M matches B N, it runs at forty-five degrees."
   sol1-floor L2 → "Going on, it crosses line D C three past C, at X, and line D A three past A, at Y. That makes D X and D Y nine."
   (Keep the Floor word cues in step: `w(0,'stretch')` → `w(0,'extend')`; `w(0,'m',1)` / `w(0,'b',1)` (MB = BN chip,
   ticks) → `w(0,'since')`; `w(1,'d')`/`w(1,'d',1)` still match; DX/DY reveal stays on 'nine'.)

5. **NICE** traps L3/L4 stories give no reason a kid would make the slip. L3 → "Seventy-two is what you'd get if you
   took off a third corner at the top. But the pyramid's tip is exactly H, so nothing pokes out up there."
   L4 → "Sixty-nine is what you'd get if you took off four corners. Only two poke out of the cube."

6. **NICE** variant-answer L1: "reaches the edge above D at height six" has no "where from". → "Now D X and D Y are
   eighteen. On the back face, six across climbs two, so twelve more climbs four: height six." (numbers 18, 6, 2, 12, 4
   are all already on/derivable from the flat back-face figure; add small "6"/"12" labels on CX/DC if kept.)

7. **NICE** label collisions:
   - intro: "H" label sits inside the H ring (`<Tx p={H} dy={-46}>` with ring r 34) → `dx={-58} dy={-4}`.
   - sol1-floor L2: Y's amber "3" (`p={[0,-1.5,0]} dx={36} dy={32}`) and the A→Y dashed line cover the "A" label →
     move the "3" to `dx={8} dy={58}`; the C→X dashed line runs through "C": draw C here as `<Tx p={Cc} dx={-14} dy={-44}>C</Tx>` instead of the default Vl.
   - sol1-vol L4–L9: the corner labels "2", "3", "3" crowd the "C" label → "2" (`p={[6,6,1]}`) `dx={26}` → `dx={-30}`,
     the "3" on CN `dx={34} dy={20}` → `dx={40} dy={34}`.
   - sol1-floor L1: the 45° arc (r 70, amber) is barely visible under the M dot/ticks → r 90, strokeWidth 7.

## Fixed
1. MUST sol2-slab stack re-spaced (430/565/655/745): done.
2. MUST recap sign-off reworded to "stack blocks in a corner... See you soon!" + SignOff, hooks.txt row appended: done.
3. MUST hold 0.9 on sol1-floor and sol2-top: done.
4. NICE sol1-floor L1/L2 reworded (L2 split into two lines), cues updated: done.
5. NICE traps 72/69 given their reason (72 line split in two, trap 69 now line 4): done.
6. NICE variant-answer says where height 6 comes from (split into two lines; 6 and 12 labels added on XC and DC): done.
7. NICE label collisions (intro H, floor A/C/3 + 45 arc, vol 2/3 labels): done; variant-answer figure moved up 50 px so the 18 label clears the caption.
