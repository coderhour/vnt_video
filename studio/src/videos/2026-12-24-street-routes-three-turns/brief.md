# Build brief: 2026-12-24-street-routes-three-turns
AMC 8-style, `amc_practice_amc8_counting_template:c1-467` (Level 4). Answer **12 = choice C** (index 2). Variant answer **30**.
TWIN of `2026-12-14-three-turn-paths` (4 x 4 grid, answer 18): here the grid is **4 wide, 3 tall**, drawn as streets from A to B.
`narration.json` + `verify.py` are the contract. Line numbers are 1-based within a scene.

Prompt (verbatim): "Moving only right or up along the streets from A to B, a turn is a change from moving right to moving up, or from up to right. How many routes make exactly 3 turns?"
Choices: A 6, B 8, C 12, D 18, E 24. The bank has a figure: the 4 x 3 street grid, A bottom left, B top right (draw it exactly; the grid is the problem, so no off-scale rule).

## What changes everywhere
- Grid 4 x 3, unit 120, A = (0,0) at screen (300, 740), B = (4,3) at (780, 380). Labels "A" and "B" instead of coordinates. No "Gemma", no name tag, no four-turn question.
- Sample path: R R U R R U U (turns at (2,0), (2,1), (4,1)). Right = green #0cc281, up = violet #7b61ff.
- Up steps: 3 tiles, 2 gaps, 2 ways (the parent had 4 tiles, 3 gaps). So 3 x 2 = 6, and every 3 x 3 gallery becomes **3 x 2**.

## Not on screen before its line
- Before the pause: the grid; the sample path only from asked L2. No runs, gaps, inside dots, second path, 6 as a count.
- 6: sol1-cuts L5. "6 + 6 = ?": sol1-flip L3. 12: sol1-flip L4. Variant counts and 30: variant-answer only.

## Scenes
- **intro**: the grid with A and B, no path; pill "exactly 3 turns".
- **question**: grid left, prompt card right + choice row, all up by L1. L2 small arrows right and up by A. L3 a separate little L-shaped corner icon each way. L4 "exactly 3 turns", L5 choices pulse, L6 nothing new.
- **asked**: L1 tiles: 4 right, 3 up = 7 steps. L2 the sample path draws itself, badges 1, 2, 3 on its corners. L3 goal row.
- **try1**: pause card, Countdown 5.
- **sol1-runs**: as the parent, with the sample path (runs 2, 1, 2, 2; don't label the lengths).
- **sol1-cuts** (key visual): L1–L3 the parent's green strip unchanged. L4 violet strip of 3 tiles, 2 gaps: 1 + 2 and 2 + 1. L5 a web of 3 green splits to 2 violet splits, `3 × 2 = 6`, gallery of six mini grids.
- **sol1-flip**: NOT the parent's diagonal flip (this grid isn't square). L1 the pattern row `up right up right`; the violet strip now comes first. L2 the same splits plug in, a second gallery of six. L3 `6 + 6 = ?`. L4 **12**, chip C green, chime at line end.
- **sol2**: L1–L3 as the parent with the sample path (middle corner (2,1)). L4 the 3 x 2 block of inside corners gets dots (x 1–3, y 1–2). L5 step dot to dot, one start-right path each. L6 start-up paths, `2 × 6 = 12`. L7 "when to use" pill.
- **traps**: one red card per line. L1 A 6: start-up gallery greyed. L2 B 8: `6 + 2 = 8`, "start up: 6, not 2". L3 D 18: `3 × 3 = 9`, `9 × 2 = 18`, violet strip with a third cut at its END crossed out. L4 E 24: `4 × 3 = 12`, `12 × 2 = 24`; label the first row "steps × steps", red, so this 12 doesn't look like the answer. L5 strip: "4 steps, 3 gaps · 3 steps, 2 gaps".
- **variant** / **try2**: a 6 x 4 street grid, card "exactly 3 turns: how many paths?". No choices.
- **variant-answer**: L1 6 tiles, 5 gaps. L2 4 tiles, 3 gaps. L3 `5 × 3 = 15`, "+ 15 more". L4 `15 + 15 = ?`. L5 **30**.
- **recap**: L1, L2 as the parent. L3 `<SignOff text="Bye for now!" />`.

## Traps in one line each
6 = only paths that start right · 8 = no natural slip, shown too small · 18 = three ways for the up steps too · 24 = steps (4 × 3) instead of gaps, doubled.

## Thumb
Chip "AMC 8 Practice". Hook **"A to B, Your Way?"**. Figure: the bare 4 x 3 street grid with A and B and one path with its corners ringed. No numbers, no inside dots.
