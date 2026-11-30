# Build brief: 2026-11-29-grandma-candy-table

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-617` (difficulty 5). Answer **133** (choice C,
index 2). Variant (same table and rule, **6** candies) answer **60**.
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and
list every reworded line). `caption_digits` is on (3 caption overrides in `captions`). Line numbers below are 1-based
within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Four kids sit around a round table and share \(8\) identical candies. A kid
may get none, but no two kids sitting next to each other may both get none. In how many ways can the candies be shared?"
Choices (in this order): A 119, B 126, C 133, D 137, E 165.

Hook pattern: **person + rule, then a challenge** ("Grandma's round-table rule: … Count the ways before I do!"). No size
claim, no choice ruled out, no method named.

**Full question card AND the answer-choice row must be on screen by ~8 s** (question L2–L4; the choice row can slide in
early in L2 and highlight per value on L4).

## TTS note
question L3 starts with the article "A kid…". If `--check` hears "ay kid", reword to "Any kid may get none, …" and list it.

## Figure: the round table (no figure in the bank; draw it)
Nothing is measured, so there is no to-scale concern; just keep the four seats exactly symmetric (no seat looks closer to
another). Table = circle, center (960, 470), r = 170, warm wood fill, soft shadow. Four kid seats as round avatar
discs (r ≈ 62, generic, no names, different pastel colors) at **top (960, 230), right (1200, 470), bottom (960, 710),
left (720, 470)**. Under/next to each seat a candy-count badge (number ≥ 48 px, or a small pile of candy dots).
Neighbors = top–right, right–bottom, bottom–left, left–top (draw these 4 as faint arcs around the table when "neighbors"
is said). "Across" = top–bottom and left–right (dashed lines through the center when "across" is said). Narration says
"top and bottom, left and right", so the seat layout must be exactly this.
A seat with 0 gets a grey "0" badge; two zero-seats side by side get a red arc between them and a red ✗.
Scale the table to ~0.55 and park it at the left (center ≈ (360, 500)) during solution scenes.

## Shared visual: candy line with gaps
8 round candies in a row (≈ 70 px pitch), centered at y ≈ 760 when used. Gaps between them shown as 7 small grey tick
slots. A "cut" = a purple `#7b61ff` vertical bar dropping into a gap. After cuts, the pieces get bracketed and colored with
the seat colors in order around the table (top, right, bottom, left). Steps from gap to gap, never a smooth slide through
in-between positions. On sol1-none L3 use cuts after candies 2, 3 and 6 (pieces of 2, 1, 3, 2 candies). Show the pieces only as
colored candy groups: no digits on the pieces or seat badges (those sizes are never spoken).

## Global rules
- Never show 133, a ✓ on choice C, "35 + 84 + 14", "14" or "84" before the line that says them (sol1-total L2 is the reveal).
- Pre-pause scenes (intro, question, asked, try1) show no case split, no "across" dashed lines with zeros, no 35/84/14.
  The asked L2 dashed across-line is allowed (it restates the rule), but no zero badges on it.
- Never show the variant answer 60 (or 10/40/10) before variant-answer; the variant and try2 cards show only the variant
  question (no choices).
- Shown == said: numbers per line below are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` for "over" rows:
  `\dfrac{7 \times 6 \times 5}{6}`. No "C(n,k)" or binomial notation on screen (never spoken).
- Answer reveals (sol1-total L2, variant-answer L5): chime at the END of the line; strong motion beat on sol1-total L2.
- Trap cards use error red `#ef4343`; correct counts success `#21c45d`.
- Captions: the "…" lead-in lines end on "makes…"; the answer line is its own short caption.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the round table, big, four seats, a candy jar/bowl in the middle with 8 candies. A "Grandma's rule" note card
top-right: two neighbor seats with "0" and "0" and a red ✗ between them. Pill "Count the ways!" on "Count the ways".
Numbers: 0 (the badges; the voice says "zero"), 2 (caption "2 neighbors": highlight one neighbor pair).

### question, 4 lines
Table shrinks to the left (center ≈ (420, 470), scale 0.7); prompt card on the right from L1.
- L1 "Hi, I'm Vantee.": prompt card fades in (full text), choice row slides in under it (A 119 … E 165).
- L2: highlight "Four kids … round table … 8 identical candies". Numbers 4, 8.
- L3: highlight "no two kids sitting next to each other may both get none".
- L4: choice chips pulse one per value as spoken: 119, 126, 133, 137, 165.

### asked, 2 lines
- L1: row "identical → only the amounts matter" with 4 seat badges showing "?" amounts. No numbers.
- L2: light up the two neighbor arcs of the top seat (top–left, top–right) in green; then the dashed top–bottom line in
  grey labelled "across: not a neighbor". Numbers: 2.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choices still visible.

### sol1-plan (chapter "Solution 1: count by who gets zero"), 3 lines
Table at left. Right side: a three-row plan list.
- L1: heading "Sort by who gets 0". Numbers: 0.
- L2: table shows zeros on top + bottom (green ✓, dashed across-line) then zeros on top + right (red arc, ✗).
  Numbers: 2, 0.
- L3: zeros on three seats (top, right, bottom): red arcs top–right and right–bottom, ✗. Numbers: 3, 2.
  Then the plan list: "Case 1: no zeros · Case 2: one zero · Case 3: two zeros across" (text pills, no counts).

### sol1-none, 5 lines
- L1: all four badges "≥ 1". Numbers: 1.
- L2: candy line of 8 appears, 7 gap slots light up one by one. Numbers: 8, 7.
- L3: three cuts drop into gaps (step, don't slide); pieces bracket and fly to the four seats in order around the table.
  Numbers: 3, 4.
- L4: row `7 × 6 × 5` built term by term as said; then `÷ 6` with a small note "order of the cuts doesn't matter".
  Numbers: 7, 6, 5, 6.
- L5: row `\dfrac{210}{6} = 35`, and the Case 1 pill gets "35". Numbers: 210, 6, 35.

### sol1-one, 4 lines
- L1: a zero badge hops around the 4 seats (step seat to seat), ×4 counter. Numbers: 4.
- L2: zero on top; its two neighbors (left, right) glow green "gets candy"; label "other 3 share 8". Numbers: 2, 3, 8.
- L3: candy line with 7 gaps, now only 2 cuts drop. Numbers: 3, 1, 7, 2.
- L4: rows `\dfrac{7 \times 6}{2} = 21` then `4 \times 21 = 84`; Case 2 pill gets "84". Numbers: 7, 6, 2, 21, 4, 84.

### sol1-two, 3 lines
- L1: zeros top+bottom (dashed), then zeros left+right (dashed): ×2. Numbers: 2.
- L2: with zeros top+bottom, the left/right badges step through 1|7, 2|6, … 7|1 (list chips appear in a column
  as they step: 1+7, 2+6, 3+5, 4+4, 5+3, 6+2, 7+1). Numbers: 8, 1, 7, 2, 6 (the middle chips 3+5, 4+4, 5+3 are drawn
  during "all the way to" — they are part of the visible list being spoken past; keep them small/fast).
- L3: row `2 \times 7 = 14`; Case 3 pill gets "14". Numbers: 7, 2, 14.

### sol1-total, 2 lines
- L1: row `35 + 84 + 14 =` from the three pills (pills fly into the row). Numbers: 3, 35, 84, 14.
- L2: `= 133` in green, choice C chip turns green with ✓ (strong motion beat), chime at line end. Numbers: 133.

### sol2 (chapter "Solution 2: count all, take away the bad"), 7 lines
- L1: heading "All shares − bad shares".
- L2: row of 8 candies + 3 purple divider bars mixed = 11 slots (example: ●●|●|●●●|●●). Numbers: 8, 3, 11.
- L3: row `\dfrac{11 \times 10 \times 9}{6} = 165`. Numbers: 3, 11, 10, 9, 6, 165.
- L4: mini table with 2 neighbor zeros; the zero pair hops through the 4 neighbor pairs (×4), row `4 \times 7 = 28`
  (red, "bad"). Numbers: 2, 4, 7, 28.
- L5: mini table with 8 on one seat and 0 on the other three; row "4 more" (red). Numbers: 3, 8, 4.
- L6: row `165 − 28 − 4 = 133` (133 green, "same answer"). Numbers: 165, 28, 4, 133.
- L7: "When to use it" pill: "few bad cases, easy to list". No numbers.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by letter + value; voiced card full opacity, others dimmed.
- L1 (E 165): `165` card, "rule ignored", mini table with two neighbor zeros not crossed out. Numbers: 165, 0.
- L2 (A 119): row `35 + 84 = 119`, with the missing "two zeros across" pill shown dashed/empty. Numbers: 119, 2, 35, 84.
- L3 (B 126): row `35 + 84 + 7 = 126`, mini table with only top–bottom zeros. Numbers: 126, 35, 84, 7.
- L4: left–right across pair appears too ("2 pairs"), strike the `= 126` row. Numbers: 4, 2.
- L5 (D 137): row `133 + 4 = 137`, mini table with 8 on one seat. Numbers: 137, 8, 133, 4.
- L6: the three 0 seats light, red arcs between the two neighbor zero pairs, strike the 137 row. Numbers: 3, 0, 2.

### variant (chapter "Your turn: six candies"), 2 lines
Table big, center, 6 candies in the bowl; card "Same rule · 6 identical candies · How many ways?". Numbers: 4, 6.

### try2 (pause, hold 5)
PauseCard over the variant card, countdown 5.

### variant-answer (chapter "Six candies: the answer"), 5 lines
Three case rows built one per line on the right, mini table left.
- L1: candy line of 6 (5 gaps), 3 cuts; row `\dfrac{5 \times 4 \times 3}{6} = 10`. Numbers: 0, 5, 3, 4, 6, 10.
- L2: 2 cuts; rows `10` then `4 \times 10 = 40`. Numbers: 5, 2, 10, 4, 40.
- L3: chips 1+5 … 5+1; row `5 \times 2 = 10`. Numbers: 2, 6, 1, 5, 10.
- L4: row `10 + 40 + 10 =`. Numbers: 10, 40.
- L5: `= 60` green badge "60 ways", chime at line end. Numbers: 60.

### recap (chapter "Recap"), 3 lines
- L1: card "Sort the shares by who gets 0. Everyone else gets at least 1." Numbers: 0, 1.
- L2: card "Count each allowed case with gaps and cuts → add the cases." No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Enjoy the candy!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Zero Next to Zero?"**. Figure: the round table, big, four seats, two neighbor
seats with grey "0" badges and a red ✗ arc between them, the other two with "?" badges, candy bowl in the middle.
Never 133, no choice row.

## Title + thumb options
1. Grandma's Round-Table Candy Rule | AMC 8 Counting / Zero Next to Zero?  ← picked
2. Round Table, 8 Candies: How Many Ways? | AMC 8 Counting / Neighbors Both Empty?
3. No Two Empty Neighbors: Share 8 Candies | AMC 8 Counting / Count the Ways?
4. Grandma Says Share Fairly: How Many Ways? | AMC 8 Counting / Who Gets Zero?
5. 4 Kids at a Round Table Share Candy | AMC 8 Counting / Empty-Handed Neighbors?
Pick 1 over 2: it matches the video's hook (Grandma's rule), skips the overused "How many ways?" (the sibling video
"Ann Wants the Most Candy: How Many Ways?" uses it), and leaves the "zero" rule for the thumb. "Who Gets Zero?" was
rejected: it names the method.

## meta.json
Written at `videos/2026-11-29-grandma-candy-table/meta.json` (chapters added by the builder from tts.py).
