# Builder brief: 2026-11-30-wait-for-both-dice

Question `amc_practice_amc10_mixed_template:c2-052`. Answer **C, 27/4** (verify.py asserts it: exact, series and Monte Carlo).
54 lines. Hook pattern: surprise (as assigned). Sign-off: "Keep that pencil moving!".
Title: "Think It's 9 Rounds? Nope! | AMC 10 Expected Value". Thumb hook: **"Wait for BOTH?"**.
Colors: Ann = primary green #0cc281, Bob = secondary purple #7b61ff, "both stop" = gold/amber, "nobody stops" = light grey. Traps red #ef4343, correct #21c45d.

## Core visual: two players + round tracks
Left: two big dice icons, labelled "Ann" (green, her stopping face 6 outlined) and "Bob" (purple, faces 5 and 6 outlined).
Right / below: two horizontal round tracks (Ann on top, Bob below), tokens for rounds 1, 2, 3, ... A stop = a flag on a token.
Never place flags at averages that reveal 27/4 before the reveal (sol line 7 of `left`).

## Scenes
- **intro** (figure from frame 0: both dice + labels). L0: under Ann "≈ 6 rounds", under Bob "≈ 3 rounds" (show "6" and "3", nothing else).
  L1: "6 + 3 = 9" appears, then a red strike + "≠" so it reads "both ≠ 9". Do not show any other number.
- **question**: L0 "Hi, I'm Vantee." name line. L1–L4 full question card (text of prompt) with the two dice; by ~8 s the card is up.
  L5 choice row with KaTeX \dfrac: (A) 9/4 (B) 6 (C) 27/4 (D) 15/2 (E) 9.
- **asked**: L0 "expected = average over many games" note. L1 highlight Bob's faces 5, 6 ("2 of 6") and Ann's face 6 ("1 of 6").
  L2 highlight "both have stopped" in the question; label "game ends at the LATER stop".
- **try1**: pause card, Countdown seconds={5}, question visible.
- **single** (chapter "One player's wait"): one die, a single track. L1: "E" = average wait; branch arrow: roll once → 1/6 "six! stop" / 5/6 "no six → back to start".
  L2: arrow looping back to start, label "dice have no memory". L3 equation rows (one per row):
  `E = 1 + \tfrac56 E` → `\tfrac16 E = 1` → `E = 6`. L4: Bob: chance 1/3 (2/6) → `3` rounds; show "chance 1/n each round → n rounds on average" for n = 6 and n = 3.
- **grid** (chapter "First stop, then the rest"): 6×6 grid, columns = Ann's die 1..6 left→right (header "Ann"), rows = Bob's die 1..6 top→bottom (header "Bob").
  So Ann's 6 = rightmost column, Bob's 5 and 6 = bottom two rows. Cells (Ann a, Bob b) at x = 700 + 90(a−1), y = 200 + 90(b−1), cell 84 px (stage above 860).
  L1: label axes, "36 equally likely". L2: shade the top-left 5×4 block (cols 1–5, rows 1–4) grey, "5 × 4 = 20 nobody stops"; the other 16 cells light up: "16 / 36".
  L3: `\dfrac{16}{36} = \dfrac49` → "first stop after `\dfrac94` rounds" (1 over 4/9).
- **left**: same grid. L0 keep only the 16 cells bright. L1 col 6 rows 1–4 green (4 cells, "only Ann stops → Bob left, +3"). L2 rows 5–6 cols 1–5 purple (10 cells, "only Bob stops → Ann left, +6").
  L3 col 6 rows 5–6 gold (2 cells, "both → +0"). Check: 4 + 10 + 2 = 16 shown.
  L4 row `\dfrac{4\cdot3 + 10\cdot6 + 2\cdot0}{16}`; L5 `= \dfrac{72}{16} = \dfrac92`.
  L6 total `\dfrac94 + \dfrac92 = \dfrac{27}{4}` → Answer badge C, chime at line END.
  L7 side note: `\dfrac{3+6}{2} = \dfrac92` "luck, not a rule" (small amber caution tag).
- **trick** (chapter "Later plus earlier"): two round tracks 1..10. L1: Bob's flag at round 2, Ann's at round 8. L2: bars "later 8 + earlier 2 = 10" and "Ann 8 + Bob 2 = 10", same two numbers swap colors.
  L3 row: `\text{later} = \text{Ann} + \text{Bob} - \text{earlier}`. L4: `6 + 3 - \dfrac94`; L5 `= \dfrac{27}{4}` green check. L6: tag "need the LATER wait? find the earlier one".
- **traps** (chapter "Common traps"): red trap cards, one per line:
  E: `6 + 3 = 9` with the two waits drawn end-to-end on one track (then overlapping, L1). B: `6` "Bob may still be rolling". A: `\dfrac94` "first stop, not last".
  D: L3–L4 `3 + \dfrac92 = \dfrac{15}{2}` ("3" crossed, real first stop is 9/4). L5: number line 0..10 with 6 and 9 marked, bracket "between 6 and 9", A, B, E greyed out (C and D remain).
- **variant** (chapter "Your turn: a variant"): coin icon "Cara: stop on heads" (1/2), die "Dan: stop on 5 or 6" (1/3). L1 the question. try2: Countdown seconds={5}.
- **variant-sol**: L0 `2` and `3`. L1 `\dfrac12\cdot\dfrac23 = \dfrac13` nobody stops. L2 `1 - \dfrac13 = \dfrac23` → first stop `\dfrac32`.
  L3 `2 + 3 - \dfrac32 = \dfrac72` answer badge, chime at line end. (Optional small note, not spoken: plain average 5/2 would give 4, wrong.)
- **recap** (chapter "Recap"): L0 `\text{later} = \text{wait}_1 + \text{wait}_2 - \text{earlier}`; L1 `\text{earlier} = \dfrac{1}{P(\text{someone stops})}`.
  L2 `<SignOff text="Keep that pencil moving!" />`.

## Thumb
Chip "AMC 10 Practice", hook **"Wait for BOTH?"** (96 px, BOTH in green). Figure: two big dice, a green one showing 6 ("Ann") and a purple one showing 5 ("Bob"),
over two round tracks of tokens 1..9 with "?" flag at the end. No answer, no 27/4, no choice row.
