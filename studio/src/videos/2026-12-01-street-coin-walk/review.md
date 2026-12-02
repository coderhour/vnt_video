# Review: 2026-12-01-street-coin-walk

Verdict: **FIXES 0 MUST + 3 NICE**. I re-rendered all 48 line stills and the thumb from the current Composition.tsx.

## Math: correct
- Re-solved blind. Via the corner left of P: 3 routes × 1/8 = 3/8, then × 1/2 = 3/16. Via the corner below P: RRR = 1/8,
  then a forced up (×1). Total 5/16, choice 4. `verify.py` passes (answer 5/16, variant 1/2).
- Solution 2 holds: in the first 4 moves the only forced corner she can reach is (3,0), and only after 3 rights. So
  "passes P" = "at least 3 R among the 4 coins": 4 + 1 = 5 out of 16.
- Every trap is true as spoken: 4 of the 20 routes pass P (C(4,1)·1), so 4/20 = 1/5. RRRUUU = 3 flips = 1/8.
  RURURU = 5 flips at (0,0),(1,0),(1,1),(2,1),(2,2), and (3,2) is forced, so 1/32. A coin at D gives 1/16, and
  3/16 + 1/16 = 1/4. 3/8 is the "forgot ×1/2" slip.
- Variant: 6 routes to (2,2), 4 flips each, 6/16 × 1/2 = 3/16. The way from below is the 5/16 at P, then forced up.
  8/16 = 1/2.
- Hook ("useless at six corners"): (3,0), (3,1), (3,2), (0,3), (1,3), (2,3). True.

## Checked clean
- No leaks. Before the pauses, only the five chips show. sol1-add L2 shows `= ?`. 5/16 and its ✓ first appear in
  sol1-add L3. 1/2 first appears in variant-answer L5. The variant and try2 cards show no choices. A probability
  figure has no lengths, so it can't be off-scale.
- Spoken = shown on every line I checked. Every wrong choice is explained.
- No text under 48 px. Nothing below y ≈ 860. Captions stay within 2 lines. The labels on the streets ("left of P",
  "forgot ×1/2", "1 block") have a halo, so they stay readable where they cross grid lines.
- Packaging:
  - Intro is 7.0 s; the question card and the unlettered choice row are up at about 7.5 s.
  - Title is 57 characters.
  - Thumb "Six Useless Coins?" shares no word with the title, reads at phone size and shows no answer.
  - Description has its hook line, the skill-check link, "(Level 5 of 5)" and correct chapters (0:00 / 1:03 / 2:39 /
    3:37 / 4:29 / 5:18; all ≥ 10 s).
  - pinned_comment is present. Duration 5:34. `"mp4": "pending"`.
  - The hook and sign-off wording are distinct from the other rows in hooks.txt.
- The latest layout fixes look right in fresh stills:
  - Trap card rows: struck values, the 1/16 and 1/4 rows, the 5-flips pill next to 1/32.
  - Variant-answer rows: 4 coins = 1/16, 6/16 × 1/2 = 3/16, then 3/16 + 5/16 = 8/16 = ?, then 1/2. They end at
    x ≈ 1750 and nothing overlaps.

## Fix list
1. **NICE**: sol1-below L2/L3, `Composition.tsx` line 482 (`STag … 1/8` at D).
   - Problem: the tag pops in on the last word of L2 ("eight") and ends at L3's "a". It is on screen for about 1.5 s,
     and the 90% still catches it at a few pixels wide. By the end of L3, D has no probability on it.
   - Fix: keep it to the end of the scene and move it off the coin and arrow at D: `x={X(3) + 110} y={Y(0) + 10}`
     (to the right of D, clear of "×1" at y ≈ 686), with `end={INF}`.
2. **NICE**: question L5, `ChoiceRow` pulse border (line 325, `p > 0.05 ? GRN`).
   - Problem: each chip gets a green border as it is said, and 3/8 is still green at the end of the line. Green is the
     correct-answer color.
   - Fix: pulse with `VIO` instead of `GRN`.
3. **NICE**: traps L2 (kid test). "twenty routes" has no "where from". Possible reword (re-voice this one line and
   update its `captions` key):
   - Line: "One over five treats all twenty routes, every order of three rights and three ups, as equally likely. Four
     of them pass P."
   - Caption: "1/5 treats all 20 routes, every order of 3 rights and 3 ups, as equally likely. 4 of them pass P."
   - Shown = said: add a 52 px grey Label under the "20 routes" pill (x ≈ PX0 + 20, below the pill): `RRRUUU, any order`.
     This puts the 3 rights and 3 ups on screen as letters.

## Fixed
1. done: sol1-below 1/8 tag moved right of D (X(3)+110, Y(0)+10), end=INF.
2. done: ChoiceRow pulse border now VIO.
3. done: traps L2 reworded + caption updated, re-voiced (check passes), "RRRUUU, any order" label added (EqSplit moved to y=565 to clear it); chapters re-copied in meta.json (4:31, 5:20); words.json regenerated.
