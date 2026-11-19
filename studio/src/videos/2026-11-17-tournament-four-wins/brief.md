# Builder brief: 2026-11-17-tournament-four-wins

Question `amc_practice_amc8_mock_test_template:c2-792` (no bank figure). Answer **C = 5**. Variant answer **7**.
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 51 lines. Hook pattern: trap-first (the trap is 6).

Choices (letters fixed): A 3, B 4, C 5, D 6, E 7.
Prompt on screen: "Seven teams play a tournament. Each team plays every other team once, and every game has a winner.
What is the largest number of teams that can win at least \(4\) games each?"

## Global rules
- Never show 5 as an answer (badge, "= 5", highlight of choice C) before `build` L7 on the word "five". Line `bound` L3
  shows "5 × 4 = 20" as a *test*, not the answer: no check mark on choice C, no green badge there.
  Never show 7 as the variant answer before `variant-answer` L4 (variant L0/L1 show "9 teams", "5 wins", no 7;
  `variant-answer` L2 shows "7 × 5 = 35" as a test; the answer badge and chime only on L4's "seven").
- **Team tokens** (central object): round discs ~110 px, letter ≥ 56 px inside. Before `build` they are unnamed
  (just 7 grey discs, or labelled 1–7 is NOT wanted: keep them blank until `build` L1 names them A–G).
  Strong teams (A–E) = primary green `#0cc281` fill, white letter. Weak teams (F, G) = light grey fill, dark letter.
- **Game = a line between two discs** (7 discs on a heptagon = 21 chords). A decided game = arrow from winner to loser
  (purple `#7b61ff`, arrowhead on the loser's side). Don't draw all 21 arrows at once except where stated; use a ×n counter.
- **Win tally** per disc: a small chip under each disc "W: n" (≥ 48 px), counting up as arrows land. No tally may sweep
  through choice values before the reveal in a way that reads as an answer (tallies are per-team wins, that's fine).
- Equation rows on a right panel (KaTeX ≥ 48 px, `\dfrac` for fractions, `\times` for times). One idea per row; longest
  row must end before x ≈ 1880. Stage above y ≈ 860.
- Red `#ef4343` = impossible / trap; green `#21c45d` check = works.
- No "C(n,2)", no "!" anywhere. Write `\dfrac{7\times 6}{2}` etc.

## intro (1 line, chapter "The question")
- L0: from frame 0: seven blank discs on a heptagon. Six of them light up green, each with a chip "4 wins?" (shown
  numbers: 6 teams, 4). On "the wins run out", a supply bar / jar labelled "wins" drains to empty with a red ✗ over
  the six-team chip "6 teams?". Shown numbers: **6**, **4**. No 21 or 24 yet (they get their "where from" later).

## question (4 lines) — full prompt + choices by ~8 s
- L0: prompt card (text above); the 7 discs shrink to the side, all 21 game chords fade in lightly (grey) as
  "every pair plays once". Shown: 7.
- L1: Mark-sweep "every game has a winner"; small chip "no ties".
- L2: Mark-sweep "at least 4 games each" and "largest number of teams".
- L3: Choices row A–E: 3, 4, 5, 6, 7. Poster fallback: ~1 s into L3.

## asked (3 lines)
- L0: name line (shared clip). Keep the question card, shrunk to the top.
- L1: goal chip "as many teams as possible with 4 or more wins".
- L2: chip "all in ONE tournament" (the wins must happen together).

## try1 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, prompt + choices visible.

## games — Solution 1: count every win (4 lines)
- L0: tag "count the games"; heptagon of 7 blank discs.
- L1: one disc highlighted, its 6 chords glow (counter "6 games"). Row: `7 \times 6 = 42`.
- L2: one chord highlighted with a "counted twice" note (both end-discs flash). Row: `\dfrac{42}{2} = 21` games.
  All 21 chords drawn, counter "21 games".
- L3: each chord gets a small win-token that flies to a "wins" jar; jar label **21 wins in total**. Row:
  `1 \text{ game} = 1 \text{ win}` → `21 \text{ wins}`.

## bound (4 lines)
- L0: six discs light green, chips "4" each. Row: `6 \times 4 = 24` wins needed.
- L1: row `24 > 21` in red; red ✗ stamp "6 teams: impossible".
- L2: row `7 \times 4 = 28 > 21`, red ✗ "7 teams: even worse".
- L3: five discs green. Row `5 \times 4 = 20 \le 21`, plus "1 win to spare" chip (`21 - 20 = 1`). Neutral "fits?" tag,
  not an answer check.

## build (8 lines) — key visual: the real tournament, arrows landing, tallies reaching 4
- L0: tag "build it". Shown: nothing new numerically.
- L1: discs named: A, B, C, D, E (green) on a pentagon, F and G (grey) off to the right side.
- L2: arrows from each of A–E to F and to G (10 arrows, drawn quickly in turn). Each strong tally reads "W: 2".
- L3: the 10 chords among A–E appear grey. Row: `\dfrac{5 \times 4}{2} = 10` games.
- L4: pentagon emphasized as a circle (A at the top, then B, C, D, E clockwise). A curved "next two" bracket on A.
- L5: arrows A→B, A→C, then B→C, B→D, then E→A, E→B, on each spoken pair (said: Team A beats B and C; Team B beats
  C and D; Team E beats A and B). Then the remaining C→D, C→E, D→E, D→A appear quietly (all 10 done). Final arrows:
  A→B, A→C, B→C, B→D, C→D, C→E, D→E, D→A, E→A, E→B.
- L6: show "1 step" and "2 steps" brackets on two sample pairs (A–B one step, A–C two steps; A–D is two steps going
  the other way, from D). Text "every pair: 1 or 2 steps apart one way → one winner".
- L7: tallies: each of A–E shows "2 + 2 = 4" then "W: 4" (green check under each). The F–G game is left as a
  plain grey chord (it's not spoken; don't label it). Answer badge **C · 5** on the word "five" (after the pause),
  chime at the END of the line, choice C highlighted. Strong motion beat #1. Shown: 2, 4, 5.

## top — Solution 2: look at the top teams (8 lines)
- L0: tag "only the top teams". Heptagon again, blank discs.
- L1: six discs green; their 15 chords inside the group glow. Row: `\dfrac{6\times 5}{2} = 15` games.
- L2: the 6 chords to the 7th (grey) disc glow. Row: `+\,6` games.
- L3: rows `15 + 6 = 21` and `6 \times 4 = 24` (24 in red), then `21 < 24`. Red ✗.
- L4: switch to five green discs + F, G. Row: `\dfrac{5\times 4}{2} = 10` games among them → "10 wins".
- L5: the 10 chords to F and G glow. Row: `5 \times 2 = 10`; row `10 + 10 = 20 = 5 \times 4`, chip "exactly enough".
- L6: all 10 arrows to F and G go purple (forced), and inside each strong disc a chip "2 inside"; the circle
  arrangement from `build` fades in as a small inset. Shown: 2.
- L7: tag "use it when: you need to know exactly how the top teams' games must go".

## traps (7 lines, chapter "Common traps") — one red-bordered card per wrong choice
- L0: card A **3**: discs split strong/weak; arrows only strong → weak; inside-group chords crossed out.
- L1: three strong discs + four weak; row `7 - 3 = 4` weak teams (each strong team needs 4 of them). Then the crossed
  inside chords turn back to arrows, note "strong teams can beat each other!".
- L2: card B **4**: four green discs with check, then the fifth also checks; note "5 works too".
- L3: card D **6**: one disc with 6 arrows pointing at it (every other team beats it), label "loses all 6".
- L4: row `6 \times 4 = 24 > 21` in red.
- L5: card E **7**: row `7 \times 4 = 28 > 21`.
- L6: habit card: "Count the whole supply of wins first. Then build an example."

## variant (2 lines, chapter "Your turn: nine teams")
- L0: nine blank discs on a nonagon (36 chords faint). Chip "9 teams, everyone plays everyone once".
- L1: prompt card: "What is the largest number of teams that can win at least 5 games each?" No choices, no 7, no 36.

## try2 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, nonagon + prompt visible.

## variant-answer (5 lines, chapter "Nine teams: the answer")
- L0: rows `\dfrac{9\times 8}{2} = 36` games → "36 wins". Shown: 8, 9, 36.
- L1: row `8 \times 5 = 40 > 36` red ✗.
- L2: row `7 \times 5 = 35 \le 36`, "1 to spare" (`36 - 35 = 1`). Neutral "fits?" tag.
- L3: seven green discs (A–G) in a circle + two grey (H, I). Arrows to H and I, chip "2 wins each"; then chip
  "need 3 more".
- L4: one disc's "next three" arrows (A→B, A→C, A→D) as the example, the rest appear quietly; row `2 + 3 = 5` under
  the discs; answer badge **7** on the word "seven" (after the pause), chime at the END of the line. Strong beat #2.

## recap (3 lines, chapter "Recap")
- L0: card "1 game = 1 win → count all wins first" with the wins jar icon.
- L1: two-step card: "count → a limit" and "build → it really happens" (the circle tournament inset, green check).
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Good luck out there!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
- Chip "AMC 8 Practice". Hook (96 px): **"Can 6 teams win 4?"** ("6" in red).
- Figure: the heptagon of 7 discs, all 21 chords, six discs green with a "4?" chip each, a few purple win arrows.
  Never 5, no choices, no captions.

## meta.json
- title (≤ 70 chars): `AMC 8 Practice: Round-Robin Tournament Wins — Can Six Teams Win 4?`
- description:
  ```
  AMC 8 practice problem on a round-robin tournament, solved by counting every win and building a schedule that works. (Level 5 of 5)
  Seven teams each play each other once. How many of them can win four or more games? Vantee counts the total supply of wins, checks the top teams, and then builds a real tournament to prove it.
  Then try the twist: nine teams and five wins.

  <chapter lines from tts.py>
  ```
- pinned_comment: `Seven teams play a tournament. Each team plays every other team once, and every game has a winner. What is the largest number of teams that can win at least 4 games each? Comment your answer before you watch the solution!`
- created `2026-11-17`, question_id `amc_practice_amc8_mock_test_template:c2-792`, posts `[]`.
