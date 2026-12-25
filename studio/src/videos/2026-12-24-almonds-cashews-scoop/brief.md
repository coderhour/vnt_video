# Build brief: 2026-12-24-almonds-cashews-scoop

App-only AMC 8-style explainer, Level 4. Question `amc_practice_amc8_mixed_template:c1-138`. Answer **160** (index 2, C).
Variant: **225 (900 g, peanuts : raisins = 2 : 1, only raisins put back)**. Written new (NEAR). Sibling `2026-12-24-red-white-bucket` has the same key idea with an unknown total; keep figures and colours different, and publish apart. No bank figure. `narration.json` and `verify.py` are the contract.

Prompt (verbatim): "A bag holds \(800\) grams of nuts, with almonds and cashews in the ratio \(5:3\) by weight. Kai scoops out some of the mixed nuts and puts back the same weight of cashews only. Now the bag has equal weights of almonds and cashews. How many grams did Kai scoop out?"
Choices in order: A \(100\), B \(120\), C \(160\), D \(200\), E \(320\).

## Rules for every scene
- Question card + A-E chips on screen by the end of `question`; chips stay for asked and try1. Question card uses the bank prompt.
- Shown == said: a number appears with the line that says it. Numbers >= 48 px, KaTeX >= 56 px, `\dfrac` only.
- Error red `#ef4343` for traps, success `#21c45d` for answers, primary `#0cc281`, secondary `#7b61ff`.
- Line numbers (L1, L2...) are 1-based within a scene. Pause scenes: `<Countdown seconds={5}>`, question still visible.
- Reveal lines get the one strong motion beat; chime at the END of the line.

## Figure
A cloth bag of mixed nuts (almonds brown teardrops, cashews cream crescents, outlined) and a metal scoop. **Before the pause the nuts are decoration only: no part boxes in grams, no labelled lengths, and the scoop is not drawn to scale.**
After the pause: a weight bar for the bag, 800 g = 1200 px (1.5 px per gram), almonds left, cashews right.

## Scenes
- intro (1): bag and scoop from frame 0, out and in arrows, "?" on the scoop. No numbers.
- question (6): L2 "800 g", "almonds : cashews = 5 : 3". L3 "out: ? g mix", "in: ? g cashews". L4 "almonds = cashews". L5 "scoop = ? g". L6 chips.
- asked (2): L1 "800 g -> 800 g". L2 the scoop with "5 : 3".
- try1: countdown.
- sol1-lost (5): L1 almonds highlighted. L2 `5 + 3 = 8`, `800 / 8 = 100`. L3 bar "500 | 300". L4 end bar, almonds `800 / 2 = 400`. L5 `500 - 400 = 100`.
- sol1-scoop (4): the scoop as 8 equal boxes. L1 5 almond + 3 cashew boxes. L2 "5 parts = 100 g", "1 part = 20 g". L3 `8 x 20 = ?`. L4 big "160 g", chip C ticks.
- sol1-check (2): L1 "-100 almonds, -60 cashews". L2 `300 - 60 + 160 = 400`, equal bars, tick.
- sol2 (6): L1 rows of 5 and 3 boxes, tag "after the scoop". L2 bracket over 2 extra almond boxes, 2 new cashew boxes drop in. L3 `5 + 3 + 2 = 10`. L4 `800 / 10 = 80`, `2 x 80 = 160`. L5 "80 g" beside "100 g" from solution 1. L6 note.
- traps (5): chips turn red in turn. L1 A 100 = almonds only. L2 D 200: scoop half and half crossed, `\dfrac58`. L3-L4 E 320: gap `500 - 300 = 200`; almonds go down and cashews go up to 400. L5 B 120: "75 g almonds out", "425 left", not 400.
- variant (3) / try2: bag "900 g", "peanuts : raisins = 2 : 1", "in: raisins only", "peanuts = raisins", "scoop = ? g". No choices.
- variant-answer (5): L1 `\dfrac23 \times 900 = 600`. L2 `900 / 2 = 450`, `600 - 450 = 150`. L3 "2 parts = 150 g", "1 part = 75 g". L4 `3 x 75 = ?`. L5 big "225 g".
- recap (3): L1 scoop with 5 + 3 boxes. L2 "lost weight ÷ share of the scoop". L3 `<SignOff start={at('recap', 2, 0.1)} text="Happy snacking!" />`.

## Traps in one line each
A 100 is the almonds lost; B 120 leaves 425 g of almonds; D 200 treats the scoop as half almonds; E 320 makes almonds lose the whole 200 g gap.

## Must not be on screen early
160 as a result: before sol1-scoop L4 (choice chip only). 500, 300, 400, 100 g: not before the pause (100 only as a chip). 150, 75, 225: not before variant-answer.

## Thumb
Chip "AMC 8 Practice", hook **"How Many Grams?"**. Figure: bag of nuts and the scoop with "?", "800 g". No part boxes, no choices.
