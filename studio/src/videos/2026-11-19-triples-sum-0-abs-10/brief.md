# Builder brief: 2026-11-19-triples-sum-0-abs-10

Question `amc_practice_amc8_arithmetic_template:c1-785` (difficulty 5). Answer **D = 30**. Variant answer **42** (sizes add to 14).
`narration.json` + `verify.py` are the contract (`python3 verify.py` runs clean). Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). **49 lines.** `caption_digits: true`, plus a `captions` map in narration.json (minus signs as −2, "one zero") — keep it. Hook pattern: **trap-first** (24 = the bank's
choice note: "leave out the triples that use 5, −5 and 0").

Prompt (bank): "How many ordered triples of integers (a, b, c) satisfy both a + b + c = 0 and |a| + |b| + |c| = 10?"
Choices (letters fixed): A 12, B 18, C 24, D 30, E 36.

## Global rules
- Never show 30 before `sol1-nozero` L5. Never show 42 (or 18 as a variant count, or 7-step sides) before `variant-sol`.
- Never show the hexagon, the "5 and 5" team split, 6 or 12 before the solution scenes. No running counter that sweeps through a choice value
  (if you count dots up, the counter may only appear in `sol2` L5, after Solution 1 already said 30; prefer showing "6 × 5 = 30" instead of a ticker).
- Absolute value bars `|a|` are fine on screen. The voice says "absolute value" in the question and "size" afterwards; on screen, from `asked` on,
  you may add a small chip "|x| = size of x". No other notation: no Σ, no "!", no "mod".
- Colors: positive team primary `#0cc281`, negative team secondary `#7b61ff`, zero gray `#9aa0a6` (the "bench"). Traps red `#ef4343`
  (red border + ✗), correct `#21c45d`. Math ≥ 48 px, stage above y ≈ 860, one idea per KaTeX row, rows end before x ≈ 1880.
- Triples are written `(5, -2, -3)` with a real minus sign `−` in KaTeX.

- Off-scale rule: nothing measurable is drawn before the pause (only a small number line in `asked` and triple cards), so no figure
  needs to be off-scale. The example `(5, −2, −3)` in `asked` is an intentional valid triple (it shows what "ordered" means);
  don't add any 5 + 5 split or "positives add to 5" note before `sol1-teams`.

## Scenes

### intro (L0, ≤ 8 s) — chapter "The question"
From frame 0: the two rules, big and centered: `a + b + c = 0` and `|a| + |b| + |c| = 10`, plus a red trap chip "24?" fading in on "twenty-four".
No answer, no hexagon.

### question
- L0: title row "Ordered triples of integers (a, b, c)". Keep the two rule rows from the intro (move them up, don't re-pop them).
- L1: highlight row `a + b + c = 0` (primary underline).
- L2: highlight row `|a| + |b| + |c| = 10`.
- L3: choice row A 12 · B 18 · C 24 · D 30 · E 36 (`Choices`), each value appearing as it's said.
- L4: name line, no new visual. Full question must be on screen by ~8 s.

### asked
- L0: number line −5…5 (small), a dot at −3 with a bracket back to 0 labelled "size 3"; chip `|−3| = 3`.
- L1: two triple cards side by side: `(5, −2, −3)` ≠ `(−2, 5, −3)` (show "≠" between, both valid examples). Chip "integers: …, −2, −1, 0, 1, 2, …".
- L2: summary rows: "numbers: a + b + c = 0", "sizes: |a| + |b| + |c| = 10".

### try1 (pause, hold 5)
Question + choices still visible, `<Countdown seconds={5}>`.

### sol1-teams — chapter "Solution 1: two teams"
Use the example `(5, −2, −3)` as a running illustration.
- L0: two team boxes: "Positives" (green) and "Negatives" (purple).
- L1: a gray "bench" spot for 0 with a small note "0 adds nothing".
- L2: balance/scale picture or rows: positives total + negatives total = 0 → sizes match. Show `(5) + (−2 − 3) = 0`.
- L3: `10 = 5 + 5` (bar of 10 units split into two halves of 5).
- L4: rows: "positives add to 5", "negatives add to −5".

### sol1-zero
- L0: card `(0, 0, ?)` → `? = 0`.
- L1: strike the whole card (and its sizes row `0 + 0 + 0 = 0 ≠ 10`, strike all of it). Chip "one zero, or none".
- L2: "Case 1: one zero" header; team boxes each with one member: 5 (green), −5 (purple), 0 on the bench.
- L3: list the six orders as they're counted: (5, −5, 0), (5, 0, −5), (−5, 5, 0), (−5, 0, 5), (0, 5, −5), (0, −5, 5); row `3 × 2 × 1 = 6`
  ("three choices, two, one" appearing on the words). Badge "6".

### sol1-nozero
- L0: "Case 2: no zeros" header; small note "all same sign → can't add to 0" (strike an example `(1, 2, 7)`: show `1 + 2 + 7 = 10 ≠ 0`, struck whole).
- L1: green box with one member "5" (the lonely one), purple box with two blanks.
- L2: pairs list for the negatives: `(−1, −4)`, `(−2, −3)`.
- L3: add the flipped `(−4, −1)`, `(−3, −2)` → "4 pairs". Then three slots `_ _ _` with the 5 sliding through the 3 spots (step, not tween).
- L4: row `4 × 3 = 12`; then mirror: signs flip (5 → −5, negatives → positives), a second `12` badge (purple box lonely).
- L5: total row `6 + 12 + 12 = 30`; answer reveal (chime at end of line), "Choice D" highlighted. This is the strong motion beat.

### sol2 — chapter "Solution 2: walk the hexagon"
Dot grid, maths y up: a = −6…6 across, b = −6…6 up. Screen map: X = 480 + 56·a, Y = 450 − 56·b (grid x 144–816, y 114–786).
Axes labelled "a" (right) and "b" (up). Equation rows on the right (x 900–1880).
- L0: rows `c = −(a + b)`; example `a = 5, b = −2 → c = −3`.
- L1: grid appears; one dot lights at (5, −2) → screen (760, 562), label `(5, −2, −3)`.
- L2: the six corners (the zero triples) light up green-ringed, with small labels of the full triple:
  (5, 0) → screen (760, 450) "(5, 0, −5)"; (0, 5) → (480, 170) "(0, 5, −5)"; (−5, 5) → (200, 170) "(−5, 5, 0)";
  (−5, 0) → (200, 450) "(−5, 0, 5)"; (0, −5) → (480, 730) "(0, −5, 5)"; (5, −5) → (760, 730) "(5, −5, 0)".
  Then the hexagon outline draws through them in that order (it's a real hexagon: two slanted sides, four straight ones).
- L3: highlight ONE side, from (5, 0) down to (5, −5): a = 5 stays put; step a marker dot by dot (5,0)→(5,−1)→…→(5,−5),
  with a readout of the triple at each step: (5, 0, −5), (5, −1, −4), (5, −2, −3), (5, −3, −2), (5, −4, −1), (5, −5, 0). Step, don't tween.
- L4: on that side, show sizes trading: "0 and 5 → 5 and 0", "5 steps"; the 5 new dots light (exclude the end corner).
- L5: all six sides light in turn (each one color-tinted), row `6 × 5 = 30`, "Same answer!".
- L6: small sketch of a bigger hexagon behind (outline only, NO dot count, no number) to show "longer sides". Do not label its size.

### traps — chapter "Common traps"
One red trap card per line, each with the choice letter + value and its sum:
- L0: C 24: `12 + 12 = 24`, note "left out the zero triples" (show the six zero triples faded/struck).
- L1: A 12: `4 × 3 = 12` "only a lonely 5 with two negatives".
- L2: B 18: `6 + 12 = 18` "mirror forgotten".
- L3: E 36: hexagon with 6 dots per side (corners included) → `6 × 6 = 36`.
- L4: the six corners flash (each counted twice); row `36 − 6 = 30` in green.

### variant — chapter "Your turn: sizes add to fourteen"
- L0: rows `a + b + c = 0`, `|a| + |b| + |c| = 14` (14 highlighted).
- L1: "How many ordered triples?" No choices.
### try2 (pause, hold 5)
Variant rows visible, `<Countdown seconds={5}>`.
### variant-sol
- L0: `14 = 7 + 7`; teams "positives add to 7", "negatives add to −7".
- L1: zero case `(7, −7, 0)` in 6 orders: `3 × 2 × 1 = 6`.
- L2: negative pairs: first number −1, −2, −3, −4, −5, −6 (list `(−1, −6) … (−6, −1)`, all 6 shown), badge "6 ways".
- L3: `6 × 3 = 18`; flip signs → second 18.
- L4: `6 + 18 + 18 = 42` (reveal, chime at end).
- L5: small hexagon with corners (7, 0), (0, 7), (−7, 7), (−7, 0), (0, −7), (7, −7) (outline only), row `6 × 7 = 42`.

### recap — chapter "Recap"
- L0: rule card: "Numbers add to 0 → positives and negatives each carry half the total size." (show `10 → 5 + 5`).
- L1: three step chips: "two teams" · "sort by zeros" · "count every order".
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Happy counting!" />`.

## Numbers shown == said (checklist)
question: 0, 10, 12, 18, 24, 30, 36 (choices). asked: 3, −3, (5, −2, −3), (−2, 5, −3). sol1-teams: 0, 5, −5, 10.
sol1-zero: 0, 5, −5, 3, 2, 1, 6. sol1-nozero: 5, −5, −1, −4, −2, −3, 4, 3, 12, 6, 30. sol2: 5, −5, 0, 6 corners, 6 × 5 = 30.
traps: 24, 12, 18, 36, 6, 30 (traps has 5 lines, L0–L4). variant: 0, 14. variant-sol: 7, −7, 6, 3, 18, 42, 6 × 7.
(Example triples like (1, 2, 7) and the step readouts are illustrative; keep them small.)

## Thumb (`Thumb` export, `lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice"; hook at 96 px: **"Why Not 24?"** (24 in red). Figure: the two rules big, `a + b + c = 0` and `|a| + |b| + |c| = 10`,
with `(a, b, c) = ?`. No hexagon, no dots, no 30, no choice row.

## meta.json (videos/<slug>/meta.json), created "2026-11-19"
```json
{
 "title": "Sum Zero, Sizes Ten: Why 24 Is a Trap | AMC 8 Absolute Value",
 "description": "Three integers add to 0, and their absolute values add to 10. How many ordered triples can you find?\nFree AMC 8 skill check: https://vantee.ai/math-coach\n\nAMC 8 practice problem on absolute value and counting ordered integer triples, solved with positive and negative teams, cases by zeros, and a dot picture on a grid. (Level 5 of 5)\nSplit the numbers into teams, count every case in every order, then check it with a picture.\nThen try a new size total on your own.\n\n<chapter lines from tts.py>",
 "pinned_comment": "How many ordered triples of integers (a, b, c) satisfy a + b + c = 0 and |a| + |b| + |c| = 10? Comment your answer before you watch the solution!",
 "created": "2026-11-19",
 "question_id": "amc_practice_amc8_arithmetic_template:c1-785",
 "posts": []
}
```
Title is 61 chars. (If this is an app-first build, add `"mp4": "pending"` per CLAUDE.md.)
