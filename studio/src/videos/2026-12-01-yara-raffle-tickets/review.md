# Review: 2026-12-01-yara-raffle-tickets

Verdict: **FIXES 0 MUST + 3 NICE** (math correct, no leaks, packaging OK).

Checked:
- Math: re-solved blind (8 per block of 30 → 80; squares coprime to 30 up to 300 are 1, 49, 121, 169, 289 → 75;
  variant 60 − 4 = 56). `verify.py` passes. Every trap is true as spoken, including the reworded traps L4
  ("one square out of each of the ten blocks: 80 minus 10" = 70) and L5 (61–90 holds no square coprime to 30;
  the squares sit in blocks 1, 2, 5, 6, 10, as drawn). The fraction lines in sol2 ("1 in every 3 odd numbers",
  "1 in every 5 of those") are exactly true on 1–300, and verify.py checks them.
- Leaks: nothing of 8/80/75/the squares before the pause; 80 appears on "eighty", "= 75" at sol1-answer L2,
  the reveal captions ("…leaves…") hold no answer, and 56/60 appear only in variant-answer. There is no figure drawn
  to scale (equal blocks), so nothing is off-scale.
- Packaging: card + choices at 6.0 s, intro 6.0 s, title 58 chars and no answer, thumb "Lucky Tickets?" shares no word
  with the title and reads at phone size, chapters match the timeline (each ≥ 17 s), "(Level 5 of 5)", pinned_comment
  present, length 5:17. Hook wording is unique in hooks.txt.
- Visual: no overlaps or clipping, nothing over y ≈ 860, text ≥ 48 px. Stills at 0.9 of a line miss the "8 numbers"
  badge (sol1-block L3) and the 289 box (sol1-squares L5), but the code times both to their words, before the line ends.

## Fixes

1. NICE: traps L2 (76 card), `Composition.tsx` line ~513. The red `Strike` runs through the amber "only 4 squares"
   chip, so the chip becomes hard to read, and the wrong result `80 − 4 = 76` is never struck. Move the strike
   onto the row: `<Strike x={140} y={650} w={330} start={wd(scene, 1, 'gives')} end={L3} />`, and leave the chip
   unstruck.
2. NICE: traps L4–L5 (70 card), strip at y = 430. The ten blocks have no labels, so the ten "−1" marks don't read
   as "the ten blocks of thirty". Add `Label`s of 44–52 px under the strip ends: "1" at x = BX, y = 540, and "300" at
   x = BX + 10·BW, y = 540, both starting at `wd(scene, 3, 'blocks')`. Keep "61 to 90" at its place under block 3.
3. NICE: `verify.py`, traps comment for 70. It still says "one square out of every block of thirty". Make it match
   the spoken line and pin the block count in the trap check:
   `assert 300 // 30 == 10 and 80 - 10 == 70  # 70: "one square out of each of the ten blocks: eighty minus ten"`.

## Fixed

1. done: Strike moved onto the 80 - 4 = 76 row (x=140, w=330), chip unstruck.
2. done: "1" and "300" labels under the strip ends at the word "blocks" (traps L4).
3. done: verify.py 70 comment and block-count assert; verify passes.
