# Build brief: 2026-12-24-zero-inside-to-thousand

AMC 8-style, Level 4. Question `amc_practice_amc8_mixed_template:c1-431`. Answer **181** (choice C, index 2). Variant (1 to 700) **124**.
Bank prompt (verbatim): "How many whole numbers from \(1\) to \(1000\) have at least one digit \(0\)?"
Choices A–E: 171, 180, 181, 190, 271.
Nearest video by wording `2026-10-30-multiples-of-4-6-9` is a different problem (NEAR, new script). No figure, nothing to scale.
Line numbers are 1-based inside each scene.

## Must not be on screen early
- Before sol1-total L6: 181 only on its choice chip, no ✓; L4 shows `180 + 1 = ?`, L5 keeps the "?".
- No 171, 180, 819, 729 outside the chips before the pause. No "none / opposite" hint before sol2.
- Before variant-answer L6: no 124. Variant card has no choices.

## Shared visual
White number cards, each digit in its own cell; a 0 cell glows green #0cc281. Hundred grid 10×10 (rows = tens digit, columns = ones digit).

## Scenes
- intro L1: number cards flick past (58, 307, 742, 90, 815) and stop on a card "? ? ?" with a magnifier. No tally.
- question L1: prompt card in; L2: highlight "1 to 1000"; L3: highlight "at least one digit 0"; L4: chips A–E light one by one.
- asked L1: cards 40 and 600 with glowing zeros, "1 zero or more". L2: 600 gets a "×1 number" tag, not ×2.
- try1: PauseCard, countdown 5, prompt and choices visible.
- sol1-small L1: 10×10 grid of 1–99 (blank cell first); 10, 20, 30, …, 90 light. L2: tally "1–99: 9".
- sol1-hundred L1: grid of 100–199, first column 100, 110, …, 190 green, "10". L2: first row 100–109 purple #7b61ff, "10".
  L3: cell 100 half green half purple, `10 + 10 − 1 = 19`.
- sol1-total L1: nine small grids labelled 100s … 900s, each "19". L2: `9 × 19 = 171`. L3: `171 + 9 = 180`. L4: card 1000 slides in with glowing zeros, "+1".
  L5: `180 + 1 = ?`. L6: `= 181`, chip C green (strong beat, chime at line end).
- sol2 L1: a long bar 1–1000 splits in two: "no zero" (grey) and "has a zero" (green, "?"). L2: digit slot with dial 1–9, "9 choices". L3: one slot `9`, two slots `9 × 9 = 81`.
  L4: three slots `9 × 9 × 9 = 729`. L5: card 1000 lands on the green side. L6: `9 + 81 + 729 = 819` on the grey part. L7: `1000 − 819 = 181`.
  L8: tip pill "at least one → count none".
- traps, red cards: L1 A `9 × 19 = 171` (small numbers and 1000 greyed). L2 B `171 + 9 = 180`, card 1000 outside. L3 E `1000 − 729 = 271`.
  L4 cards 7 and 42, `271 − 90 = 181` (9 + 81 = 90). L5 D `10 × 19 = 190`. L6 card 05 crossed out → 5; "1–99: 9, not 19".
- variant L1: card "1 to 700, at least one digit 0". try2: PauseCard, countdown 5.
- variant-answer L1: slots `9`, `81`. L2: first dial only 1–6, `6 × 9 × 9 = 486`. L3: card 700 set aside. L4: `9 + 81 + 486 = 576`. L5: `700 − 576 = ?`.
  L6: `= 124`, green badge.
- recap L1: split bar "all − none = at least one". L2: card 1000 pulses. L3: `<SignOff text="Happy hunting!" />`.

## Traps (one line each)
A 171: three-digit numbers only (bank note). B 180: forgot 1000 (bank note). D 190: gave 1–99 nineteen like the other hundreds.
E 271: subtracted only the 729 three-digit numbers with no zero (bank note).

## Thumb
Chip "AMC 8 Practice". Hook "Spot the Zeros!". Figure: cards 58, 307, 742, 90 under a magnifier, big "?". Never 181, no 19 or 729, no split bar.
