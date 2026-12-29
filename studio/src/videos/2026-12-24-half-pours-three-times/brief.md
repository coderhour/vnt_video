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

## Figure (as built)
Two equal tall glasses with room for 12 parts, "Glass A" (orange) and "Glass B" (light blue). **Before the pause they stay at the start** (`Fig`: 8 of 12 levels; variant 8 and 4), with three numbered straight arrows A>B, B>A, A>B that turn violet with "half" when read out.
After the pause (`Stage`) each glass is a stack of equal parts; a pour lifts the top half over the rim one part after the other, "stirred" reorders the stack so that both halves hold the same mix (`plan` throws if a stir changes the parts; `verify.py` checks the orders).

## Scenes (as built)
- intro: both glasses from frame 0, the arrows on "three", "?" in B.
- question / asked / try1: one layout: full question card on top, figure bottom left, A-E chips (3 + 2) in the middle, right slot = "half of what's in the glass right then", then juice in B / all of B, then the countdown.
- sol1-start: `2 x 2 x 2 = 8`, the cups are cut into 8; counts beside the glasses.
- sol1-pours: counts "juice / water" beside each glass instead of a table: the working ("4 - 2") when the parts move, the result when it is spoken; violet frame = the half that is poured; "Pour n: half" and an arrow in the middle.
- sol1-total: Glass B with braces "stayed" / "poured in", 2 + 3 = 5, 4 + 2 = 6, 5 + 6 = 11 parts, 5/11, chip C ticks.
- sol2: table (rows in all, pour 1-3; columns Glass A, Glass B) with "parts, juice"; the pours run again in two smaller glasses; the plan "all − Glass A = Glass B" under the table, then 5/11 and "easier to count, or to check" there.
- traps: Glass B at the end, the parts each trap counts are lit; chip, picture and heading switch on the same frame; for 5/12 the glass shows the 12 parts after pour 1, then the 11 at the end; for 1/2 five orange and six blue squares.
- variant / try2: card, "8 oz juice", "4 oz water", same arrows; no choices, no later states.
- variant-answer: as sol1-pours, 1 part = 1 oz, big 5/8 in the middle.
- recap: a stirred glass pours half (same mix in both), 8 > 4 > 2 > 1, sign-off.

## Traps in one line each
A 3/8 cup is the juice of the last pour only; B 5/12 uses B's size after pour 1; D 1/2 a guess that stirring evens things out; E 6/11 is the water's share.

## Must not be on screen early
5/11 as a result: before sol1-total L3 (choice chip only). Any cell counts or glass states after a pour: not before the pause. 5/8: not before variant-answer L5.

## Thumb
Chip "AMC 8 Practice", hook **"What's in Glass B?"**. Figure: the two glasses at the start, three numbered arrows, "?". No parts, no fractions, no choices.
