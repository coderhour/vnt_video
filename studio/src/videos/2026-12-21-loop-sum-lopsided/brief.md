# Builder brief: 2026-12-21-loop-sum-lopsided

Question `amc_practice_amc10_algebra_template:c2-030` (AMC 10, level 5): nonnegative reals a, b, c with a + b + c = 6; largest
possible value of a²b + b²c + c²a? Choices A 24, B 27, **C 32** (correct_index 2), D 36, E 48.
Answer **32 (C)**, reached at (a, b, c) = (4, 2, 0) and its rotations (0, 4, 2), (2, 0, 4) (grid brute force in verify.py).
Variant: a + b + c = 9 → max **108** at (6, 3, 0).
Contract: `narration.json` (58 lines, `caption_digits` + `captions` map) + `verify.py` (runs, asserts everything below).
App-first: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4.
Hook pattern: trap-first (assigned). Sign-off: "Keep exploring!" (`SignOff text="Keep exploring!"` on `recap[2]`).
Sibling `2026-12-15-tug-of-war-max` also uses a 3-part AM-GM; give this one its own look (the loop wheel, the seat number line).

Line refs below are `scene[i]` (0-based line index in the scene).

## Global rules
- Never mark 32 as THE answer, colour choice C green, or show the green Answer badge before `sol1[4]` (chime at END of `sol1[4]`).
  The table in `explore` does show 32 (spoken at `explore[6]`): mark that row "best so far" in primary green-teal `#0cc281`
  outline only, not the success-green answer style, and never before `explore[6]`.
- Seat values only ever STEP between the named triples (2,2,2) → (3,3,0) → (1,5,0) … (5,1,0) → (4,2,0) → (2,4,0). No smooth
  tween of seat numbers and no live total readout while numbers move (a tween would pass through 32, 36, 48 …).
- Never show the identity 32 − x²(6 − x) = (x − 4)²(x + 2) before `sol1[1]`; never write "x = 4" / "y = 2" as optimal before `sol1[3]`.
- Math ≥ 48 px, `\dfrac` for x/2 (`\dfrac{x}{2}`), one idea per KaTeX row, rows end before x ≈ 1880, stage above y ≈ 860.
- Colours: trap red `#ef4343`, correct green `#21c45d`, primary `#0cc281`, secondary `#7b61ff`.
- Captions come from the `captions` map (digits + symbols); keep the voice text untouched.

## Shared figures
- **Loop wheel** (left half, centre ≈ (480, 430) px, radius ≈ 220): three round "seats" at angles 90° (top: a), −30°
  (lower right: b), 210° (lower left: c), so the order a → b → c → a runs CLOCKWISE on screen. Each seat: letter label
  outside the circle, the current number inside (64 px). Curved arrows between seats, each labelled with its term:
  a→b arrow "a²b", b→c arrow "b²c", c→a arrow "c²a" (labels outside the ring, ≥ 48 px). Under the wheel: "a + b + c = 6".
  Term values (when shown) sit next to their arrow labels in small chips; the total sits in a box under the wheel.
- **Seat number line** (for "b in the middle"): horizontal 0 … 6, ticks at every integer; three dots a (primary), b (secondary),
  c (grey #333 outline) placed at an example with b between, e.g. a = 4.5, b = 1, c = 0.5 → shown as a ≥ b ≥ c (unlabelled
  positions, no values; or use labelled ticks only). Arrows "a − b" and "b − c" both pointing the same way (both ≥ 0).
  Then a mirrored example c ≥ b ≥ a (e.g. a = 0.5, b = 2, c = 4.5): both differences negative, both arrows flip; product label "≥ 0".
  Do NOT use (4, 2, 0) here (it would hint the answer early in `rotate`; it is fine in `sol1`).

## Scenes
**intro** (chapter "The question", ≤ 8 s). From frame 0: loop wheel with seats 2, 2, 2 and the expression a²b + b²c + c²a in
a box. `intro[0]`: term chips 8, 8, 8 pop in one by one, total box "24"; then a red card "24" with a big ✗ lands over the total
(it IS choice A, the tempting one). `intro[1]`: red label "equal = fair?" with a ✗ by the seats.

**question** (full question card by ~8 s): question text (KaTeX: a + b + c = 6, a, b, c ≥ 0, a²b + b²c + c²a) and the 5 choices
in a row (A 24, B 27, C 32, D 36, E 48). Highlight each choice as it is read on `[3]`/`[4]`. `[0]` is the shared name line.

**asked**: `[0]` Mark-sweep "nonnegative" → chip "a, b, c ≥ 0 (0 allowed!)". `[1]` loop wheel returns (empty seats), the three
arrows light one after another a→b, b→c, c→a, each with its term. `[2]` Mark-sweep "largest" + the expression.

**try1**: pause card, `<Countdown seconds={5}>`, question and choices still visible.

**explore** (chapter "Explore first"): loop wheel left, a table right.
- `[1]`: seats 2,2,2; term chips 4×2 = 8, three times; total 24 (grey).
- `[2]`: seat c steps to 0; arrows b→c and c→a fade (their terms are 0, chips "0"); only "a²b" stays lit.
- `[3]`: seats 3,3,0; chip 9 × 3 = 27; total 27, small "better!" tag.
- `[4]`: table header: a | b | a²b, note "c = 0, a + b = 6".
- `[5]`: rows a = 1, b = 5 → 5; a = 2, b = 4 → 16; a = 3, b = 3 → 27 (rows appear on the spoken number).
- `[6]`: rows a = 4, b = 2 → 16 × 2 = 32; a = 5, b = 1 → 25 × 1 = 25. Row a = 4 gets a teal "best so far" outline
  (NOT the answer style). Seats step to 4, 2, 0.
- `[7]`: small side-by-side: (4, 2, 0) → 32 and (2, 4, 0) → 2² × 4 = 16 (red "order matters").
- `[8]`: seat c glows with "c > 0 ?" and a "?" next to 32.

**rotate** (chapter "Solution 1: squeeze and check"):
- `[0]`: on the loop wheel with neutral letters, the three numbers slide one seat clockwise (a's number → seat b, b's → seat c,
  c's → seat a). Use a non-answer example, e.g. seats (1, 3, 2) → (2, 1, 3) — slide the number chips along the arrows (this is a
  rotation of chips, not a tween of values, so it's fine).
- `[1]`: totals before/after: S(1, 3, 2) = 1·3 + 9·2 + 4·1 = 3 + 18 + 4 = 25 and S(2, 1, 3) = 4·1 + 1·3 + 9·2 = 4 + 3 + 18 = 25,
  matching terms tinted the same colour (same three terms, new spots). Green "=".
- `[2]`: three mini wheels in a row showing shift 0, 1, 2: seat b holds 3, then 1, then 2 → "every number visits seat b".
- `[3]`: seat number line (a ≥ b ≥ c example) with label "b = middle-sized".

**squeeze**: right panel of equation rows, loop wheel shrunk top-left (letters only).
- `[0]`: row "total vs b(a + c)²".
- `[1]`: row b(a + c)² = a²b + 2abc + bc².
- `[2]`: row: (a²b + 2abc + bc²) − (a²b + b²c + c²a); the two a²b terms strike out (`\cancel` on BOTH), then
  = 2abc + bc² − b²c − c²a.
- `[3]`: row = abc + c(a − b)(b − c); show the check underneath: c(a − b)(b − c) = abc − ac² − b²c + bc², and
  "+ abc" makes 2abc + bc² − b²c − c²a (terms tick green).
- `[4]`: seat number line: both examples (a ≥ b ≥ c, then c ≥ b ≥ a); labels "(+)(+)" and "(−)(−)" → "(a − b)(b − c) ≥ 0".
- `[5]`: under c and abc write "≥ 0"; row: difference ≥ 0 (green).
- `[6]`: big green-outlined row **a²b + b²c + c²a ≤ b(a + c)²**; keep it pinned top-right through `sol1` and `sol2`.

**sol1**:
- `[0]`: rows x = a + c, y = b; x + y = 6; goal: biggest x²y. Small two-block bar: [x][y] filling 6.
- `[1]`: identity row 32 − x²(6 − x) = (x − 4)²(x + 2); below both expansions: left = x³ − 6x² + 32;
  right = (x² − 8x + 16)(x + 2) = x³ − 6x² + 32; matching terms tick green. (Extend `hold` if the rows need more time.)
- `[2]`: under (x − 4)² write "≥ 0", under (x + 2) write "> 0"; row x²y ≤ 32.
- `[3]`: note "= 32 only at x = 4, y = 2"; loop wheel seats step to 4, 2, 0 with chips 16 × 2 = 32, 0, 0.
- `[4]`: Answer reveal: green Answer badge "32", choice C chip goes green (chime at END of the line); the explore table's
  a = 4 row flashes green once (callback "table's winner").

**sol2** (chapter "Solution 2: the AM-GM finish"):
- `[0]`: pinned squeeze row + "x + y = 6" stay; tag "AM-GM".
- `[1]`: fact card: "fixed sum → biggest product when the parts are equal" (no example numbers).
- `[2]`: row x²y = 4 · (x/2) · (x/2) · y (`\dfrac{x}{2}`).
- `[3]`: three bars [x/2][x/2][y] with sum label "= 6"; then they level to three equal bars labelled 2, 2, 2.
- `[4]`: rows (x/2)(x/2)y ≤ 2 · 2 · 2 = 8; x²y ≤ 4 · 8 = 32 (green).
- `[5]`: "when to pick" card: "square × single, fixed sum → AM-GM".

**traps** (chapter "Common traps"): four trap cards in a 2×2 grid, each with its sum worked:
- `[0]`: card A (red): (2, 2, 2) → 8 + 8 + 8 = 24.
- `[1]`: under card A: (4, 2, 0) → 32 vs swap (2, 4, 0) → 16, red "swap changes the total".
- `[2]`: card B (red): (3, 3, 0) → 9 × 3 + 0 + 0 = 27, with "< 32".
- `[3]`: on card B: a = 3, b = 3 with an arrow showing a → 4, b → 2 ("a is squared: give a more").
- `[4]`: cards D 36 and E 48 (red) with "> 32".
- `[5]`: the pinned bound row "≤ 32 for every a, b, c" stamps across D and E: "never reached".

**variant** (chapter "Your turn: a variant"): card: a, b, c ≥ 0, a + b + c = 9; largest a²b + b²c + c²a?
**try2**: pause card `<Countdown seconds={5}>`, the variant card still visible.

**variant-answer**: rows
- `[0]` seat b = middle; a²b + b²c + c²a ≤ b(a + c)²; `[1]` x = a + c, y = b, x + y = 9;
- `[2]` bars [x/2][x/2][y] sum 9 → 3, 3, 3; `[3]` x = 6, y = 3; 3 · 3 · 3 = 27; 4 × 27 = 108;
- `[4]` loop wheel seats 6, 3, 0: 36 × 3 = 108, green Answer "108" (chime at line end).

**recap** (chapter "Recap"): two rule cards: "Loop sum, fixed total → test the edges (a zero!), not just equal numbers" and
"Middle number in seat b → total ≤ b(a + c)² → balance the parts". `recap[2]`: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.

## Thumb (`Thumb` export on `lib/Thumb.tsx` `ThumbFrame`)
- Chip "AMC 10 Practice". Hook (96 px): **"Think It's 24?"** with 24 in red.
- Figure, big: the loop wheel with seats 2, 2, 2 (seat outlines red-tinted) and the arrow labels a²b, b²c, c²a; the expression
  "a²b + b²c + c²a" in a box in the middle or under it. No answer, no (4, 2, 0), no choices, no captions.
- Title/thumb pair: title "a + b + c = 6: Why Equal Numbers Lose | AMC 10 Algebra"; the thumb hook shares no key word.
  (Leave out "a + b + c = 6" under the thumb wheel: it repeats the title.)

## Packaging (meta.json written; description has the placeholder line "CHAPTERS" for the chapter list)
Title pairs considered (title / thumb hook):
1. "a + b + c = 6: Why Equal Numbers Lose | AMC 10 Algebra" / "Think It's 24?"  ← chosen
2. "Think It's 24? Max of a²b + b²c + c²a | AMC 10 Algebra" / "Equal Isn't Best"
3. "Max a²b + b²c + c²a When a + b + c = 6 | AMC 10 AM-GM" / "Think It's 24?"
4. "The Loop Sum Where Fair Splits Lose | AMC 10 Algebra" / "2, 2, 2? Nope"
5. "Not 2, 2, 2! Biggest a²b + b²c + c²a | AMC 10 Algebra" / "Push One to Zero"
Chosen #1 over #2: it leads with the searchable condition and names the trap in plain words within ~37 characters, and the
thumb carries the trap number instead of repeating it; #2's hook is symbol soup on a phone.
