# Builder brief: 2026-11-19-powers-of-2-lead-1

Question `amc_practice_amc8_arithmetic_template:c1-644` (no bank figure). Answer **C = 9**
(2^4, 2^7, 2^10, 2^14, 2^17, 2^20, 2^24, 2^27, 2^30). Variant (2^1 … 2^35) answer **10**.
`narration.json` + `verify.py` are the contract (run `python3 verify.py`). Don't change maths or meaning; list any
reworded line. Line numbers are 0-indexed within each scene (L0 = first line). 49 lines. Hook pattern: **surprise**
(true fact that sounds wrong: among these 30 powers, leading 1 beats every other leading digit; checked on screen at
`sol1-count` L4: 9 ones, 6 twos, every other digit ≤ 3). `caption_digits: true` + a `captions` map for the lines with
exponents (2³⁰ etc.).

Choices (letters fixed): A `7`, B `8`, C `9`, D `10`, E `11`.
Prompt on screen (bank text, KaTeX): "How many of the numbers \(2^{1}, 2^{2}, 2^{3}, \ldots, 2^{30}\) have \(1\) as their
first digit?"

## Global rules
- Never show 9 / "C" as the answer before `sol1-count` L3 (after the short pause). No running counter of circles that
  passes through 7 or 8: in `sol1-count` show a chip "3" on L1 and a separate chip "6" on L2; the sum row `3 + 6 = 9`
  only on L3.
- Before the try1 pause, no power of 2 is shown as a VALUE except 2, 4, 8, 16, 32 (asked). The intro/question figure shows
  exponent tiles only (`2^1 … 2^30`), never their values, so the screen can't be counted.
- Never show 10 as the variant's answer, `11 − 2 + 1`, or any variant working before `variant-answer`. 34,359,738,368
  first appears at `variant-answer` L1, the answer `10` only at L3 after the short pause.
- Pure number problem: nothing is drawn to scale, nothing needs an off-scale check.
- Notation: powers as KaTeX `2^{30}` (voice "two to the thirtieth"). Big numbers with commas: `1{,}073{,}741{,}824`.
  No "!", floor brackets, Σ, "mod", logs. Math ≥ 48 px.
- Colors: circle / leading 1 = primary `#0cc281` (ring around the first digit, and the digit itself green);
  leading 2 = amber `#f5a524` (only on `sol1-count` L4); row labels secondary `#7b61ff`; traps red `#ef4343`;
  answers success `#21c45d`.
- Shown == said: the numbers listed per line must be on screen during that line; nothing extra unless already there.

## Central visual: the "digit rows" table (sol1 → sol2 → traps → recap)
Left-aligned table, one row per digit count, a purple label column `1 digit`, `2 digits`, … `10 digits` (≥ 40 px label,
numbers ≥ 48 px, comma-grouped). Exact rows (from verify.py):
```
 1 digit : 2  4  8
 2 digits: 16  32  64
 3 digits: 128  256  512
 4 digits: 1,024  2,048  4,096  8,192
 5 digits: 16,384  32,768  65,536
 6 digits: 131,072  262,144  524,288
 7 digits: 1,048,576  2,097,152  4,194,304  8,388,608
 8 digits: 16,777,216  33,554,432  67,108,864
 9 digits: 134,217,728  268,435,456  536,870,912
10 digits: 1,073,741,824
```
Ten rows must fit in y ≈ 110–840 (≈ 70 px pitch); widest row (9 digits, 3 numbers) must end before x ≈ 1880 — if it
doesn't fit at 48 px, put the table at x 60–1400 and drop the exponent labels, or scale rows 7–10 with a slight
zoom-out as they appear. Each number may carry a small grey exponent tag above it (`2^{14}`), optional, ≤ 28 px; on
`sol1-count` L2 the exponent tags of the six circled numbers MUST be visible (they are said), at ≥ 40 px.
The circled numbers are each row's FIRST entry: 16, 128, 1,024, 16,384, 131,072, 1,048,576, 16,777,216, 134,217,728,
1,073,741,824. Row 1 (2, 4, 8) has no circle.

## intro (1 line, chapter "The question" at 0:00, ≤ 8 s)
- From frame 0: a 6 × 5 grid of 30 tiles `2^1, 2^2, …, 2^30` (exponent form only). On "one" a big green `1` chip with
  a crown/trophy icon and the label "most common first digit"; small grey chips `2 3 4 5 6 7 8 9` beside it, lower.
  Shown: 30, 2, 1. No values of the powers, no counts.

## question (4 lines)
- L0: the FULL prompt card (bank text, KaTeX) up from the start of L0 (tiles shrink to a strip under it), "AMC 8-style"
  chip. Must be up by ~8 s. Shown: 2^1, 2^2, 2^30.
- L1: highlight sweep on "1 as their first digit". Shown: 30 (the tile strip), 1.
- L2: choice row A–E: 7, 8, 9, 10, 11 (each pops on its word).
- L3 ("Hi, I'm Vantee."): question + choices stay; no extra text.

## asked (3 lines)
- L0: doubling chain `2 → 4 → 8 → 16 → …` with small "×2" arrows. Shown: 2, 4, 8, 16.
- L1: `16` with its 1 ringed green; `32` with its 3 ringed (neutral/grey ring, "starts with 3"). Shown: 16, 1, 32, 3.
- L2: goal chip "count the powers with a far-left 1". Shown: 1.

## try1 (pause, hold 5, `<Countdown seconds={5}>`): question + choices visible.

## sol1 (5 lines, chapter "Solution 1: double and list")
- L0: `2` appears, "×2" arrow hint. Shown: 2.
- L1: the purple label column appears (`1 digit` … `10 digits`, rows empty). No new numbers beyond the labels.
- L2: row 1 fills `2 4 8`, row 2 fills `16 32 64` (each on its word). Shown: 2, 4, 8, 16, 32, 64, one, two (labels).
- L3: row 3 `128 256 512`. Shown: 128, 256, 512, 3 (label).
- L4: `1,024` lands at the start of row 4 on "one thousand twenty-four", then rows 4–10 fill quickly left to right
  (≈ 4 frames per number) ending at `1,073,741,824` with a `2^{30}` tag on "two to the thirtieth". Shown: 1,024, four
  (label), 2^30. (Unsaid numbers appear as the table fills: that's the list being written.)

## sol1-count (5 lines)
- L0: a green ring sweeps over each number's first digit; the 9 first-in-row numbers get green circles one by one
  (rows 2 → 10). No counter chip.
- L1: pulse 16, 128, 1,024 in turn; chip "3". Shown: 16, 128, 1,024, 3.
- L2: pulse 16,384, 131,072, 1,048,576, 16,777,216, 134,217,728, 1,073,741,824 with their tags `2^{14}`, `2^{17}`,
  `2^{20}`, `2^{24}`, `2^{27}`, `2^{30}` (≥ 40 px) as each is said; chip "6". Shown: 14, 17, 20, 24, 27, 30, 6.
- L3: chips slide into `3 + 6 = 9` (9 after the short pause, success green); choice C highlights; soft chime at END of
  line. Shown: 3, 6, 9, C.
- L4: the intro's "most common first digit" chip returns small: tally `1: 9`, `2: 6`, `others: 3 or fewer`; the six
  leading-2 numbers (2, 256, 2,048, 262,144, 2,097,152, 268,435,456) get amber rings. Shown: 6, 2, 3 (and 9 already).

## sol2 (8 lines, chapter "Solution 2: one per row")
Table stays (dimmed to 40 %, the circled first column at full strength).
- L0: a green bracket down the first column: "one circle per row, always the first". Shown: ONE (1).
- L1: zoom row 3 → row 4: `512` (end of row 3) and `1,024` (start of row 4); `512 < 1,000`. Shown: 1,024, 512, 1,000, four.
- L2: `512 < 1{,}000 \Rightarrow 2 \times 512 < 2{,}000`; then `1{,}000 \le 1{,}024 < 2{,}000` with the 1 ringed →
  "starts with 1". Shown: 1,000, 2,000, 1, four.
- L3: same two rows for row 1 → row 2: `8 < 10`, `16 < 20`. Shown: 16, 8, 10, 20.
- L4: `2{,}048 \ge 2{,}000` (the rest of row 4, 4,096 and 8,192, get "starts with 2 or more" tags, neutral grey).
  Row: `\text{double of } 1{,}000 \text{ or more} \ge 2{,}000`. Shown: 1,000, 2,000.
- L5: `\text{3 digits} < 1{,}000 \;\Rightarrow\; \text{double} < 2{,}000` → "4 digits at most": a little arrow from the
  end of row 3 to the start of row 4 (never jumping to row 5). Shown: three, 2,000, four.
- L6: every row from 2 to 10 gets a green tick; row 1 gets a grey "no 1" tag. Shown: one (1-digit label).
- L7: row 1 `2 4 8` highlighted, "starts at 2, no doubling into it". Shown: 2, 4, 8, one.

## sol2-rows (5 lines)
- L0: `2^{30}` = ? digits (the table fades out). Shown: 2^30.
- L1: `2^{10} = 1{,}024`; `2^{30} = 1{,}024 \times 1{,}024 \times 1{,}024`. Shown: 2^10, 1,024, 2^30.
- L2: `= 1{,}073{,}741{,}824` with a digit-count bracket "10 digits". Shown: 1,073,741,824, 10.
- L3: row labels `2 digits … 10 digits` as a column of nine chips; `10 - 2 + 1 = 9` rows → 9 circles (green).
  Shown: 2, 10, 1, 9.
- L4: mini cards "List" / "One per row", note "long list? → just find the last power's digits". No new numbers.

## traps (6 lines, chapter "Common traps"), one red card per choice
- L0–L2: A `7`. L0: a "first digit only" chain: `2 → 4 → 8 → 1(6) → …` (the 6 of 16 crossed out, "keep only the
  first digit"). Shown: A, 7, 2, 4, 8, 16, 1.
- L1: chain continues `2, 4, 8, 1, 2, 4, 8, 1 …`; red 1s at exponents `4, 8, 12, 16, 20, 24, 28` (tags shown) →
  "7". Shown: 2, 4, 8, 1, 2^28, 7 (+ the exponent tags).
- L2: the chain's second `2` (at 2^5) gets a red X; the real value `2^5 = 32` beside it, its 3 ringed. Strike the whole
  fake chain row (keep it visibly "what you'd get"). Shown: 2^5, 32, 3, 2.
- L3: B `8`: row `10 - 2 = 8` struck red; beside it the nine row chips `2, 3, …, 10` counted 1 → 9 (green).
  Shown: B, 8, 10, 2, 9.
- L4: D `10`: table rows 1–10 all with a circle, row 1's circle red with X over `2 4 8`, "no 1". Shown: D, 10, 2, 4, 8.
- L5: E `11`: an 11th row chip `11 digits` dashed red and struck; `1{,}073{,}741{,}824` → "10 digits". Shown: E, 11,
  2^30, 10.

## variant (2 lines, chapter "Your turn: a variant")
- L0: card `2^{1}, 2^{2}, \ldots, 2^{35}`. Shown: 2^1, 2^35.
- L1: "How many start with 1?" Shown: 35, 1. No 34-billion number, no 10.

## try2 (pause, hold 5, `<Countdown seconds={5}>`): variant card visible.

## variant-answer (4 lines)
- L0: `35 = 30 + 5`, `2^{35} = 2^{30} \times 2^{5}`, `2^5 = 32`. Shown: 35, 30, 5, 2^35, 2^30, 2^5, 32.
- L1: `1{,}073{,}741{,}824 \times 32 = 34{,}359{,}738{,}368`, chips "> 32 billion", "< 100 billion", bracket "11 digits".
  Shown: 1 billion (the 1,073,741,824), 32, 32 billion, 100 billion, eleven.
- L2: the table's bottom grows a row `11 digits: 17,179,869,184  34,359,738,368` (only these two); the first is circled
  green, tag `2^{34}`, `34{,}359{,}738{,}368 \div 2 = 17{,}179{,}869{,}184` ("about 17 billion"). Shown: eleven, 2^34,
  17 billion.
- L3: `11 - 2 + 1 = 10` (10 after the short pause, success green, chime at END of line). Shown: 2, 11, 1, 10.

## recap (4 lines, chapter "Recap")
- L0: rule card 1: mini table (3–4 rows) "Sort by number of digits". Shown: 2.
- L1: green bracket on the first column: "each row from 2 digits on: first number starts with 1, the rest don't". Shown: 2, 1.
- L2: rule card 2: `\text{count} = (\text{digits of the last power}) - 1`, with tiny examples `10 - 1 = 9` (2^30),
  `11 - 1 = 10` (2^35). Shown: 2^1, 1 (examples reuse earlier numbers).
- L3: `<SignOff start={at(scene, 3, 0.1)} text="Keep doubling!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
- Chip "AMC 8 Practice". Hook at 96 px: **"Why does 1 keep leading?"** ("1" in primary green).
- Figure: a big doubling ladder `2 → 4 → 8 → 16 → 32 → 64 → 128 → …` then `2^{30} = ?` with the "?" in a green
  first-digit box. Only 16 and 128 have their leading 1 in green (the others grey). No count, no 9, no choices, no captions.

## meta.json (videos/<slug>/meta.json, no `status`)
- `title`: `Powers of 2: Why Does 1 Keep Leading? | AMC 8 Number Theory` (60 chars)
- `description`:
  ```
  Write out 2, 4, 8, 16, … up to 2^30. More of them start with a 1 than with any other digit. But how many?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on the first digits of powers of 2, solved by listing the powers in rows by number of digits, and by counting the digits of 2^30 with 2^10 = 1024. (Level 5 of 5)
  Learn how to count them without writing out the whole list, and why the list keeps landing on a 1.
  Then try the 2^35 version yourself!

  <chapter lines from tts.py>
  ```
- `pinned_comment`: `How many of the numbers 2^1, 2^2, 2^3, …, 2^30 have 1 as their first digit? A) 7  B) 8  C) 9  D) 10  E) 11. Comment your answer before you watch the solution!`
- `created`: `2026-11-19`, `question_id`: `amc_practice_amc8_arithmetic_template:c1-644`, `posts`: [].
