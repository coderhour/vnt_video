# Build brief: 2026-11-29-lea-shelf-books

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-693` (difficulty 5). Answer **54** (third
choice, C, index 2). Variant (12 books, exactly 4 taken, no two side by side) answer **126**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, with a few `captions` overrides (lines where a lone "one" must be a digit).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

**Near-twin:** `2026-11-17-subsets-no-neighbors` is the same idea (no-neighbor subsets of 1–10, empty set counted, answer
144; it used "start small / split on the last number" and "dominoes"). This video deliberately uses other routes and
visuals: **gaps between the books left behind** (Solution 1) and a **two-column Taken / Skipped walk** (Solution 2). Do NOT
reuse its dominoes, its "split on the last number" wording, the word "Fibonacci", or its pinecone.

Bank prompt (verbatim on the question card): "Eight books stand on a shelf. Lea takes at least one book, and she never
takes two books that stand next to each other. How many ways can she choose her books?"
Choices (in this order, lettered A–E): 33, 34, 54, 55, 89.

Hook pattern: **person + question** ("Lea can take books from this shelf, but never two side by side. How many ways?").
Not trap-first: the bank's tempting trap (55) is the choice right next to the answer. The hook makes no size claim, names no
method and rules out no choice.

## TTS notes
- "Lea" (6 lines) must sound the same in every take (LEE-uh). If `--check` or a listen shows it drifting (LAY-uh / LEE),
  add it to `tts.py` `PRONOUNCE` and re-roll those lines.
- "Taken" / "Skipped" are column names, said as plain words; no capital-letter emphasis intended.

## Global rules
- **Full question card AND the 5-choice row on screen by ~8 s**: both appear together at the start of `question` L1
  ("Hi, I'm Vantee."), not one chip per spoken value. L4 only highlights each chip as it is read.
- Never show 54, a ✓ on the 54 chip, the sizes row "8 + 21 + 20 + 5", or "55 − 1" before sol1-total L2. Before the pause
  (intro → try1) show no gaps, no Taken/Skipped table, no counts 8 / 21 / 20 / 5, no "empty" pick.
- Never show the variant's answer 126, "C(9,4)", "9 gaps" or 3024 before variant-answer. The variant and try2 cards show
  only the variant question (12 books, take exactly 4), no choices.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` for "over two / over six".
- No "C(n,k)", no binomial symbol, no "Fibonacci", no "!" factorial. Write "×", "÷", "+", "=" and words.
- Answer reveals (sol1-total L2, sol2-table L5, variant-answer L4): chime at the END of the line; the answer number is its
  own line, so its big badge appears on that line only.
- Trap cards use error red `#ef4343`; correct counts success `#21c45d`. "Taken" = primary `#0cc281`, "Skipped" = grey
  `#9aa3ad`, gaps = secondary `#7b61ff`.
- Not a geometry figure: nothing is drawn to scale and no length acts as a ruler, so there's no off-scale concern. Books
  are equal-width, so no book "looks" special. Don't pre-highlight any book pattern (e.g. alternate books) before the pause.

## Shared visual: the shelf
A wooden shelf plank (warm brown, ~1500 px wide, y ≈ 620) with 8 upright books, equal width ~150 px, height ~300 px,
gap 20 px, in varied pastel spines (no red/green so taken/skipped colours read). Each spine carries its number 1–8 at
48 px. A **taken** book lifts 60 px up and gets a primary-green outline; a **skipped** book stays, slightly dimmed.
Lea: a small friendly silhouette/hand icon is optional; no face needed.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the shelf, big, center stage. On "never two side by side" two neighbouring books (4 and 5) lift together and get
a red ✕ between them, then drop back (the rule, not a hint at the count). "How many ways?" pill fades in at the end.
Numbers on screen: none besides the spine labels 1–8.

### question, 4 lines
Shelf shrinks to the top (scale 0.55, y ≈ 200). On L1 the full prompt card appears under it AND the choice row
A 33 · B 34 · C 54 · D 55 · E 89 (all at once, by ~8 s).
- L2: highlight "Eight books" and "at least one book" in the prompt. Numbers: 8.
- L3: highlight "never takes two books that stand next to each other" and "How many ways".
- L4: each chip pulses as it's read: 33, 34, 54, 55, 89.

### asked, 2 lines
Right panel "What we know".
- L1: row "Only WHICH books matter, not the order". Lift books 2 and 6 (no note, no extra numbers).
- L2: lift 1 and 3 → green ✓ "fine"; lift 3 and 4 → red ✕ "neighbours". Then a row "taking nothing: doesn't count" with an
  empty shelf thumbnail struck. Numbers: 1, 3, 4.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row still visible, calm.

### sol1-gaps (chapter "Solution 1: one book per gap"), 4 lines
- L1: header "Sort by how many books she takes". No numbers.
- L2: switch to the "gap picture": a row of grey books **left behind** (show 5 grey books as the example, unnumbered) with
  purple gap markers (small upward carets / slots) between each pair and at both ends, popping in left to right.
  No count label yet (the line says no number).
- L3: three green "taken" books drop into three different gaps (one per gap), and a small "never touching" tag. No numbers.
- L4: the green books slide back into line, showing they form a valid shelf of 8 (now number spines 1–8 to show it's the
  real shelf); a pill "count gap choices". Numbers: none new (spines are labels).

### sol1-sizes, 6 lines
Left: a size table that fills one row per line: `books taken | stay behind | gaps | ways`. Right: the gap picture for the
current size (grey books + purple gaps, the taken books dropping in for one example).
- L1: row `1 | 7 | 8 | 8`. Picture: 7 grey books, 8 gaps, one green book hops gap to gap (step, don't tween through
  invalid states) with a ×8 counter. Numbers: 7, 8.
- L2: row `2 | 6 | 7 | ?`; picture 6 grey books, 5 inner gaps flash, then 2 end gaps flash: `5 + 2 = 7`. Numbers: 6, 5, 2, 7.
- L3: `7 × 6 ÷ 2 = 21`; build `7 × 6` first, then "÷ 2 (each pair twice)", then `= 21`; row's ways cell → 21.
  Numbers: 7, 6, 2, 21.
- L4: row `3 | 5 | 6 | 20` with `6 × 5 × 4 ÷ 6 = 20`. Numbers: 5, 6, 4, 20.
- L5: row `4 | 4 | 5 | 5`; picture 4 grey books, 5 gaps, all filled but one (the empty gap highlighted: "skip one gap").
  Numbers: 4, 5.
- L6: row `5 | 3 | 4 | –`; picture 3 grey books, 4 gaps, 5 green books with one left over, red tag "won't fit". Table ends.
  Numbers: 5, 3, 4.

### sol1-total, 2 lines
- L1: the ways column glows; row `8 + 21 + 20 + 5 =` builds term by term. Numbers: 8, 21, 20, 5.
- L2: `= 54` lands, big green badge "54", the 54 chip (C) turns green with ✓ (strong motion beat). Chime at line end.
  Numbers: 54.

### sol2-rules (chapter "Solution 2: walk along the shelf"), 6 lines
Shelf at the top (scale 0.6); a pointer/arrow walks along it. Below: a two-column table "Taken" (green) / "Skipped" (grey),
one row per book.
- L1: pointer appears at the left end; empty table with the two column headers. No numbers.
- L2: column headers get their meaning: "Taken: picks that take this book" / "Skipped: picks that leave it". No numbers.
- L3: small note "taking nothing counts (for now)". No numbers.
- L4: row "book 1: 1 | 1". Numbers: 1.
- L5: arrow rule: Skipped cell of the previous row → Taken cell of the next row, label "new Taken = old Skipped".
- L6: second arrow: both previous cells → new Skipped, label "new Skipped = old Taken + old Skipped".

### sol2-table, 6 lines
Rows fill as spoken (pointer advances one book per row; each new cell animates in from its source cells):
- L1: rows book 2 `1 | 2`, book 3 `2 | 3`, book 4 `3 | 5`. Numbers: 2, 1, 3, 4, 5.
- L2: rows book 5 `5 | 8`, book 6 `8 | 13`, book 7 `13 | 21`. Numbers: 5, 8, 6, 13, 7, 21.
- L3: row book 8 `21 | 34`, then `21 + 34 = 55`. Numbers: 8, 21, 34, 55.
- L4: an empty-shelf thumbnail labelled "no books" is pulled out; `55 − 1 =`. Numbers: 55, 1.
- L5: `= 54`, green badge "54 again" (motion beat, chime at line end). Numbers: 54.
- L6: "When to use it" pill: "long shelf, counting each size gets slow". No numbers.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by its letter + value; voiced card full opacity, others dimmed.
- L1 (D 55): card "55 counts taking nothing"; empty-shelf thumbnail with red ✕ and "at least one book". Numbers: 55
- L2–L3 (B 34): mini Taken/Skipped table, last row `21 | 34`; only the 34 cell is circled → `34`. L3: the 21 cell lights
  red "missed: 21 picks that take book 8", and a tag "still counts taking nothing". Numbers L2: 34, 8. L3: 21, 8.
- L4–L5 (A 33): gap picture with one end gap greyed out ("forgot it"); a row `7 + 15 + 10 + 1 = 33`. L5: a 7-book shelf
  thumbnail, tag "one book short". Numbers L4: 33, 7, 15, 10, 1. L5: 7.
- L6 (E 89): mini table extended by a dashed row "book 9", total `89`, red tag "no book 9; empty pick kept".
  Numbers: 89, 9. 34 + 55 isn't spoken, so show only a dashed "book 9" row and the total 89, no `34 + 55` row.

### variant (chapter "Your turn: twelve books"), 2 lines
A 12-book shelf (narrower books, spines 1–12), "take exactly 4, never side by side". L1: highlight "12" and "exactly 4";
L2: "How many ways?". Numbers: 12, 4. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Twelve books: the answer"), 4 lines
- L1: 8 grey books with purple gaps: `12 − 4 = 8 stay`, `7 + 2 = 9 gaps`. Numbers: 4, 8, 9, 7, 2.
- L2: `9 × 8 × 7 × 6 = 3024`. Numbers: 4, 9, 8, 7, 6, 3024.
- L3: `4 × 3 × 2 × 1 = 24`, then `3024 ÷ 24 =`. Numbers: 4, 3, 2, 1, 24.
- L4: `= 126`, green "126 ways" badge (chime at line end). Numbers: 126.

### recap (chapter "Recap"), 3 lines
- L1: card "Give each taken book its own gap among the books left behind, ends included." with a tiny gap picture. No numbers.
- L2: card "Count the gaps for each size → choose → add. Does taking nothing count?" No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy reading!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Never Side by Side?"**. Figure: the 8-book shelf big, books 4 and 5 lifted
together with a red ✕ between them (the rule). Never 54, no gaps picture, no choice row, no table.

## Titles (5 title + thumb-hook pairs)
1. `8 Books, No Neighbors: How Many Ways? | AMC 8 Counting` (54) + "Never Side by Side?" **← picked**
2. `8 Books, No Two Side by Side: How Many Ways? | AMC 8 Counting` (61, over 60) + "Skip a Neighbor?"
3. `Lea's Bookshelf Rule: How Many Ways to Choose? | AMC 8 Counting` (63) + "No Neighbors?"
4. `Pick Books, Never Neighbors: How Many Ways? | AMC 8 Counting` (60) + "8 on a Shelf?"
5. `Lea Skips Neighbors on an 8-Book Shelf | AMC 8 Counting` (55) + "How Many Picks?"
Picked 1 over 4: it leads with the problem's number ("8 Books"), fits 60, and the thumb hook restates the rule in other words.
Query test: "AMC 8 counting problem", "no two adjacent books", "choose books no two next to each other": counting, books,
neighbors/next to each other appear in the title or the first description lines.

## Sign-off (exact)
"Pull a few books off your own shelf, and picture the gaps. Happy reading!" → SignOff `text="Happy reading!"`.
