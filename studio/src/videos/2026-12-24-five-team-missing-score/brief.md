# Build brief: 2026-12-24-five-team-missing-score

Question `amc_practice_amc8_mock_test_template:c2-710` (level 5). Answer **1** (choice B, index 1). Variant (four teams with 9, 8, 7 and 0) answer **4**.
Parent: `2026-11-29-smudged-league-score` (TWIN: FOUR teams with 7, 5, 4 there, answer 0). `narration.json` and `verify.py` are the contract.
Line numbers are 1-based within a scene (`at()` is 0-based). Copy the parent's helpers, change the data. Numbers ≥ 48 px, stage above y ≈ 860. Nothing to scale.

Prompt (verbatim): "Five teams play a soccer tournament. Each team plays every other team once. A win gets \(3\) points, a tie gets \(1\) point for each team, and a loss gets
\(0\) points. The table shows the points of four teams. How many points did team E get?" Table: A 10, B 7, C 5, D 4, E ?.
Choices: A 0, B 1, C 2, D 3, E 4.

## Big changes from the parent
- **Teams are named A to E here** (the bank's names; the voice says "team A"). Badges are round with the letter: A green, B violet, C amber, D teal, E grey. Answer chips are
  square and lead with the VALUE, small choice letter, so "team B" and "choice B" don't mix. The voice never says a choice letter.
- Five rows, each team plays 4 games, league = 10 game tiles (2 rows × 5), not 6.
- Team E's cell: the parent's ragged blot, or a plain "?". Never round or empty (reads as 0).

## Records (W T L)
A 3 1 0 · B 2 1 1 · C 1 2 1 · D 1 1 2 (or 0 4 0, ruled out in sol1-teamd) · E 0 1 3.

## Not on screen too early
- Before the pause: table shows only team + points; no W / T / L, no "10 games", no 30.
- 1 as team E's points or ✓ on its chip: not before sol1-total L5 (L4 shows `27 − 26 =` with an empty slot). E's record 0 1 3: from sol1-check on.
- Variant's 4 not before variant-answer L6 (L5 shows `28 − 24 =`, "3 + 1" not added up).

## Scenes
- **intro** (1): parent Intro, five-row table with team E's score missing.
- **question** (5): parent Question; card + five chips from L1. L3 legend W 3, L 0, T 1 each. L4 rows light in turn. L5 chips pulse.
- **asked** (1): "Each team: 4 games", 4 game dots per team. **try1**: parent Pause.
- **sol1-records** (6): parent Records, 4 game slots per card. L2 `3 + 3 + 1 + 1 = 8`, "not enough" (true sum, no strike). L3 W W W T, `9 + 1`. L4 team B: `3 + 1 + 1 + 1 = 6`,
  `3 × 3 = 9` red tags, then W W T L. L5 team C: `1 + 1 + 1 + 1 = 4`, `3 + 3 = 6` red tags, then W T T L. L6 team D: two cards side by side, W T L L and T T T T.
- **sol1-pool** (4): parent Total L1–L3. L1 `5 × 4 = 20`, `20 ÷ 2 = 10 games`. L2 win tile 3, tied tile `1 + 1 = 2`. L3 `10 × 3 = 30`, "each tie: −1".
  L4 `10 + 7 + 5 + 4 = 26`, `30 − 26 = 4` → "at most 4 ties".
- **sol1-teamd** (3): L1 card T T T T for D, line D–E "tie". L2 `1 + 1 + 2 + 4 + 1 = 9` ("at least"), order A, B, C, D, E. L3 spots pair into 5 tied tiles, "5 > 4", cross out the T T T T card.
- **sol1-total** (5): L1 D's row fills 1 1 2, `1 + 1 + 2 + 1 = 5 tie spots`. L2 one spot left alone, links to team E. L3 "at least 3 tied games", `30 − 3 = 27`.
  L4 `27 − 26 =`, "at most" / "its tie: at least" brackets. L5 the 1 lands, chip 1 ✓, chime at line END.
- **sol1-check** (2): ten game tiles or a 5 × 5 crosstable. Ties A–B, C–D, C–E. Wins A over C, D, E; B over D, E; C over B; D over E. Points recount 10, 7, 5, 4, 1 with ticks.
- **sol2** (6): parent Sol2 scale. L3 `3 + 2 + 1 + 1 = 7 wins`, `4 losses`. L4 E: `L − W = 3`, 4 games → 0 W 1 T 3 L, 1 point. L5 D as T T T T: 6 wins, 2 losses, E = L L L L,
  red clash "D–E was a tie". L6 when-to-use pill.
- **traps** (4), one card per wrong choice: L1 value 4: `30 − 26 = 4`, "ties ignored". L2 value 3: `29 − 26 = 3`, "one tie", team C's two T slots flash.
  L3 value 2: `28 − 26 = 2`, "two ties", D's T slot flashes "left out". L4 value 0: `30 − 4 − 26 = 0`, "four ties", D as T T T T, then the D–E tie gives E a point.
- **variant** (2): new table with rows 9, 8, 7, 0, ? (plain badges P, Q, R, S, T or colours only; the voice names no letters). No choices. **try2**: parent Pause2.
- **variant-answer** (6): L1 records 3 0 1, 2 2 0, 2 1 1. L2 zero team 0 0 4; arrow "beat it", fifth team gets a W slot (3). L3 `2 + 1 = 3 tie spots`, "odd", fifth team gets a T slot.
  L4 `30 − 2 = 28`, `9 + 8 + 7 + 0 = 24`. L5 `28 − 24 =`, W and T slots glow. L6 the 4 lands, badge, chime at line END.
- **recap** (3): parent Recap. L3 `<SignOff start={at(scene, 2, 0.1)} text="See you next season!" />`.

## Thumb
Chip "AMC 8 Practice", hook **"Fill the Gap?"** (last word red). Parent's table with five rows: A 10, B 7, C 5, D 4, E ragged blot. No records, no 26 or 30, never 1.
