# Build brief: 2026-12-28-every-arrow-lands-home

Question `amc_practice_amc10_mock_test_template:c1-021` (level 4). Answer **D = 41** (index 3). Variant (same set and rule, plus f(1) = 1) answer **23**.
Parent: `2026-12-01-arrows-to-homes` ({1..5}, answer 196). Same arrow diagram, homes table, teams table and scene ids.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "How many functions \(f\) from \(\{1, 2, 3, 4\}\) to \(\{1, 2, 3, 4\}\) satisfy \(f(f(x)) = f(x)\) for every \(x\) in \(\{1, 2, 3, 4\}\)?"
Choices: A \(9\), B \(15\), C \(40\), D \(41\), E \(256\).

## What differs from the parent
- FOUR nodes on a square, not five on a pentagon. No node 5, no 5^5 / 3125, no 196, no choice row 156-243 anywhere.
- Homes table has 4 rows (4, 24, 12, 1), teams table has 5 rows (4, 12, 12, 12, 1). Answer badge is **D**, not C.
- Traps are all new. The variant is new: the parent's variant IS this question, so don't copy its scene.

## Core visual: the arrow diagram
Node centres (r ~ 48, numbers 56 px): 1 (370, 240), 2 (750, 240), 3 (750, 620), 4 (370, 620). Self-loops sit outside the square, pointing away from its
centre (560, 430). **Home** = node with a self-loop: fill #0cc281, white number, small house. Others: white fill, grey stroke, arrow #7b61ff.
Each node has exactly ONE outgoing arrow; a home's only arrow is its loop. Right panel x ~ 1050-1880 for maths rows.
Examples (all checked in verify.py):
- **Ex1** one home: 1->1, 2->1, 3->1, 4->1 (3->1 is the diagonal).
- **Ex2** two homes, used for the hook: 1->1, 2->1, 3->3, 4->3 (top and bottom sides, no crossing).
- **Ex3** three homes: 1->1, 2->2, 3->3, 4->3. **Ex4** four homes: every node loops.
- **Bad** (card E only): 1->2, 2->3, 3->3, 4->4.

## Not on screen too early
- The word "home", house icons and green fill: not before sol1-key L3 (intro and sol1-arrows draw every node white, loops included).
- 24 not before sol1-list L3. 41 or a tick on D not before sol1-list L7 (L6 shows `4 + 24 + 12 + 1 = ?`). The choice row at question L4 has no highlight.
- sol2-list: `3 splits` at L2, the 12 for 2+2 only at L3. 41 in the sum row at L6.
- 23 not before variant-ans L3. On variant and try2, node 1 shows its loop; nodes 2, 3, 4 have no arrows.

## Scenes
- **intro**: Ex2 from frame 0, "f(f(x)) = f(x)" big on the right. L0 pulse along each arrow, then a second pulse that stays put. L1 arrows 2->1 and 4->3 glow.
- **question**: L0 card in. L1 full prompt. L2 Mark sweep on `f(f(x)) = f(x)`. L3 choices A-C, L4 choices D-E, as read. L5 name line, no new visual.
- **asked**: L0 table x: 1 2 3 4 / f(x): ? ? ? ? (each box "1-4"). L1 chip "f twice = f once". L2 "all four x" highlighted, goal pill "Count the functions".
- **try1**: pause card.
- **sol1-arrows**: L0 the four nodes, then Ex2's arrows one node at a time. L1 `4 x 4 x 4 x 4 = 4^4 = 256`.
- **sol1-key** (the aha): L0 two generic nodes x -> y. L1 rows `f(y) = f(f(x))`, `= f(x)`, `= y`, each on its phrase. L2 loop drawn on y, `f(y) = y`.
  L3 y turns green, label "home" + house (the strong motion beat). L4 back to Ex2, both homes green, arrow tips glow. L5 rule card "each number: a home, or -> a home".
  L6 two-step pulse on Ex2: step 1 reaches a home, step 2 loops in place, tick.
- **sol1-list**: table homes | pick homes | others choose | count, with the matching example (Ex1-Ex4) on the left. L0 headers.
  L1 `1 | 4 | 1 | 4`. L2 `2 | 6 | 2 x 2`, with the six pairs listed small beside it: 12, 13, 14, 23, 24, 34. L3 `= 4`, then `6 x 4 = 24`.
  L4 `3 | 4 | 3 | 12`. L5 `4 | 1 | - | 1`. L6 `4 + 24 + 12 + 1 = ?`. L7 `= 41`, badge D, chime.
  Under the total at L7: chip "each function has exactly one set of homes: no gaps, no overlaps".
- **sol2-teams**: Ex2 re-skinned. L0 soft hulls round teams {1, 2} and {3, 4}. L1 crowns on captains 1 and 3, player arrows glow. L2 "split into teams -> pick captains".
- **sol2-list**: table shape | splits | captains | count. L0 `4 | 1 | 4 | 4`. L1 `3+1 | 4 | 3 | 12`.
  L2 `2+2 | 3`, mini pictures of the three splits {12|34}, {13|24}, {14|23} with 1's partner lit. L3 `2 x 2 = 4`, `3 x 4 = 12`.
  L4 `2+1+1 | 6 | 2 | 12`. L5 `1+1+1+1 | 1 | 1 | 1`. L6 `4 + 12 + 12 + 12 + 1 = 41`, tick. L7 card "Homes: quicker". L8 card "Teams: groups with leaders".
- **traps**: L0 card C `4 + 24 + 12 = 40`, Ex4 with a red "left out" tag. L1 the tag flips to a green "counts: +1". L2 card B `4 + 6 + 4 + 1 = 15`.
  L3 the missing factors appear: `4 x 1`, `6 x 4`, `4 x 3`, `1 x 1`. L4 card A `4 + 4 + 1 = 9`.
  L5 labels under it: "1 home: 4", "2 homes: missing", "3 homes: 4, should be 4 x 3 = 12", "4 homes: 1". L6 card E `4^4 = 256`.
  L7 the Bad diagram, pulse 1 -> 2 -> 3: `f(1) = 2`, `f(f(1)) = 3`, red cross. No green homes in this picture.
- **variant**: card "Same set {1, 2, 3, 4}, f(f(x)) = f(x), and f(1) = 1. How many functions?". Node 1 with its loop. **try2**: pause card with that card visible.
- **variant-ans**: node 1 green throughout. L0 `only 1: 1`. L1 second home 2, 3 or 4: `3 x 2 x 2 = 12`. L2 other two homes 23, 24 or 34: `3 x 3 = 9`; `4 homes: 1`.
  L3 `1 + 12 + 9 + 1 = 23`, chime.
- **recap**: L0 key card "f(f(x)) = f(x) -> every output is a home" with Ex2. L1 "pick the homes, send the rest to a home".
  L2 `<SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />`.

## Traps in one line each
A 9: `4 + 4 + 1`, no two-home case and the last number's 3 choices forgotten (our "what you'd get if", the bank has no story) · B 15: only picks the homes ·
C 40: drops the function that fixes everything · E 256: every function, rule ignored.

## Thumb
Chip "AMC 10 Practice", hook **"Twice Equals Once?"** ("Once?" red). Figure: big Ex2 with all nodes white (no green, no houses) and `f(f(x)) = f(x)` under the hook. No answer, no choices.

## Title choice
"4 Numbers, 1 Rule: How Many Functions?" beat "Do It Twice, Nothing New: Count Them": it names the object and carries the search word "functions".

## As built (differences)
- question: all five choice chips show from frame 20 with the card (no highlight); try1 shows the card + the choice row; try2 shows the variant card + the four nodes with node 1's loop.
- sol1-list: the six pairs sit beside row 2 as `12 13 14 / 23 24 34`; column x positions shifted left (count at 1130); sol2-list count column at 1160 so the mini pictures (x >= 1560) stay clear.
- traps: each wrong-answer card strikes its own wrong total (`\cancel`), not a true equation; card E keeps the Bad diagram (no green) from L7.
- after review: sol2-list mini pictures use the main diagram's corners (1 top-left, 2 top-right, 3 bottom-right, 4 bottom-left), 1's partner orange; both pause cards repeat the full question; variant-ans opens on node 1's loop and lists "2, 3 or 4" / "23, 24, 34"; traps C chip flips on "the same".
