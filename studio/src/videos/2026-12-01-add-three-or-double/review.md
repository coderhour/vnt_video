# Review: 2026-12-01-add-three-or-double

Reviewer: independent (Opus), fresh context. Stills at the end of every line (words.json from whisper) + thumb.

**Verdict: FIXES (2 MUST + 3 NICE).** No math error.

## What passed
- **Math:** solved it blind. Backward tree rows: {37, 20} → {34, 17, 10} → {31, 17, 14, 7, 5} → {28, 14, 11, 7, 4, 2} = **6** (C).
  Variant (26, 3 presses): {23, 13} → {20, 10} → {17, 10, 7, 5} = **4**. Solution 2's per-row starts (28 | 14, 11 | 7, 4 | 2 | none),
  every key strip (checked by hand), and the trap numbers (crossing out repeats gives {28, 11, 4, 2}, row 3 has 5, row 4 + 2½ gives 7, row 5 has 8 distinct positive values)
  are all right. `verify.py` passes.
- **Leaks:** pre-pause scenes show no tree, no halving and no count. "6", the ✓ on C and "6 starts" first appear on sol1-count L4, the badges
  on "six". The variant tree and "4 starts" wait for variant-answer. try2 shows the variant question only. Captions are fine. No figure, so nothing can be off-scale.
- **Sync:** every reveal is keyed to a whisper word onset (`wd()`). Where the 0.9 × line still shows the last item still popping in (sol1-rows L2 "10",
  L3 "14", sol2 L4 "11", L7 "2", L8 "6", sol1-count L5 "40"), the word starts at or after that still frame. That's correct timing, not lag.
- **Visual:** captions are all ≤ 2 lines, the stage stays above y ≈ 860, numbers are ≥ 48 px and nothing is clipped.
- **Packaging:** intro is 6.4 s. The full card + choices are up at 6.5 s (question L1). The guess-first hook leaks nothing, and its wording differs from the hooks.txt rows.
  Title (58 chars) leads with the hook and ends "| AMC 8 Working Backward", with no answer. The thumb hook "Where Did Ben Begin?" shares no word with the title, reads at
  phone size and shows no answer. Description chapters match the timeline (0:56 / 2:29 / 3:33 / 4:19 / 4:41 / 5:14, each ≥ 10 s), with "(Level 5 of 5)"
  and a pinned_comment. Duration 5:36. Sibling `2026-10-31-calculator-90` (fewest presses, chain layout) has different wording and visuals, and the tree/table here are new.

## Fixes

1. **MUST: sol2 L4 (one double), no "where from" for 14 and 11.** "Forty minus the three add presses must be even. That gives … fourteen and eleven"
   jumps straight to the two key orders. The kid can't see why only these two placements work, and that reason is the whole point of Solution 2.
   Replace L4 with three lines:
   - "One double: an add before it is worth six. An add after it is worth three."
   - "Forty minus the adds must be even. Threes are odd, so zero or two adds come after the double."
   - "That gives the starting numbers fourteen and eleven."

   On screen: in row "1 double", the note "40 − adds must be even" stays. Add a small grey note "before ×2: worth 6 · after: worth 3" on the first new line,
   and "0 or 2 adds after ×2" on the second. Then the strips `+3 ×2 +3 +3` → 14 (two after) and `+3 +3 +3 ×2` → 11 (none after) appear on the third line, as now.
   Check (0 after: 18, 40 − 18 = 22, 22 ÷ 2 = 11; 2 after: 6 + 3 + 3 = 12, 40 − 12 = 28, 28 ÷ 2 = 14).
2. **MUST: sol2 L6 (two doubles), the same jump.** "That gives the starting numbers seven and four" with no reason. Replace L6 with:
   - "The adds are worth twelve, six or three. Only two sixes or two twelves leave a multiple of four."
   - "Forty minus twelve is twenty-eight: start at seven. Forty minus twenty-four is sixteen: start at four."

   On screen (row "2 doubles"): on the first line, a small note "6 + 6 = 12 · 12 + 12 = 24". On the second line, strip `×2 +3 +3 ×2` + chip 7 on "seven", and
   `+3 +3 ×2 ×2` + chip 4 on "four". Use no chained equations: each "40 − 12 = 28" type step is spoken only, or shown as its own short row if it fits before x ≈ 1880.
   (The other pairs, 12 + 6 = 18, 12 + 3 = 15, 6 + 3 = 9 and 3 + 3 = 6, leave 22, 25, 31 and 34, and none of those is a multiple of 4.)
3. **NICE: sol2 L7 (three doubles).** Give it the same reason: "Three doubles: the one add must come first, worth twenty-four. Forty minus twenty-four is
   sixteen, so the start is two." This is more than 100 characters, so split it after "twenty-four." On screen: note "add first: worth 24" next to the existing
   "40 − add = multiple of 8".
4. **NICE: sol1-rows L5, tag crowding.** The "2 presses back" tag (now at about x 1070–1346, y 376–500) covers row-two 17's "÷2 ✗" stub and crowds the
   20→17 edge. Move it to the empty space left of the node: one line at about x 680–955, y 385–435 (right-aligned to x ≈ 955). The "3 presses back" tag
   (x ≈ 670–954, y ≈ 500–600) can stay, but it nearly touches the row-3 14 node at x 964: shift it left 15 px.
5. **NICE: sol2 table, count badges.** The per-row count badges 1/2/2/1 sit at x ≈ 66, right against the row labels, so "①0 doubles" can read as
   "10 doubles". Move the badges to the right end of each row (x ≈ 1850, the same y), or add a 20 px gap and draw them in a different color from the label.

## Fixed
1. done: sol2 split into 3 lines (before-6 / after-3, even rule with "0 or 2 adds after the double", then 14 and 11); grey notes "before ×2: worth 6 · after: worth 3" and "0 or 2 adds after ×2", strips on the third line. ("add" re-voiced as "plus-three press": TTS said "ad".)
2. done: two doubles now 2 lines ("adds are worth twelve, six or three..." with note "6 + 6 = 12 · 12 + 12 = 24"; then 40 − 12 → start at 7, 40 − 24 → start at 4, strips + chips on "start at").
3. done: three doubles split in two ("one add must come first, worth twenty-four" with note "add first: worth 24"; then "so Ben begins with two").
4. done: "2 presses back" tag moved left of the row-2 17 (one line, stub free); "3 presses back" shifted left.
5. done: count badges moved to the right end of each row (x 1868); notes shifted left 35 px, row-2 note shortened to "40 − adds: multiple of 4".
Also: voice check all match, words.json rerun, meta chapters re-copied (3:55 / 4:41 / 5:03 / 5:36), verify.py passes, all 13 sheets read, no text under 48 px.
