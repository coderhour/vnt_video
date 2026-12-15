# Review: 2026-12-14-matching-red-counts (Opus, independent)

Math: re-solved blind. 3R3B: 15 × 6 = 90 ways; Ann 0 red (3 pairs) → Ben sees 3R1B, 0 ways; Ann 1 red (9) → Ben 2R2B,
4 mixed → 36; Ann 2 red → Ben 1R3B, 0 ways; 36/90 = 2/5 (C). Sol2 parity argument valid (leftover holds an odd number of
reds, can't hold 3 → 1R1B everywhere; 3/5 × 2/3 = 2/5). Intro claim true (Ben alone P(1 red) = 3/5). Variant 3R4B:
2/7 × 1/10 + 4/7 × 3/5 = 1/35 + 12/35 = 13/35. All trap stories true as spoken. `verify.py`: all checks passed.
No answer leak found: 2/5 and the C ✓ first appear on sol1-answer L2; 13/35 only on variant-answer L8; the try1 / try2
cards show only the question. Packaging OK: question card + choices at 7.1 s (intro 7.1 s), title 47 chars, thumb
"Will They Match?" shares no key word with the title and reads at phone size, chapters all ≥ 10 s and match timeline,
"(Level 5 of 5)", pinned_comment present, 5:10 total.

## Fixes

1. **MUST — sol2 L4, Ann's tray flicker shows two BLUE marbles.** `flick` only alternates slot 0 (B/R), while slot 1 is
   fixed blue, so every other 9 frames Ann holds blue + blue (the end-of-line still shows it), right under
   "✓ every pair: 1 red, 1 blue". That's an invalid state on screen. Fix: flip slot 1 in step with slot 0, opposite colour.
   E.g. give `Disc` an `inv?: boolean` prop (`kk = (phase === 0) !== !!inv ? 'B' : 'R'`) and pass
   `{ k: 'B', at: wf(scene, 3, 'blue'), end: L[4], flick, inv: true }` for Ann's slot 1 (in `Sol2`, first Ann `Tray`), so
   the pair shows red+blue / blue+red, never blue+blue.
2. **MUST — sol2 L6, the `2/3` under Ben collides with the 4-disc row.** `EqSplit x={BX} y={490} size={90}`: the
   denominator "3" sits on the discs at `cy={745}` (BX ≈ 960 is right above the row). Fix: move both disc rows (L5 `RXB` row
   and L6 row) to `cy={795}` (d 90 → bottom 840 < 860). That leaves ~45 px between the fraction and the discs and keeps L5
   consistent.
3. **NICE — variant-answer L2/L3, "twenty-one" and "ten" have no "where from"** (sol1 explained 15 and 6; here the kid
   gets 21 and 10 cold). Reword (captions in brackets), and add each `(7 × 6) ÷ 2 = 21` / `(5 × 4) ÷ 2 = 10` row as it
   is said:
   - L2: "No reds each: Ann has seven times six over two, twenty-one pairs. Six are two blues: two over seven."
     [No reds each: Ann has (7 × 6) ÷ 2 = 21 pairs. 6 are 2 blues: 2/7.]
   - L3: "Ben has five times four over two, ten pairs, and needs the one blue pair. Together, one over thirty-five."
     [Ben has (5 × 4) ÷ 2 = 10 pairs, and needs the 1 blue pair. Together, 1/35.]
4. **NICE — sol2 L6 wording near-copies the twin `2026-11-17-marbles-three-draws`** ("Cal finds two red and two blue.
   After his first marble, three are left, and two are the other color."). New L6: "Ben's four are two of each. Two of
   his last three are the other color: two over three." [Ben's 4 are 2 of each. 2 of his last 3 are the other color: 2/3.]
5. **NICE — sol2 L2–L3, reds are duplicated.** The three "3 reds in all" discs stay at the top while copies fly into
   the leftover tray and the third bounces, so 6 reds are on screen at frame ~4290. Fix: in `Sol2`, give each top-row
   `Disc` `dimAt` = the frame its copy leaves (`mv`, `mv + 4`, `third`), or hide the top row from `mv` on.
6. **NICE — try2 card: one red disc pokes out below the mini bag** (left of Ann/Ben trays, ≈ x 360, y 756 full-frame).
   Fix: shrink that bag's disc `d` (7 discs need a smaller size than 6) or grow the mini bag `h` by ~30 px.
7. **NICE — captions mix words and digits:** "That leaves 3 reds and one blue" (sol1-split L2), "odd number: one or 3"
   (sol2 L2), "only one red is left" (variant-answer L1). Add `captions` overrides: "… 3 reds and 1 blue …",
   "… odd number: 1 or 3.", "… only 1 red is left …".
8. **NICE — KaTeX spacing and sign-off wrap.** Rows render "15× 6", "3× 3", "2× 2", "9× 4", "3× 4" (no space before ×,
   the split `EqSplit` part starts with `\times`): put a `\,` or a separate `[T\`\times\`]` part with the normal gap. The
   recap `SignOff` text wraps with an orphan "you soon!": shorten `text` to "Grab six marbles tonight and test it yourself!".

## Fixed
1. done: Ann's slot-1 disc now flickers inverted (`inv`), never blue+blue.
2. done: sol2 L5/L6 disc rows moved to cy 795, clear of the 3/5 and 2/3 fractions.
3. done: variant-answer L2/L3 reworded, (7 × 6) ÷ 2 = 21 and (5 × 4) ÷ 2 = 10 rows added, rows re-spaced.
4. done: sol2 L6 reworded ("Ben's four are two of each...").
5. done: top "3 reds in all" discs dim as their copies move to the leftover tray.
6. done: try2 mini bag enlarged/smaller discs, no disc pokes out.
7. done: caption overrides (3 reds and 1 blue; 1 or 3; only 1 red is left).
8. done: `\,` before × in the five rows; sign-off shortened.
Voice check all lines match, words.json rewritten, chapters in meta.json updated (Recap 5:00).
