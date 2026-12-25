# Build brief: 2026-12-24-two-digits-twice-each (NEAR)

Question `amc_practice_amc8_counting_template:c1-119` (difficulty 4). Answer **243** = choice B, index 1. Variant **48** (both digits even).
Prompt (verbatim): "The number \(3553\) uses two different digits, each exactly twice. How many four-digit numbers use two different digits, each exactly twice?"
Choices A–E: 216, 243, 270, 324, 378. Nearest video: 2026-11-18-digits-112233-by-88 (topic only); nothing of its scenes is reused.

## Global rules
- Badge "AMC 8-style · Level 4". `caption_digits` on; `captions` map in narration.json. Line numbers below are 1-based per scene.
- Pause scenes: prompt card + choice chips visible, `<Countdown seconds={5}>`. Variant card has no choices.
- Trap cards red #ef4343, correct count green #21c45d; the chip of the choice being told glows. Numbers ≥ 48 px.
- Bank has no figure; nothing on screen is drawn to scale before the pause. No leftovers from another video: every scene is new (NEAR).

## Not on screen early
243 (and 216 + 27) before sol1-zero L4–5; any number with a 0, or the words "zero case", before the pause; 48 before variant-answer L4.

## Scenes
- intro: four "?" tiles; two get a green outline, two a violet one, and they swap places.
- question: L2 tiles 3 5 5 3 (3s green, 5s violet); L3 prompt card; L4 chips A–E pulse as read.
- asked: L1 tile rows 3355, 5335 with a check; L2 3335 with a cross, "3 × three, 1 × five". No example with a 0 before the pause.
- sol1-pairs: L2 two columns "no zero" / "with a zero"; L3 `9 × 8 = 72`; L4 {3,5} = {5,3}, `72 ÷ 2 = 36`.
- sol1-orders: four empty places; L2 the first 3 tries 4 places, the second 3 left, `4 × 3 = 12`; L3 `12 ÷ 2 = 6`, show all six rows 3355 3535 3553 5335 5353 5533; L4 `36 × 6 = 216` in the left column.
- sol1-zero: right column; L1 "9 choices"; L2 place 1 locked for the other digit, its twin tries places 2, 3, 4; L3 rows 5500, 5050, 5005; L4 `9 × 3 = 27`, then `216 + 27 =` with an empty box; L5 the box fills 243, chip B gets the check.
- sol2: four places. L1 place 1 green "9"; L2 the twin slides through places 2, 3, 4, "× 3"; L3–4 the two open places fill violet, `10 − 1 = 9`; L5 `9 × 3 × 9 = 243`; L6 "when to pick it" card.
- traps: A 216 (5005 missing). C 270 (six orders of 0, 0, 5, 5: 0055 0505 0550 crossed, 5005 5050 5500 kept). D 324 = `9 × 4 × 9`, the 4 struck to 3. E 378 on a bar beyond 270.
- variant: tiles 2 8 8 2, "both digits even", 0 2 4 6 8 on small cards.
- variant-answer: L1 five cards; L2 `4`, `× 3`; L3 `4 × 3 × 4 =` empty; L4 48.
- recap: place 1 highlighted, "0 not here"; L3 `<SignOff text="Go match some socks!" />`.

## Thumb
Chip "AMC 8 Practice". Hook "Pairs Only!" (no title words). Figure: four tiles 3 5 5 3, the two 3s green, the two 5s violet, joined by two arcs; beside it four "?" tiles. No count, no tile with 0.
