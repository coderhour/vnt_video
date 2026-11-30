# Review: 2026-11-29-lea-shelf-books (independent, Opus)

Verdict: **FIXES: 2 MUST + 8 NICE.** The math is correct.

## What I checked (passes)
- **Math.** I re-solved it blind by brute force: 54 subsets of 8 with no two adjacent and at least one book (8 + 21 + 20 + 5). The
  variant gives 126. The 9-book walk including the empty pick gives 89. The "forgot an end gap" counts are 7, 15, 10, 1 = 33, which
  equals the 7-book count. `verify.py` passes: "answer 54 (choice C, index 2), variant 126". The Taken/Skipped table is right
  (1|1 … 21|34) and so are its rules. Every trap story is true as spoken.
- **No answer leak.** 54 first shows at sol1-total L2 (`w54` = word "fifty four"), and the C chip ✓ appears there too. No
  gap picture, table or counts show before the pause. "126", "9 gaps" and "3024" first show in variant-answer. The chime
  sits at the line end, and none of the reveal captions has a pause before the answer. The figure isn't drawn to scale, so
  there's no off-scale risk.
- **Packaging.** The intro is 6.7 s. The card and all 5 choices are up at 6.7 s. The hook makes no size claim, names no
  method and rules out no choice, and its wording is distinct in hooks.txt. The title is 54 characters, hook first, ends
  "| AMC 8 Counting" and has no answer. The thumb "Never Side by Side?" shares no key word with the title, reads at phone
  size and shows no answer. The description has the hook line, the link, the search line ending "(Level 5 of 5)" and 7
  chapters, each ≥ 10 s (shortest 21 s). `pinned_comment` is present. Duration 5:40.
- **Query test.** "counting", "books" and "neighbors" / "next to each other" all appear in the title or the first description lines.
- **Near-twin.** No dominoes, "Fibonacci", pinecone or "split on the last number". Against `2026-11-17-subsets-no-neighbors`,
  the only matching lines are the shared template lines ("Hi, I'm Vantee.", the pause prompt).
- **"Lea".** All 4 lines with the name come back as "Leah" in the transcripts, so the voice says it the same way every time.
  This is fine.

## Fix list

1. **MUST: sol1-gaps L2, the caption wraps to 3 lines** (113 chars; seen in the still at 61–70 s). Split the line in
   `narration.json` into two lines and re-voice them:
   - L2a: "Here's a picture. Line up the books that she leaves behind."
   - L2b: "There's a gap between each pair, and one at each end."

   Re-anchor the existing cues: the grey books on L2a; `bt = wf(scene, 2, 'between each pair')` and the gap pop-in on L2b.
   Every later `at(scene, n)` index in sol1-gaps moves up by 1.
2. **MUST: sol1-sizes L4, "over six" has no "where from".** Solution 1 explains "÷ 2" for pairs and the variant explains
   "24 orders", but the 3-book row divides by 6 with no reason given. Split L4 into two lines:
   - L4a: "Three books: five stay, six gaps. Six times five times four."
   - L4b: "Each group of three came up in six orders, so divide by six. Twenty ways."

   On screen: `6 × 5 × 4` builds on L4a. On L4b add `÷ 6` on "divide by six", then `= 20`, and show a small grey note
   "3 × 2 × 1 = 6 orders" on "six orders" (at x 960, y 500, 52 px). The ways cell gets 20 on "twenty ways". Every
   later line index in sol1-sizes moves up by 1.
3. **NICE: traps L6 (E 89), the number has no visible source.** The dashed "book 9" cells stay empty, so a kid can't see
   where 89 comes from. Keep L6 as it is and add L7: "Book nine: thirty-four and fifty-five. Together, eighty-nine."
   Fill the two dashed cells with `34` (Taken = old Skipped) and `55` (Skipped = 21 + 34) on their words, then move
   the big red `89` reveal to "eighty-nine" on L7. This only explains a trap after the answer, so nothing leaks. (The build brief said to leave out a 34 + 55 row because
   nobody said it. This fix adds the spoken line, so shown still equals said.)
4. **NICE: sol1-total, a doubled "=".** Row 1 ends "8 + 21 + 20 + 5 =" and row 2 starts "= 54", so it reads "… = = 54".
   Change line 555 to `<Eq x={960} y={370} start={w54} tex={T`54`} …/>`, or better, put it on row 1 the way sol2-table does:
   `parts={[[T`8`, e8], [T`+ 21`, e21], [T`+ 20`, e20], [T`+ 5 =`, e5], [T`54`, w54]]} lastColor={OK}` and drop the
   second `Eq`.
5. **NICE: KaTeX spacing in `EqSplit` parts.** A part that starts with an operator is set as a unary sign, so the rows
   read "8 +21 +20 +5", "7 ×6 ÷2", "6 ×5 ×4 ÷6", "9 ×8 ×7 ×6" and "7 +15 +10 +1" (sol1-sizes, sol1-total, traps A,
   variant-answer). Prefix each such part with an empty group: T`{}+ 21`, T`{}\times 6`, T`{}\div 2`, and so on.
6. **NICE: the question card's font weight flickers.** `QCard` uses `fontWeight: 700`, but the shared `Mark` renders
   unlit spans at 600. On question L1–L3 the card shows mixed weights: "Eight books" is lighter than "stand on a shelf".
   Set `QCard` to `fontWeight: 600` (local change; leave `lib/ui.tsx` alone).
7. **NICE: asked L2 uses UK spelling.** The label "books 3 and 4: neighbours" (Composition.tsx line 415) should be
   "neighbors", to match the US spelling in the title. Do the same in the Thumb comment at line 809 for consistency.
8. **NICE: sol1-sizes L1 caption.** It reads "One book: 7 stay behind…" while every other row's caption uses a digit
   ("2 books", "3 books"). Add a `captions` override: "1 book: 7 stay behind, making 8 gaps. 8 ways."
9. **NICE: after fixes 1–3, refresh the timing.** Run tts for the new lines (`--check`), then regenerate the chapter
   times in `meta.json` `description`: Solution 2, Common traps, Your turn, Twelve books and Recap all shift by the
   added seconds. Update `script.md` too. The added time is about 10–15 s, so the video stays well under 7:00.
10. **NICE: variant-answer L4, the 126 badge goes below the stage line.** `Badge` is 240 px tall and centred on `y`, so
   `<Badge x={1400} y={800}>` (line 767) spans y 680–920, which is 60 px past y ≈ 860. Move the Badge and the Confetti
   (line 766) to `y={700}`, and the "ways" label with them.

## Fixed
1. done: sol1-gaps L2 split into two lines (re-voiced), cues re-anchored.
2. done: sol1-sizes L4 split; "÷ 6" on "divide by six", "3 × 2 × 1 = 6 orders" note on "six orders" (at x 1250 so it clears the table), 20 on "twenty ways".
3. done: traps L7 added; dashed cells filled 34 / 55 on their words (Taken / Skipped labels added), big 89 moved to "eighty-nine" on L7.
4. done: sol1-total is one row ending "= 54", second Eq dropped.
5. done: `{}` prefix on every operator-led EqSplit part.
6. done: QCard and VCard fontWeight 600.
7. done: "neighbors" (asked label and Thumb comment).
8. done: caption override "1 book: 7 stay behind, making 8 gaps. 8 ways."
9. done: tts --check (only Lea -> Leah, accepted), name_check ok, words.json regenerated, meta.json chapters refreshed (script.md regenerated by tts.py). Duration 5:50.
10. done: variant-answer Badge/Confetti at y 740 (y 700 hit the shelf arrows), "ways" label moved beside it.
