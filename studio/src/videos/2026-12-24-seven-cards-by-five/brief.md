# Build brief: 2026-12-24-seven-cards-by-five (NEAR)

Question `amc_practice_amc8_counting_template:c1-250` (difficulty 4). Answer **90** = choice C, index 2. Variant **42** (cards 0, 0, 3, 3, 5, 5).
Prompt (verbatim): "How many seven-digit numbers use the digits \(0, 0, 2, 2, 2, 5, 5\), each once, and are divisible by \(5\)? A number cannot start with \(0\)."
Choices A–E: 50, 60, 90, 100, 120. Nearest video: 2026-12-14-tiles-one-to-seven (topic only); nothing of its scenes is reused.

## Global rules
- Badge "AMC 8-style · Level 4". `caption_digits` on; `captions` map in narration.json. Line numbers below are 1-based per scene.
- Pause scenes: prompt card + choice chips visible, `<Countdown seconds={5}>`. Variant card has no choices.
- Trap cards red #ef4343, correct count green #21c45d; the chip of the choice being told glows. Numbers ≥ 48 px.
- Bank has no figure; nothing on screen is drawn to scale before the pause. No leftovers from another video: every scene is new (NEAR).

## Not on screen early
"ends in 0 or 5" or two lanes before the pause; 90 before sol1-five L5; 42 before variant-answer L6.

## Scenes
- intro: seven face-down cards flip to 0 0 2 2 2 5 5 (0 grey, 2 green, 5 violet), badge "÷ 5".
- question: L2 cards; L3 seven empty places; L4 place 1 "not 0"; L5 chips A–E.
- asked: L1 the two 5 cards swap in 5222005 (a valid number, but don't mark a last digit as the key), the number under them stays the same; L2 "different numbers".
- sol1-zero: seven places. L1 last place splits into two lanes "ends in 0" / "ends in 5"; L2 0 in the last place, six cards left; L3 place 1 locked for the other 0, "5" places; L4 five open places, `5 × 4 = 20`; L5 `20 ÷ 2 = 10`, the 2s fill in; L6 `5 × 10 = 50`.
- sol1-five: L1 5 in the last place; L2 both 0s skip place 1, two of places 2–6, "10"; L3 the other 5 tries 4 open places, place 1 included; L4 `10 × 4 = 40`, `50 + 40 =` empty box; L5 90, chip C check.
- sol2: two lanes; L2 `6 × 10 = 60`; L3 `6 × 10 = 60`; L4–5 `0 _ _ _ _ _ 0`, 10 red; L6–7 `0 _ _ _ _ _ 5`, `5 × 4 = 20` red; L8 `60 + 60 = 120`, `120 − 30 = 90`; L9 "when to pick it" card.
- traps: A 50 (lane "ends in 5" empty). B 60 (`50 + 10 fakes`). D 100 = `2 × 50`, second 50 struck to 40. E 120 (30 fakes kept).
- variant: six cards 0 0 3 3 5 5, "÷ 5", place 1 "not 0".
- variant-answer: L1 0 last, "4" places; L2 `4 × 3 ÷ 2 = 6`; L3 `4 × 6 = 24`; L4 5 last, zeros in two of places 2–5, "6"; L5 `6 × 3 = 18`, `24 + 18 =` empty; L6 42.
- recap: order badges "1 last digit, 2 zeros, 3 the rest"; L2 `<SignOff text="Shuffle up, deal again!" />`.

## Thumb
Chip "AMC 8 Practice". Hook "Deal the Cards". Figure: a fan of seven cards 0 0 2 2 2 5 5 with a "÷ 5" badge. No card placed in a last or first slot, no count.
