# Build brief: 2026-12-24-four-five-six-to-600
AMC 8-style, `amc_practice_amc8_counting_template:c1-046` (Level 4). Answer **280** (index 1, choice B). Variant answer **96**.
TWIN of `2026-10-30-multiples-of-4-6-9` (4, 6, 9 up to 1000 there): reuse its Venn scenes with the numbers below. Solution 2 is new. Lines kept word for word keep their voice.

Prompt (verbatim): "How many whole numbers from \(1\) to \(600\) are multiples of at least one of \(4\), \(5\) and \(6\)?"
Choices: 270, 280, 300, 310, 370.

## Global rules
- `narration.json` + `verify.py` are the contract; line numbers are 1-based within each scene. `caption_digits` on; several `captions` overrides.
- Three EQUAL circles, never sized by count: 4 green #0cc281, 5 amber, 6 purple #7b61ff. Unlike the parent, no slice is empty: do not reuse its "aha" scene.
- Prompt card + five neutral chips from question L1; chips neutral until addback L5. try1 / try2: 5 s countdown. Shown == said.

## Scenes
- intro: three circles "× 4", "× 5", "× 6" and "1 … 600"; a "most?" bubble. No counts, no bar or meter.
- question: L2 range, L3 the three rules, L4 chips.
- asked (parent asked): L1 three rule tags; L2 tile 12 with ticks on 4 and 6, counted once.
- singles (parent singles): L2 `600 ÷ 4 = 150`, `600 ÷ 5 = 120`, `600 ÷ 6 = 100`; L3 `150 + 120 + 100 = 370`.
- pairs (parent pairs): L1–L2 rows 4, 8, 12 and 6, 12; L3 lens 4&6 `600 ÷ 12 = 50`; L4 `4 × 5 = 20`; L5 30; L6 `600 ÷ 20 = 30`, `600 ÷ 30 = 20` (label each count with its pair: 30 and 20 swap roles).
- subtract: L1 `50 + 30 + 20 = 100`; L2 `370 − 100 = 270`, "done?".
- addback (parent addback): L1 tile 60 in the centre; L2 +3 then −3, "0 times"; L3 `600 ÷ 60 = 10`; L4 `270 + 10 =`; L5 **280**, chip B green, chime at the end.
- blocks (new): a 6 × 10 grid of 1–60. L1 "+ 60" arrow to the next grid; L2 label "1 to 60"; L3 multiples of 4 (15) and 6 (10) light, 5 on both lists, 20 lit; L4 new fives 5, 10, 15, 25, 35, 45, 50, 55 light amber one by one; L5 20, 30, 40, 60 blink (already lit); L6 `20 + 8 = 28`, `28 × 10 = 280`; L7 tip card.
- traps (red cards, matching chip lit):
  - 370: overlaps never taken away (L1)
  - 270: sixties never added back (L2)
  - 300: overlap of 5 and 6 never taken away, `370 − 50 − 30 + 10` (L3)
  - 310: overlap of 4 and 5 never taken away, `370 − 50 − 20 + 10` (L4)
- variant: three circles 3, 4, 10, range 1 to 180.
- variant-answer: L1 60, 45, 18, `= 123`; L2 lenses 12 → 15, 20 → 9, 30 → 6, `15 + 9 + 6 = 30`; L3 `− 30`, centre 60 → 3; L4 `123 − 30 + 3 =`; L5 **96**.
- recap: the Venn with + / − / + marks; L3 SignOff "Happy counting!".

## Not on screen early
- Any overlap count, 12 as a lens label, or the grid before the solutions. 280 and "less than half" before addback L5. 96 before variant-answer L5.

## Thumb
Hook "One Is Enough". Figure: three equal circles "× 4", "× 5", "× 6" with a "?" in the middle. No counts (370 and 270 are traps).
