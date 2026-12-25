# Build brief: 2026-12-24-sides-one-to-five

Question `amc_practice_amc8_geometry_template:c1-574` (Level 4). Answer **22** (choice B, index 1). Variant (sides 1 to 6): **34**.
Nearest video `2026-12-21-only-one-triangle` is the same topic only: its triangle drawer `Tri(a,b,c)` (true sides, red flat segment for a tie)
is worth reusing. Its perimeter strip is not.
Prompt (verbatim): "Every side of a triangle is a whole number from 1 to 5. How many different triangles are possible? (Triangles with the
same three side lengths count as one.)" Choices: A 18, B 22, C 25, D 35, E 125.
`narration.json` and `verify.py` are the contract. Line numbers are 1-based inside a scene. Badge "AMC 8-style · Level 4".

## Centrepiece
**Row table**: five rows "longest 1" … "longest 5"; each row fills with triples as small chips (sorted, short to long), grouped by middle side
with a colour (second longest-side copy green, next middle side violet, next amber). A row's count appears at its right end only when said.
Beside the table a work area draws the current triangle from **sticks** (length k = k units, unit 60 px), all to true scale.

## Must not be on screen early
- Before the pause: no table, no count, no list of triples. Only 1 to 5, the choices, and in asked: 2-2-3 and 2-2-2 (L1),
  3-4-5 with its copy 5-4-3 (L2).
- No running total beside the table. `1 + 2 + 4 + 6 + 9 =` on sol1-total L1; `22`, the green chip B and the chime on L2 only.
- Variant and try2: only the question. `34` on variant-answer L5 only; L4 shows `22 + 12 =` with nothing after it.

## Scenes
- **intro**: a box with five bundles of sticks (lengths 1 to 5, no number labels); three hop out and try to close. Show no count.
- **question** (4): full card + chips from L1. L2 five sticks labelled 1 to 5; L3 "same three side lengths = one"; L4 chips pulse.
- **asked** (2): L1 sticks 2, 2, 3 then 2, 2, 2 as "same length OK". L2 triangles 3, 4, 5 and 5, 4, 3 with "=".
- **try1**: PauseCard, Countdown 5.
- **sol1-rule** (3): L1 "short + short > longest". L2 sticks 1, 1 on a 2: red flat segment, tag "tie = flat".
  L3 the empty five-row table, tag "other sides ≤ longest".
- **sol1-small** (4): L1 row 1: 1,1,1, count 1. L2 row 2: 1,2,2 and 2,2,2, count 2. L3 row 3 green: 1,3,3 · 2,3,3 · 3,3,3.
  L4 row 3 violet: 2,2,3; count 4.
- **sol1-four** (3): L1 green 1,4,4 · 2,4,4 · 3,4,4 · 4,4,4. L2 violet 2,3,4 · 3,3,4. L3 flat 1,3,4 and 2,2,4 in red; `4 + 2`, count 6.
- **sol1-five** (3): L1 green 1,5,5 … 5,5,5, "5". L2 violet 2,4,5 · 3,4,5 · 4,4,5, "3"; amber 3,3,5, "1". L3 sticks 2, 2 on a 5 can't meet;
  `5 + 3 + 1 = 9`.
- **sol1-total** (2): L1 counts fly into `1 + 2 + 4 + 6 + 9 =`. L2 big `22`.
- **sol2** (8): L1 two bins "works" / "fails". L2 `5` and `5 × 4 = 20`. L3 five sticks, two greyed out (swapping the two greyed ones changes nothing, so ÷ 2); `5 × 4 ÷ 2 = 10`; `5 + 20 + 10 = 35`.
  L4 "3 equal: all work"; "pair fails when other ≥ side + side". L5 fail cards 1,1 with 2, 3, 4, 5 and 2,2 with 4, 5; "6 fail".
  L6 the ten sets (123 124 125 134 135 145 234 235 245 345, with commas), three light green. L7 `6 + 7 = 13`, `35 − 13 = 22`. L8 pill.
- **traps** (5): L1 D the bin before sorting, "no check". L2 E `5 × 5 × 5 = 125`, 3,4,5 in several orders and one flat 1,1,2. L3 C `1, 2, 4, 7, 11` with steps
  +1 +2 +3 +4, sum 25. L4 real rows 1, 2, 4, 6, 9 below it, 6 and 9 highlighted. L5 A table with row 3 greyed: `22 − 4 = 18`.
- **variant** (2), **try2**: card "Sides from 1 to 6. How many triangles?" with six sticks.
- **variant-answer** (5): L1 the old table folds into one chip "sides up to 5". L2 row 6 green 1,6,6 … 6,6,6 "6". L3 violet 2,5,6 … 5,5,6 "4";
  amber 3,4,6 · 4,4,6 "2"; red flat 3,3,6. L4 `6 + 4 + 2 = 12`, `22 + 12 =`. L5 `34`, chime.
- **recap** (2): L1 "fix the longest side, list the pairs"; L2 `<SignOff text="Happy building!" />`.

## Traps in one line each
A 18: row "longest 3" missed. C 25: rows guessed as 1, 2, 4, 7, 11. D 35: no triangle check. E 125: every order counted.

## Thumb
Hook **"Which Sticks Close?"**: five loose sticks of different lengths and one open corner with "?". No numbers, no finished list.

## Title + thumb pair
"Sides From 1 to 5: How Many Triangles? | AMC 8 Geometry": the title asks, the thumb shows the sticks.
