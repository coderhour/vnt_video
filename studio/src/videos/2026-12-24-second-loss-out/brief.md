# Build brief: 2026-12-24-second-loss-out
AMC 8-style, `amc_practice_amc8_counting_template:c1-342` (Level 4). Answer **31** (choice D, index 3). Variant (10 teams, out after 3 losses, champion lost 2) answer **29**.
NEAR `2026-11-29-seven-team-loops` / `2026-11-30-unbeaten-or-winless`: both are round robins, a different problem. Nothing reused; all new visuals.
Prompt (verbatim): "In a tournament with \(16\) teams, a team is out after its second loss. Games have no ties and go on until one team is left. The champion lost exactly one game. How many games were played?"
Choices: (A) 15, (B) 16, (C) 30, (D) 31, (E) 32.

## Must not be on screen early (lines are 1-based per scene)
- "1 game = 1 loss": not before sol1-idea L3 (don't show a loss counter or a game counter before it). 15 teams out: sol1-count L1. 30: L3. 31 as a result / ✓ on D: L5.
- Before the pause: 16 team tiles, each with two empty loss boxes; never a full bracket, never all boxes filled (they could be counted).
- Variant: 9 and 27 from variant-answer L2, 29 not before L4. The variant tiles get three empty boxes.

## Main visual
16 rounded team tiles, 2 rows of 8, soft different colors, each with 2 small loss boxes under it. A loss = a red `#ef4343` ✗ in a box; two ✗ = the tile turns grey ("out").
The champion's tile has a gold crown and ends with one ✗ and one empty box. A game = a small "A vs B" card with one winner (green) and one loser (red).

## Scenes
- intro: one tile: first ✗, still colored; second ✗, it turns grey. No numbers.
- question: tiles left, prompt card right, choice row by L2. L2 count badge "16 teams", two boxes flash; L3 "no ties"; L4 crown chip "champion: 1 loss" on a separate card; L5 choices pop.
- asked: L1 a "?" bracket fades out; L2 chip "Games = ?".
- try1: pause card, Countdown 5, question + choices visible.
- sol1-idea: L2 one game card, winner / loser; L3 its ✗ flies out: `1 game → 1 loss`; L4 `games = losses`.
- sol1-count: L1 champion tile steps aside, `16 − 1 = 15`; L2 the 15 tiles fill with two ✗ each and turn grey; L3 `15 × 2 = 30`; L4 champion's single ✗, `30 + 1`; L5 **31**, ✓ on D, chime at line end.
- sol2: two tiles Red and Blue. L3 boxes: Blue ✗✗, Red ✗ → 3 (one possible order: Red beats Blue, Blue beats Red, Red beats Blue); L4 third tile (Green) ✗✗ → 5;
  L5 `+1 team → +2 games`; L6 `16 − 2 = 14`, `14 × 2 = 28`; L7 `3 + 28 = 31`; L8 "Use it when" chip.
- traps: A = the 15 grey tiles; B = all 16 tiles; C = 30 ✗ with the champion's ✗ missing (dashed); E = the champion with two ✗ turning grey.
- variant / try2: 10 tiles with three empty boxes, chip "champion: 2 losses", no choices.
- variant-answer: L1 `games = losses`; L2 `9 × 3 = 27`; L3 `27 + 2`; L4 **29**.
- recap: L1 pairs of dots joined by lines; L2 game cards joined to ✗ marks one by one; L3 SignOff "Next time you watch a tournament, count the losses. Catch you later!"

## Traps in one line each
A 15: teams that are out. B 16: all teams. C 30: champion's loss left out. E 32: champion given two losses.

## Thumb
Chip "AMC 8 Practice", hook **"Lose Twice, Go Home"**: a few team tiles, one grey with ✗✗, one crowned with ✗, "? games". Never 15 / 30 / 31, never all 16 tiles filled in.
