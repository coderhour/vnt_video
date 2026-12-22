# Builder brief: 2026-12-22-dice-product-four-given

Question `amc_practice_amc10_counting_template:c1-891` (AMC 10, level 4): three fair six-sided dice are rolled. Given that
the product is a multiple of 4, what is the probability that at least one die shows a 4?
Choices A 91/216, B 1/2, C 2/3, D 91/135, E 3/4. Answer **91/135 (D)**. `verify.py` asserts every number below.
Variant (two dice, same question): **11/15**. 59 narration lines. Hook pattern: **surprise** (5 of 8 rolls give a multiple of 4).
Sign-off: `<SignOff text="Keep that pencil moving!" />` on the last recap line.
Title: "3 Dice, Product a Multiple of 4: Any 4? | AMC 10 Probability". Thumb hook: **"Think 91/216?"** (91/216 in red).

## Global rules
- Line refs are 1-based within each scene.
- Outside the question card's choice row: never show 91/135 (or "D" highlighted) before sol1-fours line 5. Never show 91 before sol1-fours line 3,
  135 before sol1-keep line 1 (5/8 IS allowed in the intro: it is the hook fact), 44 before sol2 line 8, 11/15 before variant-a line 5.
- No choice value appears in any animation before its reveal (no counter ticking through 90/91/101).
- Colour code used everywhere for die faces (keep it consistent):
  **odd** faces 1, 3, 5 = grey `#9aa3ad` tag "0 twos"; **2 or 6** = purple `#7b61ff` tag "one 2"; **4** = green `#0cc281` tag "2 × 2".
  Fail = red `#ef4343`, kept = green, answer = success `#21c45d`.
- Dice are drawn as rounded white squares with pips (size ~170 px, 3 px #333 border); a "slot" is an empty rounded square
  filled with a colour + label (O = odd, T = "2 or 6", F = 4).
- Math ≥ 48 px, `\dfrac` for all fractions, stage above y ≈ 860.

## Scenes
**intro** (figure from frame 0): three dice at centres (660, 380), (960, 380), (1260, 380) showing **2, 3, 6**, "×" signs
between them, "= 36" right of them (x≈1480). L1: a green tick "multiple of 4 ✓" under 36, then a big chip
`5 out of 8 rolls` (= `\dfrac{5}{8}`) top-right. L2: a dashed outline/question mark over the dice: "a 4? none here!" (the
2·3·6 example shows a multiple of 4 with NO four, which is the whole point).

**question**: full question card (prompt text + 5 choices with KaTeX `\dfrac`) by ~8 s; keep small dice icon. L4–L5
highlight choices as read. L6 = name line.

**asked**: L1 `6 × 6 × 6 = 216` rolls (a 216 box/bar, width ~1400 px at y≈300, this bar is reused later).
L2 underline "Given" in the prompt; a filter funnel/label "keep: product is a multiple of 4". L3 two empty count boxes:
"kept = ?" and "kept with a 4 = ?".

**try1**: PauseCard, `<Countdown seconds={5}>`, question visible.

**sol1-types**: L1 `4 = 2 × 2` → "need at least two factors of 2". L2–L4 six die faces 1–6 in a row (y≈300), then they
slide into three bins (y≈560): grey bin {1, 3, 5} "0 factors of 2" (L2), purple bin {2, 6} "one factor of 2" with
`6 = 2 × 3` (L3), green bin {4} "`4 = 2 × 2`: two factors" (L4).

**sol1-fail**: three slots row. L2 slots O O O → `3 × 3 × 3 = 27` (red label "0 twos"). L3 slots T O O. L4 the T slides
across the 3 positions (T O O → O T O → O O T, step, don't tween) with "×3", "2 ways", "3 × 3" labels. L5
`3 × 2 × 9 = 54`. L6 `27 + 54 = 81` fail (red).

**sol1-keep**: L1 the 216 bar splits: red 81 | green 135 (`216 − 81 = 135`). L2 `\dfrac{135}{216} = \dfrac{5}{8}` with a
small "our hook ✓" tag.

**sol1-fours**: L1–L2 slots with "not 4" → `5 × 5 × 5 = 125`. L3 `216 − 125 = 91`. L4 a 91 block drawn INSIDE the green 135
block (nested), green 4 face + "4 = 2 × 2 ✓ always kept". L5 `P = \dfrac{91}{135}` reveal + choice D highlighted, chime at the
END of L5.

**sol2**: the green 135 bar split into two piles. L2 pile one = 91 (green, "has a 4"). L3 pile two = "?" (purple, "no 4, still
a multiple of 4"). L4 faces available: 1,2,3,5,6; "need ≥ two of {2, 6}". L5–L6 slots T T O with the O stepping through 3
spots → `3 × 2 × 2 × 3 = 36`. L7 T T T → `2 × 2 × 2 = 8`. L8 `36 + 8 = 44` in pile two. L9 `91 + 44 = 135 ✓` and
`\dfrac{91}{135}` again. L10 a small card: "good rolls easy to sort → two piles; failing simpler → complement".

**traps** (one trap card at a time, red X on the wrong choice, each card carries its sum):
- L1–L2 A: `\dfrac{91}{216}` crossed, note "÷ all 216, forgot *given*" vs `\dfrac{91}{135}`.
- L3–L6 C: L3 `\dfrac{2}{3} = \dfrac{90}{135}`; L4 "exactly one 4: `3 × 5 × 5 = 75`"; L5 "exactly two 4s: `3 × 5 = 15`"
  (3 spots for the non-4 die × 5 faces); L6 sum `75 + 15 = 90`, then a die triple **4, 4, 4** pops in red-outlined "missed:
  +1 → 91".
- L7–L8 B: `\dfrac{1}{2}` crossed; "coin flip?"; `135 ÷ 2 = 67.5 < 91`.
- L9 E: `\dfrac{3}{4}` crossed; `\dfrac{3}{4} × 135 = 101.25 > 91` "too big".

**variant-q**: two dice (680, 380) and (1240, 380); question text card; no answer.

**try2**: PauseCard, `<Countdown seconds={5}>`, variant question visible.

**variant-a**: a 6×6 grid (rows = die 1, cols = die 2, labels 1–6, cells ~80 px, grid left at x≈300, top y≈150) with the
text column on the right (x≥1000). L1 shade the 9 odd-odd cells red, `3 × 3 = 9`. L2 shade the 12 cells with one of {2,6}
and one odd red, `2 × 2 × 3 = 12`. L3 `36 − 21 = 15` kept (remaining cells green: row 4, column 4, and (2,2), (2,6), (6,2),
(6,6)). L4 ring row 4 + column 4 (11 cells) `36 − 25 = 11`, all already green. L5 `\dfrac{11}{15}` reveal, chime at END of line.

**recap**: L1 "Given → shrink the world first" (216 bar shrinking to the 135 block). L2 "count what fails, take it away, then
count the target inside". L3 SignOff "Keep that pencil moving!".

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice". Hook at 96 px: "Think **91/216**?" with 91/216 in red (`\dfrac`-style stacked fraction is fine, keep it
large). Figure: three big dice showing 2, 3, 6 with "×" between them and a big purple "4?" tag beside them. No other
text. Never show 91/135. The hook shares no word with the title.
