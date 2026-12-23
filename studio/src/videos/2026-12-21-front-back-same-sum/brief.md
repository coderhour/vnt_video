# Build brief: 2026-12-21-front-back-same-sum

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-126` (difficulty 5). Answer **615** (choice E,
index 4). Variant (same rule, every digit 0–4) answer **70**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus a `captions` map for digit strings (2745, 3205, 1001, 0312, 13/22/31/40,
04, 69/96, squares). Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the
1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins: keep visuals different.** `2026-12-14-two-clue-digits` (A+B = C+D AND divisible by 11, ABBA letter tiles)
and `2026-11-15-first-digit-sum` (first digit = sum of the other three, stars and bars). Do NOT use A/B/C/D letter tiles,
"A+B = C+D" text, or stars and bars. This video's look: **two-digit pair cards** (a "front" card and a "back" card, like a
ticket torn in two) and a **sum-by-sum table**.

**No figure.** The bank has no SVG; nothing is drawn to scale.

Bank prompt (verbatim on the question card): "How many four-digit numbers have first two digits that add up to the same
number as the last two digits, like \(2745\)?"
Choices (in this order): A 285, B 330, C 570, D 600, E 615.

Hook pattern: **surprise claim** (true and checkable: 2745 works, and so does 5472 read backwards). No size claim, no
method named, no choice ruled out. Wilma is the hook character only.

## TTS notes
- Deliberate readings: "twenty-seven forty-five", "thirty-two oh five", "ten oh one", "oh three one two", "one three, two
  two, three one, or four zero", "zero four", "six nine up to nine six". If `--check` mishears one, reword minimally and
  list the change.
- `captions` keys are the EXACT line text. If you reword a line, update its key in `captions` too, or the override drops
  silently and the caption falls back to auto digits (e.g. "1 3, 2 2, 3 1, or 4 0").

## Global rules
- Full question card AND the five-choice row on screen by ~8 s (the question scene starts ~5 s; show card on question L1).
- Never show 615, a ✓ on E, 330, 285 (as a partial sum), 670, 55, or any table total before the line that says it.
  Pre-pause scenes (intro, question, asked, try1) show only 2745 / 5472 / 3205, their digit sums, and the choice row.
  The word "target" and the sum table never appear before sol1-idea.
- 615 first appears (as the result) on sol1-total L2, its own line. The lead-in L1 "330 + 285 =" ends with "?" or a blank box.
- Never show the variant's answer 70, its 85 or 15 before variant-answer L3/L4 (85 on L2, 15 on L3, 70 on L4).
  The variant and try2 cards show only the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Every spoken result stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `1/2` or `\dfrac`, never `\tfrac` (no fractions needed).
- Never chain equations (`4×5=20` and `330+285=615` are each their own row; no `a=b=c`).
- Answer reveals (sol1-total L2, variant-answer L4): chime at the END of the line; strong motion beat (shotcraft card) there.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`. Front pair color: primary `#0cc281`;
  back pair color: secondary `#7b61ff`.

## Shared visual: the split ticket
A four-digit number as four digit tiles (~150 px each) with a visible gap / dashed "tear" line between tiles 2 and 3. Left
two tiles on a pale green card labelled "front", right two on a pale purple card labelled "back". Under each card a small
sum chip ("2 + 7 = 9", "4 + 5 = 9"), and between the cards an "=" that turns green when the sums match.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the split ticket showing 2 7 | 4 5, big, centered, styled as a bus ticket with "Wilma" printed small at the top.
- L1 "2 plus 7 equals 4 plus 5": the sum chips 9 and 9 pop in, "=" goes green. On "Backwards" the four tiles flip/slide
  into reverse order 5 4 | 7 2, sum chips 9 | 9, green again ("still works!" small sparkle). Numbers: 2, 7, 4, 5, 9, 5472.

### question, 4 lines
Ticket shrinks to top (scale 0.55, y ≈ 160, back to 2745). Prompt card appears on L1 (by ~6 s) with the choice row
(285, 330, 570, 600, 615, letters A–E) visible from L1 too.
- L2: highlight "first two digits" (green) and "last two digits" (purple) in the prompt.
- L3: highlight "2745"; the ticket's sum chips show 9 = 9.
- L4: choice chips pulse one by one as read.

### asked, 3 lines
"What we know" panel, rows appear per line.
- L1: "front pair sum = back pair sum" with the two colored cards as icons.
- L2: "front pair: can't start with 0" with a red ✗ over a tile "0 7 | …".
- L3: a second ticket 3 2 | 0 5 with chips 5 = 5 and a green ✓ on the back card ("back pair may start with 0").
  Numbers: 3205, 3, 2, 0, 5.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row still visible, calm.

### sol1-idea (chapter "Solution 1: Sort by the target sum"), 3 lines
- L1: a big "target" chip (sum s) between a green "front" column and a purple "back" column.
- L2: number line of targets 1 … 18; mark 1 (with mini ticket 10 | 01) and 18 (with 9 + 9). Numbers: 1, 1001, 18, 9.
- L3: formula row "numbers for a target = (front pairs) × (back pairs)". No numbers.

### sol1-four, 3 lines
Two columns of pair cards for target 4.
- L1: green column fills 13, 22, 31, 40 one by one; a greyed "04" in the front column gets a red ✗. Count "4".
- L2: purple column shows 04, 13, 22, 31, 40 (04 highlighted as the extra). Count "5". Row `4 × 5 = 20`.
- L3: rule row "targets 1 to 9: back = front + 1". Numbers: 1, 9.

### sol1-small, 3 lines
Build the table (left half): columns target | front | back | numbers.
- L1: rows 1…9 appear with front 1…9 and back 2…10 ("1 × 2", "2 × 3", … "9 × 10").
- L2: the products fill in on the right as spoken: 2, 6, 12, 20, 30, 42, 56, 72, 90.
- L3: bracket + total **330** under that half. Keep it on screen.

### sol1-fifteen, 3 lines
- L1: target 15 pair cards 69, 78, 87, 96 sliding in as a run "from 69 up to 96". Numbers: 10, 18, 15, 69, 96
  (78 and 87 are the cards between them).
- L2: both columns show the same four cards; row `4 × 4 = 16`. Numbers: 4, 16.
- L3: right half of the table: targets 10…18 with front = back = 9, 8, 7 … 1.

### sol1-big, 1 line
Right half products as squares: 81, 64, 49, …, 1 (fill all, emphasize the three spoken + the 1); bracket total **285**.

### sol1-total, 2 lines (hold 1.2)
- L1: row `330 + 285 = ?` (both halves' totals slide together).
- L2: `= 615` in success green, choice E chip lights with ✓, chime at line end.

### sol2-zero (chapter "Solution 2: Let zero lead, then remove"), 5 lines
- L1: the front card's "can't start with 0" rule gets crossed out (grey). The front card's first tile shows a bare "0" (other tiles empty). The ticket 0312 first appears in sol2-fakes L1.
- L2: front and back columns become the same color pair list; "count × count" → "count²".
- L3: a "hill" bar chart: targets 0…18 on x, pairs 1, 2, …, 10, …, 1 (peak 10 at target 9). Label only 0→1, 9→10, 18→1.
- L4: bars turn into squares 1², 2², … 10², then 9² … 1² (labels as said).
- L5: left slope bracket **385**, right slope bracket **285**, row `385 + 285 = 670`.

### sol2-fakes, 4 lines
- L1: fake ticket 0 3 | 1 2 in red outline; front chip "0 + 3 = 3" (= its second digit).
- L2: list: second digit 0 → 1 back pair, 1 → 2, …, 9 → 10 (show the ends and "…").
- L3: row `1 + 2 + … + 10 = 55`, then row `670 − 55 = 615` (two separate rows) with 615 green.
- L4: "When to pick it" card: "two parts, one rule, one edge case → count freely, then remove".

### traps (chapter "Common traps"), 5 lines
Trap cards, one per choice, in error red, each with the table half it uses highlighted.
- L1: A 285 = only targets 10–18 (right half of the table lit).
- L2: B 330 = only targets 1–9 (left half lit). "Both halves matter!"
- L3: C 570: the back column for target 4 loses its "04" card (strike) — "what you'd get if the back couldn't start with 0".
- L4: row `285 × 2 = 570` (front and back both 1…9…1, so each row is a square, the two halves both 285).
- L5: D 600 on a number line next to 615, gap "15". No invented cause.

### variant (chapter "Your turn: a variant"), 2 lines
Card: "Digits 0, 1, 2, 3, 4 only. Four-digit numbers whose front pair and back pair have the same sum. How many?"
Show the split ticket with four EMPTY tiles and a "digits 0–4" chip. No worked example (it would add unsaid numbers).

### try2 (pause, hold 5)
Variant card + countdown.

### variant-answer, 4 lines (hold 1.2)
- L1: small hill chart targets 0…8, bars 1, 2, 3, 4, 5, 4, 3, 2, 1.
- L2: squares 1, 4, 9, 16, 25, 16, 9, 4, 1; row total **85**.
- L3: row `1 + 2 + 3 + 4 + 5 = 15`, then row `85 − 15 = ?`.
- L4: **70** in green, chime at end.

### recap (chapter "Recap"), 2 lines
- L1: key-idea card: "Group by the shared sum → multiply the front and back counts → add across the sums."
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Have fun counting, friends!" />`.

## Title / thumbnail
Five pairs considered:
1. "2745: 2+7 = 4+5. How Many More Like It? | AMC 8 Counting" + thumb "Front = Back?"  ← picked
2. "Front Pair, Back Pair, Same Sum: How Many? | AMC 8 Counting" + "Match the Halves?"
3. "Wilma's Ticket 2745: How Many Match? | AMC 8 Counting" + "Lucky Tickets?"
4. "Same Sum Front and Back: 4-Digit Count | AMC 8 Counting" + "Is 2745 Rare?"
5. "Two Pairs, One Sum: Every 4-Digit Number | AMC 8 Counting" + "Torn Ticket Math"
Picked 1 over 2: a concrete number from the problem leads and shows the rule in 15 characters; 2 is abstract.
Thumb (`Thumb` on `lib/Thumb.tsx` `ThumbFrame`): chip "AMC 8 Practice", hook **"Front = Back?"** at 96 px, the split
ticket 2 7 | 4 5 big with sum chips 9 = 9. No answer, no choices, no captions.
