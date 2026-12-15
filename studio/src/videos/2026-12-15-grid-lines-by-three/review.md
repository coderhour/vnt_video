# Review: 2026-12-15-grid-lines-by-three (Opus, independent)

**Math: correct.** Blind re-solve agrees: 27 remainder grids (3 constant, 24 with three of each remainder), 2^9 + 1 + 1 + 24·8 = 706 (D).
verify.py passes; brute force over all 4^9 / 5^9 grids gives 706 and 2,561. Every trap story checks out as spoken (512, 704 = 512+192,
562 = 512+2+6·8 as a "what you'd get if", 720 = 512+26·8). The wall's 27 grids are computed in Composition.tsx (`R27`), not typed by hand.
Packaging: intro 6.1 s, question card and choices on screen at 6.1 s, total 5:34. Chapters 0:00 / 0:52 / 2:47 / 3:34 / 4:19 / 4:37 / 5:15
all ≥ 10 s and match timeline.json. Title is 54 chars with no answer. The thumb hook shares no word with the title and reads at phone size.
"(Level 5 of 5)", the pinned comment and valid JSON are all there. No leak of 706 before sol1-weigh L7 and none of 2,561 before
variant-answer L6. No near-twin copying: wording and visuals differ from 2026-11-29-zero-one-even-grid.

## Fixes

1. **MUST: traps L4, card B (frames ≈ 7280–7310): overlapping and crowded.** The "27 grids, not 9" chip (x 220, y 766) lands on the
   "comes free" chip (y 700) and on the card's bottom border. "9 remainder grids?" (y 560) also touches the "B · 562" header (header
   text runs to y ≈ 575). Fix inside `<Win from={L(3)}>`:
   - Label "9 remainder grids?": y 560 → 590.
   - EqSplit `512 + 2 + 6 × 8 = 562`: y 622 → 650. Strike: y 660 → 690 and w 560 → 660 (see 5).
   - Mini: y 715 → 740, size 110 → 96.
   - "comes free" chip: y 700 → 735, and add `end={t(3, 'free', 0, 20)}`.
   - "27 grids, not 9" chip: x 220, y 735 (the same slot, replacing "comes free"). Nothing then passes y ≈ 840.
2. **MUST: variant-answer L3: chips "3 × 1 or 4" and "3 × 2 or 5" (x 100 / 560, y 700).** They read as multiplication ("3 times 1, or 4").
   The line also doesn't say them: it says "three ones and three twos". Change their text to `3 ones` (green) and `3 twos` (violet), which
   matches the spoken words. Keep their timing (`t(2,'three',…,0)` / `…,1)`).
3. NICE: sol1-force L4: the spoken direction doesn't match the screen. "The rising diagonal reads two, center, one" reads from the top
   right down, but a rising diagonal starts bottom left (g = 1 → e → c = 2). Reword to "Now the rising diagonal reads one, center, two.
   That forces a zero in the center." and update the `captions` entry to match ("…reads 1, center, 2…"). Re-voice this one line.
4. NICE: traps L3: "= 9 grids?" shows before 9 is spoken (9 is first said in L4). In the L3 EqSplit, drop the `= 9 \text{ grids?}` part
   and keep `27 \div 3` with the "÷ 3 ?" tag. L4's "9 remainder grids?" brings the 9 in on "nine".
5. NICE: traps L4: the strike (w 560) stops before "= 562", so the trap's own total isn't struck. Use w 660 (folded into fix 1).
6. NICE: variant-answer L3 zoom grid: the remainder-0 tiles still show "0", while the other tiles show real numbers ("1 or 4", "2 or 5").
   Sol1-weigh flipped them to "3". Show "3" on the grey tiles here too.
7. NICE: asked: the "4, 4, 1" sample row starts on "repeat", the last word, so it's on screen only about 1.3 s. Start it at `t('numbers')`
   (i * 5 stagger kept) so it lands with "numbers may repeat".
8. NICE: hook pattern. "How fast can you count Matteo's grids…" is the same "can you count <name>'s …" challenge as four other hooks in this
   batch (Marguerite, Torin, Mortimer, Odette). The name is unique. A distinct ≤ 12-word option with no size claim, method or ruled-out
   choice: "Matteo's board: all eight lines must add to multiples of three." (11 words, about 4–5 s.)
9. NICE: sol2 L4: the orange "rising: right − down" label (and the other per-line step names at y 540) is never spoken, and "right minus
   down" is a new idea the kid gets with no words. Drop these `named` labels. The spoken "start / start + step / start + 2 steps" chips
   carry the point.
10. NICE: recap L3 sign-off, "Draw a tic tac toe board tonight…", echoes the near-twin's "Draw a small grid of your own…". Optional
    re-voice: "Try the numbers one to six next. Happy grid hunting!" (SignOff text unchanged).

Checked and fine: the sol2 and variant-answer mid frames (no answer passes through, the 27-grid wall stays consistent), the
sol1-weigh zoom (it is the Sol1 example grid), "none is extra" (pops on its word and is full size in the hold), the traps legend
being dropped (nothing on the cards needs it), and the "3 → 0 and 4 → 1" wrap chip (it illustrates the spoken "wrap past two").

## Fixed
1. done: traps L4 card B re-spaced (label 590, eq 650, strike 690/w660, mini 740/96, chips at 735 with "comes free" ending before "27 grids, not 9").
2. done: variant-answer L3 chips now "3 ones" / "3 twos".
3. done: sol1-force L4 re-voiced "reads one, center, two" + caption.
4. done: "= 9 grids?" dropped from the L3 EqSplit.
5. done: strike w 660.
6. done: variant-answer zoom grid shows "3" on the grey tiles.
7. done: asked sample row starts at "numbers".
8. done: hook now "Matteo's board: all eight lines must add to multiples of three." (intro 5.7 s, no "guess"); hooks.txt row appended; intro cues re-keyed.
9. done: sol2 L4 unspoken `named` labels removed.
10. skipped: optional recap re-voice (not requested).
Duration 5:34 (334.4 s); chapter 2 now 0:51, meta description updated.
