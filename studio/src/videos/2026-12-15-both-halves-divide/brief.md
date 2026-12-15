# Builder brief: 2026-12-15-both-halves-divide

Question `amc_practice_amc10_number_theory_template:c4-082` (AMC 10-style, level 5). Answer **155 = choice D**.
Choices on screen: A 90 · B 130 · C 145 · D 155 · E 179. `verify.py` asserts everything below (run it).
App-first: meta.json has `"mp4": "pending"`. Do NOT render video.mp4 (user request: no mp4 yet, vnt export only).
Hook pattern: "which is bigger / guess first" (1236 or 1248?). Sign-off text: "You've got this!".
Chosen title: "Both Halves Must Divide It: How Many? | AMC 10 Number Theory" (60 chars).
Thumb hook: **"1236 or 1248?"** (no word shared with the title).
Title runner-up: "Not 179! Front and Back Digits Divide It | …": lost because it names a choice and reads clunkier; the
chosen one states the puzzle in plain words and pairs with a numbers-only thumb.

## Core visual: digit tiles with a cut
Four big rounded digit tiles (~150 px, Nunito 120 px) with a vertical dashed "cut" line between digit 2 and 3.
Front block (first two tiles) tinted primary `#0cc281`, back block tinted secondary `#7b61ff`. Labels under them:
"front" / "back". Reuse this component everywhere (intro, question, sol1, traps, variant with 1 + 2 tiles).
Use the word labels "front"/"back" on screen (the voice never says "ab"/"cd"); the question card may show
`\overline{ab}` / `\overline{cd}` once, next to the words.

## Global rules
- Never show 155 (or a running total that reaches 155) before sol1-count line 6 ("Ninety plus forty…"). The k-table
  counts (90, 40, 15, 10) appear one per line; no running sum readout until line 6.
- Never mark which of 1236 / 1248 passes before sol1-guesses line 1–4 (✓ for 1248 at the end of line 2, ✗ for 1236 on line 4).
- Never show 53 before variant-solve line 5. Variant pause card must not show any k list.
- k is shown in KaTeX as italic $k$. "fronts" = a front-coloured block icon; "k fronts" = k copies of it.

## Scenes
**intro** (0–≈7 s, figure from frame 0): two rows of digit tiles, `12|36` and `12|48`, cut lines drawn, a big "?"
between them; L1 both rows visible; L2 "Guess now!" pill pulses. No ✓/✗.

**question**: L1 name line (small, tiles shrink to the top). L2 full question card (wording close to the prompt,
KaTeX) + choice row A–E by ~8–10 s. L3 highlight "divisible by both halves". L4 show `1205 → 12 | 05`, the `05`
collapses to `5`. L5 highlight "≠ 0" and "How many?".

**asked** (1 line): tiles `a b | c d` with "front" / "back" labels and two checkboxes: "front divides N", "back divides N".

**try1**: pause card, `<Countdown seconds={5}>`, question + choices still visible.

**sol1-guesses**: L1 `1248 ÷ 12 = 104`; L2 `1248 ÷ 48 = 26` then green ✓ on the 1248 row. L3 `1236 ÷ 12 = 103` (small
green tick on that division only). L4 `1236 ÷ 36 = 34 \text{ R } 12`, red ✗ on the 1236 row (error `#ef4343`).
L5 both rows side by side, "48 ✓ / 36 ✗ — why?".

**sol1-front**: L1 morph `1248 = 12 × 100 + 48` and the general row `N = 100·\text{front} + \text{back}` (two rows,
each its own slot). L2 highlight the `100·front` term green "front divides this ✓". L3 arrow to "back" with
"so front must divide back". L4 block picture: back = k front-blocks. L5 `48 = 4 × 12` (k = 4, green) and
`36 = 3 × 12` (k = 3, red tint).

**sol1-back**: blocks row: 100 front-blocks drawn as ONE long bar labelled "100 fronts" + a short bar "k fronts"
(do not draw 100 separate blocks). L1 back bar highlighted. L2 bar labels. L3 the "k fronts" part gets a ✓ "free".
L4 highlight the "100 fronts" bar. L5 show the 100-bar sliced into chunks of k fronts: `100 ÷ k` groups (no
remainder only when k | 100); row `k \mid 100`. L6 two chips: `100 ÷ 4 = 25 ✓`, `100 ÷ 3` = not whole ✗ (`33 R 1`).

**sol1-k**: L1 divisor chips 1, 2, 4, 5, 10, 20, 25, 50, 100 appear left to right. L2 note `front ≥ 10` →
`back = k·front ≥ 10k ≥ 100` for k ≥ 10; chips 10…100 fade red with "back ≥ 100". L3 keep chips 1, 2, 4, 5 (green).

**sol1-count**: a 4-row table, k | back | fronts | count. L1 row k=1, example tiles `37|37`. L2 fronts 10–99 → **90**.
L3 k=2: `2×front ≤ 99 → front ≤ 49`, fronts 10–49 → **40** (example 1224). L4 k=4: front ≤ 24 → **15** (example 1248).
L5 k=5: front ≤ 19 → **10** (example 1995). L6 sum `90 + 40 + 15 + 10 = 155`, answer badge "155 · D" with chime at END of line.
"where from" text on each row: "10 to 49 → 40 fronts" etc.

**sol2-build**: L1 `N = 100·front + k·front = front × (100 + k)`. L2 `12 × 104 = 1248`. L3
`\dfrac{N}{\text{back}} = \dfrac{\cancel{front}(100+k)}{k\,\cancel{front}} = \dfrac{100+k}{k}` (strike BOTH fronts).
L4 `= \dfrac{100}{k} + 1`, ring "k | 100". L5 `k = 4: \dfrac{104}{4} = 26`, and `2496 ÷ 96 = 26` beside `1248 ÷ 48 = 26`.

**sol2-stairs**: bar chart / staircase over fronts 10…99 (x-axis), height = how many k values work:
10–19 height 4, 20–24 height 3, 25–49 height 2, 50–99 height 1 (one bar per front, thin, grouped by colour).
Each line lights one group + its product: L1 `10 × 4 = 40`; L2 `5 × 3 = 15`; L3 `25 × 2 = 50`; L4 `50 × 1 = 50`.
L5 `40 + 15 + 50 + 50 = 155` (green). L6 pill "one-step test: is 100/k whole?".

**traps** (red trap cards, one per line, each with its sum):
- A 90 = k=1 only (copies) — card `90`.
- B 130 = `90 + 40` (stops after doubles).
- C 145 = `90 + 40 + 15` (forgets k = 5; example 1995 = 19 × 105, 1995 ÷ 95 = 21).
- E 179 = `155 + 24` (k = 3: fronts 10–33 → 24 numbers).
- L5 `3 ∤ 100`, callback tile row `12|36` with its ✗.

**variant**: three tiles `a | b c` (1 front tile, 2 back tiles). L2 rule text. **try2** pause card 5 s.
**variant-solve**: L1 `back = k·front, k | 100`. L2 `front ≤ 9` so `back = k·front ≤ 99` allows bigger k.
L3 chips k = 1, 2, 4, 5, 10 green, "all 9 fronts", `5 × 9 = 45` (examples 990 for k=10). L4 k=20: fronts 1–4 (480),
k=25: 1–3 (375), k=50: 1 (150); counts 4, 3, 1. k=100 struck (back ≥ 100). L5 `45 + 4 + 3 + 1 = 53` (chime at end).

**recap**: L1 key-idea card: `N = 100·front + back`, "What divides the whole and one part of a sum also divides the other part."
(the parts are 100·front and back, NOT front and back) with the `12|48` tiles. L2 `<SignOff start={at(scene, 1, 0.1)} text="You've got this!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook at 96 px: **"1236 or 1248?"**. Figure: the two digit-tile rows `12|36` and `12|48`, big,
front tiles green, back tiles purple, dashed cut line between the pairs, a "÷ ?" arrow from each half to the number.
No ✓/✗ (never reveal which passes), no answer, no choices.
