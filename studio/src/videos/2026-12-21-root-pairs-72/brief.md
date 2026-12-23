# Build brief: 2026-12-21-root-pairs-72

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c1-684` (difficulty 5). Answer **5** (third choice,
index 2). Variant (√a + √b = √75, ordered pairs of positive whole numbers) answer **4**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus caption overrides for every line with roots (lowercase a, b on screen).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

Twin check: no existing video of this problem (searched titles/meta and narration for √a + √b, √72, "six root two", ordered
root pairs). Nearest topic: `2026-12-15-two-roots-straight-down` (AMC 10, minimum of a sum of roots: different problem).

Bank prompt (verbatim on the question card): "How many ordered pairs of positive whole numbers \((a, b)\) satisfy
\(\sqrt{a} + \sqrt{b} = \sqrt{72}\)?"
Choices (in this order): 2, 3, 5, 6, 7.

Hook pattern: **number prompt** ("What's your gut number? Count the whole-number pairs…"). No size claim, no method, rules
out no choice. The full question card AND the choice row must be on screen by ~8 s (question L2–L4).

## LETTER COLLISION (most important rule)
The unknowns are a and b, and choices are normally lettered A–E. The narration NEVER says "choice A/B…".
- Show the five choice values as chips **without letters** (no A–E labels anywhere).
- On screen the unknowns are lowercase italic *a*, *b* (KaTeX), styled in the brand secondary `#7b61ff` everywhere.
- The voice says "A"/"B" (capitals in the script so TTS says the letter names). If `--check` hears "root uh" or "be/bee",
  reword minimally ("the number A") and list it.

## Global rules
- Never show 5, a ✓ on the 5 chip, "6 blocks", "6√2", "x + y = 6" or any of the pairs (2, 50), (8, 32), (18, 18) before
  sol1-simplify. Never show the count 5 (as a count) before sol1-count L3; the chip goes green only on L3.
- Pre-pause scenes (intro, question, asked, try1): only the equation √a + √b = √72, the prompt and the choice chips.
  No blocks, no simplification, no bar split into equal parts.
- Never show the variant's answer 4, its pairs (3, 48)… or "5√3" before variant-answer. variant/try2 cards show only the
  variant equation and the words "positive whole numbers, ordered"; no choices.
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears.
  Every spoken result stays on screen ≥ 2 s.
- Math ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. Use `\dfrac` if any fraction
  (none needed). Never write chained equations that are false (e.g. never `2√2 = √4 × √2 = √8` broken across a wrong
  sign; the row `2\sqrt{2} = \sqrt{4}\times\sqrt{2} = \sqrt{8}` is true and fine).
- Answer reveals (sol1-count L3 "Five!", variant-answer L5 "Four!"): chime at the END of the line.
- Trap cards use error red `#ef4343`; correct results success `#21c45d`.

## Shared visual: the √2 block bar
A horizontal bar made of equal blocks, each block a rounded rect ~150 px wide × 90 px tall, labelled `√2` inside
(48 px), teal `#0cc281` fill at ~25% with teal border. The full bar = 6 blocks = 900 px, centered at x = 960, y ≈ 330,
with a brace above labelled `√72 = 6√2`. A split = a vertical purple `#7b61ff` divider dropped between blocks; the left part
gets a brace below labelled `√a = …`, the right part `√b = …`. Blocks never resize or tween through half-block positions:
the divider jumps from gap to gap (no invalid states).
Variant bar: 5 blocks labelled `√3` (amber `#f59e0b` tint so it's visibly a different block).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the equation `\sqrt{a} + \sqrt{b} = \sqrt{72}` huge (~120 px), center stage, a and b in purple with a soft pulsing
"?" badge above each. On "What's your gut number?" a small pill "Your number?" pops in top-right. Numbers: 72.
No blocks, no choices yet.

### question, 4 lines
Equation shrinks/slides up to y ≈ 180 (~84 px). Full prompt card under it on L1 ("Hi, I'm Vantee.") so the whole question
is up by ~5 s.
- L2: highlight the equation. Numbers: 72.
- L3: highlight "ordered pairs" and "positive whole numbers" in the prompt.
- L4: the five choice chips slide in, one per value as it's said: 2, 3, 5, 6, 7 (no letters). Must be on screen by ~8 s.

### asked, 2 lines
Right panel "What it means", two rows.
- L1: row `a ≥ 1, b ≥ 1` with a red tag "0 not allowed". Numbers: 1, 0.
- L2: row "(a, b) and (b, a) are different pairs, unless a = b" using two generic tiles with a swap arrow (letters only,
  no numbers). No new numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips still visible, calm.

### sol1-simplify (chapter "Solution 1: count in root twos"), 4 lines
- L1: `\sqrt{72}` alone, big, with a "messy?" squiggle. Numbers: 72.
- L2: rows `72 = 36 × 2` then `\sqrt{36} = 6`. Numbers: 72, 36, 2, 6.
- L3: row `\sqrt{72} = 6\sqrt{2}` (green box). Then the block bar builds: 6 √2 blocks drop in one after another,
  left to right, with a small counter 1…6. Numbers: 72, 6, 2.
- L4: brace above the bar `√72 = 6√2`, and a label "1 block = √2". Numbers: 6, 2.

### sol1-blocks, 5 lines
Bar stays at top (y ≈ 300). A conversion table on the left below it, built line by line, rows `k blocks → k√2 → √n`:
- L1: highlight 2 blocks; row `2\sqrt{2} = \sqrt{4}\times\sqrt{2} = \sqrt{8}`. Numbers: 2, 4, 8.
- L2: rows `3\sqrt{2} = \sqrt{18}`, `4\sqrt{2} = \sqrt{32}`, `5\sqrt{2} = \sqrt{50}`, each appearing when said
  (highlight 3, 4, 5 blocks in turn). Also add the row `1\sqrt{2} = \sqrt{2}` in grey at the top of the table (the
  narration uses √2 on L4). Numbers: 3, 18, 4, 32, 5, 50.
- L3: the purple divider appears; text "at least 1 block each side". Numbers: 1.
- L4: divider after block 1: braces `√2` and `√50`, row `√2 + √50` → pair chip `(2, 50)`; then divider after block 2:
  `√8 + √32` → chip `(8, 32)`. Numbers: 1, 5, 2, 50, 4, 8, 32.
- L5: divider after block 3: `√18 + √18` → chip `(18, 18)`; then dividers after block 4 and 5 → chips `(32, 8)`, `(50, 2)`
  drawn with a small swap arrow back to their mirror chips. Numbers: 3, 18, 4, 2, 5, 1.
  The five chips sit in a row at y ≈ 700. Do NOT show a count "5 pairs" yet.

### sol1-count, 3 lines
- L1: the divider tries position 0 (left edge) and position 6 (right edge): both flash red with "b = 0?"/"a = 0?" no-go
  tags; then the 5 inner gaps glow green one by one, each linked to its chip. Numbers: 0, 6.
- L2: lead-in, chips pulse. No new numbers (do not show 5).
- L3: big green `5` badge over the chip row; the 5 chip in the choice row turns green with ✓ (strong motion beat, chime at
  line end). Numbers: 5.

### sol2 (chapter "Solution 2: square it out"), 9 lines
Equation rows stack on the left (x 120–1300); a "why" side note on the right.
- L1: the five chips (small, top) + a grey ghost chip `√7?` with a question mark. Numbers: 7.
- L2: row `\sqrt{a} = \sqrt{72} - \sqrt{b}` (√b travels across the = sign). Numbers: 72.
- L3: row `a = 72 - 2\times\sqrt{72}\times\sqrt{b} + b`. Optional side note `(x − y)² = x² − 2xy + y²`. Numbers: 72, 2.
- L4: side row `2\times\sqrt{72} = 2\times 6\sqrt{2} = 12\sqrt{2}`, then the main row becomes
  `a = 72 - 12\sqrt{2b} + b` (the middle term morphs). Numbers: 72, 6, 2, 12.
- L5: box around `12\sqrt{2b}` with tag "must be whole" (a, b, 72 underlined as "whole"). Numbers: 72, 12, 2.
- L6: side note "√(whole number) = whole, or never ends, never repeats" → row `2b = \text{perfect square}`. Numbers: 2.
- L7: row `\sqrt{b} < \sqrt{72}` → `2b < 144`, tag "even square". Numbers: 72, 2, 144.
- L8: list 4, 16, 36, 64, 100 (each with `= 2b`), then under each the b value 2, 8, 18, 32, 50. 144 shown struck
  (b = 72 → a = 0). Numbers: 4, 16, 36, 64, 100, 2, 8, 18, 32, 50.
- L9: the five b values link to the five block chips (same colors); the `√7?` ghost fades out. Pill "When to use it: to prove
  nothing is missing". No new numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its value; voiced card full opacity, others dimmed.
- L1–L2 (7): chips `(0, 72)`, `(72, 0)` added to the five → count 7; on L2 both struck red with "0 is not positive",
  `a ≥ 1, b ≥ 1` row. Numbers L1: 7, 0, 72. L2: 1.
- L3–L4 (3): chips `{2, 50}`, `{8, 32}`, `{18, 18}` (curly braces = unordered) → 3. L4: `(2, 50)` and `(50, 2)` side by side,
  both green, "ordered: both count". Numbers L3: 3, 2, 50, 8, 32, 18. L4: 2, 50.
- L5 (6): the block bar with the divider stepping 1…6; at 6 the right part is empty → red tag `b = 0`. Row `6 splits?` struck.
  Numbers: 6, 1, 0.
- L6 (2): chips `{2, 50}`, `{8, 32}` only (the {18, 18} chip greyed) → 2; struck. Numbers: 2.
- L7 (no choice): card "perfect squares only?" with the row "√72 is not whole" and a grey "0 pairs" tag (no decimal).
  Numbers: 72, 0.

### variant (chapter "Your turn: root seventy-five"), 2 lines
Card: `\sqrt{a} + \sqrt{b} = \sqrt{75}` big, a small "Gordon" name tag. L2: "positive whole numbers · ordered" + "How many?".
Numbers: 75. No choices, no blocks.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Root seventy-five: the answer"), 5 lines
- L1: rows `75 = 25 × 3`, `\sqrt{75} = 5\sqrt{3}`. Numbers: 75, 25, 3, 5.
- L2: amber bar of 5 √3 blocks; divider, "at least 1 block each side". Numbers: 3, 5, 1.
- L3: divider steps through the 4 inner gaps; chips `(3, 48)`, `(12, 27)`, `(27, 12)`, `(48, 3)` appear as said (small side
  table `1√3=√3, 2√3=√12, 3√3=√27, 4√3=√48`). Numbers: 3, 48, 12, 27.
- L4: lead-in, no count shown.
- L5: green `4` badge (chime at line end). Numbers: 4.

### recap (chapter "Recap"), 3 lines
- L1: card "Write every root as a count of the same simple root" with one `√2` block icon. Numbers: 2.
- L2: card "Then split a whole number of blocks" (text + block icon, no numbers).
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep breaking roots into blocks!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Your Gut Number?"** (red/purple accent on "Gut"). Figure: the equation
`√a + √b = √72` big, a and b purple with "?" badges. No blocks, no 6√2, no choices, never 5.

## Titles (5 title + thumb-hook pairs)
1. `√a + √b = √72: How Many Pairs? | AMC 8 Square Roots` + "Your Gut Number?"  ← picked
2. `Two Square Roots, One Sum: How Many Pairs? | AMC 8 Square Roots` + "Add Up to √72?"
3. `Which Whole Numbers Make √a + √b = √72? | AMC 8 Square Roots` + "Count Them All?"
4. `Add Two Roots, Get √72: How Many Ways? | AMC 8 Square Roots` + "Pairs Hiding Here?"
5. `Root a + Root b = Root 72 | AMC 8 Square Roots` + "How Many Fit?"
Pick 1: the equation itself is the most searchable hook ("√a + √b = √72") and reads alone in ~30 chars; 2 is vaguer and
longer (63 chars, over the limit).

## meta.json
Written at `videos/2026-12-21-root-pairs-72/meta.json` (builder adds chapter lines from tts.py + "Sound effects: Freesound (CC0).").
