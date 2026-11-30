# Review: 2026-11-29-square-minus-square (independent, SKILL §8)

Verdict: **FIXES 2 MUST + 6 NICE**. No math errors.

## What I checked
- **Math.** I re-solved it blind: odd numbers (50) + multiples of 4 (25) = 75; the 25 numbers ≡ 2 (mod 4) fail. `verify.py` passes.
  Variant 1–50: 25 + 12 = 37 ✓. Every trap story is true as spoken: without b = 0 only 1 and 4 are lost (73); multiples of 4 counted
  from 0 give 26, so 50 + 26 = 76; 2 and 6 fail. 99 = 50² − 49², 100 = 26² − 24², and the "sum − difference = 2b" step is right.
  "Square − square lands on a multiple of 4, 1 more or 1 less" is exactly true.
- **Leaks.** Nothing leaks. Before the pause the grid is flat (no colours or strikes) and the choice chips carry no letters. The
  variant scene shows no grid before try2, and 37 appears only on "Thirty-seven!". 75 is spoken in sol1-skip L4, during the
  solution, so the reveal later is fine.
- **Packaging.**
  - Intro is 6.7 s. The question card and choices are up at 6.7 s.
  - Chapters run 57 / 120 / 57 / 56 / 22 / 25 / 23 s, all ≥ 10 s. The description has "(Level 5 of 5)". The pinned comment is
    present. Total 6:00.
  - Title is 59 chars, hook first, ends "| AMC 8 Number Theory", no answer.
  - Thumb "Guess the Count!" shares no key word with the title, reads at phone size and shows no answer.
  - The hook's wording is distinct in hooks.txt.
- **Near-relative** (2026-11-12-difference-of-squares). No full line is copied. One short phrase overlaps (item 8).
- **Query test.** It passes: "difference of two squares" is in description line 4, the search-words line where SKILL §7 puts it.
- **Grid cell numbers (30–34 px).** One line does ask the viewer to read cells: variant-answer L3 names 2, 6 and 50 while the grid
  rings exactly those cells, so the exception's own condition fails there (item 2). Nowhere else. Every other line that names
  numbers puts them in a big row (sol1-never L1 `2, 6, 10, 14, …?`, traps L4 `1 = 1 − 0`, `4 = 4 − 0`).

## Fix list

1. **MUST — recap L2: the caption wraps to 3 lines** (seen: "So square minus square is never / 2 more than a multiple of 4. Every /
   other whole number can be made.").
   - **narration.json:** split it into two lines, same words:
     - L2: "So square minus square is never two more than a multiple of four."
     - L3: "Every other whole number can be made."
     - The old L3 ("Pick a number and test it…") becomes L4.
   - **captions map:** add `"So square minus square is never two more than a multiple of four.": "So square minus square is never 2 more than a multiple of 4."`.
   - Mirror the split in `videos/<slug>/script.md`, then re-run tts.py for the new lines.
   - Recap is the last chapter, so no chapter timestamps change. Only the total length moves, by about 0.5 s.
   - **`Recap` in Composition.tsx:**
     - Keep `<Win from={L(1)} to={INF}>`.
     - Change the green tag's start from `w(1, 'every')` to `w(2, 'every')`.
     - Change the SignOff to `start={at(scene, 3, 0.1)}`.

2. **MUST — variant-answer L3: a spoken line asks the viewer to find grid cells.** "The rest, like two, six and fifty" names 2, 6
   and 50. On screen they appear only as 34 px cell numbers in the 1–50 grid, which is the exception's limit. Add a big row:
   - `<Parts x={100} y={470} size={64} parts={[[T`2,`, w(2,'two')], [T`6,`, w(2,'six')], [T`\dots,`, w(2,'six')+6], [T`50`, w(2,'fifty')]]} lastColor={RED} />`
   - Move the red Tag "2 more than a multiple of 4" from y=480 to y=570.
   - Move the `25 + 12 = ?` Parts from y=600 to y=690.
   - The Tag keeps its `end={L(3)}`. The new row spans about x 100–460, which clears the grid at x 1060.
   - The bottom then sits at about 770, under 860. The 37 badge at (1440, 715) is in the right half, so nothing collides.

3. **NICE — traps L8: the "6" pill reads like a sixth answer choice.** The trap chip row becomes 50 · 73 · 76 · 100 · **6**, in the
   same red pill style as the real choices. Line 8 is still the "100" trap, so:
   - Drop `'6'` from `vals`/`starts`/`xs`.
   - Set the 100 chip's `act` to `[L(6), INF]`.
   - The "card 6" content (1 × 6 / 2 × 3, odd + even) stays as it is.

4. **NICE — traps L7: the red ✗ floats far from its row.** The `2 = □² − □² ?` row ends at about x 570, but the ✗ is at left 1010,
   so it reads as a stray mark. Move the ✗ div to `left: 620, top: 470`, just after the "?".

5. **NICE — traps L3 (73 card).**
   - The card is empty under its tag for the whole line.
   - The grid's re-fill (`odd73`/`m473`, at `L(2) + 90 + k`) is still filling cells 81–99 at 90 % of the line.
   - The cause: the previous Grid ends at `L(2)` and the next starts at `L(2) + 76`, so the right half is empty for about 2.5 s,
     then fades in and is still filling at 90 % of the line.
   - Fix: start the Grid at `L(2) + 20` and the layers at `L(2) + 30 + k`, so the sweep finishes mid-line.
   - Leave the card body empty until L4's rows: adding "1"/"4" here would show numbers before they're spoken.

6. **NICE — KaTeX double gaps.** These rows are split into separate `Parts`, so each shows a visible double space at the split:
   - `99 = 50²  − 49²` (sol1-gaps L4)
   - `100 = 26²  − 24²` (sol1-skip L3)
   - `100 −  25 = 75` (sol2 L6)
   - `50 +  26 = 76` (traps L5–6)
   - `25 +  12 = ?` (variant-answer)

   Drop the `\;` padding, or set `gap={0}` on those `Parts`.

7. **NICE — captions break inside the expression.** Question L3 shows "a² –⏎b²", and variant L2 shows "a²⏎– b²". In the captions map,
   use non-breaking spaces: `a² − b²`.

8. **NICE — near-relative overlap.** In sol1-never L3, the second half ("So they're both odd, or both even") and the on-screen tag
   "an even gap" repeat the formula video's trap-three line word for word ("…two b apart, an even gap. So they're both odd or both
   even"). It's only a short math phrase, but the builder asked about copying. Two changes would avoid it:
   - Reword the spoken half to "So they match: odd with odd, or even with even."
   - Change the tag to "gap = 2b".

   Recap L1 can keep "both odd, or both even", because that is the bank's key_idea.

Not flagged:
- Jonah (hook only) is fine.
- sol2's two empty boxes come in on "look" at the end of L1 and fill on L2/L3. Acceptable.

## Fixed
1. done: recap split into L2/L3 (caption added, green tag on L2 'every', SignOff at L3); script.md regenerated by tts.py.
2. done: big "2, 6, ..., 50" row added in variant-answer, tag moved to y=570, `25 + 12 = ?` to y=690.
3. done: "6" pill removed; the 100 chip stays active to the end.
4. done: red X moved to left 620, top 470.
5. done: 73 card grid starts at L(2)+20, layers at L(2)+30+k.
6. done: `\;` padding dropped at the Parts splits (also 50 + 25 = 75 in sol1-skip).
7. done: captions use non-breaking spaces in a² − b² (narration.json).
8. done: sol1-never L3 reworded ("So they match: odd with odd, even with even."; shortened so the caption stays at 2 lines), tag now "gap = 2b".
Voice check passes; words.json regenerated; stills checked, no FAILED. Duration 360.4 s (6:00). Chapter times unchanged.
