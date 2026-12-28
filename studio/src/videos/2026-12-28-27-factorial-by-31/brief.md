# Build brief: 2026-12-28-27-factorial-by-31

Question `amc_practice_amc10_number_theory_template:c2-022` (level 4). Answer **D = 26** (index 3). Variant (20! by 23) answer **11**.
Parent: `2026-11-30-factorial-mod-899` (25! by 899). `narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene).
1920x1080, stage above y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible,
chime at the END of each reveal line. The bank has no figure. Captions: `caption_digits` plus overrides; use them as they are.

Prompt (verbatim): "What is the remainder when \(27!\) is divided by \(31\)?"
Choices: A \(1\), B \(5\), C \(15\), D \(26\), E \(30\).

## What differs from the parent
- One prime divisor, 31. No splitting of 899, no 29, no "remainder by 29" badge, no gluing, no k, no 450 guess line, no testing the choices.
- `wilson` L1-L7 are the parent's wilson L0-L6 word for word (reuse the clips and drawings); L0 is new.
- `sol1-back` works like the parent's `mod29` scene, with 28, 29, 30 below 31. `sol1-undo`, both `sol2` scenes, traps and variant are new.
- 31 is purple `#7b61ff` everywhere. Green `#0cc281` is for "leaves 1" pairs and the answer.
- Never typeset an excited "26!" or "11!" on screen: it reads as a factorial.

## Not on screen too early
- 26 as a result, or a tick on D: not before sol1-undo L4 (L3 shows `156 = 6 × ?`). The tile 26 in the sol2 strip is just a factor; don't highlight it.
- 156 not before its word in sol1-undo L2. 10 and 15 are not marked before sol2-missing L3 and L5.
- `−5` not before traps L4. 11 as a result not before variant-answer L5 (L4 shows `2r = 22`).

## Scenes
- **intro**: L0 `27! ÷ 31` big from frame 0; under it the real number `10888869450418352160768000000`, small, one row, brace "29 digits". L1 a soft red strike through the digits.
- **question**: L0 the full card (prompt and 5 choice chips), up by ~8 s. L1 `1 × 2 × 3 × ⋯ × 27` under it. L2 chips light as read. L3 name line, no wordmark.
- **asked**: L0 `27! = 31 × (something) + r`, r highlighted; no value. L1 tag "31 is prime" and the row `1 × 2 × ⋯ × 27`, "no multiple of 31" → "r is not 0".
- **try1** pause.
- **wilson**: L0 the chapter title and `1 × 2 × 3 × ⋯`. L1 `(p − 1)! = 1 × 2 × ⋯ × (p − 1)`. L2 "one below a multiple of p", then the pill **"acts like −1"** ("acts like" = same remainder), which stays.
  L3 `6! = 720`. L4 `721 = 7 × 103`, number line with 720 one step left of 721. L5 tiles 1..6, arcs 2–4 (`8 = 7 + 1`) and 3–5 (`15 = 14 + 1`), label "partners: product leaves 1".
  L6 the pairs grey out, 1 and 6 stay, `1 × 6 = 7 − 1`. L7 tiles 1..10 for p = 11: arcs 2·6, 3·4, 5·9, 7·8; 1 and 10 left.
- **sol1-back**: L0 `30! acts like −1` (by 31). L1 `30! = 27! × 28 × 29 × 30`, the last three as tiles. L2 strip 27 28 29 30 [31]: 28 sits 3 steps left of 31, label −3. L3 labels −2 and −1.
  L4 `(−3)(−2)(−1) = −6`. L5 `−6 × 27!` acts like `−1`; then both minus signs fade. L6 `6 × 27! leaves 1`.
- **sol1-undo**: L0 `6r leaves 1`, "r = our remainder". L1 `r ≤ 30`, so `6r ≤ 6 × 30 = 180`. L2 ladder 1, 32, 63, 94, 125, 156 with "+31" hops, one per word, on a line from 0 to 190 with a dashed end at 180 (the next hop, 187, is past it).
  L3 1, 32, 63, 94, 125 go grey, 156 lights, `156 = 6 × ?`. L4 `156 = 6 × 26`, answer badge **D 26**, chime at the end.
- **sol2-missing**: strip of tiles 1..30 in 3 rows of 10 (tile 100 px, gap 16; x of column c = 390 + 116c for c = 0..9; rows y = 230, 350, 470). L0 the strip, "partners: product leaves 1 by 31".
  L1 1 and 30 get a neutral ring (each is its own partner: `1 × 1 = 1`, `30 × 30 = 900 = 29 × 31 + 1`, small side note is fine). L2 tiles 28, 29, 30 lift out (dashed outlines stay).
  L3 `−3 × 10 = −30`, `−30 + 31 = 1`. L4 an arc from 10 to the dashed 28, 10 turns amber "alone"; side check `28 × 10 = 280 = 9 × 31 + 1`.
  L5 `−2 × 15 = −30`; arc 15 to the dashed 29, 15 turns amber; side check `29 × 15 = 435 = 14 × 31 + 1`.
- **sol2-finish**: L0 the 12 whole pairs grey out two at a time: 2·16, 3·21, 4·8, 5·25, 6·26, 7·9, 11·17, 12·13, 14·20, 18·19, 22·24, 23·27. Draw no arcs for them (12 arcs tangle).
  1, 10, 15 slide down to `1 × 10 × 15`. L1 `10 × 15 = 150`, `4 × 31 = 124`, `150 − 124 = ?`. L2 `= 26`, chip D green, soft chime. L3 chip "only a few numbers missing below the prime?".
- **traps**: a staircase going down from the left, `30!`, `29!`, `28!`, `27!`, with "remove 30", "remove 29", "remove 28" on the drops. L0 empty stairs. L1 `30! → 30` (E, red). L2 `29! → 1` (A). L3 `28! → 15` (C).
  L4 `27! → 26` (green), side card B: `5` struck, `−5 + 31 = 26`. L5 `6 × 5 = 30`, `30 = 31 − 1`, "acts like −1, we need 1".
- **variant**: L0 card `20! ÷ 23, remainder = ?`. L1 `1 × 2 × ⋯ × 20` and dashed empty tiles before [23] (no 21 or 22 yet). **try2** pause, card visible.
- **variant-answer**: L0 `22! acts like −1` (by 23). L1 `22! = 20! × 21 × 22`, labels −2 and −1. L2 `(−2)(−1) = 2`. L3 `2 × 20!` acts like `−1`, `−1 + 23 = 22`.
  L4 `2r ≤ 2 × 22 = 44`; 22 stays, `22 + 23 = 45` crossed (past 44), `2r = 22`. L5 `r = 11`, badge **11**, chime at the end.
- **recap**: L0 `(p − 1)! acts like −1`, "p prime". L1 `28 → −3`, `29 → −2`, `30 → −1`, "undo them". L2 `<SignOff text="Keep exploring!" />`.

## Traps in one line each
A 1: remainder of 29! · B 5: sign slip, +5 for −5 (`6 × 5 = 30`, not 1) · C 15: remainder of 28! · E 30: remainder of 30!, nothing removed.

## Thumb
Chip "AMC 10 Practice", hook **"What's Left Over?"** ("Over?" red). Figure: a big `27!` block, cut into bars labelled 31, with one small amber piece marked "?".
No 30!, no −1, no choices, no 26. (Title: "27! ÷ 31 With No Calculator?")

## As built (differences from the plan above)
- sol2: lifted tiles 28-30 sit in a column at x 1740; the 10 and 15 "partner" arrows run right, straight to the lifted 28 and 29.
- intro L1 already shows the question and the five choices (up before frame 240).
- sol1-undo has no choice chips; the green badge "D 26" and the chime come at the end of L4. sol2-finish shows one green D chip, and from L3 the strip fades out.
- traps: staircase 30!, 29!, 28!, 27! with a right-hand card for B (5 struck, -5+31=26, then 6x5 check). Pill reads "acts like -1 = same remainder as -1".
