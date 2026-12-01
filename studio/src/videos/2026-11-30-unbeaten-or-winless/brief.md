# Build brief: 2026-11-30-unbeaten-or-winless

AMC 10-style explainer, question `amc_practice_amc10_mixed_template:c4-135` (difficulty 5). Answer **81/256**
(choice D, index 3). Variant (5 teams, same question) answer **15/32**.
`narration.json` (60 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, with `captions` overrides that write fractions as 3/16 etc. Line numbers
below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.
App-first: `meta.json` has `"mp4": "pending"`; no full render needed unless the orchestrator asks.

Bank prompt (verbatim on the question card): "Six teams play a tournament in which every two teams play each other once.
Each game is won by either team with probability \(\frac12\), independently, and there are no ties. What is the probability
that some team wins all its games or some team loses all its games?"
Choices (in this order, KaTeX `\dfrac`): A 3/32, B 3/16, C 33/128, D 81/256, E 87/256.

Hook pattern: **surprise** (a true, checkable fact that sounds wrong): one team going 5–0 has chance 1/32, but SOME team
doing it is 6 times as likely (6/32 — never show 6/32 or 3/16 in the intro; say/show only "1/32" and "× 6").

Words: "perfect" = wins every game, "winless" = loses every game. Colours: perfect = primary `#0cc281`, winless =
secondary `#7b61ff`, the overlap ("both") = amber. Keep error red only for trap cards.

## Figure: the tournament graph (K6), checked not to mislead
Six team nodes A–F on a regular hexagon, each joined to every other node by a straight segment (15 segments = 15 games).
All 15 segments are drawn equal weight; the 3 long diagonals cross at the centre — that's fine, there are no lengths or angles
in this problem, so nothing can be read off the geometry. Nodes: circles r = 44, white fill, grey 3 px outline, letter at 48 px.
- Figure on the left (with a right panel): centre (520, 450), radius 250 →
  A (520, 200), B (737, 325), C (737, 575), D (520, 700), E (303, 575), F (303, 325).
- Figure alone (intro): centre (960, 450), radius 270 → A (960, 180), B (1194, 315), C (1194, 585), D (960, 720), E (726, 585), F (726, 315).
Game results are shown as an arrowhead at the middle of a segment pointing from WINNER to LOSER, plus colouring:
undecided games = thin light grey; a decided game = 5 px coloured with arrowhead. A perfect team's node gets a green ring
+ small "5–0" tag; a winless team's node gets a purple ring + "0–5" tag.
Never animate a team as both perfect and winless, and never show two perfect teams (or two winless) at once except in
sol1-perfect L3, where the A–B game is the conflict being shown.

## Global rules
- Full question card AND the choice row (all five chips) on screen by ~8 s: they enter with question L1 ("Hi, I'm Vantee.").
  Chips highlight as read: L5 lights A, B, C; L6 lights D, E.
- Never show 81/256, 162/512 or a ✓ on choice D before sol1-answer (162/512 first appears on sol1-answer L2; 81/256 and the ✓
  on L4 with the chime at the END of the line, strong motion beat).
- Never show 15/32, 5/32, 20/128 or 4/8 before variant-answer. The variant and try2 cards show only the 5-node graph and the
  question text (no choices).
- Shown == said: every number the voice says is on screen in that line, and no extra numbers appear.
- Trap cards use error red `#ef4343`; correct values use success `#21c45d`. Strike only the wrong row, never a true sum.
- KaTeX: always `\dfrac`, ≥ 48 px digits. In JS strings double the backslashes.

## Scenes

### intro (chapter "The question" at 0:00), 2 lines
Frame 0: the K6 graph alone, centred, all games grey.
- L1: team A's 5 segments turn green one at a time with arrows pointing away from A (A wins each); "5–0" tag on A;
  a big label right of the graph: `\dfrac{1}{32}` with "one team". Numbers: 5, 1/32.
- L2: the green highlight hops from A to B, C, D, E, F in turn (each time only THAT team's 5 games are green, previous
  team returns to grey: never two perfect teams at once), with a counter "× 6" growing. Label "some team: 6 × as likely".
  Numbers: 6. No 6/32, no 3/16.

### question, 6 lines
Graph slides to the left position (centre 520, 450), all games back to grey. Prompt card on the right (x ≈ 900–1860)
with the choice row under it, both entering on L1.
- L2: highlight "Six teams" and "every two teams play each other once". The 15 grey segments pulse once. Numbers: 6 (said as "six").
- L3: highlight "probability ½, independently" and "no ties". A tiny coin icon by the card is fine. Numbers: 50-50.
- L4: highlight "some team wins all its games or some team loses all its games".
- L5: chips A, B, C light up as read (3/32, 3/16, 33/128).  L6: chips D, E (81/256, 87/256).

### asked, 3 lines (right panel "What we know")
- L1: team A's 5 segments highlight (neutral amber, no arrows) to show "5 other teams". Row on the panel:
  `\dfrac{6 \times 5}{2} = 15` games. Numbers: 5, 6, 5, 15.
- L2: two chips: green "perfect = wins every game", purple "winless = loses every game".
- L3: a goal row: "perfect team OR winless team (or both)".

### try1 (pause, hold 5)
Countdown ring `seconds={5}`, question card + chips still visible, graph faint.

### sol1-perfect (chapter "Solution 1: add, then subtract the overlap"), 6 lines
- L1: A's 5 games turn green one by one with arrows out of A. Numbers: 5.
- L2: panel row `\tfrac12 \times \tfrac12 \times \tfrac12 \times \tfrac12 \times \tfrac12 = \dfrac{1}{32}` — build it as
  five ½ tiles, one per green game, then the result. Numbers: 1/2 (×5), 1/32.
- L3: "Two perfect teams?" Try A and B both perfect: the A–B segment flashes with TWO arrowheads fighting (one each way),
  shakes, and a red "✗ one of them loses" tag. Then reset to A only. (This is the one allowed conflicting state.)
- L4: panel row "never two perfect teams at once → just add". Six small boxes "A perfect", "B perfect", … side by side,
  not overlapping (disjoint).
- L5: row `6 \times \dfrac{1}{32} = \dfrac{6}{32} = \dfrac{3}{16}`. Numbers: 6, 1/32, 6/32, 3/16.
- L6: graph: A green resets; B's 5 games turn purple with arrows INTO B ("0–5"). Row "winless: also 3/16". Numbers: 3/16.

### sol1-overlap, 9 lines
Right panel becomes a Venn diagram (two overlapping circles, left green "perfect 3/16", right purple "winless 3/16")
at x 1000–1800, y 140–520; rows go below it (y 560–840).
- L1: row `\dfrac{3}{16} + \dfrac{3}{16} = \dfrac{6}{16}`; the overlap lens of the Venn shades amber with label "both". Numbers: 6/16.
- L2: the lens shows "×2" (counted in each circle), then "− once". No numbers said beyond words.
- L3: graph: A green (perfect), B purple (winless), others grey.
- L4: A's 5 segments green with arrows out of A; the A–B segment gets a highlight ring ("A beats B"). Counter "decided: 5". Numbers: 5.
- L5: B's other 4 segments (B–C, B–D, B–E, B–F) turn purple with arrows into B. Counter "decided: 5 + 4". Numbers: 4.
- L6: counter → "9 decided games"; row `\left(\tfrac12\right)^9 = \dfrac{1}{512}`. Remaining 6 games stay grey (free).
  Numbers: 5, 4, 9, 1/2, 1/512.
- L7: row "6 choices × 5 choices": the green ring hops over the 6 nodes (stop on A), then the purple ring over the 5
  others (stop on B). Numbers: 6, 5.
- L8: row `6 \times 5 = 30` pairs, note "at most 1 perfect, at most 1 winless → no two pairs together". Numbers: 30.
- L9: row in the Venn lens: `\dfrac{30}{512}`. Numbers: 30/512.

### sol1-answer, 4 lines (rows on the right, Venn shrunk to the top)
- L1: `\dfrac{3}{16} = \dfrac{96}{512}`. Numbers: 512, 3/16, 96/512.
- L2: `\dfrac{96}{512} + \dfrac{96}{512} - \dfrac{30}{512} = \dfrac{162}{512}`. Numbers: 96, 96, 30, 162/512.
- L3: `\dfrac{162 \div 2}{512 \div 2}` (show the ÷2 on top and bottom). Numbers: 2.
- L4: answer badge `\dfrac{81}{256}`, choice D chip ticks ✓, chime at line END. Numbers: 81/256.

### sol2 (chapter "Solution 2: shrink the tournament"), 8 lines
- L1: graph back to grey; title pill "Shrink the tournament".
- L2: A green, "5–0", row "some team perfect: 3/16". Numbers: 3/16.
- L3: A and its 5 green segments fade to ghost and slide out to the left/top; the remaining 5 nodes B–F with their 10
  grey games stay (they form a K5 = a pentagon with all diagonals; keep their positions, don't re-layout). Label "10 games, still 50-50".
  Numbers: 5, 10, 50-50.
- L4: on each of B–F a small grey "L" badge (the loss to A already); then B's 4 remaining games turn purple with arrows
  into B. Numbers: 4.
- L5: row `\left(\tfrac12\right)^4 = \dfrac{1}{16}`, small note "two can't both: they play each other", then
  `5 \times \dfrac{1}{16} = \dfrac{5}{16}`. Numbers: 4, 1/16, 5, 5/16.
- L6: row `\dfrac{3}{16} \times \dfrac{5}{16} = \dfrac{15}{256}` (green 3/16, purple 5/16). Numbers: 3/16, 5/16, 15/256.
- L7: row `\dfrac{6}{16} = \dfrac{96}{256}`, then `\dfrac{96}{256} - \dfrac{15}{256} = \dfrac{81}{256}` with a "again!" badge
  (D ✓ already known). Numbers: 6/16, 96/256, 15, 81/256.
- L8: pill "Use it when: one event leaves a smaller copy of the puzzle", with a mini K6 → K5 icon.

### traps (chapter "Common traps"), 9 lines — one red trap card at a time, the correct row under it in green
- L1: card B `\dfrac{3}{16}` = "perfect only" — Venn with only the green circle; the purple circle appears dashed with
  "forgot!". Numbers: 3/16.
- L2: card A (red) with chips "6 games ✗" and "5 games ✓", and the row `\left(\tfrac12\right)^{6} \times 6 = \dfrac{3}{32}`
  (6 games per team, 6 teams). Numbers: 3/32, 6, 5.
- L3: graph mini: node A with its 5 segments; a dashed loop A→A crossed out "can't play itself"; green chip "5 games". Numbers: 5.
- L4: card C (red): `\dfrac{6}{16} - 2 \times \dfrac{30}{512} = \dfrac{33}{128}`, with the "2 ×" struck through.
  (Check: 192/512 − 60/512 = 132/512 = 33/128.) Numbers: 33/128.
- L5: Venn: the lens shows "counted 2×", then "− 1×" → "counted once ✓".
- L6: card E (red): `\dfrac{6}{16} - \dfrac{3}{16} \times \dfrac{3}{16} = \dfrac{87}{256}`, with the
  `\tfrac{3}{16} \times \tfrac{3}{16}` part boxed as "overlap?". (Check: 96/256 − 9/256 = 87/256.) Numbers: 87/256, 3/16.
- L7: graph: A green; every other node B–F gets a small grey "L" badge (each already has a loss). No numbers.
- L8: row (green) "winless, given a perfect team: 5/16", next to red struck "3/16". Numbers: 5/16, 3/16.
- L9: grey card `\dfrac{3}{16} + \dfrac{3}{16} = \dfrac{3}{8}` with a "not a choice" tag; the five chips shown, none matching.
  Numbers: 3/8.

### variant (chapter "Your turn: five teams"), 2 lines
- L1: a fresh K5 (pentagon, all 10 games grey), centre (520, 450), radius 250, nodes at angles −90°+72°k:
  (520, 200), (758, 373), (667, 652), (373, 652), (282, 373), labelled A–E. Card on the right with the question text.
  Numbers: 5, 50-50.
- L2: highlight "wins all its games or … loses all its games". No choices.

### try2 (pause, hold 5)
Countdown `seconds={5}`, K5 + card visible.

### variant-answer (chapter "Five teams: the answer"), 6 lines
- L1: A's 4 games green; row `\left(\tfrac12\right)^4 = \dfrac{1}{16}`. Numbers: 4, 1/16.
- L2: rows `5 \times \dfrac{1}{16} = \dfrac{5}{16}` perfect (green), `\dfrac{5}{16}` winless (purple). Numbers: 5, 5/16, 5/16.
- L3: A fades out (ghost), 4 nodes B–E left with 6 grey games; B's 3 games purple into B; row `\left(\tfrac12\right)^3 = \dfrac{1}{8}`.
  Numbers: 4, 3, 1/8.
- L4: rows `4 \times \dfrac{1}{8} = \dfrac{4}{8}`, `\dfrac{5}{16} \times \dfrac{4}{8} = \dfrac{20}{128} = \dfrac{5}{32}`.
  Numbers: 4, 4/8, 5/16, 20/128, 5/32.
- L5: `\dfrac{10}{16} = \dfrac{20}{32}`, then `\dfrac{20}{32} - \dfrac{5}{32}` (no result yet). Numbers: 10/16, 20/32, 5/32.
- L6: answer badge `\dfrac{15}{32}`, chime at line END. Numbers: 15/32.

### recap (chapter "Recap"), 3 lines
- L1: big card: "At most one team can do it → chance some team does = plain sum" with a K6 icon (one green node).
- L2: Venn: `P(\text{perfect}) + P(\text{winless}) - P(\text{both})`, lens subtracted once.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`Thumb` export on `lib/Thumb.tsx` `ThumbFrame`)
- Chip "AMC 10 Practice".
- Hook (96 px): **"Counted Twice?"** — "Twice?" in error red. Shares no word with the title
  ("6-Team Tournament: Unbeaten or Winless? | AMC 10 Probability").
- Figure: the K6 graph big on the right half: team A with 5 green arrows out ("5–0"), team B with its other 4 games purple
  into B ("0–5"), the A–B game highlighted amber (the game shared by both events = the overlap idea). Other 6 games light grey.
  Optionally a small two-circle Venn with the lens shaded amber under the hook. No fractions, no answer, no choices.
