# Review: 2026-12-21-standing-dominoes-apart

Verdict: **FIXES 1 MUST + 5 NICE**. Math is correct.

## Checked, OK
- **Math (re-solved blind):** lying dominoes in a 2×n board come in stacked pairs, so a covering is a row of S (width 1) and
  B (width 2) with no two S next to each other. 5B: 1; 4B + 2S: C(5,2) = 10; 3B + 4S: C(4,4) = 1; 2B + 6S: impossible → 12 (C).
  Table f(n) = f(n−2) + f(n−3): 1,1,2,2,3,4,5,7,9,12 ✓. Variant 2×11: 6 + C(5,3) = 10 → 16 ✓. Total coverings 89 = F(11) ✓.
  `verify.py`: all checks pass. Trap stories: E 89 (rule ignored), A 10 (4-block case only), B 11 (all-block board
  forgotten), D 13 (palindromic zig-zag counted from each end). All four are true as spoken.
- **No leaks:** no 12, no ✓, no case split before sol1-cases L10. The variant/try2 cards show only the 2×11 board and the rule.
  16 appears only at variant-answer L7. Grid figure, so there is no to-scale ruler issue.
- **Sync:** sol2 L8/L9 last results (2+2=4, 5+4=9) land about 12 frames before line end. The `--lines` sheet catches them
  just before they appear, but they are on screen at the true line end, and the table cells keep them.
- **Packaging:** the question card and all choices are on screen at 8.4 s (end of "Hi, I'm Vantee"). Intro 6.3 s, hook
  doesn't leak, and the name Shirley is unique in hooks.txt. Title is 51 chars, hook first, ends "| AMC 8 Counting".
  Thumb "Think It's 89?" shares no word with the title, reads at phone size and has no answer. Description has a line-1 hook,
  the skill-check link, "(Level 5 of 5)" and 7 chapters matching the timeline, each ≥ 10 s. `pinned_comment` is present,
  meta.json is valid, and the duration is 5:01.
- **Visual:** all captions are ≤ 2 lines, text is ≥ 48 px, and the stage stays above y ≈ 860 everywhere. The try1 pause card
  shows the board. The recap card and SignOff are fine.
- **Near-twins:** recursion uses "a sub n" and the last tile; this video uses neither (leftmost piece, no notation). The
  mirror-domino-board video shares only the standard question-scene template wording ("a two by N board is covered with one
  by two dominoes. No gaps, no overlaps."), which is the bank prompt. Scenes and visuals are different.

## Fixes

1. **MUST: sol1-cases L3–L5 (gap picture), `Cases` in Composition.tsx ~L418–L428.** This is the central "each one needs its
   own gap" beat, but nothing ever goes into a gap. The 4 blocks sit packed on the full 10-column grid with 2 empty columns
   at the right, and the hopping standing domino only floats at y = CY − 150 above carets 1/3. A kid sees 2 empty cells on
   the right and 5 carets on block boundaries, and may ask "why not just put them in the empty cells?"
   Fix: inside `<Win from={L3} to={L6}>`, use the drawn board for the gap picture:
   - Draw the grid with `n={8}` in this window only: gate the shared `<Grid n={10}>` with `end={L3}` and add a
     `<Grid n={8}>` window L3→L6, so caret 5 sits at the board's right end.
   - Replace the floating `hop(...)` calls with a demo that actually inserts. At `w(2,'between')`, slide blocks 2–4 one
     column right (the `col0`/`slideAt` props already used in L8) and drop a standing domino into column 2. At
     `w(2,'or at')`, drop a second one at the left end (slide all blocks right by one; the 10-column grid can come back for
     this beat).
   - Clear both before L4, so "5 gaps, pick 2" again shows 4 packed blocks + 5 carets.
   The same packed-grid look in variant-answer L3–L5 (11-column grid, empty right columns) can stay once the viewer has
   seen the insert work here.

2. **NICE: sol1-cases L5, "5 times 4 is 20".** The 5 and the 4 have no "where from". Proposed line (re-TTS; no new numbers):
   "The first one has 5 gaps, the second has 4 left. 20, over 2, since order doesn't matter: 10 ways."
   If you keep the audio, at least flash a small "1st: 5 · 2nd: 4" label above the `5 × 4 = 20` row at `w(4,'five times four')`.

3. **NICE: asked L2.** The ✗ example ("side by side: not allowed") lives only from 'never' to 'neighboring' (about 1.2 s).
   The ✓ example then replaces it while "neighboring columns" is still being said, so "never … neighboring" is heard over a
   green "allowed". Fix: keep both. Put the ✗ pair at cols 2–3 (indices 1, 2) with its label at y = Y + 2c + 20 = 684,
   ending at scene end instead of `nb`. Put the ✓ pair at cols 7 and 9 (indices 6, 8), starting at `w(1,'columns') + 6`,
   with its label stacked below at y = 760 (still < 860).

4. **NICE: sol1-cases L9–L10.** The left board is an empty grid while "1 + 10 + 1 = 12" is built. Show the three cases'
   example coverings faintly, or just the zig-zag S B S B S B S from L7, or hide the grid (`end={L9}`), so the frame
   doesn't look unfinished at the answer beat.

5. **NICE: variant-answer L7 (and sol1-cases L10) answer badge.** During its pop the `Badge` at x = 1600 overlaps the
   trailing "16" of `= 16` (the line-end still shows them touching; it clears once settled). Move `Confetti` + `Badge` to
   x = 1720 (sol1-cases: 1640 → 1720 is fine too).

6. **NICE: captions mix words and digits:** question L2 "one by 2 dominoes", sol1-cases L9 "one plus 10 plus one", sol2 L8
   "one plus 1". If the caption pass allows an override, make them "1 by 2", "1 plus 10 plus 1", "1 plus 1". Otherwise leave
   it (tool behaviour, cosmetic).

## Fixed
1. done: sol1-cases gap demo: 8-col grid, blocks slide right and a standing domino drops into the middle gap, then the left end; carets return at L4 on packed blocks.
2. done (label route, audio kept): "1st: 5 · 2nd: 4 left" label beside 5 × 4 = 20.
3. done: asked L2 keeps the ✗ pair (cols 2-3) and shows the ✓ pair (cols 7, 9) stacked below from 'columns'.
4. done: left grid hidden from L9 in sol1-cases.
5. done: Confetti + Badge at x = 1720 (both scenes).
6. skipped: caption digit/word mix is tool behaviour, cosmetic.
