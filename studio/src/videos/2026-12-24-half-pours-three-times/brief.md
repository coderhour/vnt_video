# Build brief: 2026-12-24-half-pours-three-times

App-only AMC 8-style explainer, Level 4. Question `amc_practice_amc8_mixed_template:c1-156`. Answer **5/11** (index 2, C).
Variant: **5/8 (A 8 oz juice, B 4 oz water, same three half pours)**. Written new (NEAR). Nearest `2026-10-31-juice-jugs` pours fixed litres, only twice. No bank figure. `narration.json` and `verify.py` are the contract.

Prompt (verbatim): "Glass A has \(1\) cup of juice and Glass B has \(1\) cup of water. Half of Glass A is poured into Glass B and stirred. Then half of Glass B is poured into Glass A and stirred. Then half of Glass A is poured into Glass B again. What fraction of the drink in Glass B is juice?"
Choices in order: A \(\frac{3}{8}\), B \(\frac{5}{12}\), C \(\frac{5}{11}\), D \(\frac{1}{2}\), E \(\frac{6}{11}\).

## Rules for every scene
- Question card + A-E chips on screen by the end of `question`; chips stay for asked and try1. Question card uses the bank prompt.
- Shown == said: a number appears with the line that says it. Numbers >= 48 px, KaTeX >= 56 px, `\dfrac` only.
- Error red `#ef4343` for traps, success `#21c45d` for answers, primary `#0cc281`, secondary `#7b61ff`.
- Line numbers (L1, L2...) are 1-based within a scene. Pause scenes: `<Countdown seconds={5}>`, question still visible.
- Reveal lines get the one strong motion beat; chime at the END of the line.

## Figure
Two equal tall glasses, "Glass A" (orange) and "Glass B" (light blue). **Before the pause they stay at the start: 1 cup each, never drawn after a pour**, only numbered arrows A>B, B>A, A>B with "half". So nothing can be measured.
After the pause each glass is a stack of equal cells (1 cell = 1/8 cup, so 8 cells fill the "1 cup" line and the glass has room for 12). Juice cells orange, water cells blue. Cells move one group at a time; "stirred" mixes their order.

## Scenes
- intro (1): both glasses from frame 0, three curved arrows, "?" over B. No numbers beyond the arrows.
- question (7): L2 "1 cup juice", "1 cup water". L3-L5 arrows 1, 2, 3 with "half". L6 underline the ask, "?" on B. L7 chips.
- asked (2): L1 "half of what's there now". L2 `\dfrac{\text{juice in B}}{\text{all of B}} = ?`.
- try1: countdown.
- sol1-start (2): L1 `2 x 2 x 2 = 8`, each cup cut in 8. L2 A: 8 juice; B: 8 water.
- sol1-pours (5): table, columns A (juice, water) and B (juice, water). L1 A 4, 0; B 4, 8. L2 B splits into two equal halves, each 2 juice + 4 water. L3 one half moves; B 2, 4. L4 A 6, 4. L5 A splits, 3 juice + 2 water move.
- sol1-total (3): L1 `2 + 3 = 5` juice, `4 + 2 = 6` water. L2 `5 + 6 = 11`. L3 big `\dfrac{5}{11}`. Chip C ticks.
- sol2 (7): two-row table "all parts / juice". L1 total 16 / 8. L2 A 4 / 4, B 12 / 4. L3 6 / 2 moves, A 10 / 6. L4 A 5 / 3. L5 B `16 - 5 = 11`, `8 - 3 = 5`. L6 `\dfrac{5}{11}`. L7 note.
- traps (6): chips turn red in turn. L1 E `\dfrac{6}{11}` = water cells. L2-L3 A `\dfrac38`: the 3 arriving cells, then the 2 already there. L4-L5 B `\dfrac{5}{12}`: 12 crossed, 11. L6 D `\dfrac12`: 5 and 6 side by side.
- variant (3) / try2: Glass A "8 oz juice", Glass B "4 oz water", same three arrows. No choices, no later states.
- variant-answer (5): cells of 1 oz. L1 A 4, 0; B 4, 4. L2 half of B moves; B 2, 2. L3 A 6, 2. L4 A 3, 1; B 5, 3. L5 big `\dfrac58`.
- recap (3): L1 a glass split into two equal mixed halves. L2 the cup cut in 8. L3 `<SignOff start={at('recap', 2, 0.1)} text="See you at the next puzzle!" />`.

## Traps in one line each
A 3/8 cup is the juice of the last pour only; B 5/12 uses B's size after pour 1; D 1/2 a guess that stirring evens things out; E 6/11 is the water's share.

## Must not be on screen early
5/11 as a result: before sol1-total L3 (choice chip only). Any cell counts or glass states after a pour: not before the pause. 5/8: not before variant-answer L5.

## Thumb
Chip "AMC 8 Practice", hook **"What's in Glass B?"**. Figure: the two glasses at the start (one orange, one blue), three curved arrows, "?". No cells, no fractions, no choices.
