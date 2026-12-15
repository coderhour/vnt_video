# Review: 2026-12-15-pay-to-redraw (Opus, independent)

Math re-solved blind and correct. Net(c) = (c+10)/2 − (c−1)/(11−c): c=5 → 41/6, c=6 → 7, c=7 → 7, c=8 → 20/3, all others lower
(1: 11/2, 2: 53/9, 3: 25/4, 4: 46/7, 9: 11/2, 10: 1). `verify.py` → OK (7, D; variant 4). Start-over equation 10V = 40 + 5(V−1) → V = 7,
V − 1 = 6 = cutoff ✓. Variant 6V = 18 + 2(V−1) → V = 4, cutoff 4 ties (5 − 1 = 4) ✓. Every trap story true as spoken (A = never redraw,
B = cutoff 8, C = cutoff 5 with 5 < 6, E = 8 without the payments). No answer leak: no 6/7 card highlighted before sol1-six, pause cards
clean, variant 4 only on variant-sol L5. Packaging OK: intro 5.2 s, full question + choices at 5.2 s, title 58 chars with no answer,
thumb "What's Your Best Move?" shares no word with the title and reads at phone size (card backs, no faces), chapters all ≥ 10 s,
"(Level 5 of 5)", pinned_comment present, 5:00 long. Gunner is distinct in hooks.txt. Near-twin stop-while-ahead: no copied visuals.

## Fixes

1. **MUST: sol1-table, the cutoff table (`Table`, `RH`/`TALL`).** The `\dfrac` net cells overflow their rows: 41/6 sticks out of
   row 5 at the top and bottom, and its "6" almost touches row 6's net "7" (f 4290: the 6 ends at y ≈ 462, the 7 starts at y ≈ 458);
   the "3" of 20/3 runs out of row 8 into row 9. Row 6 is a 46 px box holding 50 px text, visibly thinner than row 7.
   Fix: `RH = t => TALL.includes(t) ? 136 : t === 6 ? 64 : 36` (grey rows 1–4, 9, 10 drop to 36 px; their labels stay 50 px,
   set `lineHeight: '36px'`). Rows end at 146 + 6·36 + 64 + 3·136 + 9·2 = 852 < 860. Check f 4290 again.
2. **MUST: sol1-table, table header.** "cutoff keepers avg kept" runs together as one phrase (the 48 px words fill their columns
   edge to edge, no gap). Fix: `TX = 920`, `COLS = [160, 200, 220, 150, 220]` (ends at x = 1870), and move the "tie!" chip
   40 px left so it still sits left of the table between rows 6 and 7.
3. **NICE: sol2 L8.** The voice says "That's why cutoff seven tied", but no 7 is on screen (shown == said). Change the amber chip
   text "the tie in the table" → "why cutoff 7 tied".
4. **NICE: sol1-table L3.** The six $1 coins pop in late: at "six" (f 3650) none are up, at f 3700 only 3½, all 6 only at
   L4 start (f 3730). Start the coin stagger at `wf(scene, 2, 'six')` with 3-frame steps so all six are up by "redraws" (f 3678).
5. **NICE: sol1-table L6.** The choice row (with the plain "D 7" chip) first appears in this lead-in line. Not a leak, but the brief
   says nothing new with 7 here: bring the choice row in on L7 together with the ✓, or keep it from L1.
6. **NICE: sol1-rule L2.** The generic cutoff line ends its slide sitting on top of card 2 (end-of-line still). Let it keep moving
   or park it in a gap between two cards (e.g. halfway between cards 4 and 5 is fine, it is unlabelled), not across a card face.
7. **NICE: wording echo of this batch's 2026-12-15-six-card-gamble** (same "keep or redo" theme): question L2 "Today's AMC
   10-style puzzle: … cards, numbered one to …" and asked "Expected … means your average over many games" are almost word for word
   six-card-gamble's question L2 and asked. If re-voicing anyway, use: question L2 "Here's an AMC 10-style puzzle: ten cards in a box,
   numbered one to ten." and asked L1 "Net gain is your card minus the dollars you paid. Expected means the long-run average per game."
   (one-reroll-twenty and keep-flip-or-reroll: no copied wording or visuals.)
8. **NICE: table fraction size** (builder note). The cells use `Tex size={48}`, at the 48 px floor but under the brief's 56 px for
   KaTeX rows. With fix 1's 136 px tall rows, `size={52}` fits (a 52 px \dfrac is about 135 px tall); don't go below 48.

## Fixed
1. done: RH 136 / 64 (row 6) / 36, grey rows shrunk, bars re-fit; row 6 and rows 5/8 no longer collide (checked on stills).
2. done: TX 920, COLS [160,200,220,150,220], tie chip moved 40 px left; header words now separated.
3. done: chip "why cutoff 7 tied".
4. done: coins start at "six" of L3, 3-frame steps.
5. done: choice row now starts on L7 with the check.
6. done: sweep line parks between cards 4 and 5 after 96 frames.
7. done: reworded question L2 and asked L2 as suggested (TTS check clean, words.json rebuilt); chip text "expected = long-run average per game".
8. done: table Tex size 52.
Note: grey-row digit labels (50 px in 36 px rows) sit tight but legible.
