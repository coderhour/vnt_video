# Build brief: 2026-12-21-candy-fairness-rule

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-615` (difficulty 5). Answer **28** (choice C,
index 2). Variant (same rule, ELEVEN candies) answer **15**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins (keep visuals different, space them apart when publishing):**
- `2026-11-16-candies-one-to-five` (4 kids, explicit cap 5, at least one each; star/bar dividers + "hand that kid extras first"),
- `2026-12-14-candy-empty-pile` (3 kids, 10 candies; its signature visual is the **triangle of dots** and "11 + 10 + … + 1" rows),
- `2026-11-29-ann-gets-most` (candies, cases by Ann's share, take away over-cap cases).
So in THIS video: **no triangle of dots, no stars and bars, no dividers.** Signature visuals here are (1) three labelled kid
columns ("Bianca", "brother", "sister") holding candy counts, (2) a **case table** (sol1) and (3) a **bar chart** of ways
by Bianca's share with the greedy bars turning red (sol2).

**No bank figure, nothing to scale.** No length or area is a ruler, so there is no off-scale concern. The bar chart in sol2
is a counting picture: bar heights must be exactly proportional (13, 12, …, 1 units), that's fine (it comes after the pause).

Bank prompt (verbatim on the question card): "Three kids share \(12\) identical candies. No kid gets more than the other
two kids together. A kid may get none. In how many ways can the candies be shared?"
Choices (in this order, lettered A–E): 7, 19, 28, 49, 91.

Hook pattern: **number prompt** ("…One fair rule. Write down your number!"): invites a number guess without the word "guess",
makes no size claim, names no method, rules out no choice.

Kids: only Bianca is named. The other two are "her brother" and "her sister" (on screen: word labels "brother" /
"sister", never letters B/S/T, which would clash with "Choice B"). The question card keeps the bank's "Three kids".

## Global rules
- Full question card AND the A–E choice row on screen by ~8 s: show the card + choice row at the START of `question`
  (L1 "Hi, I'm Vantee."), before the voice reads them.
- **The cap must not leak before the pause.** intro, question, asked, try1 show NO "6", "at most 6", "half", "≤", "cap",
  no split with a 6 or a 7 in it, no 12-0-0. The only examples allowed before the pause are 5, 4, 3 and 3, 4, 5 (asked L2).
- Never show 28, a ✓ on choice C, or a running total in sol1 before sol1-count L8. **No running/partial sums in sol1**
  (they pass through 15 = the variant answer and 21/28): show the seven row counts 1…7, then on L7 the sum expression
  `1 + 2 + 3 + 4 + 5 + 6 + 7` with NO "=", then on L8 `= 28` + reveal.
- In sol2, 91 appears first on sol2-all L4, 21 on sol2-greedy L2, 63 on L3; `91 − 63` on L5 without a result; `= 28` on L6.
- Never show the variant's 15, its "at most 5", or its row counts before variant-answer. The variant and try2 cards show
  only the variant question (no choices). The variant sum on variant-answer L4 is shown WITHOUT "=", `= 15` only on L5.
- Shown == said: the numbers listed per line are the new numbers for that line; nothing else new appears.
- Every spoken result stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. No chained equations
  (`91 − 2 × 21 = 49` is one row; never `91 − 42 = 49 + …`). Use `\dfrac` if any fraction; never `\tfrac`.
- Answer reveals (sol1-count L8, sol2-greedy L6, variant-answer L5): soft chime at the END of the line.
- Trap cards / greedy bars use error red `#ef4343`; correct counts use success `#21c45d`; primary `#0cc281`, secondary
  `#7b61ff`.

## Shared visual: the three kid columns
Three tall rounded columns side by side (~180 px wide), labelled under them "Bianca" (primary green header), "brother",
"sister" (secondary purple / grey headers). Each shows a number (big, ≥ 72 px) and a small stack of candy dots matching
it. Reuse it small (scale ~0.5) in the top-left of every solution scene.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: a pile of 12 candies (round, colourful, clearly countable, in a loose 4×3 cluster) center stage above three
EMPTY kid columns (Bianca, brother, sister). A "1 fair rule" pill. On "Write down your number!" a big "?" chip pulses beside
the pile. Numbers on screen: 12 only. No distribution shown.

### question, 5 lines
L1: pile + columns shrink up/left; the full prompt card + A–E choice row appear (by ~5 s).
- L2: highlight "Three kids share 12 identical candies".
- L3: highlight "No kid gets more than the other two kids together" (purple) and "A kid may get none".
- L4: highlight "In how many ways".
- L5: each choice chip pops as it's read: 7, 19, 28, 49, 91.

### asked, 2 lines
- L1: the 12 candies, all the same colour now, with a small "only HOW MANY matters" note.
- L2: two copies of the kid columns side by side: `5 | 4 | 3` and `3 | 4 | 5` with a "≠" between (two different ways).
  Numbers: 5, 4, 3. (Don't show any 6/7 here.)

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice row still visible, calm.

### sol1-rule (chapter "Solution 1: count by Bianca's share"), 4 lines
- L1: kid columns; brace over brother + sister labelled "12 − Bianca".
- L2: row `Bianca ≤ 12 − Bianca` (Bianca in green).
- L3: row `2 × Bianca ≤ 12` then row `Bianca ≤ 6` (green box). Numbers: 2, 12, 6.
- L4: the same "≤ 6" tag appears under brother and sister. Big summary pill: "Nobody gets more than 6".

### sol1-count, 8 lines
A case table, left: columns "Bianca gets" | "brother, sister" | "ways". One row per line; rows stay.
- L1: empty table header.
- L2: row `0 | 6, 6 | 1`.
- L3: row `1 | 6, 5 · 5, 6 | 2`. Numbers: 1, 11, 6, 5, 2.
- L4: row `2 | 6, 4 · 5, 5 · 4, 6 | 3`. Numbers: 2, 10, 6, 4, 5, 3.
- L5: next to the table, a small strip "brother's smallest share": 6 → 5 → 4 (one less each row), and a "+1 way" arrow
  between the "ways" cells. Then a single "⋮" row (Bianca 3, 4, 5 are NOT written out: their counts aren't spoken).
- L6: row `6 | brother 0 to 6 | 7`. Numbers: 6, 0, 7.
- L7: the ⋮ row expands into ways 4, 5, 6 as the voice counts "one plus two plus three…"; the "ways" column is lifted into the row `1 + 2 + 3 + 4 + 5 + 6 + 7` (no "=", no partial sums).
- L8: `= 28` lands, chip C ✓ green, chime at line end.

### sol2-all (chapter "Solution 2: take away the greedy ones"), 4 lines
A **bar chart**: x-axis "Bianca's share" 0 … 12, y = number of ways. Bars rise one per mention.
- L1: empty axes, title "every split, no rule".
- L2: bar at 0 rises to height 13, labelled 13 (brother: 0 to 12). Numbers: 0, 13, 12.
- L3: bars at 1 (12) and 2 (11) rise with labels, then the rest sweep in down to the bar at 12 (height 1, labelled 1).
  Only 12, 11 and 1 get labels (spoken); the other bars are unlabelled.
- L4: row `13 + 12 + … + 1 = 91`. Numbers: 13, 12, 1, 91.

### sol2-greedy, 7 lines
- L1: the bars at 7 … 12 turn red; a brace "Bianca ≥ 7" under them.
- L2: their labels appear: 6, 5, 4, 3, 2, 1; row `6 + 5 + 4 + 3 + 2 + 1 = 21` (red). Numbers: 6 … 1, 21.
- L3: three small red "21" tags under Bianca / brother / sister columns; row `3 × 21 = 63`.
- L4: row `7 + 7 = 14 > 12` with a red ✗ ("two greedy kids? impossible").
- L5: row `91 − 63` (no result yet).
- L6: `= 28` in green, chip C ✓, chime at line end.
- L7: a small pill "pick it when the bad cases are easier to count".

### traps (chapter "Common traps"), 6 lines
Four red trap cards, one per wrong choice, each with the chip and a one-row reason:
- L1: E · 91: "no rule" + the kid columns showing `12 | 0 | 0` with a red ✗.
- L2–L3: D · 49: row `91 − 2 × 21 = 49`; Bianca's 21 tag stays red with "never removed".
- L4–L5: A · 7: the 7 sets listed small (6,6,0 · 6,5,1 · 6,4,2 · 6,3,3 · 5,5,2 · 5,4,3 · 4,4,4); on L5 the set 6,5,1
  fans out into its 6 orders (6,5,1 · 6,1,5 · 5,6,1 · 5,1,6 · 1,6,5 · 1,5,6). Numbers: 7, 6, 5, 1, 6.
- L6: B · 19: "sets only" + "no rule". Numbers: 19. (Don't list the 19 sets.)

### variant (chapter "Your turn: a variant"), 1 line
Card: "Three kids share **11** identical candies. No kid gets more than the other two kids together. A kid may get none.
How many ways?" No choices.

### try2 (pause, hold 5)
Countdown 5, variant card visible.

### variant-answer, 5 lines
- L1: rows `2 × share ≤ 11` and `share ≤ 5` (whole candies). Numbers: 2, 11, 5.
- L2: small case table: `0 | can't reach 11 | 0`. Numbers: 0, 11, 5, 0.
- L3: rows `1 | 5, 5 | 1`, then `2 | 2`, `3 | 3`, `4 | 4`, `5 | 5` (ways column only for the last four).
- L4: `0 + 1 + 2 + 3 + 4 + 5` (no "=").
- L5: `= 15` green, chime at line end.

### recap (chapter "Recap"), 3 lines
- L1: card "no more than the other two together" → "no more than half the candies".
- L2: two small pills: "count by one kid's share" · "take away the greedy cases".
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook: **"Nobody Hogs It?"** (doesn't repeat the title's words). Figure: the pile of 12 candies over
three kid columns with "?" in each. No answer, no 6, no choices.

## Title + thumb options (picked: 1)
1. "12 Candies, One Fair Rule: How Many Ways? | AMC 8 Counting" + "Nobody Hogs It?"
2. "Nobody Gets More Than the Other Two? | AMC 8 Counting" + "12 Candies, 3 Kids"
3. "The Fair Candy Rule: How Many Ways? | AMC 8 Counting" + "Split 12 Fairly?"
4. "No Kid Gets More Than the Other Two | AMC 8 Counting" + "Fair or Greedy?"
5. "Bianca's Fair Share Rule: Count the Ways | AMC 8 Counting" + "12 Candies?"
1 beat 2: the problem's number and "candies" are what a parent types ("AMC 8 candies counting"), and the thumb carries the
"greedy kid" tension without repeating any title word.
