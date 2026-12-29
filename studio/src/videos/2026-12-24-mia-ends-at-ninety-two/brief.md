# Build brief: 2026-12-24-mia-ends-at-ninety-two
AMC 8-style, `amc_practice_amc8_arithmetic_template:c1-962` (Level 4). Answer **6** (index 2, choice C). Variant answer **7**.
Nearest video: 2026-11-29-distinct-digits-by-3 (NEAR: unrelated; nothing reused).

Prompt (verbatim): "Mia picks a positive whole number. She adds 6, then multiplies by a whole number greater than 1, then subtracts 4. She gets 92. How many different numbers could Mia have picked?"
Choices: 4, 5, 6, 7, 8.

## Global rules
- `narration.json` + `verify.py` are the contract; line numbers below are 1-based within each scene. `caption_digits` is on; some lines have `captions` overrides.
- NEAR video: new scenes, no parent scene is reused. Shown == said: numbers appear on the line that says them, and each list grows item by item.
- All five choice chips stay neutral until the traps scene: no tick, no colour. Traps in error red, the right chip in success green.
- question: the full prompt card and the five chips are on screen from line 1 ("Hi, I'm Vantee."); later lines only highlight.
- try1 / try2: pause card with a 5 s countdown; prompt (and chips for try1) stay visible.
- Reveal lines get the one strong motion beat plus a chime at the end of the line.

## Shared visual
A chain of boxes: [pick ?] → + 6 → × ? → − 4 → [92]. The two "?" boxes are purple #7b61ff. Second visual: a two-column table of factor pairs of 96, equal-size tiles.

## Scenes
- intro: the chain with both "?" locked and 92 glowing at the end; operation labels hidden.
- question: L2 "+ 6" appears; L3 "× ?" with the tag "more than 1", then "− 4" and 92.
- asked: L1 the two "?" pulse. L2 tags "at least 1" and "at least 2".
- sol1-undo: L2 a back arrow "+ 4" from 92 gives 96. L3 row "(pick + 6) × multiplier = 96". L4 "pick + 6 is a factor of 96".
- sol1-list: pairs land as said: 1·96, 2·48, 3·32 (L1); 4·24, 6·16, 8·12 (L2). L3: 5, 7, 9 greyed out, then "10 × 10 is more than 96: pairs repeat".
- sol1-fit: L1 crosses out 1, 2, 3, 4, 6 ("at least 7"). L2 crosses out 96 ("× 1"). L3 the survivors 8, 12, 16, 24, 32, 48 line up, uncounted. L4 reveal "6 possible picks". L5 each minus 6: 2, 6, 10, 18, 26, 42. L6 forward test 2 → 8 → 96 → 92.
- sol2: table "multiplier | 96 ÷ multiplier": 2|48, 3|32, 4|24, 6|16, 8|12, 12|8. L4: 5, 7, 9, 10, 11 greyed. L5 row 16|6 in red, "pick = 0". L6 tag "bigger multiplier: less than 6". L7 the six rows glow.
- traps, on the pair table:
  - 7: keeps 96, which means × 1. L1
  - 8: keeps 96 and also 6, which means a pick of 0. L2
  - 5: only the bigger number of each pair (48, 32, 24, 16, 12), loses 8. L3–L4
  - 4: stops at 6·16 (48, 32, 24, 16), never finds 8·12. L5
- variant: chain [Leo ?] → + 4 → × ? (more than 1) → − 5 → [67].
- variant-answer: 67 + 5 = 72; pairs 1·72, 2·36, 3·24, then 4·18, 6·12, 8·9, with 5 and 7 greyed; cross out 1, 2, 3, 4 and 72; survivors 6, 8, 9, 12, 18, 24, 36. L6 reveal "7 possible picks". (Leo's picks would be 2, 4, 5, 8, 14, 20, 32; not spoken, so not shown.)
- recap: L1 chain with back arrows and a small pair table; L2 rule tags "at least 1", "more than 1"; L3 SignOff "Bye for now!".

## Not on screen early
- 96, "factor" or back arrows before sol1-undo. A count of survivors before sol1-fit L4 (no numbered tiles).
- 72 or its factors before variant-answer.

## Thumb
Hook "Crack Her Secret Number". Figure: the chain with two "?" boxes and 92 at the end. No 96, no factor list, no count.

## As built (Composition.tsx)
- Chain boxes "Pick ?" / "Leo ?" → + a → × ? → − b → end; pause cards use a compact chain next to the countdown. Intro uses blank operation boxes.
- sol1-list / traps / variant-answer / recap use `PairTile` (a × b) tiles; sol1-fit uses a row of the 12 factors (cross-outs, green survivors, picks row, 6 badge, then the three-step test); sol2 = multiplier strip 2–12 plus a table (16 | 6 in red).
- Traps: pair tiles on top, a red card per wrong choice, and the five choice chips below (C green from the start, each wrong chip turns red on its line).
- Thumb: "Crack Her Secret Number", chain with two purple "?" boxes and a glowing 92.
- Review: traps card and chips sit clear of the caption; list adds "10 × 10 = 100, already past 96"; fit row is titled "factors of 96, in order"; variant-answer adds "72 → multiplier 1".
