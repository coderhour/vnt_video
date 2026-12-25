# Brief: 2026-12-24-sixty-factorial-halved

Answer **6, choice B (index 1)**. Variant answer **3**. NEAR parent `2026-11-29-skipped-zero-counts` (its fives list / jump look helps; the question differs).
Prompt (verbatim): "The number \(60!\) is \(1 \cdot 2 \cdot 3 \cdots 60\). How many zeros are at the end of \(\frac{60!}{2^{50}}\)?"
Choices A–E: 0, 6, 8, 14, 20.
Lines are 0-based within each scene. `caption_digits` on; keep all maths and meaning. Show each number when its line says it, not before.
Look: twos green `#0cc281` tokens, fives violet `#7b61ff` tokens, a ten = a 2 and a 5 clipped together. No geometry, nothing off-scale.

## Not on screen before
- "10 = 2 × 5" and any count of twos or fives: before `sol1-tens` 0 / the line that says it (12, 14 in `sol1-fives`; 30, 15, 7, 3, 1, 56 in `sol1-twos`).
- 6 as a result (also as "twos left") and the green chip B: before `sol1-left` 3. In `sol1-left` 1 show the twos row as SHORTER than the fives row, uncounted.
- Variant: 9, 38 when said; 3 only at `variant-answer` 4. Never write out the digits of 60! or of the quotient.

## Scenes
- intro 0: card `60!` with a "÷ 2" stamp hitting it and a ×50 counter; "zeros at the end: ?".
- question 0–3: prompt card; 1 `60! = 1 · 2 · 3 ⋯ 60`; 2 the fraction over 2^50; 3 choice row.
- asked 0: `2^50 = 2 × 2 × ⋯ × 2`, tag "50 twos". 1: a made-up number like 7…000 with only its end zeros ringed.
- try1: pause card, countdown 5.
- sol1-tens 0: `10 = 2 × 5` clipped tokens. 1: two empty trays, "twos" and "fives".
- sol1-fives 0: 5, 10, …, 60, one violet token each, 12. 1: 25 and 50 get a second token, `12 + 2 = 14`.
- sol1-twos 0: row `multiples of 2: 30`. 1: `of 4: 15`. 2: `of 8: 7`, `of 16: 3`, `of 32: 1`. 3: `of 64: none`, then `30 + 15 + 7 + 3 + 1 = 56`.
- sol1-left 0: 50 green tokens sweep away; 14 fives stay. 1: remaining twos pair with fives, extra fives gray. 2: `56 − 50` no result. 3: `= 6`, choice B green, chime at line end.
- sol2 0: `60!` with a zeros meter. 1: meter 14. 2: 14 pairs, `56 − 14 = 42` spare twos. 3: division counter runs to 42, spares vanish, meter stays 14.
  4: `50 − 42 = 8`; eight pairs break, the meter steps down. 5: `14 − 8 = 6`, check. 6: pill "zeros of the factorial already known".
- traps: see below. - variant 0–1, try2: `40! / 2^35` only; no working.
- variant-answer 0: `8 + 1 = 9` fives. 1: rows 20, 10, 5, 2, 1. 2: `= 38`. 3: `38 − 35` no result, twos row shorter than fives. 4: `3 zeros`, green, chime.
- recap 0: trays with pairs, the green tray empty first. 1: SignOff "Keep pairing them up!".

## Traps
- D 14 (0): fives only, division ignored (bank note). - E 20 (1): 6 + 14 added instead of paired (bank note).
- C 8 (2): zeros lost, 14 − 6 (also the unpaired fives). - A 0 (3): thinking all the twos are gone; 6 are left.

## Thumb
Chip "AMC 8 Practice". Hook "Count the Zeros" ("Zeros" red). Figure: the fraction 60! over 2^50 with "…000?" after it. No 6, no 14, no tokens.
