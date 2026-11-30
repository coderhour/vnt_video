# Review: 2026-11-29-zero-one-even-grid (independent, Opus)

Verdict: **FIXES 1 MUST + 4 NICE**. The math is correct and nothing leaks the answer early.

Checked: re-solved blind (4×4, even row and column sums: the top-left 3×3 block is free and the rest is forced, so 2⁹ = 512, D).
Variant 3×6: the free block is 2×5, so 2¹⁰ = 1024. `verify.py` passes. Every trap story checks out: 2⁴ = 16, 2⁸ = 256,
8×8 = 64, 2¹² = 4096. The 64 and 4096 stories are worded "what you'd get if". The 16 and 256 stories follow the bank's choice_notes.
I read all 46 line-end stills and the thumb. Every text size in Composition.tsx is ≥ 48 px: every `size`/`fontSize` literal is ≥ 48,
the grid digits use `Math.max(48, …)` and the `Pow` exponents use `Math.max(48, …)`. The 58-px trap mini-grid digits come out at exactly 48.
Nothing on stage goes below y ≈ 860. The question card and all 5 choices are up at 7.8 s, and the intro is 7.83 s.
No 512, 2⁹, ✓ or highlighted block appears before sol1-count L4. No 1024, 2¹⁰ or 2×5 block appears before variant-answer.
Captions are all ≤ 2 lines.
Title: 59 chars, hook first, ends "| AMC 8 Counting". Description: chapters 0:58 / 2:17 / 3:05 / 4:02 / 4:25 / 4:47 match the
timeline, and every chapter is ≥ 10 s. The description has "(Level 5 of 5)" and the pinned comment is present. Duration 5:09.
The thumb shows no answer and the hook reads at phone size.
The near-twin's visuals are not copied: the twin is SVG with a different layout and thumb.

## Fixes

1. **MUST: sol1-check L2–L4 + meta description: wording copied from the near-twin `2026-11-17-even-shading-grid`.**
   Line by line against the twin's `check` scene:
   - L2 "Four even rows add up to an even grand total of ones." ≈ twin "Three even rows add up to an even total of shaded squares."
   - L3 "Columns 1, 2 and 3 are even. So what's left over, column 4, must be even too!" ≈ twin "Columns one and two are even. So what's left over, in column three, is even too!"
   - L4 "So every block gives exactly one good grid, and every good grid comes from its own block." ≈ twin "So each block pattern gives exactly one good grid. And each good grid is set by its own block."
   - The description's "Vantee finds the squares you can fill freely, shows why the rest are forced" ≈ twin "Vantee finds the squares you can shade freely and shows why the rest are forced".

   Same argument, new words. Replace L2–L4 with these lines (the meaning is unchanged; each caption is under 100 chars):
   - L2: "Count every one in the grid, row by row. Four even rows give an even total."
   - L3a (new line): "Now count the same ones column by column. Columns one to three give an even part."
   - L3b (new line): "Even total, minus an even part, leaves an even column four!"
   - L4: "So each way to fill the block builds exactly one good grid, and no good grid is missed."

   Re-anchor the visuals:
   - The `wd(scene, 1/2/3, …)` cues in `sol1-check` move: 'grand' becomes 'total' on L2, and the "− columns 1, 2, 3" / "= column 4" rows go to L3a 'columns' / L3b 'four'.
   - Update the `1 block ↔ 1 grid` start to L4's 'block'.

   Also update the description line 4 to:
   "Vantee fills a 3-by-3 corner block, lets the even rule fill in the rest, then counts again one row at a time and explains every wrong choice."

   Then re-run tts for the changed lines and `--check`.

2. **NICE: the `CheckBox` (asked L2) blinks out on tick.** The style is `transform: scale(${on ? Math.min(1.12, pop(f, tick)) : 1})`, and the spring starts at 0.
   So every box disappears for a few frames when it ticks: at the L2 still, the column-2 box is missing.
   Fix: `scale(${on ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, (f - tick) / 10)) : 1})`.
   The same 0-start happens in `Tag` whenever its text switches item: the trap labels 'even?' → '8 choices' and the sol2 row tags shrink to nothing and regrow.
   Use the same bump there for every item after the first (`cur !== items[0]`).

3. **NICE: recap L2 "For an even grid, …".** A kid can hear "even grid" as "a grid with an even size", and then the rule sounds wrong for the 3-row variant.
   New line: "With the even-sum rule, the free part is everything except the last row and the last column."

4. **NICE: intro "Omar's grid…".** Omar never appears again, and the question card has no Omar, so the kid may wonder who he is.
   Either keep Omar for one more beat (question L2: "Omar's puzzle: each square of a four by four grid gets a zero or a one.") or drop the name:
   "A grid of zeros and ones must add up even in every row and column. How many ways?"
   The hook wording is otherwise distinct from `hooks.txt`.

5. **NICE: the thumb's "even?" stickers repeat the title's key word "Even"** (title "Even Rows and Columns: …").
   Change both sticker texts to "add up?" (Composition.tsx lines 757–758), or use a single sticker "row? column?".
   The hook "Only 0s and 1s?" itself is fine.

Not changed: "Welcome back! Our strategy: …" (sol1-free L1). It matches the twin, but it is the channel-wide opener (15 videos use it).

## Fixed

1. MUST sol1-check L2-L4 reworded (now L2, L3a, L3b, L4 as in the review), cues re-keyed to words.json, description line 4 and chapter times updated: done.
2. NICE CheckBox / Tag bump no longer starts at scale 0: done.
3. NICE recap L2 reworded ("With the even sum rule, ..." written without the hyphen so the voice check matches): done.
4. NICE intro drops Omar: done.
5. NICE thumb stickers now "sum?" and "add up?": done.
Extra: on-screen "grand total" labels changed to "total" to match the new narration. words.py re-run, voice check and name_check pass, verify.py passes, all 12 still sheets read.
