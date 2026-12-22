# Builder brief: 2026-12-21-four-binary-ones

Question `amc_practice_amc10_number_theory_template:c4-027` (AMC 10, level 5): how many positive integers up to 1000 are
multiples of 3 and have exactly four 1s in base 2? Choices A 70, B 90, **C 100 (correct)**, D 105, E 210.
Variant: exactly THREE 1s (same bound 1000) → **20**. `verify.py` asserts every number below. 58 lines.
Hook pattern: real-world setup (ten doubling weights, grab four, can three friends share the total evenly?).
Sign-off: "Keep that pencil moving!" (`<SignOff text="Keep that pencil moving!" />` on recap line 3).
`caption_digits: true`. Meta: `"mp4": "pending"` (app-first), the description ends with a `CHAPTERS` placeholder line: replace it
with the chapter lines from `tts.py`.

Duplicate check: the existing binary videos (`2026-12-01-base-two-three-zeros`, `2026-11-30-binary-score-function`) and the sibling
briefs (`2026-12-21-binary-bulbs-apart`: no two adjacent 1s, Fibonacci; `2026-12-21-binary-as-base-three`: f(2n)=3f(n)) are different problems.
Note: binary-bulbs-apart also uses a "real-world setup" hook with a bulb panel; this one uses WEIGHTS, so keep the visuals weight-based, not bulbs.

## Packaging
Title: `Four 1s in Binary, Divisible by 3? | AMC 10 Number Theory` (57 chars).
Pairs considered:
1. "Four 1s in Binary, Divisible by 3? | AMC 10 Number Theory" / thumb "Think It's 70?" (chosen)
2. "Four Binary 1s, a Multiple of 3: How Many? | AMC 10 Number Theory" (65 chars, too long) / "Split by 3?"
3. "Think It's 70? Four Binary 1s and 3 | AMC 10 Number Theory" / "Pick 4 Weights"
4. "Grab 4 Weights, Split by 3? | AMC 10 Binary" (hides the search words) / "Think It's 70?"
5. "Ten Weights, Pick Four, Split by 3 | AMC 10 Number Theory" / "1, 2, 4, 8 … ÷ 3?" (no "binary" for search)
(1) beat (3): it holds every search word a parent types ("four 1s", "binary", "divisible by 3", "AMC 10 number theory") and leaves
the real trap number (70 = "one in three of 210") to the thumb.
**Thumb hook: "Think It's 70?"** (70 in red `#ef4343`), chip "AMC 10 Practice". Figure: the row of ten weights (see Global) in neutral
grey, with four of them lifted up and outlined in Vantee green: 2, 4, 16, 128 (total 150, not a choice value; NO green/purple remainder
colouring on the thumb, that is the method). Under the row, small binary string `10010110₂` aligned under the weights is optional.
Never 100 on the thumb. Shares no word with the title.

## Global rules
- Visual language: **weight row** = ten kettlebell/block weights in one row, labelled 512, 256, 128, 64, 32, 16, 8, 4, 2, 1
  LEFT to RIGHT (biggest on the left, so the row lines up with binary place values; a binary digit string can sit under it, one digit
  per weight). Labels ≥ 48 px. Block size may grow slightly with value but keep all ten readable; do NOT scale by value (512 would be huge).
  A picked weight = lifted ~40 px and outlined; the matching binary digit = 1, unpicked = 0.
- From sol1-rem line 5 on: **green** weights (remainder 1) = 1, 4, 16, 64, 256 → fill `#0cc281`; **purple** (remainder 2) = 2, 8, 32, 128,
  512 → fill `#7b61ff`. They alternate along the row (the 1 on the far right is green). Before that line, all weights are neutral grey.
- Never show **100** as the answer (outside choice C) before sol1-count line 4 ("Ten times ten is one hundred"); the Answer badge "C · 100"
  only on sol1-count line 7 (chime at the END of the line). No counter may animate through 70/90/100/105.
- Never show **20** before variant-sol line 5; never show **896** before variant-sol line 5; **960** first on sol1-count line 5.
- Choice chips and all numbers ≥ 48 px KaTeX (`\dfrac` if any fraction). Lines below are 1-based within each scene.

## Scenes
**intro** (chapter "The question", ≤ 8 s). Weight row from frame 0 (neutral grey). L1: four weights lift one by one (2, 4, 16, 128);
a small total readout "= 150" appears to the right ONLY after the fourth lifts (do not count up through other values; just pop 150).
L2: three small friend icons (simple circles/heads, no faces needed) under the total, a "÷ 3 ?" pill between them.

**question**: question card by ~8 s: "How many positive integers up to 1000 are multiples of 3 and have exactly four 1s when written in base 2?"
(L2 highlights "up to 1000" and "multiples of 3"; L3 highlights "exactly four 1s" and "base 2"). L4 choice row A 70 · B 90 · C 100 · D 105 · E 210,
each chip highlights as read. L5 name line, no extra visuals. The weight row may shrink to a top strip.

**asked**: L1: place-value header over the weight row: `512 256 128 64 32 16 8 4 2 1` (pop in from the RIGHT: 1, 2, 4, 8… as they double).
L2: binary digit row under the weights; arrow "1 = use this weight". L3: `150 = 10010110₂` under the row (aligned, padded to 0010010110
is fine), weights 128, 16, 4, 2 lifted; row `128 + 16 + 4 + 2 = 150` (left-to-right order matches the screen; the voice says them
small-to-big, that's fine, all four values must be visible). A chip "four 1s". L4: goal pill "total = multiple of 3".

**try1**: pause card, `<Countdown seconds={5}>`, question + choices still visible.

**sol1-rem** (chapter "Solution 1: sort by remainders"). L1: a "÷ 3 → remainder" header. L2: small table under weights 1, 2, 4, 8:
`1 → r 1`, `2 → r 2`, `4 → r 1`, `8 → r 2` (appear in sync). L3: arrow "×2": `r 1 → r 2`. L4: arrow "×2": `r 2 → 2×2 = 4 → r 1`.
L5: weights 1, 4, 16, 64, 256 turn green, label "remainder 1". L6: 2, 8, 32, 128, 512 turn purple, label "remainder 2"
(the row now alternates green/purple; verify: 16 = 15+1, 64 = 63+1, 256 = 255+1; 32 = 33−1, 128 = 129−1, 512 = 513−1).

**sol1-split**. L1: a table with columns "greens | purples | remainder sum | ÷3?". L2: legend "green +1, purple +2".
L3: rows `4 | 0 | 4 → r 1 ✗` and `3 | 1 | 3 + 2 = 5 → r 2 ✗` (red ✗). L4: row `2 | 2 | 2 + 4 = 6 ✓` (green, glow). L5: rows
`1 | 3 | 1 + 6 = 7 → r 1 ✗` and `0 | 4 | 8 → r 2 ✗`. Final table order top→bottom: 4, 3, 2, 1, 0 greens.
L6: weights 1, 4 (green) and 2, 8 (purple) lift; `1 + 4 + 2 + 8 = 15 = 3 × 5` ✓. L7: big pill "2 greens + 2 purples".

**sol1-count**. L1: the five green weights in a column/row, list header "green pairs". L2: build the list in 4 groups, each its own row:
`1–4, 1–16, 1–64, 1–256` (count 4), `4–16, 4–64, 4–256` (3), `16–64, 16–256` (2), `64–256` (1); row `4 + 3 + 2 + 1 = 10`.
Keep the `64–256` pair visually distinct (it comes back in the traps). L3: purple side "10 pairs" (just the chip, optional mini-list
`2–8 … 128–512`). L4: a 10 × 10 grid of small cells, rows = green pairs, columns = purple pairs, fill row by row (fast sweep, NO
running counter), then `10 × 10 = 100`. L5: four biggest weights 512, 256, 128, 64 lift: `512 + 256 + 128 + 64 = 960 ≤ 1000` ✓.
L6: a ghost 11th weight "1024" to the left of the row, red "> 1000" ✗. L7: Answer badge "C · 100", chime at END of line.

**sol2-sign** (chapter "Solution 2: plus one, minus one"). L1: `2 = 3 − 1`. L2: `8 = 9 − 1`, `32 = 33 − 1`. L3: each green weight gets
a "+1" tag, each purple a "−1" tag. L4: score row `4, 2, 0, −2, −4` (labels under: "4 green", "3 + 1", "2 + 2", "1 + 3", "4 purple").
L5: only `0` circled green (others dim); `10 × 10 = 100` again (small). L6: `150 = 10010110₂`: under each digit, from the RIGHT,
signs `+ − + − + − + −`; the 1s in + places (4 and 16) and in − places (2 and 128) → `+1 +1 −1 −1 = 0` ✓.
L7: side card "Base 10: 10 = 11 − 1 → the 11 test" with a tiny example `121: 1 − 2 + 1 = 0 → 11 × 11` (text, not narrated; verify 121 = 11×11).
L8: card "base = divisor − 1 → add and subtract every other digit".

**traps** (chapter "Common traps"): one red trap card per choice, in narration order E, A, D, B:
- E 210 (L1–L2): "pick any 4 of 10 weights": `C(10,4) = 210` written as `\dfrac{10·9·8·7}{4·3·2·1} = 210`; red "forgot ÷ 3".
- A 70 (L3–L4): `210 ÷ 3 = 70` labelled "guess: one in three"; then green `real count: 100` (only 2 + 2 picks).
- D 105 (L5): `210 ÷ 2 = 105` labelled "guess: half".
- B 90 (L6–L7): green list `4 + 3 + 2 = 9` pairs with the `64–256` pair crossed out/missing; `9 × 10 = 90`; the 10×10 grid with its
  last row fading out (red).

**variant** (chapter "Your turn: a variant"): weight row again; card "How many multiples of 3 up to 1000 have exactly three 1s in base 2?"
(L1 shows three weights lifting, L2 the card). **try2**: pause card, `<Countdown seconds={5}>`, variant card still visible.

**variant-sol**: L1: score row `3, 1, −1, −3` ("3 green", "2 + 1", "1 + 2", "3 purple"). L2: `0` crossed out ("not possible"),
`3` and `−3` circled green. L3: two groups: "3 greens" / "3 purples"; small examples `1 + 4 + 16 = 21 = 3 × 7`, `2 + 8 + 32 = 42 = 3 × 14`.
L4: `C(5,3) = C(5,2) = 10` with the "pick 3 = leave out 2" picture (2 of 5 green weights greyed out). L5: `512 + 256 + 128 = 896 ≤ 1000` ✓,
then `10 + 10 = 20`, Answer badge "20", chime at end.

**recap** (chapter "Recap"): L1: weight row with remainders `1 2 1 2 1 2 …` under it (green/purple). L2: card "Repeating remainders turn a
divisibility test into a counting problem." L3: SignOff "Keep that pencil moving!".
