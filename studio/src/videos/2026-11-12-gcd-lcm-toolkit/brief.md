# Build brief: 2026-11-12-gcd-lcm-toolkit

AMC 10 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). Model videos: `2026-11-11-mean-sum`, `2026-11-11-pythagorean-theorem`. No `question_id`: `meta.json` (already written)
has `"contest": "AMC 10"`, `"formula": "amc10-gcd-lcm"`. Badge (Explainer `badge` prop): `AMC 10 Core Formula`.
`narration.json` (63 lines, ~990 words, ≈ 8 min) and `verify.py` are the contract: do not change maths or meaning (reword only
for TTS, and list it). Line numbers below are 1-based within each scene. Spoken "GCD" / "LCM" are letter names; on screen write
`\text{GCD}(a, b)` / `\text{LCM}` (KaTeX), never lowercase `gcd` or the `|` divides symbol: write the word "divides".

## Colours (one per quantity, whole video, figure AND KaTeX)
- **a** / the long side / the bigger number (21 in the proof) = blue `C.blue` #3c83f6.
- **b** / the short side / the smaller number (6 in the proof) = amber `C.amber` #f59f0a.
- **GCD**, the common divisor **d**, square **tiles** (outline + 15 % tint) and the last square = primary green `C.primary` #0cc281.
- **difference / remainder / leftover**: `a − b`, 15, 9, 3 (as remainder), 308, 77 (while it is a remainder), 23, 65 (as leftover
  constants) = violet `C.violet` #7b61ff. When a remainder is revealed as the GCD it turns green.
- **LCM** (says L2, ex1 L5–6 only) = ink #333 bold with the word `LCM`; not violet (violet is taken by remainders here).
- **cut-off squares**: neutral fill #e8edf5 (dark-mode token) with a 3 px slate outline; while one is moving it gets a violet
  outline. After the cut it stays as a ghost at 30 % opacity, 40 px above its spot (so the cut history stays readable).
- Traps red `C.error` #ef4343, correct answers success green. Expressions with n in ink.
- Formula card KaTeX: `{\color{#0cc281}\text{GCD}}({\color{#3c83f6}a}, {\color{#f59f0a}b}) = {\color{#0cc281}\text{GCD}}({\color{#7b61ff}a - b}, {\color{#f59f0a}b})`.

## Figure R: the 21 × 6 rectangle (intro, proof1, proof2, traps L1, summary, Thumb, short) — THE key visual, build it exactly
40 px per unit (same in every scene that uses it). Rectangle 840 × 240 px, top-left (120, 320) → x 120…960, y 320…560.
Labels (56 px): `21` blue centred under it at (540, 615), `6` amber left of it at (80, 440). Right panel for rows: x 1020…1880
(860 px; rows 48 px, nowrap, one clause per row — split any row longer than ~30 characters into two rows, as written below).
Cut sequence (each cut = the square's outline turns violet, it lifts 40 px and fades to a 30 % ghost, ~25 frames; one at a time):
- C1 square x 120…360 → leftover 15 × 6 (x 360…960), label `15` violet under the leftover.
- C2 square x 360…600 → leftover 9 × 6 (x 600…960), label `9`.
- C3 square x 600…840 → leftover 3 × 6 (x 840…960, 120 wide × 240 tall), label `3` under it.
- C4 the strip's top square x 840…960, y 320…440 → leftover 3 × 3 (x 840…960, y 440…560). This square glows green, label `3`.
Tiles: 3-tiles = 120 px squares (7 across × 2 down on the full rectangle). 2-tiles = 80 px squares, grey dashed: 10 across fill
x 120…920, leaving a 40 px red strip x 920…960.

### intro (frame 0: Figure R with labels 21 and 6 already on screen; no fade-in)
- L1 on "Cut off": C1, then C2, C3 fast (~15 frames each), C4 on "again and again". Leftover labels appear as each cut lands.
- L2 on "side three" the last square glows green, label `3`; chip `\text{GCD}(21, 6) = 3` (green) on "GCD of twenty-one and six";
  then a title card "GCD by cutting squares" (≥ 96 px) top left (y 120–220, above the rectangle).

### says
- L1 Figure R resets (all cuts undone), shrinks to scale 0.6 at left. Chip `GCD = greatest common divisor` (green), sub-tag
  "the biggest number dividing both". No numbers.
- L2 card (72 px) `{\color{#0cc281}\text{GCD}} \times \text{LCM} = {\color{#3c83f6}a} \times {\color{#f59f0a}b}`, tag "partner rule".
- L3 a generic factor tree with "?" leaves (no numbers) + grey pill "primes: slow"; then pill "Euclid: subtract!" (green).

### formula
- L1 the big formula card (≥ 96 px, centred at (960, 300)) built term by term; pill under it "a bigger than b".
- L2 row `\text{GCD}(21, 6) = 3` (y 520). L3 rows `21 - 6 = 15` (15 violet, on "fifteen"), `\text{GCD}(15, 6) = 3` ✓ (on "three too").
- L4 pill "positive whole numbers · bigger − smaller". Hold 0.5 s.

## proof1 (Figure R, same 40 px/unit)
- L1 pill in the right panel "d × d tiles fill it exactly ⟺ d divides both sides" (d green).
- L2 the 3-tiles pop in row by row (14 tiles, ~3 frames apart), green; rows `21 \div 3 = 7` across (on "seven across"),
  `6 \div 3 = 2` down (on "two down"). Then they fade and the 2-tiles slide in from the left along the top row; the 50 px red strip
  flashes, red ✗ chip "21 is odd".
- L3 the 3-tiles return (faint green outlines over the whole rectangle). Cut C1 (the 6 × 6 square with its 4 tiles lifts to a ghost);
  the 15 × 6 leftover keeps its 10 tiles, which pulse green; label `15` violet. Tiles must stay on the grid (no sliding through
  invalid positions).
- L4 two rows: "d divides 21 and 6" / "⇒ d divides `21 - 6 = 15`" (15 revealed on "fifteen").
- L5 two rows: "d divides 15 and 6" / "⇒ d divides `15 + 6 = 21`" (21 on "twenty-one").
- L6 card `\text{GCD}(21, 6) = \text{GCD}(15, 6)` (≈ 620 px at 48 px) + "same common divisors → same greatest". Hold 0.5 s.

## proof2 (Figure R continues from the 15 × 6 state; right panel = a chain of rows)
- L1 cut C2, row `= \text{GCD}(9, 6)` on "nine by six"; cut C3, row `= \text{GCD}(3, 6)` on "three by six". (The chain starts with
  `\text{GCD}(21, 6) = \text{GCD}(15, 6)` already on screen, top row y 300.)
- L2 the 3 × 6 strip's tall side gets a small amber `6` tag "long side"; cut C4; row `= \text{GCD}(3, 3)`.
- L3 the last square glows green, label `3`; row `= 3`; the whole chain tints green on "every step had GCD three".
- L4 the chain dims; the three 6-square ghosts get badges 1, 2, 3 in turn; row `21 = 3 \times 6 + 3` (last 3 violet, on
  "remainder three").
- L5 row `\text{GCD}(21, 6) = \text{GCD}(6, 3)` with a curved arrow jumping over the dimmed middle rows.
- L6 card "Euclidean algorithm" (≥ 72 px); the 3-tile grid re-draws once over the whole original rectangle (ghosts back in place);
  tag "cutting squares never changes which tiles fit". Hold 1.5 s (the strong beat of the proof: tiles sweep in).

## Figure E1: 1309 × 1001 (ex1, ex1-solve, short `use`)
Question card (top, 56 px): "Find the GCD and the LCM of 1001 and 1309." Rectangle at 0.45 px per unit: 589 × 450.5 px,
top-left (160, 260) → bottom 710.5; label `1309` blue under it at y ≈ 760, `1001` amber left. Rows right panel x 860…1880.
- ex1-solve L1 cut the 1001 square (x 160…610.5) → ghost; leftover strip x 610.5…749 (138.6 px) label `308` violet on
  "three hundred eight"; row `1309 - 1001 = 308`, then `\text{GCD}(1309, 1001) = \text{GCD}(1001, 308)`.
- L2 in the strip (138.6 wide × 450.5 tall) cut three 138.6 px squares from the top, one at a time; row `3 \times 308 = 924` on
  "nine hundred twenty-four".
- L3 leftover piece 138.6 × 34.7 px at the bottom, label `77` violet; row `1001 - 924 = 77` (on "seventy-seven"), then
  `\text{GCD}(1001, 308) = \text{GCD}(308, 77)`.
- L4 four 34.7 px squares fill the 138.6 × 34.7 piece exactly (zoom ×3 inset on that piece so they're visible); row
  `4 \times 77 = 308`, tag "remainder 0"; the 77 turns green, chip `\text{GCD} = 77` — reveal on the final "seventy-seven", chime at END.
- L5 partner-rule card small (says L2's card); row `1001 \div 77 = 13` on "thirteen".
- L6 rows `\text{LCM} = \dfrac{1001 \times 1309}{77}` (on "LCM"), `= 13 \times 1309` (on "thirteen times"), `= 17017` (on
  "seventeen thousand seventeen", chip, chime at END).
Leaks: no 308 before L1, no 924 before L2, no 77 before L3, GCD chip only on L4, no 13 before L5, no 17017 before L6. No choices.

## Figure E2: the smallest n (ex2, try2, ex2-solve)
Question card: "What is the smallest positive whole number n for which n + 6 and 4n + 1 share a common factor bigger than 1?"
- ex2 L3 choice chips (A–E): 5, 11, 17, 23, 29 (the card stays during try2; pause card with `<Countdown seconds={5}>`).
- ex2-solve L1 chip `d` = common factor (green), pill "make the n terms cancel".
- L2 row "d divides `n + 6` ⇒ d divides `4(n + 6) = 4n + 24`" (4n + 24 on "four n plus twenty-four").
- L3 row "d divides `4n + 1`"; row `(4n + 24) - (4n + 1)`, the two `4n` strike through (cancel), `= 24 - 1 = 23` (23 violet, on
  "twenty-three").
- L4 chip "23 is prime"; rows `d = 23`, "23 divides `n + 6`".
- L5 row "`n + 6` is a multiple of 23" (on "multiple"), then `n + 6 = 23 \Rightarrow n = 17` — answer reveal on "seventeen", choice C green, chime at END.
- L6 row `4 \times 17 + 1 = 69 = 3 \times 23` ✓ (69 on "sixty-nine").
- L7 chip 23 grey, tag "that's n + 6". L8 mini table: `n` 5, 11, 29 → `n + 6` 11, 17, 35 (each on its word), all ✗
  "not a multiple of 23"; chips 5, 11, 29 struck.
Leaks: 23 only as a choice chip before L3; 17 only as a choice chip before L5.

## Figure E3: the largest GCD (ex3, try3, ex3-solve)
Question card: "As n runs over the positive whole numbers, what is the largest possible GCD of n² + 10 and 2n + 5?"
- ex3 L3 choices 5, 13, 65, 130, 260.
- ex3-solve L1 chip `d = \text{GCD}` (green), pill "make the n terms cancel".
- L2 row `4(n^2 + 10) = 4n^2 + 40` (on "four n squared plus forty").
- L3 row `(2n + 5)(2n - 5)`.
- L4 row `= 4n^2 - 25` (on "minus twenty-five"); row `(4n^2 + 40) - (4n^2 - 25)`, the `4n^2` terms strike through,
  `= 40 - (-25) = 65` (65 violet, on "sixty-five"); chip "d divides 65".
- L5 row `2n + 5 = 65 \Rightarrow n = 30` (30 on "thirty").
- L6 row `30^2 + 10 = 910 = 14 \times 65` (910, then 14 × 65, on their words).
- L7 row "910 and 65: both multiples of 65" ✓, then answer chip `65` — STRONG motion beat (chip pops, rows glow),
  choice C green, chime at END.
- L8 chips 5 and 13 grey, tag "divide 65, not the largest". L9 tag "2n + 5 is odd → GCD odd"; chips 130 and 260 struck red ("even").
Leaks: 65 only as a choice chip before L4; no 30 before L5, no 910 before L6; the answer chip only on L7.

## Traps, pro tip, summary
- **traps** L1 Figure R small (scale 0.5) after cut C1; red row `\text{GCD}(21, 6) \ne 15` ✗, "15 doesn't divide 6".
  L2 chain `\text{GCD}(21, 6) \to \text{GCD}(15, 6) \to \dots \to` "remainder 0", pill "keep going".
  L3 red row `4(n + 6) \ne 4n + 6` ✗, green row `4(n + 6) = 4n + 24` ✓.
  L4 red rows `(4n + 6) - (4n + 1) = 5`, `n + 6 = 10 \Rightarrow n = 4`, `4 \times 4 + 1 = 17`, `\text{GCD}(10, 17) = 1` ✗.
  L5 rows `2n + 1`, `2n + 3`, `(2n + 3) - (2n + 1) = 2`. L6 row "GCD divides 2", tags "odd" under both, `\text{GCD} = 1`
  (always), pill "a limit, not the answer: check it's reached".
- **tips** (no chapter, part of Common traps) L1 rows `n` and `n + 1`, "difference 1" → `\text{GCD}(n, n + 1) = 1`. Hold 0.5 s.
- **summary** (the screenshot frame): card with Figure R small (ghost squares + the green 3 × 3) + the formula card big +
  pill "use remainders to jump ahead". L2 three mini reminders "1001 & 1309: subtract", "Smallest n: cancel the n's",
  "Largest GCD: check it's reached" (no answers). Last line =
  `<SignOff start={at(scene, 2, 0.6)} text="Keep cutting squares!" />` (`at` is 0-based: line 3).

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 10 Formula`, hook lines `Cut Squares,` / `Find the GCD` (96 px, "GCD" green; check the 560 px column),
figure: Figure R after all cuts (three ghost 6-squares, the 3 × 6 strip split, last square glowing green), labels 21 and 6 only.
The formula card may appear small. Never an example's answer (no 77, 17017, 17, 65).

## Short (`short/narration.json`, 1080×1920; chip "AMC 10 · Core Formula", no challenge number)
Suggested lines (check against `math-short` rules; short style "warm and upbeat, … brisk", `caption_digits: true`):
- **hook** (~3 s): "AMC ten formula! Why does cutting squares off a rectangle find the GCD?" Frame 0 = Figure R re-laid out big
  (45 px/unit: 945 × 270 px, centred) + the formula card `GCD(a, b) = GCD(a − b, b)` at y ≈ 385. No fade-in.
- **proof** (15–18 s): "Twenty-one by six. Tiles of side three fill it." / "Cut off a six by six square. The side-three tiles
  still fill what's left." / "Fifteen by six, nine by six, three by six, then three by three." / "Cutting squares never changes which tiles
  fit, so the GCD never changes." / "The last square: GCD three!" — visuals: proof1 L2–L3 + proof2 L1–L3 (tiles pop, cuts with
  `SFX.click` on every 2nd), something changes every 2–3 s.
- **use** (~8 s, Example 1, GCD only): "One thousand three hundred nine and one thousand one? Subtract: three hundred eight." /
  "One thousand one minus three times three hundred eight is seventy-seven. Four seventy-sevens make three hundred eight. GCD seventy-seven!"
  — Figure E1; answer chip 77 on the last "seventy-seven" (riser 31 frames before, chime at line end).
- **reveal**: "Save this for the AMC 10! Which formula should I do next? Tell me below!" with `<CtaPill start={at(scene, 0)} />`;
  the last frame returns to frame 0's rectangle + formula card, same place (clean loop).
Every number in the short comes from the long video (21, 6, 3, 15, 9, 1309, 1001, 308, 77), checked in verify.py.

## TTS watch list (likeliest `--check` mismatches: reword, don't retry)
"Our d divides…" (line-initial letter), "make the n terms cancel", "four n plus twenty-four", "four n squared minus twenty-five",
"forty minus negative twenty-five", "three twenty-threes", "one thousand one" vs "one thousand and one", "seventeen thousand
seventeen", "three by six" / "three by three", "Tiles of side two don't". Keep "GCD" / "LCM" as letter names.

Poster: from `Thumb`. Render: `.claude/skills/math-explainer/scripts/render.sh 2026-11-12-gcd-lcm-toolkit <sec>` (step 7).
