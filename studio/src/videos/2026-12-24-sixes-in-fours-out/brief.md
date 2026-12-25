# Build brief: 2026-12-24-sixes-in-fours-out
AMC 8-style, `amc_practice_amc8_mock_test_template:c2-486` (Level 4). Answer **11** (index 1, choice B). Variant answer **12**.
TWIN of `2026-12-14-sixes-not-four-nine` (three-digit range there, 1 to 199 here): reuse its scene layouts; every number and tile changes as below. Lines kept word for word keep their voice.

Prompt (verbatim): "How many positive whole numbers less than \(200\) are multiples of \(6\) but are not multiples of \(4\) and not multiples of \(9\)?"
Choices: 6, 11, 16, 17, 22.

## Global rules
- `narration.json` + `verify.py` are the contract; line numbers are 1-based within each scene. `caption_digits` on; two `captions` overrides.
- No locker and no "code" (parent's theme). Theme here: a party door with a guest list; numbers are guests.
- Prompt card + five neutral chips from question L1; chips stay neutral until sol1-answer L2. try1 / try2: 5 s countdown.
- Shown == said; cut lists carry "…".
- Colours: kept green #0cc281, crossed out by 4 purple #7b61ff, crossed out by 9 amber, traps red #ef4343.

## Scenes
- intro (new): a door with three signs, "× 6 welcome", "× 4 ✗", "× 9 ✗"; numbers queue as "?" tiles.
- question: prompt card; L3 highlights "6", then the two "not" rules; L4 chips.
- asked (new): L1 tile 30 passes three checks; L2 tile 24 stopped by the "× 4" sign.
- sol1-sixes (parent sol1-sixes): tiles 6, 12, 18, …, 198; `6 × 33 = 198`, counter 33.
- sol1-four (parent sol1-four): L1 6 and 4 meet at 12; L2 `12 × 16 = 192`, twelves struck purple; L3 `33 − 16 = 17`.
- sol1-nine (parent sol1-nine): L1 meet at 18; L2 tile 108, already struck; L3 `18 × even = 36 × …`, struck; L4 `18 × odd`; L5 amber tiles 18, 54, 90, 126, 162, 198 one by one (do not print 18 × 11).
- sol1-answer: L1 `17 − 6 =`; L2 **11**, chip B green, chime at the end.
- sol2-why: as the parent (same lines): `6 = 2 × 3`, `4 = 2 × 2`, `9 = 3 × 3`; tiles 1–6 with 1 and 5 kept; 6 and 30.
- sol2-blocks (parent sol2-blocks, new counts): L1 block 1–36 with 6 and 30 lit, "+ 36"; L2 five equal blocks to 180, `5 × 2 = 10`; L3 a cut sixth block: 186 lit, 210 crossed at the edge "200"; L4 `10 + 1 = 11`; L5 tip card.
- traps (red cards, matching chip lit):
  - 6: `33 − 16 − 11` (L1–L3; the five shared tiles 36, 72, 108, 144, 180 struck twice, `6 + 5 = 11`)
  - 16: counts the crossed-out twelves (L4)
  - 17: nine forgotten (L5)
  - 22: `33 − 11`, four forgotten (L6)
- variant: same door, signs "× 10 welcome", "× 4 ✗", "× 25 ✗", "less than 300".
- variant-answer: L1 tiles 10, 20, …, 290, counter 29; L2 twenties struck, `29 − 14 = 15`; L3 100 and 200 already struck; L4 50, 150, 250 struck, `15 − 3 =`; L5 **12**.
- recap: the door and the final list; L3 SignOff "Make your own guest list!".

## Not on screen early
- 12, 18, 36 or any struck tile except 24 before sol1. 11 (outside the chips) before sol1-answer L2. The count 12 for the variant before variant-answer L5.

## Thumb
Hook "Check the List". Figure: the door with signs "× 6 ✓", "× 4 ✗", "× 9 ✗" and one "?" guest. No tiles, no counts (17 and 16 are traps).
