# Review: 2026-11-29-printer-runs-out

Verdict: **FIXES 4 MUST + 6 NICE**. Math is right.

- Math: re-solved blind. The digit 1 runs out first: 20 ones by page 99, then 31, 52, 63, 74, 85, 96 by page 159, then 97/99/100 at 160/161/162. 163 would be the 101st one. Answer 162 (C). Variant (50 each): 118. verify.py passes. All four trap stories are true as spoken. With 111 counted as two ones, the count is 99 at 162 and 100 at 163, so you'd stop at 163.
- Packaging: intro 6.7 s; question card and choices are up at 6.7 s. Duration 6:05. Chapters are each ≥ 10 s and match the timeline. Title is 57 chars, has no answer and ends "| AMC 8 Counting". Thumb shares no word with the title and reads at phone size. Description has "(Level 5 of 5)" and the pinned_comment is present. The hook is distinct and has no leak. No answer leaks: 162 only appears once it's spoken (sol1-finish L2), and 118 only at variant-answer L6.
- Grid font (sol1-under100): the lit cells are 38 px and the dim cells 30 px, in 60 px cells. At 1080p they read fine, and the grid is needed because it is the "where from" for both 10s. The dim numbers are background texture. A small bump for the lit cells is NICE item 4.

## Fixes

1. **MUST**: traps L2, card D 163 (Composition.tsx, `<Label … >99 → 163 looks OK</Label>`). The 99 is never spoken, and the label doesn't say what 99 is. Change the text to `a copy left for 163?`. Keep the position (x 30, y 265, 50 px) and the strike at "isn't".
2. **MUST**: asked L2, the "4_" tile (`<PageTile x={1060} y={570} s="4_" …>`). In the still, the blank slot is invisible, so the frame reads as a struck-out page **4**, which looks like "page 4 can't be printed". Draw the missing digit as a visible empty slot: a second digit cell with a `4px dashed #cfd4e2` border and no glyph, or the tile text `4▢`. Move the `Strike` so it crosses the whole tile (x 1050, w 270 is fine once the slot shows), or replace the strike with a red "✗" chip beside the tile.
3. **MUST**: variant-answer, the kid can't see where 118 comes from. The seven "+2" dots have no page labels (on purpose, to avoid a leak), so nothing says "111 plus 7 pages". Keep L6 = `"One hundred eighteen!"` as its own short reveal line, with the chime at its end. Add a new **L7** `"That's seven pages after one hundred eleven."` (caption `That's 7 pages after 111.`). On L7's words ("seven pages" / "after one hundred eleven"), add a bracket under the seven dots (y ≈ 500, x 120→1400) labelled `7 pages` (56 px), then the row `111 + 7 = 118` (KaTeX 64 px, x 120, y 560). The chapter stays ≥ 10 s.
4. NICE: sol1-under100, the lit grid numbers are 38 px. Set `CELL = 68` and `GY = 140`, which puts the grid at x 260–940, y 140–820, still left of the chips at x 1010. Use `fontSize: lit ? 46 : 32`. The dim numbers stay small as texture.
5. NICE: sol1-blocks, the BlockChip labels are 42 px ("110–119" touches the border). Use `BW = 200`, `BX = 60 + i*212` (the last chip ends at x ≈ 1532, clear of the gauge) and label `fontSize: 46`.
6. NICE: asked / try1 recall card. The QCard is `sz={42}` / `sz={46}` and the ChoiceRow is `size={46}`. Raise both ChoiceRows to `size={52}`, and the asked QCard to `sz={46}` if it still fits on 2 lines at w 1800.
7. NICE (strongly advised: both videos ship in the same batch): sol2 L2–L3 copy the in-batch `2026-11-29-erase-zeros-and-ones` wording almost word for word ("Tens place: ten to nineteen, then one hundred ten to one hundred nineteen…", "one, eleven, twenty-one, and so on"). Reword L3 to `"In the tens place, the ones come in two runs: ten to nineteen, and one hundred ten to one hundred nineteen. Twenty ones."` This also gives the 20 its "where from". Reword L2 to `"Start with the units place: one, eleven, twenty-one, every ten pages up to one hundred sixty-one. That's seventeen."`
8. NICE: sol1-blocks L5, "cost eleven each" has no "where from". Change it to `"The next four blocks, up through one hundred fifty-nine, cost eleven each, ten leading ones plus one in the units place: sixty-three, seventy-four, eighty-five, ninety-six."`. If the caption would go to 3 lines, split it after "units place."
9. **MUST** (re-voice it together with fix 3, same scene): variant-answer L2, "From 110 on, each page costs 2 ones" isn't exactly true as a rule (page 120 costs 1), and SKILL requires rules to be exactly true. Use `"That's thirty-one. Pages one hundred ten to one hundred nineteen cost two ones each, and one hundred eleven costs three."`
10. NICE: asked L1, "Page eleven alone takes two of the ones!" singles out the digit 1 before the pause, against the brief's own rule, and gives a mild hint. Use `"Each printed digit uses up one copy. Page twenty-two alone takes two of the twos!"` and set the tile to "22", with the "−2 twos" chip. Also, the thumb hook "When Does It Jam?" is close to the in-batch wedge-sticks thumb "When Does It Stop?". Consider "Which Number Fails?", which shares no word with the title.

No copied wording from `2026-10-30-page-digits` or `2026-11-19-pages-sevens-vs-zeros`, apart from standard phrases like "in order, starting at page one" and the shared pause line.

## Fixed
1. done: traps D card label now "a copy left for 163?".
2. done: asked "4_" tile shows a dashed empty slot (PageTile `_`), strike crosses the tile.
3. done: variant-answer new L7 "That's seven pages after one hundred eleven." with 7-pages bracket and `111 + 7 = 118`, keyed to words.json.
4. done: CELL 68, GY 140, lit font 46 / dim 32.
5. done: BW 200, BX 60+i*212; label font 44 (46 touched the border).
6. done: ChoiceRows 52, asked QCard 46.
7. done: sol2 L2/L3 reworded (no longer copy erase-zeros-and-ones).
8. done: sol1-blocks L5 reworded; the running-total equation moved up (y 620) so the 3-line caption does not cover it.
9. done: variant-answer L2 reworded ("Pages 110 to 119 cost two ones each, and 111 costs three").
10. done: asked L1 now page 22 / "-2 twos"; thumb hook now "Which Number Fails?" (poster.jpg not re-exported).
Voice check all lines match; words.json regenerated; meta.json chapters updated. name_check flags only the shared Hi-I'm-Vantee clip (not changed by this fix).

## Fixed (orchestrator)
1. done: `sol1-blocks` line 4 split into two lines (units-place sentence / "Sixty-three, seventy-four, eighty-five, ninety-six."); tts --check "all lines match", name_check ok, words.json regenerated, `Blocks` totals cues re-keyed to line 5, chapters re-copied into meta.json (3:48, 4:49, 5:09). Duration now 11354 frames (378.5 s). verify.py passes, stills have no FAILED; both captions are 2 lines.
2. done: Composition.tsx fontSize 46 (grid-cell tag) and 44 (BlockChip label) -> 48; BlockChip box widened (BW 200->208, spacing 212->214) so "100-109" fits (tight but inside).
