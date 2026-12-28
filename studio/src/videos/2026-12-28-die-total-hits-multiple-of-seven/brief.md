# Build brief: 2026-12-28-die-total-hits-multiple-of-seven

Question `amc_practice_amc10_mock_test_template:c4-063` (AMC 10, level 4). Answer **B = 7** (index 1). Variant (ten-sided die, multiple of 5) answer **5**. 58 lines.
Parent: `2026-12-21-die-total-by-four` (6-sided die, multiple of 4, answer 4). App-only repeat.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, `\dfrac`,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "A fair six-sided die is rolled again and again, and a running total of all the numbers rolled is kept. What is the expected number of rolls until the running total first becomes a positive multiple of \(7\)?"
Choices: A \(6\), B \(7\), C \(8\), D \(12\), E \(21\).

## What differs from the parent
- Reusable: the loop, token hops, fair-share table and strip, roll strips, pause cards. Everything numeric changes.
- Loop has **7** spots (parent 4). No die face is a full lap; the parent's "a four is one full lap" and face -> steps table are gone.
- Solution 1 is new: exactly one winning face from each spot away from home, so ONE unknown x (parent: three equations in x, y, z). No y or z anywhere.
- The first roll can never win (in the parent a 4 won at once). Do not reuse the parent's "1 roll" example strip.
- No "Game 1 / Game 2" comparison: the parent's intro cards and trap card D are not true here. All trap cards are new.
- Variant is a ten-sided die and a multiple of 5 (parent: four-sided, multiple of 3), where the first roll CAN win.

## Not on screen too early
- Before sol1-answer L1: no 7 as an answer, no B highlight. The 7 of "multiple of 7" and "7 spots" is fine.
- "First roll can't win" / "extra roll" hints: not before sol1-first L1. "x = 6" not before sol1-wait L5. sol1-answer L0 shows `1 + 6 = ?`.
- Trap stories only in traps. Variant: 5 as an answer not before variant-a L5 (L4 stops at `5x = 5 + 4x`).

## Shared figure: the loop
Circle centre (560, 440), radius 230, thick grey ring, clockwise = forward, small arrowheads. Discs r = 52 (neighbour centres are 200 apart).
Spots 0..6: (560,210) home, (740,297), (784,491), (660,647), (460,647), (336,491), (380,297). Equal spacing is true (each step = 1).
Home green `#0cc281`, the other six all one colour, purple `#7b61ff` (they behave the same; that is the point). The token hops spot to spot, never across the middle.
Right panel x 1080-1880 for rows.
Variant loop, same circle, 5 spots: 0 (560,210) home, (779,369), (695,626), (425,626), (341,369); neighbours 270 apart.

## Scenes
- **intro** (figure from frame 0): a die and a running-total box, "stop at a multiple of 7". L1 a big "?" and "rolls, on average?". No number of rolls.
- **question**: L0 full question card (up by ~8 s). L1 marks "multiple of 7". L2 choices light up as read. L3 keep the card.
- **asked**: L0 chip "expected = average over many games". L1 strip: die 3 -> total 3, die 4 -> total 7, green ring, "2 rolls".
  L2 second strip: 6 -> 6, 5 -> 11, 3 -> 14, green ring, "3 rolls".
- **try1**: pause card, question visible.
- **sol1-loop**: L0 a number line 0..16 wraps into the loop. L1 labels 0-6, caption "remainder after ÷ 7". L2 "home" badge on 0; `16 = 14 + 2`, token on spot 2.
  L3 demo: token on spot 5, a 4 hops to 2 (passing 6, 0, 1 without stopping); then a 5 hops from 2 to home, home flashes "stop". "Stop" only when it LANDS on home.
- **sol1-first**: L0 token on home, "?" on the first die. L1 ring counter 1..7 for a full lap, die faces 1-6 beside it; the arrow for a 6 ends one spot short of home.
  L2 six arrows home -> 1, 2, 3, 4, 5, 6 (faces 1-6), chip "first roll: never home".
- **sol1-oneway**: one start spot at a time. L0 token on 3, four steps to home, die 4 green, other five faces grey. L1 from 5: die 2; from 1: die 6.
  L2 table spot -> winning face: 1->6, 2->5, 3->4, 4->3, 5->2, 6->1. L3 `\dfrac{1}{6}` "every roll after the first".
- **sol1-wait**: L0 "x = rolls left, away from home" on the six purple spots. L1 `\dfrac{1}{6}` on all six. L2 fork: 1 roll used, then win 1/6 -> 0 left, miss 5/6 -> x left.
  L3 `x = 1 + \dfrac{5x}{6}`. L4 `6x = 6 + 5x`. L5 5x leaves both sides, `x = 6`.
- **sol1-answer**: L0 a "first roll" die slides in front of the "x = 6" block, `1 + 6 = ?`. L1 `1 + 6 = 7`, answer B lit, main motion beat.
- **sol2** (chapter): L0 title "Fair share". L1 7x6 table, rows from spot r, columns faces 1-6, cell = (r + face) mod 7:
  0: 1 2 3 4 5 6 · 1: 2 3 4 5 6 0 · 2: 3 4 5 6 0 1 · 3: 4 5 6 0 1 2 · 4: 5 6 0 1 2 3 · 5: 6 0 1 2 3 4 · 6: 0 1 2 3 4 5; "7 x 6 = 42".
  L2 tally per landing spot, 6 each (flash the 0-cells, count to 6). L3 six people on each spot, one roll, still six each.
  L4 a long strip of rolls; at each home landing "game ends, next game starts". L5 seven equal "visits" bars (1/7 each, no simulated counts).
  L6 the strip with a brace "7 rolls per game, on average" (mark it an average: the drawn games have different lengths). L7 chips "fast check: fair share" / "show your work: equation".
- **traps** (chapter), one red card per choice. L0 A: `\dfrac{1}{6}` on every roll -> 6. L1 loop, six first-roll arrows all miss home, "+1".
  L2 C: `1 + 1 + 6 = 8`, second 1 struck in red. L3 D: `6 + 6 = 12`, "two wins". L4 "stop at win 1", second 6 struck. L5 E: `1 + 2 + 3 + 4 + 5 + 6 = 21`. L6 "dots, not rolls".
- **variant-q** (chapter): a ten-sided die drawn as a kite-faced d10 or ten number tiles 1-10, "multiple of 5". **try2**: pause, card visible.
- **variant-a**: L0 5-spot loop; `5 = 1 lap`, `10 = 2 laps`. L1 token on home, tiles 5 and 10 green. L2 token on 2, tiles 3 and 8 green;
  then a small table 0: 5, 10 · 1: 4, 9 · 2: 3, 8 · 3: 2, 7 · 4: 1, 6. L3 `\dfrac{2}{10} = \dfrac{1}{5}`, "first roll too".
  L4 `x = 1 + \dfrac{4x}{5}`, then `5x = 5 + 4x`. L5 `x = 5` (chime), "+1" struck out. L6 "5 spots -> 5 rolls".
- **recap** (chapter): L0 loop with one winning face lit. L1 `\dfrac{1}{n}` -> `n` rolls. L2 "first roll: can it win, or +1?". L3 `<SignOff start={at(scene, 3, 0.1)} text="You have got this!" />`.

## Traps in one line each
A 6: lets the first roll win too · C 8: adds the first roll twice (1 + 1 + 6) · D 12: waits for two wins (6 + 6) · E 21: adds the faces 1 to 6.

## Thumb
Chip "AMC 10 Practice", hook **"When Does It Stop?"** ("Stop?" red; no key word shared with the title). Figure: a big die, a running-total box "total = ?" and a stop sign reading "÷ 7". No loop, no count of rolls, no choices.

## As built
- intro: from line 1 on the full question card + choices fade in (so they are up before frame 240); the diagram row fades out.
- Token = a dark ring round its spot (not a small disc). "x" bubbles sit inside the loop, the 1/6 labels outside.
- sol1-wait: win / miss branches side by side (`\dfrac{1}{6} \to 0 left`, `\dfrac{5}{6} \to x left`), then the three equations below.
- sol2: strip of 4 games (5, 9, 6, 8 rolls = 28) with a brace "7 rolls per game, on average"; bars of 1/7 sit lower; trap cards are a 2x2 grid.
- variant-a: equations fade out at line 6 so "5 spots -> 5 rolls" has room. Duration 339.8 s.
- After review: loop centre is y = 460 (`CY`), single arrows sit closer to the ring, first-roll arrows are thin; sol1-wait has no token; recap says "away from home: ONE winning face".
