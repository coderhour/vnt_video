# Build brief: 2026-12-24-double-and-triple-clues

Answer **38** (index 2, choice C). Variant (N a multiple of 3, 2N leaves 3 by 5, 3N leaves 5 by 7) answer **39**.
NEAR; nearest `2026-11-16-three-remainders` (three plain remainder rules, largest three-digit number): nothing reused, don't copy its list-climb look.

Question `amc_practice_amc8_number_theory_template:c1-595` (level 4). `narration.json` and `verify.py` are the contract.

Bank prompt (verbatim): "A positive whole number \(N\) leaves a remainder of \(2\) when divided by \(3\). Also, \(2N\) leaves a remainder of \(1\) when divided by \(5\), and \(3N\) leaves a remainder of \(2\) when divided by \(7\). What is the smallest possible \(N\)?"
Choices in order: \(17\), \(23\), \(38\), \(73\), \(108\)

## Global rules
- 1920×1080, stage above y ≈ 860. px coordinates, y down. Lines below are 1-based within each scene (`at()` is 0-indexed).
- question: full prompt card and the five choice chips on screen by ~8 s; each chip pulses as it is said.
- Pause scenes (hold 5): `<PauseCard>` / `<Countdown seconds={5}>`, question (or variant card) still visible, calm.
- Show only the numbers a line says. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, `\dfrac`. Traps red `#ef4343`, right `#21c45d`, primary `#0cc281`, secondary `#7b61ff`.
- Answer reveals: chime at the end of the line; the one strong motion beat. Last recap line: `<SignOff start={at('recap', 2, 0.1)} …>`.
- No "mod", no "≡". Write "÷ 5 leaves 3". Say "leftover" on screen the way the voice does.

## Not on screen before
- "N ÷ 5 leaves 3": sol1-five L5. "N ÷ 7 leaves 3": sol1-seven L2. 35: sol1-merge L1. 38 as a value: sol1-merge L5 (before that write "3 + 35"). Ending digits 3 / 8: sol2 L2.
- Variant: leftover 4 and 35: variant-answer; 39: variant-answer L5 (before that "4 + 35"); 78, 117: L6.

## Shared visual: three clue cards
Three cards in a row: "N ÷ 3 leaves 2" (green), "2N ÷ 5 leaves 1" (violet), "3N ÷ 7 leaves 2" (orange). They shrink to the top (y ≈ 130) after the pause; a card flips when its clue becomes a clue about N.
No figure to scale, so nothing off-scale is needed.

## Scenes
- intro: a door with "N = ?"; two shadows on the floor behind it, "2N" and "3N".
- question: L2 a big "N"; L3–L5 one clue card per line; L6 "smallest N = ?" and the chips.
- asked: L1 11 dots in two rows of 5 boxed, 1 dot left. L2 the letters N, 2N, 3N on the cards pulse in turn.
- sol1-five: L1 cards at the top, "clue about N?" under cards 2 and 3. L2 bar of N: some 5-blocks plus a leftover block, 0–4 beside it. L3 the bar doubles: all 5-blocks stay 5-blocks, two leftover blocks. L4 table with three rows: leftover 0 1 2 3 4; doubled 0 2 4 6 8; take out 5: 0 2 4 1 3 (row by row, in step with the voice). L5 the column 3 → 6 → 1 lights; card 2 flips to "N ÷ 5 leaves 3".
- sol1-seven: L1 table: leftover 0–6; tripled 0 3 6 9 12 15 18. L2 third row 0 3 6 2 5 1 4; column 3 → 9 → 2 lights. L3 card 3 flips to "N ÷ 7 leaves 3".
- sol1-merge: L1 "N − 3 = multiple of 5 and 7 → multiple of 35" (small note: 5 and 7 are different primes). L2 list tiles "3", "3 + 35", "3 + 2 × 35", "…". L3 tile 3: "÷ 3 leaves 0", red cross. L4 tile "3 + 35": "36 + 2", leaves 2, tick. L5 the tile turns into **38**, chip ✓.
- sol2: L1 "2N ends in 1 or 6". L2 1 crossed out ("odd"); "N ends in 3 or 8" (3 → 6, 8 → 16 as small arrows). L3 tiles 3, 8, 13 with badges "leaves 0 / 2 / 1"; 3 and 13 crossed, 8 ticked. L4 number line 8, 23, 38 with jumps of 15 (note "15 = 3 × 5"). L5 rows "3 × 8 = 24 = 21 + 3", "3 × 23 = 69 = 63 + 6", red crosses. L6 "3 × 38 = 114 = 112 + 2", tick.
- traps: L1 **23** card 3 with "3N" misread as "N" in red. L2 "3 × 23 = 69, leaves 6". L3 **17** cards 1 and 3 ticked, card 2 crossed: "34 leaves 4". L4 **73** the list 3, 38, 73 with "73 = 72 + 1". L5 **108** next tile, "108 = 3 × 36".
- variant: three new cards "N = multiple of 3", "2N ÷ 5 leaves 3", "3N ÷ 7 leaves 5".
- variant-answer: L1 the 5-table, column 4 → 8 → 3. L2 the 7-table, column 4 → 12 → 5. L3 tiles "4" (crossed) and "4 + 35". L4 the second tile glows. L5 **39**. L6 "78 = 75 + 3", "117 = 112 + 5".
- recap: L1 card "3N" flips to "N"; L2 list with ticks; L3 sign-off "Happy puzzling!".

## Traps in one line
23 = the triple's leftover used as N's; 17 = fails only the five rule; 73, 108 = later on the 3-plus-35s list, fail the three rule.

## Thumb
Hook "Can You Unmask N?" (red "Unmask N"). Figure: a masked "N" tile with two clue cards "2N ÷ 5 → 1" and "3N ÷ 7 → 2". No table, no list, no choices.
