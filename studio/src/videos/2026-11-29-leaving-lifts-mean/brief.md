# Build brief: 2026-11-29-leaving-lifts-mean

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-665` (difficulty 5). Answer **7** (choice B,
index 1). Variant (mean 25, add 49 → mean up 3; remove one number → mean up 2) answer **13**.
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus `captions` overrides (1/13, 20n + 50 = 22n + 22, "by 1"). Line numbers
below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No bank figure.** This is a mean/totals video: visuals are a hidden-list card row, equation rows, and (Solution 2) a
bar "leveling" chart. Nothing is a geometric figure, so the only off-scale concern is the card COUNT (see Global rules).

Bank prompt (verbatim on the question card): "A list of numbers has mean \(20\). If \(50\) is added to the list, the mean
goes up by \(2\). If instead one number \(x\) is removed from the original list, the mean goes up by \(1\). What is \(x\)?"
Choices (in this order, lettered A–E): 6, 7, 14, 19, 21. No letter collision (the unknown is x), so "Choice B" is fine.

Hook pattern: **surprise / guess-first** ("Pull one number out, and this list's average goes up. Which number left?").
No size claim, no choice ruled out, no method named. Not trap-first: trap 6 sits right next to the answer 7.

## Global rules
- **Full question card AND the A–E choice row on screen by ~8 s** (by question L2 at the latest; the intro is ~5 s). The
  choice row is static from then; on question L5 each chip pulses as its value is said.
- **Never show the list's size.** Before sol1-count L7 no row of cards may have 14 (or 13, 6, 7, 19, 21) cards. The hidden
  list is always drawn as **4 cards, "…", 1 card** (5 visible cards; checked in verify.py). Cards show "?".
- Never show 7, a ✓ on choice B, 273, "x = 7" or "−13" before sol1-remove L5. Never show 14 / 280 before sol1-count L7 / L8.
- Never show the variant's answer 13, its "7 old numbers", "12 extra" before variant-answer. The variant and try2 cards show
  only the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880. Use `\dfrac` for fractions (only 1/13 in traps L3).
- "x" is styled italic in secondary `#7b61ff` everywhere; "n" italic in primary `#0cc281`.
- Answer reveals (sol1-remove L5, variant-answer L5): chime at the END of the line; the answer is its own line.
- Trap cards use error red `#ef4343`; correct answer success `#21c45d`.

## Shared visual: the hidden list
A row of number cards (each ~110×140, rounded, light grey, "?" in dark text): 4 cards, a "…" gap, 1 card. A badge to the
right: "mean = 20". Reused small (scale ~0.6, top of stage, y ≈ 130) in the solution scenes.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the hidden list big, center, with "mean = 20" badge. On "Pull one number out" one card (the 2nd) lifts out and
floats away; the badge gets an up-arrow "↑" (no number). On "Which number left?" the empty slot shows a purple "x ?".
Numbers on screen: 20 only (the badge). No choices yet.

### question, 5 lines
Hidden list slides up to y ≈ 150 (scale 0.6); the full prompt card + the choice row appear on L1 ("Hi, I'm Vantee.").
- L2: highlight "mean 20". Numbers: 20 (8 is in "AMC 8" text; fine).
- L3: highlight "If 50 is added … goes up by 2". Numbers: 50, 2.
- L4: highlight "one number x is removed … goes up by 1". Numbers: 1.
- L5: highlight "What is x?"; chips pulse 6, 7, 14, 19, 21 in turn.

### asked, 2 lines
Right panel "What we know".
- L1: row `total = mean × how many` (text formula; no numbers).
- L2: row "how many? unknown" with a "?" over the hidden list's "…", and row "Goal: x" (purple). No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice row still visible, calm.

### sol1-count (chapter "Solution 1: turn means into totals"), 8 lines
Hidden list small at top. Equation rows stack in the center column.
- L1: label the list "n numbers" (under the row, in green italic n); row `total = 20 × n`. Numbers: 20.
- L2: a "50" card slides onto the end of the list; label becomes "n + 1 numbers", badge "mean = 22". Numbers: 50, 1, 22.
- L3: row `new total = 22 × (n + 1)`. Numbers: 22, 1.
- L4: row `new total = 20n + 50`. Numbers: 20, 50.
- L5: row `20n + 50 = 22n + 22` (built from the two rows above; terms travel). Numbers: 20, 50, 22.
- L6: `20n` and `22` fly out of both sides (fade with "− 20n", "− 22" tags), leaving `28 = 2n`. Numbers: 20, 22, 28, 2.
- L7: `n = 14`; the "n numbers" label becomes "14 numbers" (green). Numbers: 14. (Still draw the list as 4 + … + 1 cards.)
- L8: row `total = 20 × 14 = 280`. Numbers: 20, 14, 280.

### sol1-remove, 6 lines
- L1: the "50" card leaves; one "?" card (purple, labelled x) lifts out; label "13 numbers left". Numbers: 13.
- L2: badge "mean = 20 + 1 = 21"; row `13 × 21 = 273`. Numbers: 20, 1, 21, 13, 273.
- L3: two total bars or a row `280 → 273` with a down arrow. Numbers: 280, 273.
- L4: row `x = 280 − 273`. Numbers: 280, 273 (already shown).
- L5: `= 7` appears, big; choice B chip turns green with ✓ (strong motion beat; chime at line end). Numbers: 7.
- L6: small number line with 20 marked "mean" and 7 to its left (below the mean) → "removing it lifts the average ✓".
  Numbers: 7, 20.

### sol2 (chapter "Solution 2: share out the extra"), 8 lines
A bar chart: equal-height green bars at level 20 (a dashed "20" level line). After the pause it's fine to draw all **14**
bars, but only from L4 on; for L1–L3 use the 4 + … + 1 shape (the count is the point of L4).
- L1: bars at the same height; label "leveling: everyone gets the same". No numbers.
- L2: a tall purple bar "50" joins at the right; then the level line rises to "22" and all bars grow to it. Numbers: 50, 20, 22.
- L3: the 50 bar is cut at 22 (it keeps 22); the cut-off part splits into small "+2" blocks that hop onto the old bars.
  Numbers: 50, 22, 2.
- L4: row `50 − 22 = 28`, `28 ÷ 2 = 14 old numbers`; the bars now redraw as 14 bars, each topped by a "+2" block.
  Numbers: 50, 22, 28, 2, 14.
- L5: reset: 14 bars at 20, no 50. One bar (purple, x, SHORTER than 20, height ~7/20 of the others is fine now) is pulled
  out; the 13 remaining bars each grow by a "+1" block to a "21" line. Numbers: 13, 1, 20, 21.
- L6: the 13 "+1" blocks slide down and stack into the gap between x's bar and the 20 line: exactly filling it
  (gap = 13). Row "13 extra → x is 13 below the mean". Numbers: 13.
- L7: row `20 − 13 = 7` with a green "same answer!" tag. Numbers: 20, 13, 7.
- L8: "When to use it" pill: "One number joins or leaves: look at its gap from the mean". No numbers.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by its value; voiced card full opacity, others dimmed.
- L1 (21): row `20 + 1 = 21` labelled "the new mean, not x". Numbers: 21 (20, 1 OK as the row).
- L2 (19): row `20 − 1 = 19` labelled "x one below the mean?". Numbers: 19, 1, 20.
- L3: a mean meter at 20 nudges up by a tiny `+\dfrac{1}{13}` (not `+1`, shown as a ghost tick at 21); strike the 19
  card. Numbers: 19, 1/13, 1. (No total row here: it would add unsaid numbers.)
- L4 (14): row "14 = how many numbers" with a green "good step!" tag, then "≠ x". Numbers: 14.
- L5 (6): row `20 − 14 = 6` with 14 bars each getting "+1". Numbers: 6, 14, 20.
- L6: x's bar leaves → only 13 bars get "+1"; strike `20 − 14 = 6` (a trap product, so the strike is right). Numbers: 13, 1.
(Each trap story is checked in verify.py: removing 19 lifts the mean by exactly 1/13; removing 6 doesn't give 21.)

### variant (chapter "Your turn: a new list"), 2 lines
Variant card with a fresh hidden list (same 4 + … + 1 shape, blue-ish tint), badge "mean = 25".
- L1: "+ 49 → mean ↑ 3". Numbers: 25, 49, 3.
- L2: "remove one → mean ↑ 2", "Which number left?". Numbers: 2.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "New list: the answer"), 6 lines
- L1: rows `25 + 3 = 28` (new mean) shown as "49 keeps 28", then `49 − 28 = 21` "to share". Numbers: 49, 28, 21.
- L2: rows `21 ÷ 3 = 7 old numbers`, `7 × 25 = 175`. Numbers: 3, 7, 25, 175.
- L3: rows `6 left, each + 2`, `6 × 2 = 12 extra`. Numbers: 6, 2, 12.
- L4: row `25 − 12 = ?` (the "?" box). Numbers: 12, 25.
- L5: "?" → `13`, green badge (chime at line end). Numbers: 13.
- L6: rows `6 × 27 = 162`, `175 − 162 = 13 ✓`. Numbers: 6, 27, 162, 175, 13.

### recap (chapter "Recap"), 3 lines
- L1: card "Turn every mean into a total: total = mean × count". No numbers.
- L2: card "Find the count first → the change in the total is the number that joined or left". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy averaging!" />`.
  Spoken sign-off (exact): "Next time a mean changes, count who gets a share. Happy averaging!"

## Title + thumb options (5 pairs)
1. "Add 50, Mean Up 2: Which Number Left? | AMC 8 Mean Problem" (58) + thumb "Removed… Yet Higher?" ← **picked**
2. "Remove One Number, the Mean Goes Up? | AMC 8 Mean Problem" (57) + "Find x!"
3. "Which Number Left the List? | AMC 8 Mean Problem" (48) + "Mean Goes UP?"
4. "Mean 20, Add 50, Mean 22: Find x | AMC 8 Mean Problem" (53) + "Who Left?"
5. "One Number Leaves, the Average Rises | AMC 8 Mean Problem" (57) + "Find the Missing One"
Pick 1 over 2: the problem's own numbers (50, 2) beat a generic claim, and it keeps "mean" + "AMC 8 Mean Problem" for the
query "AMC 8 mean problem"; the thumb carries the surprise (removal raises the average) in different words.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Removed… Yet Higher?"**. Figure: the hidden list (4 + … + 1 "?" cards) with one
purple x card lifted out above the gap, and a "mean 20 ↑" badge with a green up arrow. Never 7, no choice row, no 14 / 280.

## meta.json
Written at `videos/2026-11-29-leaving-lifts-mean/meta.json` (title, description without chapters: the builder appends
the chapter lines from tts.py and "Sound effects: Freesound (CC0)." if SFX are used; pinned_comment; question_id; posts []; mp4 pending).
