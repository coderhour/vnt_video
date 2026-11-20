# Builder brief: 2026-11-19-sum-inverse-squares

Question `amc_practice_amc8_arithmetic_template:c1-739` (no bank figure). Answer **C, 1.65** (true total 1.63498…).
`narration.json` (50 lines) and `verify.py` are the contract: don't change any maths or meaning. `caption_digits: true`.
Hook pattern: guess-first (asks for a gut guess, no size claim).

**Speech rule for this video:** no decimal is ever spoken. Voice says "one and sixty-five hundredths", "a bit more than one
and a third"; the SCREEN shows decimals (1.65, 1.36). Captions may show digits/decimals (caption_digits). If TTS mishears
"hundredths", reword around it (e.g. "sixty-five hundredths" → keep the noun) and list it.

No Σ anywhere. Write the sum as `\dfrac{1}{1^2} + \dfrac{1}{2^2} + \dfrac{1}{3^2} + \cdots + \dfrac{1}{100^2}`.

## Visual language
- **Pieces** = the terms, drawn as vertical bars (teal `#0cc281`) labelled with their fraction.
- **Domino** = a fraction difference card, two halves joined like a domino: left half `+\dfrac12`, right half `-\dfrac13`.
  Ceiling dominoes violet `#7b61ff`, floor dominoes blue-grey, odd dominoes (Sol 2) orange.
- **Number line** from 1 to 2.1 (after the pause only), ticks at 1, 1.25, 1.5, 1.65, 1.75, 2. Floor = blue-grey bracket, ceiling = violet bracket.
- Math ≥ 48 px; `\dfrac` everywhere.

## Off-scale rule (before the pause)
Before `try1` ends, NEVER stack the bars, never show a running total, never show a number line. Show at most the first 4 bars
(1, ¼, 1/9, 1/16) side by side, then "⋯", then a tiny bar `1/100²`. verify.py checks that stacking those visible bars gives 1.42,
nearest choice B (not C). Bar heights may be to scale (1 : 0.25 : 0.111 : 0.0625); the tiny last bar is a 4 px sliver.

## Scenes

**intro** (chapter "The question"), figure on screen from frame 0
- L1: the bar row (4 bars + ⋯ + sliver), labels `1`, `\dfrac14`, `\dfrac19`, `\dfrac1{16}`, `⋯`, `\dfrac1{100^2}`; bars pop in left→right
  on "One, a quarter, a ninth…"; a big `?` with "total" above the row on "your gut's guess". Shown: 1, ¼, 1/9, 100 (as the last label).

**question**
- L1 full question card top: "Which is closest to" + the sum (above). Bar row shrinks into a strip under it. Shown: 1², 2², 100².
- L2 Mark-sweep "closest".
- L3–L4 choice chips (Choices): **A 1, B 1.25, C 1.65, D 2, E 5.19**, each lights as read. Shown: those five.
- L5 name line; nothing new.

**asked**
- L1 under bars 2 and 3: `\dfrac1{2^2} = \dfrac14`, `\dfrac1{3^2} = \dfrac19`; arrow "shrinks fast". Shown: 2², ¼ (=1/4), 3², 1/9.
- L2 goal pill "nearest choice, not the exact total". No numbers.

**try1** pause card `<Countdown seconds={5}>`, question + choices visible.

**sol1-start** (chapter "Solution 1: domino squeeze")
- L1 two empty brackets "floor" / "ceiling" appear left and right of a `?`.
- L2 NOW the number line appears; a dot hops 1 → 1.25 → 1.36, chips `1`, `1.25`, `1.36` (the hops get shorter). Do NOT continue
  past 1.36 (the next totals approach the answer). Shown: 1, 1.25, 1.36.

**sol1-ceiling**
- L1 domino `\dfrac{1}{2\times3} = \dfrac12 - \dfrac13`, row under it `\dfrac36 - \dfrac26 = \dfrac16`. Shown: 2, 3, ½, ⅓, 3/6, 2/6, 1/6.
- L2 bar `\dfrac1{3^2} = \dfrac19` slides under the 1/6 domino (domino drawn as a taller lid); `\dfrac19 < \dfrac16`. Shown: 3², 1/9, 1/6.
- L3 `\dfrac1{4^2} < \dfrac13 - \dfrac14 = \dfrac1{12}`. Shown: 4², ⅓, ¼, 1/12.
- L4 the domino chain (one row, small dominoes, may scroll/compress):
  `\left(\tfrac12 - \tfrac13\right) + \left(\tfrac13 - \tfrac14\right) + \left(\tfrac14 - \tfrac15\right) + \cdots + \left(\tfrac1{99} - \tfrac1{100}\right)`
  (use `\dfrac` if it fits; split into two rows if wider than x≈1880). Under the chain, faint labels "covers 1/3², 1/4², 1/5², …, 1/100²".
  Shown: ½, ⅓, ¼, 1/99, 1/100.
- L5 the matching −⅓/+⅓ pair (then −¼/+¼, …) cancel: strike-and-fade, quick tick each. Shown: ⅓.
- L6 what's left: `\dfrac12 - \dfrac1{100}`; row `\dfrac1{3^2} + \cdots + \dfrac1{100^2} < \dfrac12 - \dfrac1{100} < \dfrac12`. Shown: ½, 100.
- L7 row `1 + \dfrac14 = 1.25`, then `\text{total} < 1.25 + 0.5 = 1.75`; violet ceiling bracket drops onto 1.75 on the number line.
  Shown: 1.25 (one and a quarter), 1.75.

**sol1-floor**
- L1 floor domino `\dfrac1{3\times4} = \dfrac13 - \dfrac14 = \dfrac1{12}`. Shown: 3, 4, ⅓, ¼, 1/12.
- L2 `\dfrac19 > \dfrac1{12}` (domino drawn as a shorter block under the 1/9 bar). Shown: 1/9, 1/12.
- L3 chain `\left(\tfrac13 - \tfrac14\right) + \cdots + \left(\tfrac1{100} - \tfrac1{101}\right)`, inner pairs cancel fast, left:
  `\dfrac13 - \dfrac1{101}`. Shown: 3, 100, ⅓, 1/101.
- L4 crumb: `\dfrac13 - \dfrac1{101} \approx 0.32 > 0.25`, then `\text{total} > 1.25 + 0.25 = 1.5`; blue-grey floor bracket lands
  on 1.5. Shown: ⅓, 1/101 (crumb), 0.25 (a quarter), 1.5.

**sol1-answer**
- L1 shaded window 1.5–1.75 on the number line; row `1.5 < \text{total} < 1.75`. Shown: 1.5, 1.75.
- L2 the five choices sit on the line as dots; a bracket from 1.5 to **1.65** labelled `0.15` (only this label: the voice says
  only fifteen hundredths). Shown: 0.15, 1.65.
- L3 gaps `1.5 − 1.25 = 0.25` and `2 − 1.75 = 0.25` (red, "a quarter away"), then the reveal: **C 1.65** chip in success green,
  chime at END of the line. Shown: 1.25, 2, 0.25.

**sol2** (chapter "Solution 2: odd dominoes")
- L1 rows `3 \times 5 = 15`, `4^2 = 16` (with "−1" link). Shown: 3, 5, 15, 4², 16.
- L2 `5 \times 7 = 35`, `6^2 = 36`; `7 \times 9 = 63`, `8^2 = 64`. Shown: all of these.
- L3 rule card (orange): "odd neighbors of an even number multiply to one less than its square" with the three examples ticked.
- L4 `\dfrac14 = \dfrac4{16} < \dfrac4{15} = \dfrac23 - \dfrac25`. Shown: ¼, 4/16, 4/15, ⅔, ⅖.
- L5 `\dfrac19 = \dfrac4{36} < \dfrac4{35} = \dfrac25 - \dfrac27`. Shown: 1/9, 4/36, 4/35, ⅖, 2/7.
- L6 `\dfrac1{100^2} = \dfrac4{200^2} < \dfrac4{199\times201} = \dfrac2{199} - \dfrac2{201}`. Shown: 100², 200, 199, 201.
- L7 orange chain `\left(\tfrac23 - \tfrac25\right) + \left(\tfrac25 - \tfrac27\right) + \cdots + \left(\tfrac2{199} - \tfrac2{201}\right)`, cancel,
  left `\dfrac23 - \dfrac2{201}`. Shown: ⅔, 2/201.
- L8 `\text{total} < 1 + \dfrac23 = 1\tfrac23 \approx 1.67`; a second (orange) ceiling bracket drops from 1.75 to 1.67 on the line.
  Shown: 1, ⅔, 1⅔ (1.67).
- L9 window 1.5–1.67 shaded, width label `\dfrac16`, C 1.65 inside it. Shown: 1.5, 1/6.
- L10 chip "pick it when: choices crowd close together". No numbers.

**traps** (chapter "Common traps") — one red-bordered card per wrong choice, letter + value big.
- L1 **A 1**: the bar row with only the first bar lit, "+ 99 more pieces". Shown: 1, 99.
- L2 **B 1.25**: first two bars lit, `1 + \dfrac14 = 1.25`, "+ 98 more". Shown: 1.25, 98.
- L3 **D 2**: a violet domino `1 - \dfrac12 = \dfrac12` placed over the ¼ bar. Shown: 1, ½ (and ¼ on the bar).
- L4 `\left(1 - \tfrac12\right) + \left(\tfrac12 - \tfrac13\right) + \cdots + \left(\tfrac1{99} - \tfrac1{100}\right) = 1 - \dfrac1{100}`,
  then `1 + 0.99 = 1.99 \approx 2`. Shown: 1, 100, 1.99, 2.
- L5 stamp "ceiling, not the total"; domino ½ next to the ¼ bar with "×2". Shown: ½, ¼, 2 (as "×2").
  (Do NOT strike the L4 row: it's a true ceiling; just label it "ceiling".)
- L6 **E 5.19**: `1 + \dfrac12 + \dfrac13 + \cdots + \dfrac1{100} \approx 5.19` with the missing squares shown as red ghost "²". Shown: 5.19, ½, ⅓, 100.

**variant** (chapter "Your turn: a variant")
- L1 card: "Which is closest to" `\dfrac1{2^2} + \dfrac1{3^2} + \cdots + \dfrac1{50^2}`. Shown: 2², 50².
- L2 choices **A 0.25, B 0.36, C 0.63, D 1, E 3.50**. Shown: those five.
  No number line, no bars, no window before the pause.

**try2** pause card `<Countdown seconds={5}>`, variant card visible.

**variant-answer** (no chapter)
- L1 `\dfrac14` set aside; ceiling chain `\left(\tfrac12 - \tfrac13\right) + \cdots + \left(\tfrac1{49} - \tfrac1{50}\right) = \dfrac12 - \dfrac1{50}`,
  `\text{total} < \dfrac14 + \dfrac12 = \dfrac34`. Shown: ¼, 3, ½, 1/50, ¾.
- L2 floor chain `= \dfrac13 - \dfrac1{51} > \dfrac14`, `\text{total} > \dfrac14 + \dfrac14 = \dfrac12`. Shown: ⅓, 1/51, ¼, ½.
- L3 number line 0–1.1 with window 0.5–0.75 shaded, choices as dots; **C 0.63** green, chime at END. Shown: 0.5, 0.75, 0.63.
  (Check: every x in (0.5, 0.75) is within 0.13 of 0.63, ≥ 0.14 from 0.36, ≥ 0.25 from 1.)

**recap** (chapter "Recap")
- L1 rule card: a bar squeezed between a short floor domino and a tall ceiling domino, chain icon; text "squeeze each piece
  between dominoes that cancel in a chain".
- L2 second card: "keep the biggest pieces exact" (first bars solid, the rest under dominoes).
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Happy squeezing!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame, 1280×720)
- Chip "AMC 8 Practice". Hook at 96 px: **"Gut-Guess the Total"**
- Figure: the bar row big (bars 1, ¼, 1/9, 1/16, ⋯, 1/100² with fraction labels), a large violet `= ?` at the right.
  Never 1.65, no choices, no number line, no stacking, no captions.

## meta.json (step 7)
- **title**: `Add 100 Shrinking Fractions: Gut Guess? | AMC 8 Arithmetic` (58 chars)
- **description** (then the chapter lines from `tts.py` after a blank line):
  ```
  1 + 1/4 + 1/9 + 1/16 + … all the way to 1/100². Which choice is the total closest to?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on estimating a sum of fractions (one over each square up to 100), solved by trapping the sum between a floor and a ceiling with fractions that cancel in a chain. (Level 5 of 5)
  Vantee builds two "domino" squeezes, one loose and one sharp, and explains every wrong choice.
  Then try the variant: a shorter sum with new choices.
  ```
- **pinned_comment**: `Which is closest to 1/1² + 1/2² + 1/3² + … + 1/100²? A) 1  B) 1.25  C) 1.65  D) 2  E) 5.19. Comment your answer before you watch the solution!`
- `created`: 2026-11-19, `question_id`: `amc_practice_amc8_arithmetic_template:c1-739`, `posts`: [].

TTS notes: watch "one over one hundred one", "two over two hundred one", "one hundred ninety-nine", "sixty-five hundredths",
"fifteen hundredths", "ninety-nine hundredths" and "four thirty-fifths" in `--check`.
