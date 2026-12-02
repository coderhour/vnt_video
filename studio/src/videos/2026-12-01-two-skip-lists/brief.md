# Build brief: 2026-12-01-two-skip-lists

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-051` (difficulty 5, concept inclusion_exclusion).
Answer **126** (second choice, index 1). Variant (2, 7, 12, …, 297 by 5 and 3, 7, 11, …, 199 by 4) answer **90**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No bank figure.** Visuals: two number "tracks" (the lists as rows of chips), a Venn diagram, and equation rows.
Nothing is a length, so there is no to-scale risk, with ONE rule: the Venn circles (sol1-venn) are drawn the SAME size
(not proportional to 100 / 76 / 25), and the overlap lens is drawn medium, not tiny or huge.

Bank prompt (verbatim on the question card): "List A is \(5, 11, 17, \ldots, 599\), going up by \(6\). List B is
\(3, 11, 19, \ldots, 603\), going up by \(8\). How many numbers are on exactly one of the two lists?"
Choices (in this order): 100, 126, 150, 151, 176.

Hook pattern: **real-world setup** (one story line, then the question): "Ines skip counts two long lists. How many numbers
land on exactly one?" No size claim, no method, rules out no choice. Ines is NOT in the bank prompt: she appears only in the
intro (a small name tag "Ines" over the two tracks, or a chalkboard header "Ines's lists"); from the question scene on, the
lists are "List A" / "List B" as in the prompt.

## LETTER COLLISION
The lists are called A and B, and choices are normally lettered A–E. The narration never says "choice A/B…".
- Choice row: five value chips **without letters** (no A–E labels anywhere). The reveal highlights the **126** chip by value.
- "List A" is always teal `#0cc281`, "List B" always purple `#7b61ff` (tracks, Venn circles, labels).

## TTS notes
- "List A is…", "on list A or on list B", "list A hits…": if `--check` hears the article "a" (e.g. "list a is five"),
  reword minimally ("list A, the first list,") or use "the A list", and report the change. No line starts with a bare letter.
- "skip counts" (intro): no hyphen on purpose.

## Global rules
- Before the reveal (sol1-venn L5) never show 126, a ✓ on any chip, "75 + 51 =" with a result, or "176 − 50".
- Before try1 ends, never show 24, 25, 35 (as shared), 100/76 as list sizes, a Venn diagram, "×2", or any shared-number list
  other than the 11 that both prompt sequences already show. The intro/question tracks show only the prompt's terms
  (5, 11, 17, …, 599 and 3, 11, 19, …, 603); 11 may sit in both rows but is NOT highlighted before the asked scene.
- Never show the variant's answer 90, its sizes 60 / 50, the step 20 or the 10 shared numbers before variant-answer.
  The variant and try2 cards show only the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One equation per row, never chained
  (`75 + 51 = 126` is one row; don't append "= …" to another equation). Use `\dfrac` if a fraction ever appears (none should).
- Use "+", "−", "×", "=". No "mod", "≡", "lcm", "∩", "∪" symbols on screen (say-and-show "smallest multiple of both").
- Answer reveals (sol1-venn L5, variant-answer L6): chime at the END of the line; each answer line is its own caption.
- Trap cards use error red `#ef4343`; correct counts use success `#21c45d`.

## Shared visual: the two tracks
Two horizontal rows of number chips (~110 px wide, 72 px tall, 12 px gap), teal row "List A" at y ≈ 360, purple row
"List B" at y ≈ 520, labels at x ≈ 120. Each row shows its first terms, an ellipsis chip "…", and its last term.
Shared numbers, when the script reaches them, are joined by a vertical gold/amber connector between the two rows.
Rows may be laid out so equal values line up in columns (value-aligned positions) in sol1-shared: x = 200 + (value − 3) × 34
for values 3…35 (3 → 200, 35 → 1288), last term chips at the far right after an ellipsis.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the two tracks already on screen (5, 11, 17, …, 599 and 3, 11, 19, …, 603), with a small "Ines" name tag /
chalkboard header. A "Exactly one?" pill fades in on "exactly one". Numbers on screen: just the prompt terms (the line says
none; the tracks are the figure). No choices yet.

### question, 4 lines
Tracks slide up and shrink (scale 0.7, y ≈ 150 / 240); the full prompt card appears under them on L1 ("Hi, I'm Vantee.") so
the full question and the choice row are on screen by ~8 s (choice chips can fade in on L1 too and light up on L4).
- L2: highlight the List A sentence in the prompt + the teal track. Numbers: 5, 11, 17, 599, 6.
- L3: highlight the List B sentence + the purple track. Numbers: 3, 11, 19, 603, 8.
- L4: highlight "exactly one"; choice chips light up one per value as spoken: 100, 126, 150, 151, 176 (no letters).

### asked, 2 lines
Right panel "What counts?":
- L1: two small labelled dots: "only A ✓", "only B ✓", "on both ✗" (text, no numbers).
- L2: the 11 chip in both tracks glows, a connector joins them, and an "11: on both, doesn't count" tag with a red ✗.
  Numbers: 11.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice chips still visible, calm.

### sol1-sizes (chapter "Solution 1: find the shared numbers"), 4 lines
- L1: header "How long is each list?". No numbers.
- L2: teal row `599 − 5 = 594`, then `594 = 99 × 6` ("99 steps of 6"). Numbers: 5, 599, 594, 99, 6.
- L3: a mini fence picture: 4 posts with 3 gaps (labelled "steps" / "numbers", unnumbered), then row `99 + 1 = 100 numbers`.
  Numbers: 99, 100, 5 (point at the start chip 5).
- L4: purple rows `603 − 3 = 600`, `600 = 75 × 8`, `75 + 1 = 76 numbers`. Numbers: 3, 603, 600, 75, 8, 76.
(Put the two results 100 / 76 as badges next to the track labels; they stay for the rest of Solution 1.)

### sol1-shared, 5 lines
Value-aligned tracks (see Shared visual).
- L1: 11 chips glow + connector. "Next shared?" tag. Numbers: 11.
- L2: teal chips 17, 23, 29, 35 step in one by one on the A row; then purple 19, 27, 35 on the B row. Numbers: 11, 17, 23, 29, 35, 19, 27.
- L3: 35 connector (gold), a bracket from 11 to 35 labelled `35 − 11 = 24`; then the row
  "24 = smallest multiple of both 6 and 8" (no other numbers). Numbers: 35, 24, 11, 6, 8.
- L4: a gold "shared" track appears under the two: 11, 35, 59, …, 587, then a struck-grey 611 chip with tag "too big"
  (past 599 and 603). Show 11, 35, …, 587 (59 is not said, so no 59 chip). Numbers: 24, 587, 611.
- L5: rows `587 − 11 = 576`, `576 = 24 × 24`, `24 + 1 = 25 shared numbers`. Numbers: 11, 587, 576, 24, 25.

### sol1-venn, 5 lines
Two EQUAL circles (r ≈ 230 px), centers (760, 520) and (1160, 520), teal "List A" and purple "List B".
- L1: circles draw in; "25" lands in the lens (gold). Numbers: 25.
- L2: "100" badge on the A label; row `100 − 25 = 75`; "75" drops into the A-only part. Numbers: 100, 25, 75.
- L3: "76" badge on B; row `76 − 25 = 51`; "51" into the B-only part. Numbers: 76, 25, 51.
- L4: the two outer parts pulse; row `75 + 51 = ?`. The lens dims (it doesn't count). Numbers: 75, 51.
- L5: `?` becomes 126 (green), and the 126 chip in the choice row turns green with a ✓ (strong motion beat). Chime at end.

### sol2 (chapter "Solution 2: add, then take away twice"), 5 lines
- L1: row `100 + 76 = 176`. Numbers: 100, 76, 176.
- L2: Venn mini: the lens gets a "×2" tally (two gold tick marks: "in A", "in B"). No new numbers (the "×2" is shown; "twice" is said).
- L3: row `25 × 2 = 50`; the lens ticks vanish one, then two. Numbers: 25, 2, 50.
- L4: row `176 − 50 = 126` (green). Numbers: 176, 50, 126.
- L5: "When to use it" pill: "You know both list sizes and the overlap". No numbers.

### traps (chapter "Common traps"), 8 lines
One red trap card per wrong choice, headed by its value; the voiced card full opacity, others dimmed.
- L1–L2 (176): row `100 + 76 = 176`; L2: the 11 chip with "counted 2 times" tag, a red "should be 0 times". Numbers L1: 176. L2: 11.
- L3–L4 (151): row `176 − 25 = 151`; L4: the Venn with all three parts shaded ("at least one list") and the 11 in the lens
  with a red ✗ "on both". Numbers L3: 151, 176, 25. L4: 11.
- L5–L7 (150): L5 row `6 × 8 = 48` (a wrong step for shared numbers, the trap guess). Numbers: 150, 6, 8, 48.
  L6: rows `13 shared numbers` (trap tag), `2 × 13 = 26`, `176 − 26 = 150`. Numbers: 13, 26, 150.
  L7: the shared track 11, 35 with 35 glowing green ("on both!") and a red jump arc from 11 labelled "+48" leaping over 35 to an unlabelled spot;
  then "step 24, not 48". Strike the trap rows `2 × 13 = 26` / `176 − 26 = 150` only as a group with a "wrong count" tag
  (the arithmetic itself is true; the strike marks the method). Numbers: 35, 24, 48.
- L8 (100): only the teal circle shaded with "100"; then the 3 chip on the B track glows ("only on B, counts too").
  Numbers: 100, 3.
(Checked in verify.py: step 48 gives 13 shared numbers from 11 to 587, 35 is shared but skipped, 3 is only on B.)

### variant (chapter "Your turn: steps of 5 and 4"), 3 lines
Two new tracks: teal 2, 7, 12, …, 297 (L1, numbers 2, 7, 12, 297, 5), purple 3, 7, 11, …, 199 (L2, numbers 3, 7, 11, 199, 4).
L3: "Exactly one list?" pill. No choices, no hints, don't highlight 7.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Steps of 5 and 4: the answer"), 6 lines
- L1: rows `297 − 2 = 295`, `295 = 59 × 5`, `60 numbers`. Numbers: 2, 297, 295, 59, 5, 60.
- L2: rows `199 − 3 = 196`, `196 = 49 × 4`, `50 numbers`. Numbers: 3, 199, 196, 49, 4, 50.
- L3: 7 connector glows in both tracks; row "20 = smallest multiple of both 5 and 4". Numbers: 7, 20, 5, 4.
- L4: shared track 7, 27, …, 187; rows `9 steps`, `10 shared numbers`. Numbers: 7, 27, 187, 9, 10.
- L5: row `60 + 50 − 2 × 10 = ?`. Numbers: 60, 50, 10 (2 shown for "twice").
- L6: `?` → 90 and a green "90 numbers" badge. Chime at line end.

### recap (chapter "Recap"), 3 lines
- L1: card "Exactly one list: add both sizes, take the shared numbers away TWICE." (text, a tiny Venn icon). No numbers.
- L2: card "Shared numbers: spot one, then step by the smallest multiple of both steps." No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Skip count two ways tonight. See you soon!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Shared or Solo?"**. Figure: the two tracks big (teal 5, 11, 17, … / purple
3, 11, 19, …) with the 11 chips joined by a gold connector and a "?" on a later column. Never 126, no choice row, no Venn counts.

## Title + thumb pairs (picked #1)
1. `Count by 6s and 8s: On Exactly One List? | AMC 8 Counting` (57) + "Shared or Solo?"
2. `Skip by 6, Skip by 8: Only on One List? | AMC 8 Counting` (56) + "Which Ones Overlap?"
3. `5 to 599 by 6s, 3 to 603 by 8s: Exactly One? | AMC 8 Counting` (61, too long) + "Shared or Solo?"
4. `Two Number Lists Overlap: Count the Loners | AMC 8 Counting` (59) + "Only on One?"
5. `Two Lists, Some Shared: How Many on Just One? | AMC 8 Counting` (62, too long) + "6s Meet 8s?"
#1 beat #2: "Count by 6s and 8s" names the problem's numbers in words a kid recognises and "Exactly One" is the phrase parents
search; #2's "Skip by" reads less clearly. Query test: "AMC 8 counting overlapping lists", "numbers on exactly one of two
lists", "AMC 8 inclusion exclusion arithmetic sequence": title + description lines 1–3 cover them.
