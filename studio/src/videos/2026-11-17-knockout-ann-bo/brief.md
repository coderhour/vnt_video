# Build brief: 2026-11-17-knockout-ann-bo

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-352` (difficulty 5). Answer **1/28, choice C**
(different groups 4/7 × Ann wins her group 1/4 × Bo wins his 1/4 = 4/112 = 1/28; check: 28 equally likely final pairs).
`narration.json` (52 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
it). `caption_digits` is on and every fraction/product line has a caption override in `narration.json` `captions` (they use
`/`, `×`, `÷`, `→`). Keep them. Line numbers below are 1-based within each scene. Coordinates are px on the 1920×1080 frame
(y down). Stage above y ≈ 860.

Hook pattern: **real-world setup** — "Eight friends, one ping-pong tournament. Ann and Bo dream of meeting in the final."
Intro = 1 line, 14 words. The story beat is closed in `sol1-wins` L8 ("once every twenty-eight tournaments").
Outside the choice row, never show 1/28 (or any "28") before `sol1-wins` L7, and never show 1/120 (or "120") before `variant-answer` L4.

The bank has **no figure**. Choices (letters fixed): A 1/64, B 1/56, C 1/28, D 1/16, E 1/7. Show them as KaTeX `\dfrac`
chips, ≥ 56 px.

TTS watch: "Bo" may be heard as "Beau"/"bow"; if it mismatches, keep the name and
reword around it (e.g. "player Bo"), and list it.

## Visual vocabulary (one meaning each, whole video)
- **Player tokens**: 8 round tokens r = 40 px with a ping-pong paddle glyph or just a face-less circle. Ann = primary green
  `#0cc281` fill, label `Ann`; Bo = secondary purple `#7b61ff` fill, label `Bo`; the other 6 = plain light grey `#dee2e6`
  tokens with NO label (numbers on them would read as maths). Ann/Bo labels ≥ 48 px.
- **Groups**: two rounded panels side by side, `Group 1` (x ≈ 140–860) and `Group 2` (x ≈ 1060–1780), y ≈ 220–760,
  each with **4 seats** (dashed circles) in a row at y ≈ 680 (x = 230, 400, 570, 740 and 1150, 1320, 1490, 1660).
- **Bracket** inside each group: a standard 4-player knockout tree above the seats: seats pair up (1v2, 3v4) into two
  first-round boxes at y ≈ 520, then the group final box at y ≈ 360, then the group winner slot at y ≈ 250. Lines 3 px `#adb5bd`.
  A **final box** centred at x = 960, y ≈ 150, joined to both group winner slots (the "Final" label ≥ 48 px).
- **Winning a game**: the winner token steps UP one level of the bracket (discrete step, no smooth slide through other
  slots); the loser greys out to 30 % with a small ✗. A `1/2` chip appears beside the game box when a line says fifty-fifty.
- Equation rows: KaTeX ≥ 56 px on a right-hand panel or across the top, `\dfrac`, one idea per row, ending before x ≈ 1880.
  When the equation panel is up, shrink the groups figure to the left half (scale ≈ 0.55). Correct answer badge success green
  `#21c45d`; trap cards error red `#ef4343`.
- **Pairs grid** (sol2): an 8 × 8 grid of small cells (cell 56 px) at x ≈ 200–650, y ≈ 230–680, rows and columns headed by the
  8 tokens (Ann and Bo coloured, others grey). Diagonal cells blank (hatched grey: "no one plays themself").

## Scenes

**intro** (chapter "The question"; 1 line; figure from frame 0)
- Frame 0: the 8 tokens in a loose row at the centre, Ann and Bo coloured, a ping-pong table/paddle icon above (simple
  line drawing, no brand). On "one ping-pong tournament": the two empty group brackets fade in behind them.
- On "meeting in the final": the final box at the top glows with ghost `Ann` and `Bo` labels and a `?` between. Ghosts only.

**question** (no chapter)
- Question card goes up at the START (during "Hi, I'm Vantee.") so the full question is on screen by ~8 s, top half, ≥ 48 px:
  "Eight players, including Ann and Bo, are split at random into two groups of 4. Each group plays a knockout to find a
  winner, and the two winners play the final. In every game, each player is equally likely to win. What is the probability
  that Ann and Bo play each other in the final?" The tokens + brackets shrink under it.
- L2 Mark-sweep `Eight players` and `two groups of 4`; the 8 tokens drop into the 8 seats (shuffled order, Ann in Group 1
  seat 2, Bo in Group 2 seat 3 for this demo, in discrete hops).
- L3 Mark-sweep `knockout` and `the two winners play the final`; the bracket lines draw in, then the final box.
- L4 Mark-sweep `equally likely to win`; a `1/2` chip appears on one game box.
- L5 Mark-sweep `Ann and Bo play each other in the final`.
- L6 choice row `(A) 1/64  (B) 1/56  (C) 1/28  (D) 1/16  (E) 1/7`, each chip lighting as it's read.

**asked** (no chapter)
- L1 in Group 1: demo one knockout: two first-round games (losers grey out with ✗), then the group final; the winner steps up
  twice. Tag `2 wins to win the group` (the `2` matches "two games"). Tag `1 loss = out`.
- L2 goal chip at the final box: `Final = Ann vs Bo` (Ann green, Bo purple). Choice row stays visible.

**try1** pause card `<Countdown seconds={5}>`, question card + choice row still visible.

**sol1-groups** (chapter "Solution 1: stage by stage")
- L1 a "stages" checklist panel at the right: three empty rows `Stage 1`, `Stage 2`, `Stage 3` (filled in later).
- L2 `Stage 1: different groups` fills in.
- L3 show a counter-example: Ann and Bo both in Group 1; the bracket plays out and only ONE token reaches the group winner
  slot (the other greys out on the way); a red ✗ on the final box with tag `same group → can't meet in the final`. Then reset.
- L4 Ann sits in Group 1 seat 1. Highlight the 3 empty seats left in Group 1 (amber outline, counter `3`) and the 4 empty
  seats of Group 2 (green outline, counter `4`).
- L5 a total chip `7 seats` over all empty seats; Bo hovers, then the 4 Group 2 seats pulse: `4 of 7`.
- L6 row `\text{Stage 1} = \dfrac{4}{7}` in the checklist.

**sol1-wins** (no chapter)
- L1 `Stage 2: Ann wins her group` fills in. Ann (in Group 1) wins her first-round game: step up; `1/2` chip.
- L2 she wins the group final: step up; second `1/2` chip; row `\dfrac12 \times \dfrac12 = \dfrac14`; Stage 2 = `1/4`.
- L3 `Stage 3: Bo wins his group` fills in; in Group 2 Bo steps up twice with two `1/2` chips; Stage 3 = `1/4`. A light
  divider between the groups with tag `separate games`.
- L4 "fraction of a fraction" picture: a bar (x ≈ 1000–1800) for all cases; shade 4/7 of it (label `4/7`), then 1/4 of the
  shaded part (label `1/4 of that`), then 1/4 of THAT (label `1/4 of that`). Shade only; no final value on the bar.
- L5 row `\dfrac47 \times \dfrac14 \times \dfrac14`.
- L6 row `= \dfrac{4}{7 \times 4 \times 4} = \dfrac{4}{112}` (top 4, bottom 112 appear as said).
- L7 row `= \dfrac{1}{28}`; answer badge green with `C`; choice C chip lights; chime at line end.
- L8 the final box: Ann and Bo tokens step into it (Ann from Group 1, Bo from Group 2), a small trophy/net icon; tag
  `1 tournament in 28, on average`.

**sol2** (chapter "Solution 2: count the pairs")
- L1 clear stages; the final box big at the centre with two `?` slots: `finalist 1`, `finalist 2`.
- L2 tags `random groups` + `every game 1/2` → `all 8 players treated the same` (all 8 tokens in a row, same size).
- L3 a few example pairs flash into the final box one at a time (grey+grey, Ann+grey, grey+Bo…) each with the same
  `equally likely` tag. Never Ann+Bo yet.
- L4 the 8 × 8 pairs grid: highlight a row header (`8 choices`), then the 7 non-diagonal cells in that row (`7 choices`);
  then all 56 non-diagonal cells fill; row `8 \times 7 = 56`.
- L5 the Ann-row/Bo-column cell and the Bo-row/Ann-column cell both glow and join with a link: `Ann–Bo = Bo–Ann`; the
  lower triangle fades, leaving the upper triangle; row `56 \div 2 = 28`.
- L6 the single Ann–Bo cell in the upper triangle glows green: row `\dfrac{1}{28}` with tag `1 pair out of 28`.
- L7 row `\dfrac{2}{8} = \dfrac{1}{4}` with tag `2 of 8 players reach the final`, and a small echo `= Ann's 2 wins: \dfrac14`.
- L8 tag `use it when everyone is treated alike`.

**traps** (chapter "Common traps") — one red trap card per choice, each with its arithmetic row.
- L1 card A `\dfrac{1}{64}`: tag `3 wins each?`.
- L2 rows `\dfrac12 \times \dfrac12 \times \dfrac12 = \dfrac18` and `\dfrac18 \times \dfrac18 = \dfrac{1}{64}`.
- L3 mini bracket: Ann and Bo meet in the final box; the third game's win is crossed out with tag `reach it, not win it`.
  Strike the WHOLE row `\dfrac18 \times \dfrac18 = \dfrac{1}{64}` (result included).
- L4 card B `\dfrac{1}{56}`: row `\dfrac{1}{8 \times 7} = \dfrac{1}{56}`.
- L5 two chips `Ann vs Bo` and `Bo vs Ann` merge into one `same final`; tag `÷ 2`. Strike the whole `1/56` row.
- L6 card D `\dfrac{1}{16}`: row `\dfrac14 \times \dfrac14 = \dfrac{1}{16}`.
- L7 mini figure: Ann and Bo in the same group, only one reaches the top; then the missing factor `\dfrac47` slides in front
  of the row in green. Strike the whole `1/16` row.
- L8 card E `\dfrac17`: tag `Ann sure to reach the final?`.
- L9 row `\dfrac47 \times \dfrac14 = \dfrac17`; then Ann's missing `\dfrac14` slides in green; strike the whole `1/7` row.

**variant** (chapter "Your turn: sixteen players")
- L1 card: "16 players, split at random into two groups of 8." Two wider group panels with 8 seats each (16 tokens, Ann and
  Bo coloured). Brackets drawn but EMPTY (no round count shown yet).
- L2 add "Same knockouts, every game 50-50. What is the chance that Ann and Bo meet in the final?"; final box with ghost
  Ann/Bo and `?`.

**try2** pause card `<Countdown seconds={5}>`, the variant card visible.

**variant-answer** (chapter "Sixteen players: the answer")
- L1 Ann sits in Group 1; chips `15 of 16 seats left`, `8 in the other group`; row `\dfrac{8}{15}`.
- L2 a group-of-8 bracket: rounds light one by one with counts `8 → 4`, `4 → 2`, `2 → 1`; tag `3 wins`.
- L3 rows `\dfrac12 \times \dfrac12 \times \dfrac12 = \dfrac18`, then `\dfrac{8}{15} \times \dfrac18 \times \dfrac18`.
- L4 strike the 8 on top together with ONE 8 on the bottom (strike the pair; the row becomes
  `\dfrac{1}{15 \times 8}` underneath, which stays true), then `= \dfrac{1}{120}`; answer badge green; chime at line end.
- L5 row `\dfrac{16 \times 15}{2} = 120` with tag `pairs`, and a green check `matches`.

**recap** (chapter "Recap")
- L1 card: the three stages stacked as words only (no fractions, they aren't said here): `different groups`, `Ann wins her
  group`, `Bo wins his group`, with `×` between,
  title `List every stage — even the sneaky one — and multiply` (the "different groups" row gets a small `sneaky` tag).
- L2 card: `Everyone treated alike → every final pair equally likely` with the small 8-token row and `count the pairs`.
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Good luck in your next tournament!" />`.

## Spoken numbers per line (shown == said)
- intro: eight, one (tournament). question L2: eight, two groups of four. L3: two winners. L5: (none). L6: 1/64, 1/56, 1/28,
  1/16, 1/7.
- asked: L1 one loss, four players, two games.
- sol1-groups: L2 stage one; L3 one player per group; L4 three seats, four seats; L5 seven seats, four; L6 4/7.
- sol1-wins: L1 two games; L2 1/2 × 1/2 = 1/4; L3 1/4; L5 4/7 × 1/4 × 1/4; L6 4, 7 × 4 × 4 = 112; L7 ÷4, 1/28, C;
  L8 twenty-eight tournaments.
- sol2: L1 two finalists; L2 eight players, fifty-fifty (show `1/2`); L4 8, 7, 8 × 7 = 56; L5 ÷2, 28; L6 28, 1/28;
  L7 2 of 8, 2/8 = 1/4, two wins.
- traps: L1 1/64, three wins; L2 1/2 three times = 1/8, 1/8 × 1/8 = 1/64; L3 third game; L4 1/56, 8 × 7; L5 ÷2;
  L6 1/16, 1/4 × 1/4; L7 one of them, 4/7; L8 1/7; L9 4/7 × 1/4 = 1/7, two wins.
- variant: L1 sixteen, two groups of eight; L2 fifty-fifty.
- variant-answer: L1 15 of 16, 8, 8/15; L2 eight, three rounds 8 → 4 → 2 → 1, three wins; L3 1/2 ×3 = 1/8, 8/15 × 1/8 × 1/8;
  L4 the struck 8s, 1/(15 × 8), 1/120; L5 (16 × 15) ÷ 2 = 120.
- recap: no numbers (the stage card is words only).

## Thumb (`Thumb` export, `lib/Thumb.tsx` `ThumbFrame`)
- Chip `AMC 8 Practice`. Hook (96 px): `Will Ann meet Bo?` (Ann in green, Bo in purple).
- Figure: the two 4-player brackets, big, Ann token at the bottom of Group 1 and Bo at the bottom of Group 2, dashed paths
  climbing to a glowing `Final` box with a `?`. Never show 1/28 or any choice value, no captions, no choice row.

## meta.json text
- **title** (67 chars): `AMC 8 Practice: Knockout Tournament Probability — Will Ann Meet Bo?`
- **description** line 1: `AMC 8 practice problem on probability in a knockout tournament: two random groups, two group winners, one final, solved by multiplying the chances of each stage and by counting equally likely pairs. (Level 5 of 5)`
  Then: `Eight players, including Ann and Bo, are split at random into two groups of 4. Each group plays a knockout, and the two winners meet in the final. What's the chance the final is Ann against Bo?`
  `Vantee shows two ways to solve it, the sneaky stage that's easy to forget, every trap in the answer choices, and a bigger tournament for you to try.`
  Then a blank line and the chapter lines from `tts.py`.
- **pinned_comment**: `Eight players, including Ann and Bo, are split at random into two groups of 4. Each group plays a knockout to find a winner, and the two winners play the final. In every game, each player is equally likely to win. What is the probability that Ann and Bo play each other in the final? Comment your answer before you watch the solution!`
- `"question_id": "amc_practice_amc8_counting_template:c1-352"`, `"created": "2026-11-17"`, `"posts": []`.
