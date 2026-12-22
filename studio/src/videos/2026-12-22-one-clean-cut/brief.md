# Builder brief: 2026-12-22-one-clean-cut

Question `amc_practice_amc10_mock_test_template:c2-149` (AMC 10, level 5): cards 1 to 6 in a row; a gap between two
neighbours is a **clean cut** if every card on its left is smaller than every card on its right. For how many of the
720 orders is there exactly one clean cut? Choices A 93, B 168, C 177, D 259, E 461. Answer **177 (C)**.
`verify.py` asserts every number below (brute force 177; cut-free table 1, 1, 3, 13, 71, 461; per-cut 71, 13, 9, 13, 71;
inclusion-exclusion 16 − 6 + 1 and 72 − 30 + 8 − 1; trap sums; variant 32; every example row).
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4.
Hook pattern: which is bigger / guess first ("no clean cut, or at least one?"; resolved in traps line 5: no cut wins 461 to 259).
Sign-off: "Keep exploring!" (`<SignOff start={at('recap', 1, 0.1)} text="Keep exploring!" />`).
Title: "6 Cards, Exactly One Clean Cut: How Many? | AMC 10 Counting". Thumb hook: **"Think It's 259?"** (259 in red).
Runner-up: "Shuffle 1 to 6: Exactly One Clean Cut?"; "6 Cards" (a number from the problem) reads more concrete.
60 narration lines; `caption_digits: true` + a `captions` map are already in narration.json.
Duplicate check: nearest videos are `2026-12-15-clean-card-pairs` (clean PAIRS, expected value) and
`2026-12-15-card-slides-past-two` (card moves); different problems and tricks.

## Figure conventions (use everywhere)
- **Cards**: white rounded rects 150 × 210 px, 4 px navy/grey border, number centred, ≥ 96 px bold. Row of six:
  card i (0..5) left edge x = 410 + 190·i, top y = 300 (row spans x 410–1510). Gap centres (gap after card i+1):
  x = 580, 770, 960, 1150, 1340. Fewer cards: same 150/40 spacing, row centred on x = 960 (or on the left half when a
  right panel is up: shift the row so it ends before x ≈ 1100).
- **Clean cut**: green `#0cc281` dashed vertical line through the gap, from y = 280 to y = 530, with a small ✂ or "cut" tag
  above. **Failing gap**: small red `#ef4343` ✗ at the gap centre, y ≈ 560.
- **Blocks**: purple `#7b61ff` bracket under a group of cards (y ≈ 545) with its label under it (≥ 48 px).
- **Cut-free table** (right panel, x ≈ 1300–1820, from sol1-key line 4 to the end of sol2): header "cut-free orders",
  rows "1 card → 1", "2 cards → 1", "3 cards → 3", "4 cards → 13", "5 cards → 71" (each value appears on the line that finds
  it; "?" before). Reuse it in variant-answer.
- Products: always show where each factor comes from (cut-free count × orders of the rest), e.g. "3 × 2! = 3 × 2".

## Global rules
- Never show 177 as THE answer, green badge, or highlight choice C before `sol1-answer` line 5. Line 4 shows
  "71 + 13 + 9 + 13 + 71 = ?" only.
- The hook's comparison (461 vs 259, "no cut wins") must not appear before `traps` line 5. 259 and 461 appear only as choice
  pills before the traps scene. No running counter passing through 93 / 168 / 177 / 259 / 461.
- Variant answer 32 not before `variant-answer` line 3 (line 2 shows "13 + 3 + 3 + 13 = ?").
- Spoken = shown: every number the voice says is on screen on that line.
- Stage above y ≈ 860; KaTeX ≥ 48 px; rows end before x ≈ 1880; chime at END of answer lines (sol1-answer 5, variant-answer 3).

## Scenes
**intro** (chapter "The question", ≤ 8 s, figure from frame 0): row 2 1 5 3 6 4 (layout above). Line 0: cards shuffle once
(seeded swaps, settle on 2 1 5 3 6 4); two big pills below the row: "No clean cut" (left) vs "At least one" (right) with a "?"
between them. Line 1: both pills pulse, "Guess!" chip. Do NOT mark any gap yet.

**question**: question card (KaTeX) by ~8 s with the six-card row small above it: "Six cards numbered 1 to 6 are laid in a row in
some order. A gap between two neighbouring cards is a clean cut if every card to the left of the gap is smaller than every card
to the right of it. For how many of the 720 orders is there exactly one clean cut?" Line 0 = name line. Line 2: Mark a gap
(highlight the gap slot after the 5, neutral colour). Line 3: Mark the defining sentence. Choices row A 93, B 168, C 177,
D 259, E 461, each pill pops on its spoken name (lines 5–6).

**asked**: row 2 1 5 3 6 4 big. Line 0: the row (cards pop left to right on the spoken numbers). Line 1: green cut at gap
x = 770 (after the 1); bracket over {2, 1} "1, 2 < everything after". Line 2: red ✗ at gap x = 960 (after the 5), arrow from
the 5 to the 3 with "5 > 3". Line 3: red ✗ at the other gaps x = 580 (2 > 1), 1150 (5 > 4), 1340 (6 > 4); badge
"exactly 1 clean cut ✓ counts".

**try1**: pause card, `<Countdown seconds={5}>`, question + choices visible.

**sol1-key** (chapter "Solution 1: Split at the cut"): six empty card slots. Line 0: green cut after slot 3. Line 1: left slots
fill with "{1, 2, 3}" (show the set, cards 1, 2, 3 in a cluster), right with "{4, 5, 6}"; label "left < right". Line 2: rule
card: "cut after k cards ⟹ those k cards are 1, …, k". Line 3: purple brackets under both sides: "no cut inside" (left) and
"no cut inside" (right). Line 4: chip "cut-free = no clean cut at all"; the empty cut-free table appears (all "?").

**sol1-small**: Line 0: one card "1", table row 1 → 1. Line 1: rows "1 2" with a green cut (✗ for us) and "2 1" (no cut, ✓);
table row 2 → 1. Line 2: all six orders of 1, 2, 3 as mini rows in a 2 × 3 grid: 123, 132, 213, 231, 312, 321.
Line 3: green cuts: 123 after the 1 AND after the 2; 132 after the 1; 213 after the 2. Those three fade; 231, 312, 321
get ✓ (cut-free). Table row 3 → 3.

**sol1-four**: four slots, left of the table. Line 0: "4 cards: 4! = 24 orders". Lines 1–3, one row each (keep all three):
line 1: "1 | ? ? ?" (cut after slot 1) → "1 × 3! = 1 × 6 = 6"; line 2: "[2 1] | ? ?" (bracket "cut-free") → "1 × 2! = 2";
line 3: "[3 cut-free ways] | 4" → "3 × 1! = 3". Line 4: "6 + 2 + 3 = 11", "24 − 11 = 13"; table row 4 → 13.

**sol1-five**: Line 0: five slots, the first cut after 1, 2, 3 or 4 cards (4 small cut diagrams). Line 1: rows "1 × 4! = 1 × 24",
"1 × 3! = 1 × 6", "3 × 2! = 3 × 2", "13 × 1! = 13 × 1" (each row appears on its spoken term). Line 2: "24 + 6 + 6 + 13 = 49",
"120 − 49 = 71"; table row 5 → 71.

**sol1-answer**: six-card row, table still visible (shrink if needed). Five result rows build down a list:
line 0: "1 | [2–6 cut-free]" → "1 × 71 = 71"; line 1: "[2 1] | [3–6 cut-free]" → "1 × 13 = 13"; line 2: "[1–3 cut-free] |
[4–6 cut-free]" → "3 × 3 = 9"; line 3: "[1–4 cut-free] | 6 5" → "13 × 1 = 13" and "[1–5 cut-free] | 6" → "71 × 1 = 71", then
curved mirror arrows pairing 71↔71 and 13↔13 (with "mirror"). Line 4: "71 + 13 + 9 + 13 + 71 = ?". Line 5: "= 177", choice C
pill turns green, chime at line end. Strong motion beat here.

**sol2-cross** (chapter "Solution 2: Cross out the cuts"): four slots, table on the right (13 highlighted for the check).
Line 0: title "cross out the orders with a cut". Line 1: three rows: "cut after 1: 1! × 3! = 6", "cut after 2: 2! × 2! =
2 × 2 = 4", "cut after 3: 3! × 1! = 6". Line 2: "6 + 4 + 6 = 16" + note "2-cut orders counted twice". Line 3: three pair rows
"cuts 1 & 2: 2", "cuts 1 & 3: 2", "cuts 2 & 3: 2" → "− 6". Line 4: row 1 2 3 4 with three green cuts; tally "+3, −3, +1".
Line 5: "16 − 6 + 1 = 11", "24 − 11 = 13 ✓" (✓ against table row 4).

**sol2-five**: Line 0: "single cuts: 24 + 12 + 12 + 24 = 72", "pairs: 6 + 4 + 6 + 4 + 4 + 6 = 30", "triples: 2 + 2 + 2 + 2 = 8",
"all four: 1"; then "72 − 30 + 8 − 1 = 49", "120 − 49 = 71 ✓" (✓ against table row 5). Line 1: chip "slower, great for checking".

**traps** (chapter "Common traps"): five cards left (A–E style, red for wrong), or one at a time.
Line 0: A 93: "71 + 13 + 9 = 93", with the cut-after-4 and cut-after-5 rows (13, 71) shown ghosted/missing. Line 1: B 168:
"2 × (71 + 13) = 168", the 3|3 row (9) ghosted. Line 2: D 259 card: "at least one cut". Line 3: "first cut after 1…5:
1 × 120 + 1 × 24 + 3 × 6 + 13 × 2 + 71 × 1" → "120 + 24 + 18 + 26 + 71 = 259". Line 4: E 461: "720 − 259 = 461 = no cut".
Line 5: back to the intro pills: "No clean cut 461" vs "At least one 259", no-cut pill wins (bigger, green ✓).

**variant** (chapter "Your turn: a variant"): five-card row 1–5 shuffled; text "5 cards, 1 to 5. How many of the 120 orders
have exactly one clean cut?"

**try2**: pause card, `<Countdown seconds={5}>`, variant visible.

**variant-answer**: Line 0: four cut-position diagrams (after 1, 2, 3, 4) + the cut-free table (1, 1, 3, 13) highlighted.
Line 1: "1 × 13", "1 × 3", "3 × 1", "13 × 1". Line 2: "13 + 3 + 3 + 13 = ?". Line 3: "= 32", chime at line end.

**recap** (chapter "Recap"): Line 0: row 3 1 2 | 6 4 5 with one green cut, purple brackets "cut-free" × "cut-free", rule card
"clean cut → split into blocks, multiply cut-free counts". Line 1: `<SignOff start={at('recap', 1, 0.1)} text="Keep exploring!" />`.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice". Hook (96 px): "Think It's **259**?" with 259 in red `#ef4343`. Figure: six big cards 3 1 2 6 4 5 with one
green dashed cut between the 2 and the 6 and a ✂ icon on it (verify.py: this row has exactly that one cut). No answer, no
captions, no choice row. Check at scale 0.25.
