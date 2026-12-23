# Review: 2026-12-21-divisor-sum-twice (reviewer, fresh context)

**Math: correct.** I re-solved it without looking at the solution: S(S(n)) = 2n only for n = 2, 4, 16, so the answer is 3 (C). Variant 2n + 1: n = 3, 7, so 2. `verify.py` passes.
Every spoken value checks out: 11/17/19/23 → 28/39/42/60, 12/18/20/24 S(n) = 28/39/42/60, rest → 39/60/60/63/91, 9 → 13 → 14, 25 → 31 → 32.
The groups cover all 25 n (1 + 9 + 3 + 2 + 5 + 5). The trap stories are true as spoken: E = {2, 4, 9, 16, 25} are exactly the n with a prime S(n), D = {2, 4, 8, 16}, A = primes only gives {2}, B = missed 16.
**Packaging OK:** intro is 7.3 s. The card and choices are up at 7.3 s. Title is 57 chars. The thumb ("Who Else Doubles?" with 2 → ? → 4) shares no word with the title, reads at phone size and leaks no answer.
The hook (Martin is unique in hooks.txt) shows only n = 2, which rules out no choice. Chapters are all ≥ 10 s and match timeline.json, the description has "(Level 5 of 5)", the pinned_comment is there and meta.json is valid JSON. Duration is 6:01.
Hook chain 3/4 before spoken: the hook line never says 3 or 4, and the tiles fill on each "divisors". The brief planned this and it is the hook's figure, so it is accepted (no fix).
The near-twin is topic only: no divisor grid and no bracket product, so nothing is copied.

## Fixes

1. **MUST: variant-answer, the whole table is 32 px** (`<Table … scale={0.66}>`, 48 × 0.66). This table is the evidence for L1–L3: the kid has to scan the S(S(n)) column for 2n + 1. Fix:
   - Use `scale={1}` (the exact sol1 layout: both panels, 48 px digits, already proven to fit).
   - Drop the two separate KaTeX rows at x = 1170.
   - Put each winner's working in its own row instead: 2n + 1 cell = "= 7 ✓" / "= 15 ✓" (as now), plus the left-panel tag column (x 830–1000, empty in this scene) = "2·3+1" / "2·7+1" at 48 px, in green, on the same `w3` / `w7` cues.
   - From `dimAt` (L3 "every"), slide an opaque white card over the right panel (x 1010–1880, y 330–800). Put the "3 and 7: each one below a power of 2" chip in it at y ≈ 360 and the "2 numbers" badge (+ confetti) at y ≈ 560.
   - By then every right-panel row has been on screen at 48 px through L1–L2 and is being dimmed as "misses".
2. **MUST: variant-answer L1 is false on screen.** The line says "Our table already has every second sum", but rows 12, 18, 20 and 24 have a blank S(S(n)) cell (and their values 56, 56, 96, 168 were never spoken, so they can't just be filled in).
   Re-voice L1: **"Our table already has what we need. Now we want one more than double."**
3. **MUST: traps L3, the "not double" chip is up < 2 s at full strength.** It starts at `t(2,'thirty-two',0,12)`, about 21 frames before L3 ends, and the E card dims at `L(3)`.
   Fix: chip `start={t(2,'fourteen')}`, and the E card `ve={L(3) + 45}`, so the chip has ≥ 2 s before the dim.
4. **NICE: variant-answer L3, a kid jump for the "S(n) ≥ 2n" rows.** "Every other row misses" covers 12/18/20/24, which have no second sum on screen.
   Split L3 into two lines:
   - "Every other row misses. Rows already past double only climb higher."
   - "Fun twist: three and seven are each one below a power of two."
   - Keep the "S(n) > 2n" tags lit (red) on those 4 rows while the first line plays.
5. **NICE: sol1-rest L4 gives no reason for "are worse".** Re-voice it as **"Twelve, eighteen, twenty and twenty-four pass double at step one: twenty-eight, thirty-nine, forty-two, sixty."** The caption fits on 2 lines with digits, and the "S(n) > 2n" tags already show why.
6. **NICE: traps L5 (A card) shows unspoken 3, 5, 7 tiles.** They also suggest there are only 4 primes. Either cut the grey tiles and keep only the green "2" + "2 wins", or add a grey "… 23" tile after 7 so it reads as "all the primes".
7. **NICE: sol2 L3, the label "8 = double 4" shows an unspoken 8.** Change the label text to "double 4" (same x/y, 52 px).
8. **NICE: sol1 group label "1"** (`g1`, left panel row 1) draws as a lone violet bar + "1" that reads like an extra table column ("| 1 1 1 1"). Drop the bar for this one-row group, or relabel it "start".
9. **NICE (length, only if you trim): asked L2 is the third time the 2 → 3 → 4 chain is said** (intro, here, sol1-start L4).
   Re-voice it as **"We want the final total to be exactly double n."** That saves about 2 s.
   The video is already ≤ 7:00, so no trap or step line needs cutting.

Checked and fine:
- Captions all ≤ 2 lines.
- Nothing below y ≈ 860 except captions.
- The "3 numbers" reveal holds about 3.1 s and "2 numbers" about 2.2 s, with the chime at the line end.
- No 3, ✓ on C, 16/31/32 or "powers of 2" before try1.
- No variant answer before try2.
- The sol1 table text is 48 px.
- The try1 chain and chip clear the countdown ring.

## Fixed
1. done: variant-answer table at scale 1 (48 px), KaTeX rows dropped, "2·3+1" / "2·7+1" tags in the left tag column, white card over the right panel from L3 (chip + "2 numbers" badge + confetti in it).
2. done: L1 re-voiced "Our table already has what we need. Now we want one more than double."
3. done: traps "not double" chip at 'fourteen', E card ve = L(3) + 45.
4. done: L3 split into two lines; the "S(n) > 2n" red tags stay lit through the first line (card arrives with the twist line).
5. done: sol1-rest L4 re-voiced ("pass double at step one: 28, 39, 42, 60").
6. done: grey "…" tile after 7 in the A card ("2 wins" label moved right).
7. done: sol2 label "double 4".
8. done: g1 group relabelled "start".
9. skipped: asked L2 feeds the chain cues (two / three / four); video already under 7:00.
Duration now 6:05; chapters in meta.json description updated (3:36, 5:42).
