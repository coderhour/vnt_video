# Build brief: 2026-11-29-snack-machine-coins

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-818` (difficulty 5). Answer **26** (third choice,
C, index 2). Variant (same coins, 40 cents) answer **44**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus `captions` overrides. Line numbers below are 1-based within each scene
(`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No to-scale figure.** No lengths or areas: this is a counting video. Visuals are coin tokens, a row of slots, a
snack-machine coin slot, case cards and a table. Nothing can act as a ruler, so there is no off-scale concern.

Bank prompt (verbatim on the question card): "Rob pays for a \(35\)-cent snack by putting coins into a machine one at a
time. He uses only nickels, dimes and quarters, and the order he puts them in matters. In how many ways can he pay
exactly \(35\) cents?"
Choices (in this order): 21, 23, 26, 29, 34. Chips may carry letters A–E (no letter collision here), but narration never
says letters, so every highlight is **by value**.

Hook pattern: **real-world setup** (person + question): "Rob pays for a snack one coin at a time. How many different
orders work?" No size claim, no choice ruled out, no method named.

## Coin tokens (shared visual)
Round tokens, ~110 px diameter (scale down in rows): **N** nickel = grey/silver `#b8bec7`, label "5¢" (in nickel units
scenes: small "1" under it); **D** dime = smaller (~90 px), pale silver with purple ring `#7b61ff`, "10¢" ("2");
**Q** quarter = bigger (~130 px), primary green ring `#0cc281`, "25¢" ("5"). Identical coins of one kind must look
identical (this matters for the 29 trap). Reuse them everywhere.
Slots: a row of rounded empty boxes (one per coin) with a left→right arrow labelled "into the machine" (order).

## Global rules
- Pre-pause scenes (intro, question, asked, try1) show no case split, no "7", no nickel units, no table, no 21/5 totals.
- **21** as a running total first appears at sol1-noq L6. When it does, **do not light the 21 chip** (a wrong choice).
  Case-2 total **5** at sol1-q L4. **26** first appears at sol1-q L5 (reveal: green check on the 26 chip, chime at the
  END of the line).
- The sol2 table stops at the 35 row; never pre-draw a 40 row. The 40 row and **44** appear only in variant-answer
  (44 only on L4, chime at end of line). variant / try2 cards show only the variant question (no choices, no 44).
- Shown == said: the numbers listed per line below are the full set of NEW numbers on screen for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Trap cards in error red `#ef4343`; correct
  counts in success `#21c45d`.
- Counting orders: slide ONE coin through the slots with faint ghosts and a ×n counter (SKILL §5). Never pop all copies
  at once. Step slot to slot, no smooth tween through in-between positions.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: a simple snack-machine front (rounded rect, a coin slot, a snack with a "35¢" price tag) on the left; three
coin tokens N, D, Q on the right. On "one coin at a time" a coin drops into the slot. "How many different orders?" pill
fades in at "How many". Numbers: 35 (price tag) only.

### question, 4 lines
Machine shrinks to the top-left; **full prompt card and the five choice chips land together on L1** ("Hi, I'm
Vantee."), so both are on screen by ~6 s (hard requirement: by ~8 s).
- L2: highlight "35-cent snack" and "one at a time". Numbers: 35.
- L3: highlight "nickels, dimes and quarters" and "the order … matters".
- L4: highlight "exactly 35 cents", then pulse each chip as its value is said: 21, 23, 26, 29, 34.

### asked, 2 lines
Right panel "What we know".
- L1: three tokens with values: N = 5¢, D = 10¢, Q = 25¢. Numbers: 5, 10, 25.
- L2: two 2-slot rows: [D][N] ≠ [N][D] with a "≠" between and the label "different ways". No totals shown
  (15¢ is not said).

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + chips still visible, calm.

### sol1-split (chapter "Solution 1: quarter or no quarter"), 2 lines
- L1: the three tokens again, labels morph: N: 5¢ → **1**, D: 10¢ → **2**, Q: 25¢ → **5** (header "count in nickels").
  Numbers: 1, 2, 5.
- L2: target badge "need 7". Row `Q + Q = 10 > 7` with a red ✗. Then two case cards side by side: "Case 1: no quarter"
  (left), "Case 2: 1 quarter" (right). Numbers: 7, 2, 10, 1.

### sol1-noq, 6 lines
Case-1 card expands to the stage; a running tally column on the right ("by dimes").
- L1: 7 slots filled with N. Tally row "0 dimes: 1". Numbers: 0, 7, 1.
- L2: 6 slots: 1 D + 5 N; the D steps slot to slot through all 6 positions (ghosts), counter ×6. Tally "1 dime: 6".
  Numbers: 1, 5, 6.
- L3: 5 empty slots; two D tokens hover above; 3 N wait at the side. Numbers: 2, 3, 5.
- L4: row `5 × 4 = 20` then `20 ÷ 2 = 10` (show two dimes swapping places to the same picture: "same order"). Tally
  "2 dimes: 10". Numbers: 5, 4, 20, 2, 10.
- L5: 4 slots: 3 D + 1 N; the N steps through 4 spots, ×4. Tally "3 dimes: 4". Numbers: 3, 1, 4.
- L6: "4 dimes = 40¢" with red ✗. Tally sum `1 + 6 + 10 + 4 = 21` (21 in dark text, NOT on the chip). Numbers: 4, 40,
  1, 6, 10, 21.

### sol1-q, 5 lines (hold 1.0)
Case-2 card on the stage.
- L1: Q placed; "10¢ left" splits into two options: [N][N] or [D]. Numbers: 1, 10, 2.
- L2: 3 slots: Q + N + N; the Q steps through 3 spots, ×3. Numbers: 3.
- L3: 2 slots: Q D, then D Q. ×2. Numbers: 1, 2.
- L4: `3 + 2 = 5`, then `21 + 5 = ?`. Numbers: 3, 2, 5, 21.
- L5: `= 26` in success green, big; the 26 chip gets the check; confetti optional; chime at END of line. Numbers: 26.

### sol2 (chapter "Solution 2: watch the last coin"), 10 lines
- L1: a slot row with the LAST slot glowing, "?" in it.
- L2: three branches from the last slot: N → "before it: 30¢", D → "25¢", Q → "10¢". Numbers: 30, 25, 10.
- L3: row `ways(35) = ways(30) + ways(25) + ways(10)` (write "ways(35¢)" in plain text, no LaTeX function names needed).
  Numbers: 35, 30, 25, 10.
- L4–L8: a vertical table (cents | ways), rows filled one per line: L4 rows 0¢ → 1, 5¢ → 1 (Numbers: 5, 0, 1);
  L5 10¢ → `1 + 1 = 2`, 15¢ → `2 + 1 = 3` (Numbers: 10, 5, 0, 2, 15, 1, 3); L6 20¢ → `3 + 2 = 5`, 25¢ →
  `5 + 3 + 1 = 9` with the "+1" tagged "lone Q" (Numbers: 20, 3, 2, 5, 25, 1, 9); L7 30¢ → `9 + 5 + 1 = 15`, "+1" tagged
  "Q after N" (Numbers: 30, 9, 5, 1, 15); L8 35¢ → `15 + 9 + 2`, arrows from the 30, 25 and 10 rows (Numbers: 35, 15, 9, 2).
  For each row, light the rows it adds (5 and 10 below; also 25 below once quarters fit).
- L9: `= 26` green, chime at END of line. Numbers: 26.
- L10: a "When?" pill: "bigger amounts, messy cases".

### traps (chapter "Common traps"), 6 lines
One red card per wrong choice, chip value on the card.
- L1: card **21**: "no-quarter count only", the Case-2 card greyed/crossed. Numbers: 21.
- L2: card **23**: Q D ✓ counted, Q N N ✗ forgotten; `21 + 2 = 23`. Numbers: 23, 2, 21.
- L3: card **29**: two nickels labelled N₁ and N₂ (coloured differently). Numbers: 29, 2.
- L4: the six orders of Q, N₁, N₂ listed; `3 × 2 × 1 = 6`; `21 + 6 + 2 = 29`. Numbers: 3, 2, 1, 6, 21, 29.
- L5: labels drop off, the six rows collapse in identical pairs to 3 rows; "only 3". Numbers: 2, 3.
- L6: card **34**: "Case 1 + Case 2 = every way" with `21 + 5 = 26`; 34 crossed. Numbers: 34, 2, 26.

### variant (chapter "Your turn: a forty-cent snack"), 2 lines
Machine with a "40¢" tag, same three tokens, "order matters" arrow. Numbers: 40. No choices.

### try2 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, variant card visible.

### variant-answer (chapter "Forty cents: the answer"), 4 lines
- L1: the sol2 table returns (0¢ … 35¢ rows); a new empty 40¢ row appears.
- L2: three arrows from the 35, 30 and 15 rows to the 40 row. Numbers: 35, 30, 15.
- L3: `26 + 15 + 3` in the 40 row. Numbers: 26, 15, 3.
- L4: `= 44` green, chime at END of line. Numbers: 44.

### recap (chapter "Recap"), 3 lines
- L1: two case cards "no quarter" | "1 quarter" under the header "Split by the big coin".
- L2: under each card, a small slot row with a ghost coin sliding; "+" between cards.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Grab some pocket change and race a friend to list every order. Enjoy the snack!" />`

## Packaging
Title + thumb-hook pairs considered:
1. "Rob's 35¢ Snack: How Many Coin Orders? | AMC 8 Counting" / "Nickel, Dime, Quarter?" ← picked
2. "Pay 35¢ One Coin at a Time: How Many Ways? | AMC 8 Counting" / "Order Matters!"
3. "35 Cents, Coin by Coin: How Many Orders? | AMC 8 Counting" / "Which Goes In First?"
4. "Nickels, Dimes, Quarters in Order | AMC 8 Counting" / "Pay 35¢?"
5. "Order Matters: Paying 35¢ in Coins | AMC 8 Counting" / "Rob's Snack?"
Picked 1: a name and the price lead, "Coin Orders" carries the twist; beats 2 because "How Many Ways?" is a generic
phrase already used on this channel and 2 runs longer.

Thumb (`Thumb` on `lib/Thumb.tsx` `ThumbFrame`): chip "AMC 8 Practice", hook "Nickel, Dime, Quarter?" at 96 px, figure:
the machine slot with three big tokens N, D, Q queued in front of it and a "35¢" tag. No 26, no choice row, no table.
