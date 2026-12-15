# Build brief: 2026-12-15-five-gaps-add-21

App-first AMC 10-style Level 5 explainer, question `amc_practice_amc10_mixed_template:c3-005` (difficulty 5).
Answer **144** (choice A, `correct_index` 0). Variant (1 to 8 into four pairs, gaps add to 12) answer **24**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin (same topic only):** `2026-12-14-card-pairs-odd-sums` (cards 1–20 paired, odd SUMS, parity). Different
problem and method, but keep visuals different: that video used playing-card tiles in odd/even colours. Here use round
**number tokens** (circles, not cards) on a single row, with pair **arcs above** the row and gap labels on the arcs.

**No figure in the bank.** Counting video: a token row 1–10, pair arcs, a two-row "top team / bottom team" board,
sum rows and multiplication rows. Nothing is to scale, so there is no off-scale concern; the only numeric rule is the
no-leak list below.

Bank prompt (verbatim on the question card): "The numbers \(1, 2, 3, 4, 5, 6, 7, 8, 9, 10\) are partitioned into five
pairs, and in each pair the smaller number is subtracted from the larger number. For how many of the \(945\) possible
pairings do the five resulting differences add up to \(21\)?"
Choices (in this order, lettered A–E): 144, 192, 216, 240, 288.

Hook pattern: **direct challenge** (plain question to the viewer, character Anika): "Can you pair Anika's cards, one to
ten, so the gaps total twenty-one?" It asks for ONE pairing, makes no size claim, names no method, rules out no choice.
"Anika's cards" = the token row (draw the tokens as small rounded number cards in the intro only if you like, but keep
them circular-ish tokens; no suits, no card backs).

## Global rules
- Full question card AND the A–E choice row are on screen from the START of `question` (≈ 5 s) and stay through `try1`.
  Highlights follow the narration; the choice chips appear all at once at question start (so they're there by ~8 s), then
  each pulses as it's read on question L4.
- Never show 144, a ✓ on chip A, "72 + 72", or "× 2 teams" before sol1-total L2. "72" first appears in sol1-team1 L5.
- Before the pause (intro, question, asked, try1): never show 38, 17, 40, 25, "top team", any team set, or any
  pairing whose gaps add to 21. The only example pairing before the pause is (1,2)(3,4)(5,6)(7,8)(9,10), gaps 1 each, total 5.
- Never show the variant's 24 / 12 / its teams before variant-answer L1 (L1 shows 24 as the TOP-TEAM SUM; the count 24
  appears only on L6, as a separate big result). The variant/try2 cards show only the variant question (no choices).
- Shown == said: each line's new numbers are exactly the numbers listed for it below.
- Every spoken result stays on screen ≥ 2 s (sol1-team1 L5, sol1-team2 L3, sol1-total L2, sol2 L4/L5, variant L3/L4/L6).
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `×`, `+`, `−`, `=`. Never a chained
  equation (no `3 × 24 = 72 + 72 = 144`; split rows). No `!` factorial notation, no Σ. Fractions: none needed.
- Answer reveals (sol1-total L2, variant-answer L6): chime at the END of the line; the strong motion beat is there.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`. Top team = primary green `#0cc281`,
  bottom team = secondary violet `#7b61ff` everywhere (tokens, board rows, sums).

## TTS notes
- "Hi, I'm Vantee." is its own line (question L1). No other line says Vantee.
- Lists like "four, seven, eight, nine, ten" must keep every number; if `--check` drops one, give it a noun
  ("the team four, seven, eight, nine, ten").
- "Choice A/B/…" always says "Choice"; no line starts with a bare letter.

## Shared visuals
- **Token row:** ten circles r = 52, centers x = 330 + 140·(k−1) for k = 1..10 (330 … 1590), y = 560 (intro/question:
  y = 700 under the card). Dark text #333 on white with grey ring.
- **Pair arc:** an arc above the row joining two tokens, with a small pill on its apex showing the gap ("1", "?").
- **Team board** (sol1+): two rows of five slots, "Top" row (green) at y ≈ 300, "Bottom" row (violet) at y ≈ 470,
  x from 560 to 1360; a running sum at the right end of each row.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the token row 1–10, big. Five empty arcs (dashed) above it with "?" gap pills, and a target badge "gaps total = 21"
on the right. Small name tag "Anika" top-left. Numbers: 1–10, 21.

### question, 4 lines
Token row slides down (y = 700, scale 0.8). Full prompt card + choice row A–E (144, 192, 216, 240, 288) appear at once
at scene start.
- L1 ("Hi, I'm Vantee."): nothing new.
- L2: highlight "1, 2, …, 10" and "five pairs" in the prompt.
- L3: highlight "smaller number is subtracted from the larger" and "945". Numbers: 945.
- L4: highlight "add up to 21"; then each chip pulses as read. Numbers: 21, 144, 192, 216, 240, 288.

### asked, 2 lines
Prompt card shrinks to the top; token row back at y = 560.
- L1: goal strip "5 pairs → 5 gaps → add → must be 21". Numbers: 5, 21.
- L2: arcs draw the example (1,2), (3,4), (5,6), (7,8), (9,10), each pill "1", then a row `1 + 1 + 1 + 1 + 1 = 5` with a
  small red "too small" tag. Numbers: 1, 2, 3, 4, 5 (and the others said as "and so on" may show on tokens only).

### try1 (pause, hold 5)
`<Countdown seconds={5}>`, prompt card + choice row visible, calm.

### sol1-teams (chapter "Solution 1: top team, bottom team"), 4 lines
- L1: one generic arc between two blank tokens; the bigger end glows green, the smaller violet; gap pill reads
  "bigger − smaller". No numbers.
- L2: team board appears; labels "Top team (bigger)" green, "Bottom team (smaller)" violet; row
  `gaps total = Top − Bottom`. No numbers.
- L3: two rows: `1 + 2 + … + 10 = 55` then `Top + Bottom = 55`; then a third row `Top − Bottom = 21`.
  Numbers: 1, 2, 10, 55, 21.
- L4: the two rows add (slide together): `2 × Top = 76`, then `Top = 38` (green box, hold ≥ 2 s). Numbers: 76, 38.

### sol1-sets, 4 lines
Team board top row.
- L1: top row fills 6, 7, 8, 9, 10, sum `40`; a red-ish note `need 38: 2 less`. Numbers: 6, 10, 40, 2 (38 already shown).
- L2: token 6 slides out, 4 slides in → `4, 7, 8, 9, 10` = 38 ✓ (green check on the SUM, not on any choice). Numbers: 6, 4, 7, 8, 9, 10, 38.
- L3: second copy of the row below: 7 out, 5 in → `5, 6, 8, 9, 10` = 38 ✓. Numbers: 7, 5, 6, 8, 9, 10, 38.
- L4: ghost attempts fade in/out: `8 → 6` (red: "6 twice"), `10 → 8` (red: "8 twice"); and `6 → 5, 7 → 6` arrows landing
  on the second team. Text "repeats, or the same team". Numbers: 2 (+ the ghost numbers 8, 6, 10 shown small; acceptable
  as illustrations of "every other way"; keep them muted grey ≤ 1.5 s each).

### sol1-team1, 5 lines
- L1: header "2 top teams" (exactly). Left half: team 1 board. Numbers: 2.
- L2: top row 4, 7, 8, 9, 10 (green); bottom row 1, 2, 3, 5, 6 (violet). Numbers: those ten.
- L3: 4 glows; three arcs from 4 down to 1, 2, 3 flicker one at a time; badge `3 choices`. 5 and 6 get a red ✗ link to 4.
  Numbers: 4, 1, 2, 3.
- L4: 7, 8, 9, 10 fan to the remaining four bottom slots; row `4 × 3 × 2 × 1 = 24`. Numbers: 7, 10, 4, 3, 2, 1, 24.
- L5: row `3 × 24 = 72` (green box, hold ≥ 2 s). Numbers: 3, 24, 72.

### sol1-team2, 3 lines
Right half: team 2 board (team 1 shrinks to the left with its "72").
- L1: top 5, 6, 8, 9, 10; bottom 1, 2, 3, 4, 7. Numbers: those ten.
- L2: bottom 7 glows (tight one): arcs up to 8, 9, 10; badge `3 choices`; then `4 × 3 × 2 × 1 = 24` for the rest
  (4 numbers vs 1, 2, 3, 4). Numbers: 7, 8, 9, 10, 1, 4, 24.
- L3: `3 × 24 = 72`. Numbers: 3, 24, 72.

### sol1-total, 2 lines
- L1: a note "1 pairing → 1 top team" (no double count), then row `72 + 72` (no "=" result yet). Numbers: 72.
- L2: `= 144` appears big in success green; chip A gets the ✓ (chip row slides back in for this). Chime at end. Numbers: 144.

### sol2 (chapter "Solution 2: start from the bottom"), 6 lines
- L1: `Bottom = 55 − 38` then `Bottom = 17` (two rows). Numbers: 55, 38, 17.
- L2: violet row 1, 2, 3, 4, 5 = 15; then two bumps: 5 → 7 (row 1, 2, 3, 4, 7) and 4 → 6 (row 1, 2, 3, 5, 6), each sum 17.
  Numbers: 1, 5, 15, 7, 4, 6.
- L3: bottom team 1, 2, 3, 4, 7 above top team 5, 6, 8, 9, 10; 7 goes first: three arcs to 8, 9, 10; counter `3`.
  Numbers: 1, 2, 3, 4, 7.
- L4: then 4 → `4`, 3 → `3`, 2 → `2`, 1 → `1` counters, row `3 × 4 × 3 × 2 × 1 = 72`. Numbers: 4, 3, 2, 1, 72.
- L5: second team: bottom 1, 2, 3, 5, 6 vs top 4, 7, 8, 9, 10: 6 → 4 choices, 5 → 3, 3 → 3, 2 → 2, 1 → 1;
  row `4 × 3 × 3 × 2 × 1 = 72`. Numbers: 1, 2, 3, 5, 6, 4, 72.
- L6: card "Pick this when the small numbers are quicker to list". No numbers.

### traps (chapter "Common traps"), 5 lines
Chip row on top; each trap card in red.
- L1: chip B (192) red. Card "tight number: 4 partners, should be 3" and row `2 × 4 × 24 = 192` (2 and 24 are
  unspoken context; keep them smaller than 4, 3 and 192). Numbers: 192, 4, 3.
- L2: chip C (216) red. `3 × 72 = 216`, "3 teams?". Numbers: 216, 3, 72.
- L3: two arrows from 6, 7, 8, 9, 10: "7 − 2" and "6 − 1, 7 − 1", both landing on 5, 6, 8, 9, 10; a "counted twice" stamp.
  Numbers: 7, 2, 6, 1, 3.
- L4: chip D (240) red. `2 × 120 = 240`, a mini board where a top number sits above a bigger bottom number (e.g. top 4
  over bottom 6) with a red ✗ "6 − 4, not 4 − 6". Numbers: 240, 120.
- L5: chip E (288) red. `2 × 144 = 288`, "each pairing twice". Numbers: 288 (144 already revealed).

### variant (chapter "Your turn"), 2 lines
Token row 1–8 (same style, centers x = 470 + 140·(k−1)), four dashed arcs with "?" pills.
- L1: Numbers: 1, 8, 4.
- L2: badge "gaps total = 12". Numbers: 4, 12.

### try2 (pause, hold 5)
`<Countdown seconds={5}>`, variant question card visible.

### variant-answer, 6 lines
- L1: `Top + Bottom = 36`, `Top − Bottom = 12`, then `Top = 24` (green box, the TOP SUM). Numbers: 36, 12, 24.
- L2: top row 5, 6, 7, 8 = 26; swaps 5 → 3 and 6 → 4. Numbers: 5, 8, 26, 3, 6, 4.
- L3: team 3, 6, 7, 8 vs 1, 2, 4, 5: 3 → 1 or 2 (`2`), `3 × 2 × 1 = 6`, `2 × 6 = 12`. Numbers: 3, 6, 7, 8, 1, 2, 12.
- L4: team 4, 5, 7, 8 vs 1, 2, 3, 6: 6 → 7 or 8 (`2`), `2 × 6 = 12`. Numbers: 4, 5, 7, 8, 6, 12.
- L5: row `12 + 12`. Numbers: 12.
- L6: `= 24` big success green, chime at end. Numbers: 24.

### recap (chapter "Recap"), 2 lines
- L1: card "Gaps total = Top team − Bottom team" then "Count matches: tightest number first". No numbers.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Deal out ten cards at home, and hunt for your own top teams. See you soon!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook at 96 px: **"Hit 21 Exactly?"**. Figure: the token row 1–10 big, five arcs above it with "?"
gap pills, a "= 21" badge. Never 144, no choice row, no team sets, no 38.

## Title + thumb options
1. `945 Pairings, Gaps Sum to 21: How Many? | AMC 10 Counting` (57) + "Hit 21 Exactly?"  ← picked
2. `Five Pairs, Gaps Total 21: How Many Ways? | AMC 10 Counting` (59) + "1 to 10, Paired Up"
3. `Pair 1 to 10 So the Gaps Add to 21? | AMC 10 Counting` (53) + "945 Ways to Pair"
4. `Anika's Cards 1–10: Five Gaps, One Total | AMC 10 Counting` (58) + "Gaps Add to 21?"
5. `Split 1 to 10 Into Pairs: Gaps Sum 21 | AMC 10 Counting` (55) + "How Many Pairings?"
Picked 1 over 2: it opens with a concrete number from the problem (945) and the "how many out of 945" framing makes the
count feel findable; the thumb hook shares no word with it.
