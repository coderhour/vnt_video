# Builder brief: 2026-11-18-threes-in-100-to-200

Question `amc_practice_amc8_number_theory_template:c1-658` (no bank figure). Answer **C = 49**
(layers 33 + 11 + 4 + 1; or 97 − 48). Variant (factors of 5 in the same product) answer **27** (21 + 5 + 1).
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 49 lines. Hook pattern: which is bigger / guess first
(a race: does 1 × … × 99 or 100 × … × 200 hold more threes? Answered at `sol2` L8: 48 vs 49).
`narration.json` has a `captions` map (digit forms for the burned-in captions), same as `2026-11-18-cupcake-price`.

Choices (letters fixed): A `33`, B `48`, C `49`, D `50`, E `97`.
Prompt on screen (bank text, KaTeX): "What is the largest whole number \(k\) such that \(3^k\) divides
\(100 \times 101 \times 102 \times \cdots \times 200\)?"

## Global rules
- Never show 49 / "C" as the answer before `sol1-layers` L5 (after the short pause). No running total of the layers:
  show each layer's count on its own (33, 11, 4, 1); the partial sums 44 and **48** (a choice!) must never appear.
  The sum row `33 + 11 + 4 + 1 = 49` appears only on L5.
- Never show 27, 21, 5 layer counts or any variant working before `variant-answer`; 21 first at L1, 27 only at L4
  after the short pause.
- No counter or ticker that passes through a choice value (33, 48, 49, 50, 97) before its line.
- No figure needs to be drawn to scale (pure number problem); nothing on screen before the pause may hint at 49.
- Notation: `3^k` in KaTeX (voice: "three to the k"). Never "!" (factorial), floor brackets, Σ or "mod". Divisions as
  `200 ÷ 3 = 66 r 2` style rows (KaTeX `\div`), math ≥ 48 px. Products as `100 \times 101 \times \cdots \times 200`.
- Colors: layer 1 (multiples of 3) primary `#0cc281`; layer 2 (of 9) secondary `#7b61ff`; layer 3 (of 27) amber
  `#f5a524`; layer 4 (of 81) pink/magenta `#e0479e`. Keep this pairing all video (recap and variant reuse layer 1–3
  colors for 5 / 25 / 125). Traps red `#ef4343`, answer success `#21c45d`.
- Shown == said: the numbers listed per line must be on screen during that line, nothing extra unless already there.

## Central visual: the "threes towers"
A bar of the 33 multiples of 3 from 102 to 198, as 33 thin columns along a baseline (labels: only 102, 108, 135, 162,
189, 198 written under their columns, ≥ 48 px would not fit all 33, so label just these; others are unlabeled ticks).
Each column grows one block per three it holds:
- layer 1: one green block on every column (33 blocks) — slide/fill left to right, not all at once;
- layer 2: a purple block on top of 108, 117, …, 198 (11 columns, every 3rd column);
- layer 3: an amber block on 108, 135, 162, 189 (every 9th column);
- layer 4: one pink block on 162.
Final towers: 162 is 4 tall, 108/135/189 are 3 tall. A layer's count chip (e.g. "×11") sits at the right end of its
row. Total blocks = 49 (but the total is only written on `sol1-layers` L5).
Check: column index of a number n is (n − 102)/3 (0..32): 108 → 2, 135 → 11, 162 → 20, 189 → 29, 198 → 32.

## intro (1 line, ≤ 8 s, chapter "The question" at 0:00)
- From frame 0: two product cards side by side, a "VS" between them:
  left `1 \times 2 \times \cdots \times 99`, right `100 \times 101 \times \cdots \times 200`; a big "?" over each and a
  small "How many 3s inside?" label. Shown: 1, 99, 100, 200 (said). No "Guess" chip, no counts of threes.

## question (4 lines)
- L0: the FULL prompt card (bank text, KaTeX, with `3^k`) is on screen from the start of L0 (the left VS card fades,
  the right product becomes the prompt's product), "AMC 8-style" chip. Must be up by ~8 s. Shown: 100, 200.
- L1: highlight sweep on `3^k` and "largest k" in the prompt. Shown: 3, k.
- L2: choice row A–E: 33, 48, 49, 50, 97 (each pops on its word).
- L3 ("Hi, I'm Vantee."): question + choices stay; no extra text.

## asked (3 lines)
- L0: `3^k = 3 \times 3 \times \cdots \times 3` with a brace "k threes". Shown: 3, k.
- L1: highlight sweep on the product; label "k = how many 3s hide inside (repeats count)".
- L2: `18 = 2 \times 3 \times 3` with the two 3s ringed green → "two 3s". Shown: 18, 2, 3, 3, two.

## try1 (pause, hold 5, `<Countdown seconds={5}>`): question + choices visible.

## sol1 (6 lines, chapter "Solution 1: count in layers")
- L0: number strip 100 … 200; non-multiples of 3 fade grey, multiples of 3 stay. Text "only multiples of 3 matter".
  Shown: 3.
- L1: highlight 102 at the left end: `102 = 3 \times 34`. Shown: 100, 102, 3, 34.
- L2: highlight 198 at the right end: `198 = 3 \times 66`. Shown: 200, 198, 3, 66.
- L3: row `66 - 34 + 1 = 33` (the "+1" with a tiny fencepost hint: both ends count). The strip turns into the 33
  columns with one green block each (fill left to right). Chip "×33". Shown: 66, 34, 1, 33, 3.
- L4: zoom/ring column 108: `108 = 4 \times 27 = 4 \times 3 \times 3 \times 3`, three 3s ringed. Shown: 108, 4, 27, 3 (×3).
- L5: legend appears, each with its why: green "multiple of 3 → 1st three", purple "multiple of 9 (9 = 3 × 3) → 2nd
  three", amber "multiple of 27 (27 = 3 × 3 × 3) → 3rd three". Shown: 9, 27 (and their 3 × 3 forms).
  sol1-layers L3 adds the pink row "multiple of 81 (81 = 3 × 3 × 3 × 3) → 4th three".

## sol1-layers (7 lines)
- L0: `108 = 9 \times 12` … `198 = 9 \times 22` above the towers; ring the first and last purple spots. Shown: 9, 108, 12, 198, 22.
- L1: row `22 - 12 + 1 = 11`; 11 purple blocks drop onto every 3rd column (one by one); chip "×11". Shown: 22, 12, 1, 11.
- L2: amber blocks drop on 108, 135, 162, 189 as each is said (labels under those columns); chip "×4". Shown: 27, 108, 135, 162, 189, 4.
- L3: an `81` chip appears left of the 100 end of the strip, greyed "too small"; pink block on 162; `162 = 2 \times 81`;
  chip "×1". Shown: 81, 162, 2, 1.
- L4: `3 \times 81 = 243 > 200` (243 grey/struck as "too big", next layer empty). Shown: 3, 81, 243, 200.
- L5: the four chips slide together into `33 + 11 + 4 + 1 = 49` (49 appears after the short pause, success green);
  choice C highlights; soft chime at END of the line. Shown: 33, 11, 4, 1, 49, C.
- L6: ring the 162 tower (4 blocks, one of each color): `162 = 2 \times 3 \times 3 \times 3 \times 3` → "four 3s".
  Shown: 162, four (4).

## sol2 (10 lines, chapter "Solution 2: top minus bottom")
- L0: long product `1 \times 2 \times \cdots \times 200` appears. Shown: 1, 2, 200.
- L1: it splits into two bracketed parts: `(1 \times \cdots \times 99) \times (100 \times \cdots \times 200)`, the right
  one labelled "our product"; under it: `our 3s = (3s up to 200) − (3s up to 99)`. Shown: 1, 99, 200.
- L2: "stop at 99, not 100" with 100 highlighted inside the right bracket. Shown: 99, 100.
- L3: left column "up to 200": `200 \div 3 \to 66` with a small grey "ignore the remainder" note. Shown: 200, 3, 66.
- L4: rows `200 \div 9 \to 22`, `200 \div 27 \to 7`, `200 \div 81 \to 2` (no remainders). Shown: 9, 27, 81, 22, 7, 2.
- L5: `66 + 22 + 7 + 2 = 97` boxed "up to 200". Shown: 66, 22, 7, 2, 97, 200.
- L6: right column "up to 99": `99 \div 3 \to 33`, `99 \div 9 \to 11`, `99 \div 27 \to 3`, `99 \div 81 \to 1`, then
  `33 + 11 + 3 + 1 = 48`. Shown: 99, 3, 9, 27, 81, 33, 11, 3, 1, 48.
- L7: `97 - 48 = 49` (49 green). Shown: 97, 48, 49.
- L8: the intro's VS cards return: left card "48 threes", right card "49 threes" with a small crown / "wins by 1".
  Shown: 1, 99, 48, 100, 200, 1 (ONE).
- L9: side-by-side mini cards "Layers" / "Top minus bottom" with "first multiple awkward? → top minus bottom". No new numbers.

## traps (5 lines, chapter "Common traps"), one red card per choice
- L0: A `33`: towers with only the green layer lit, the purple/amber/pink blocks on 162 dimmed and flagged "missed".
  Shown: A, 33, 162.
- L1: B `48`: the "up to 99" box (`33 + 11 + 3 + 1 = 48`) labelled "1 to 99 — the part we take away". Shown: B, 48, 1, 99.
- L2: D `50`: row `33 + 11 + 4 + 2 = 50` with the top-layer "2" made of chips `81` and `162`. Shown: D, 50, 81, 162.
  (Strike the whole row, result included, on L3 — the struck row is "what you'd get", so keep it visibly a trap.)
- L3: the `81` chip slides off the 100–200 strip (lands left of 100), red X on it. Shown: 81, 100.
- L4: E `97`: `66 + 22 + 7 + 2 = 97` box labelled "all of 1 to 200", with "− (1 to 99) forgotten". Shown: E, 97, 200, 1, 99.

## variant (2 lines, chapter "Your turn: a variant")
- L0: card with `100 \times 101 \times \cdots \times 200`. Shown: 100, 101, 200.
- L1: "How many factors of **5**?" (5 big, purple accent). Shown: 5. No 27, no layers.

## try2 (pause, hold 5, `<Countdown seconds={5}>`): variant card visible.

## variant-answer (5 lines)
- Same tower idea for 5s: 21 columns 100, 105, …, 200 (label 100, 125, 150, 175, 200 only).
- L0: `100 = 5 \times 20`, `200 = 5 \times 40`, both ends ringed. Shown: 5, 100, 20, 200, 40.
- L1: `40 - 20 + 1 = 21`; 21 green blocks; chip "×21". Shown: 40, 20, 1, 21.
- L2: legend "25 = 5 × 5"; purple blocks on 100, 125, 150, 175, 200 (every 5th column, as each is said); chip "×5".
  Shown: 25, 100, 125, 150, 175, 200, 5.
- L3: amber block on 125: `125 = 5 \times 5 \times 5`, `2 \times 125 = 250 > 200`; chip "×1". Shown: 125, 5, 2, 250, 200, 1.
- L4: `21 + 5 + 1 = 27` (27 after the short pause, green, chime at END of line). Shown: 21, 5, 1, 27.

## recap (4 lines, chapter "Recap")
- L0: rule card 1 "Count the 3s in layers" with a mini 3-color tower. 
- L1: layer legend `multiples of 3 → +1`, `of 9 → +1 more`, `of 27 → +1 more`, `…`. Shown: 3, 9, 27.
- L2: rule card 2: `3s in (start…end) = (3s up to end) − (3s up to just before start)`, e.g. tiny `97 − 48`.
  (Already shown numbers; nothing new.)
- L3: `<SignOff start={at(scene, 3, 0.1)} text="Happy factor hunting!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
- Chip "AMC 8 Practice". Hook at 96 px: **"Which has more 3s?"** ("3s" in primary green).
- Figure: the two VS product cards from the intro, big: `1 × 2 × ⋯ × 99`  VS  `100 × ⋯ × 200`, a "?" over each.
  Optional: a small 3-color block tower silhouette with a "?" (no counts). No 48, 49, 97, no choices, no captions.

## meta.json (videos/<slug>/meta.json, no `status`)
- `title`: `Which Hides More 3s: 1 to 99, or 100 to 200? | AMC 8 Number Theory` (66 chars)
- `description`:
  ```
  Multiply every whole number from 100 to 200. How many factors of 3 hide inside? More than in 1 × 2 × … × 99?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on the largest power of 3 that divides a product of consecutive whole numbers, solved by counting multiples of 3, 9, 27 and 81 in layers, and by a top-minus-bottom count. (Level 5 of 5)
  Learn why numbers like 162 hide more than one 3, and how to count multiples inside a range without missing an end.
  Then try the factors-of-5 version yourself!

  <chapter lines from tts.py>
  ```
- `pinned_comment`: `What is the largest whole number k such that 3^k divides 100 × 101 × 102 × ⋯ × 200? A) 33  B) 48  C) 49  D) 50  E) 97. Comment your answer before you watch the solution!`
- `created`: `2026-11-18`, `question_id`: `amc_practice_amc8_number_theory_template:c1-658`, `posts`: [].
