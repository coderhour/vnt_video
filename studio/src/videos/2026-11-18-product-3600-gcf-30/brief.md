# Builder brief: 2026-11-18-product-3600-gcf-30

Question `amc_practice_amc8_number_theory_template:c1-412` (no bank figure). Answer **B = 2**: (30, 120) and (120, 30).
Variant (product 432, GCF 6) answer **4**. `narration.json` + `verify.py` are the contract (`python3 verify.py` runs clean).
Don't change maths or meaning; list any reworded line. Line numbers are 0-indexed within each scene (L0 = first line).
`caption_digits: true`. 49 lines. Hook pattern: trap-first (the tempting choice C = 3 keeps the pair 60, 60).

Choices (letters fixed): A 1, B 2, C 3, D 4, E 6.

Cousin video `2026-10-30-lcm-72-pairs` (LCM pairs, divisor table + prime grids). Keep this one visually different: no 2-D divisor
table, no exponent grids. The central objects here are **pair cards** and **"30 × partner" blocks** (below).

## Global rules
- **Never show the answer 2** (outside the choice row) or the survivor count before `sol1-check` L6. Before L6, kept pairs get a ✓ but
  no running total / "2 pairs" chip.
- **Never show the variant answer 4** (as a count of pairs) before `variant-answer` L5. No variant numbers (36, 12, 72, 18, 24) before
  `variant-answer` L0. Note the original's choice "4" and "x · y = 4" are different things; fine to show those.
- No "gcd(…)" notation; label it in words: "greatest common factor" or the chip "GCF" (the narration says the full words; "GCF" as a
  short on-screen label is OK). No "mod", no "|" divides bar. Use "×" for times.
- Letters: pair letters a, b and partner letters x, y in lowercase italic KaTeX; choice letters A–E only on choice chips.
  TTS risk: "a" at the start of a phrase may be read as "uh"; if `--check` flags "a"/"x y", reword minimally (e.g. "the number a",
  "x times y") and report it.
- Colours: 30-block / GCF = primary `#0cc281`; partners x, y = secondary `#7b61ff`; red `#ef4343` only for crossed-out pairs,
  ✗ marks and trap cards; success `#21c45d` for kept pairs ✓ and the answer badge.
- **Pair card** (used throughout): a rounded card showing `(a, b)` big (≥ 64 px), with a product row under it (`60 × 60 = 3600`) and,
  when checked, a GCF chip (`GCF 60` red ✗ or `GCF 30` green ✓).
- **"30 × partner" block** (Solution 2): a number drawn as a green tile labelled `30` joined to a purple tile labelled `x`
  (so a = [30][x], b = [30][y]).
- Stage above y ≈ 860. Maths ≥ 48 px. No figures to measure, so no off-scale concern.
- SFX: soft chime at the END of `sol1-check` L6 and `variant-answer` L5; tick per second on both pause cards.

## intro (1 line) — chapter "The question"
- L0: from frame 0, a pair card `(60, 60)` with row `60 × 60 = 3600`; a green ✓ pops by the product; on "trap" a red "?" / warning
  outline flashes on the card. Shown: 60, 60, 3600. Do NOT show "GCF 60" yet.

## question (5 lines)
- L0: the COMPLETE question card fades in at once (title "AMC 8-style", full text of L1 + L2, so the whole question is up by ~6–8 s); L1/L2 then only highlight their part.
- L1: highlight "How many ordered pairs (a, b) of positive whole numbers have a × b = 3600" (`a \times b = 3600`).
- L2: highlight "… and greatest common factor 30?" (chip spelled out "greatest common factor = 30"; the short label "GCF" only from `asked` L0 on, after the definition).
- L3: choice row A 1 · B 2 · C 3 · D 4 · E 6, each chip highlights as said.
- L4: name line; keep the card, nothing new.

## asked (3 lines)
- L0: definition chip "greatest common factor = biggest number that goes into both a and b".
- L1: chip "exactly 30": "30 goes into both ✓" and "nothing bigger ✓". Shown: 30.
- L2: two small cards `(a, b)` ↔ `(b, a)` with a swap arrow, "a new pair"; small note "same pair if a = b". Use letters, not numbers.

## try1 (pause, hold 5) — PauseCard (`<Countdown seconds={5}>`), question card + choices visible.

## sol1-list — chapter "Solution 1: make a list" (4 lines)
- L0: chips "30 goes into a", "30 goes into b" → "both are multiples of 30".
- L1: row `each ≥ 30` then `other ≤ 3600 ÷ 30` (\dfrac or ÷).
- L2: row `3600 \div 30 = 120`; chip "multiples of 30, up to 120".
- L3: number line 0 … 120 with ticks every 30: 30, 60, 90, 120 light up one by one as said; they become four empty pair cards
  `(30, ?)`, `(60, ?)`, `(90, ?)`, `(120, ?)` in a row.

## sol1-check (7 lines) — fill the four cards left to right
- L0 "If a is thirty…" → card 1 `(30, 120)`, row `30 × 120 = 3600`, tag "both multiples of 30".
- L1 "Nothing bigger than thirty…" → card 1 gets chip `GCF 30` + green ✓. Shown: 30.
- L2 "If a is sixty…" → card 2 `(60, 60)`, row `60 × 60 = 3600` ✓ (the hook card; slide it in from the intro position if easy),
  then a "GCF = ?" chip.
- L3 "The biggest number…sixty itself" → chip becomes `GCF 60` (red); strike the whole card INCLUDING its product row and chip, ✗.
- L4 "If a is ninety…" → card 3 `(90, ?)`, row `3600 \div 90 = 40` → card shows `(90, 40)`, "40 is not a multiple of 30" ✗; strike the whole card.
- L5 "If a is one hundred twenty…" → card 4 `(120, 30)`, `120 × 30 = 3600`, swap arrow back to card 1, `GCF 30` ✓.
- L6 "Two pairs survive…" → the two green cards glow and move together; answer reveal (strong motion beat): choice row returns,
  B 2 gets the green `Answer` badge. Chime at line end.

## sol2-split — chapter "Solution 2: factor times partner" (5 lines)
- L0: `a = 30 × x`, `b = 30 × y` as rows, and as blocks [30][x], [30][y].
- L1: row `a \times b = 30 \times 30 \times x \times y`; the two green 30 tiles slide together → `= 900 \times xy`.
- L2: row `900 \times xy = 3600`, then `xy = 3600 \div 900 = 4`.
- L3: chip "x and y share no factor bigger than 1".
- L4: example blocks with x and y each showing a "2": [30][2…] [30][2…] → the 30 and 2 merge into a `60` tile on both → "60 goes
  into both a and b" → "GCF too big" ✗. Shown: 30, 2, 60.

## sol2-pairs (4 lines)
- L0: three split chips `1 × 4`, `2 × 2`, `4 × 1`.
- L1: `2 × 2` struck red with "share a 2"; small tag `= (60, 60)` (show `30 × 2 = 60`).
- L2: `1 × 4` and `4 × 1` green; rows `(30 × 1, 30 × 4) = (30, 120)` and the flip `(120, 30)`.
- L3: green "same 2 pairs" link back to Solution 1's two cards (small). Chip "When? Huge product → a list takes forever".

## traps — chapter "Common traps" (6 lines). Trap cards: red border + ✗, one per line, value big.
- L0: card C `3`: three cards `(30,120) (60,60) (120,30)` with `(60, 60)` circled red, `GCF 60`.
- L1: card A `1`: only `(30, 120)`; ghost of `(120, 30)` with "order matters".
- L2: card D `4`: the four values `30, 60, 90, 120` counted with tally 1–4, "no check" (partners 60 and 40 not shown as checked).
- L3: card E `6`: the three cards from L0 plus three flipped copies `(120,30) (60,60) (30,120)`: `3 × 2 = 6`.
- L4: the flipped copies overlay their twins (each duplicate flashes onto its match) → "counted twice". Strike `3 × 2 = 6` fully.
- L5: habit card (neutral, not red): "A common factor isn't always the GREATEST. Check nothing bigger fits." with the `(60, 60)` example:
  "30 goes in ✓, but 60 does too".

## variant — chapter "Your turn: product 432" (2 lines)
- L0: card "How many ordered pairs (a, b) of positive whole numbers have a × b = 432 …".
- L1: "… and greatest common factor 6?" No choices.

## try2 (pause, hold 5) — PauseCard (`<Countdown seconds={5}>`) with the variant card visible.

## variant-answer (6 lines)
- L0: `a = 6 × x`, `b = 6 × y` blocks; `6 × 6 = 36`.
- L1: `36 \times xy = 432` → `xy = 432 \div 36 = 12`.
- L2: split chips `1 × 12`, `2 × 6`, `3 × 4`, plus faded flips `12 × 1`, `6 × 2`, `4 × 3`.
- L3: `2 × 6` and `6 × 2` struck red, "share a 2".
- L4: rows `1 × 12 → (6 × 1, 6 × 12) = (6, 72)` and `3 × 4 → (6 × 3, 6 × 4) = (18, 24)`.
- L5: the flips `(72, 6)`, `(24, 18)` appear; then green answer badge **4 pairs**; chime at line end.

## recap — chapter "Recap" (4 lines)
- L0: card: blocks [GCF][x] and [GCF][y] with "number = GCF × partner".
- L1: row `x \times y = \text{product} \div \text{GCF} \div \text{GCF}`.
- L2: chip "x and y share no factor bigger than 1".
- L3: `<SignOff start={at(scene, 3, 0.1)} text="See you soon!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
- Chip "AMC 8 Practice". Hook (96 px): **"Why Not 60 × 60?"** (the trap in red; never the answer 2).
- Figure: the big `(60, 60)` pair card with `60 × 60 = 3600` ✓ and a `GCF = 30?` chip with a red "?". No choices, no captions.

## meta.json (videos/2026-11-18-product-3600-gcf-30/meta.json)
- title (57 chars): `Why Isn't 60 × 60 Allowed? | AMC 8 Greatest Common Factor`
- description:
  ```
  How many ordered pairs of positive whole numbers multiply to 3600 and have greatest common factor 30?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on the greatest common factor and factor pairs, solved with a careful list and the GCF-times-partner trick. (Level 5 of 5)
  Vantee lists the candidates, checks each one, then finds a faster method and explains every wrong choice.
  Then try the variant: product 432 with greatest common factor 6.

  <chapter lines from tts.py>
  ```
- pinned_comment: `How many ordered pairs (a, b) of positive whole numbers have a × b = 3600 and greatest common factor 30: 1, 2, 3, 4 or 6? Comment your answer before you watch the solution!`
- created `2026-11-18`, question_id `amc_practice_amc8_number_theory_template:c1-412`, posts `[]`, no status.
