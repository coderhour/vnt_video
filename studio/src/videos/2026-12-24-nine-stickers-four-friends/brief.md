# Build brief: 2026-12-24-nine-stickers-four-friends
Question `amc_practice_amc8_counting_template:c1-580`. Answer **56** (choice B, index 1). Variant (4 friends, 7 stickers) answer **20**.
Nearest video: `2026-12-14-candy-empty-pile` (NEAR: there a kid may get none; here everyone gets at least one).
`narration.json` and `verify.py` are the contract (reword only for TTS). `caption_digits` on. Lines are 1-based within a scene (`at()` is 0-based).
Look and components: borrow from `2026-11-29-ann-gets-most/Composition.tsx` (KidRow, Pile, QCard, ChoiceRow, Table, EqBadge, TrapCard, Win).

Prompt (verbatim): "Four friends share \(9\) identical stickers. Each friend gets at least one sticker. In how many ways can they share the stickers?"
Choices A-E: 35, 56, 70, 84, 220.

## Figure
Key visual: ONE row of 9 round star stickers, equal spacing, wide gaps, so a tall divider fits in a gap. A counting picture, no lengths and nothing to scale.
Friend colours for the four parts: green, violet, amber, blue. Friends have no names: cards "Friend 1" to "Friend 4".

## Scenes
- **intro**: loose pile of 9 stickers above four empty friend cards. No row, no split.
- **question**: card + choice row from L1. L2 highlight "Four friends", "9 identical stickers". L3 "at least one sticker". L4 pulse the choices.
- **asked**: L1 "Identical: only HOW MANY matters". L2 two cards rows "6 and 1" / "1 and 6" for two of the friends, with a not-equal sign (other two cards show "...").
- **try1**: PauseCard, countdown 5.
- **sol1-row**: L1 pile slides into a row of 9. L2 four coloured brackets over an example cut 2 | 3 | 1 | 3, arrows to the friend cards. L3 dividers
  drop in one at a time, counter "parts: 2, 3, 4". L4 a divider at the left end, red, "Friend 1: 0", pops off. L5 the 8 gaps light up, numbered 1 to 8.
  L6 two dividers in one gap, red, "empty part", then separate.
- **sol1-count**: L1 three dividers land in turn, `8 x 7 x 6 = 336`. L2 the same three gaps with the labels 1st/2nd/3rd shuffled, `3 x 2 x 1 = 6 orders`.
  L3 `336 / 6 = ?`. L4 `56`, choice B green, chime at line end.
- **sol2-list**: L1 empty list "biggest first". L2 "3 or more" (2+2+2+2 = 8, not 9). L3 "6 or less" (6+1+1+1). L4 rows 6 1 1 1 and 5 2 1 1.
  L5 rows 4 3 1 1 and 4 2 2 1. L6 rows 3 3 2 1 and 3 2 2 2, badge "6 lists".
- **sol2-orders**: L1 row 6 1 1 1 gets "4". L2 row 3 2 2 2 gets "4". L3 the pairs in the other four rows ringed. L4 on 5 2 1 1: `4 x 3 = 12`, then 12 beside
  each of the four rows. L5 `4 x 12 = 48`, `48 + 4 + 4 = 56`. L6 "When to use it" pill.
- **traps** (one card per line): L1 A 35 = 3 of 7 gaps; count the 8 gaps. L2 C 70 = 4 dividers, 5 parts. L3 D 84 = 3 of 9 stickers. L4 E 220 = zero allowed.
- **variant**: 7 stickers in a loose pile, four empty cards. **try2**: PauseCard, countdown 5.
- **variant-answer**: L1 row of 7, 6 gaps lit, 3 dividers. L2 `6 x 5 x 4 = 120`. L3 `120 / 6 = ?`. L4 `20`, chime.
- **recap**: L1 row with dividers in gaps. L2 each of the four parts pulses. L3 SignOff "See you at the next one!".

## Never on screen before
56 (except the choice row): before sol1-count L4. A row with gaps or any divider: before Solution 1. "8 gaps": before sol1-row L5. 20: before variant-answer L4.

## Thumb
Loose pile of 9 star stickers and four empty friend cards with "?". No row, no dividers. Hook: **"One for Everyone?"**. Never 56.

## As built
Stickers are pink star discs (all identical), friends green / violet / orange / blue. Differences from the plan: sol1-row L3 dividers use the example cut 2|3|1|3 with a
"parts: N" counter, and the stickers are recoloured divider by divider; L4 shows a violet divider in a gap, then the red end divider and "Friend 1: 0"; L5 "8 gaps" sits above
the row and stays into L6; L6 two red dividers in gap 2 ("empty part"), then three separate ones. sol2-list L1: "? + ? + ? + ? = 9" beside the empty list.
sol1-count: `336 / 6` sits right of the two product rows; choice row appears at L4. sol2-orders: 12-ways tags beside the four lists with a pair, equations in a right panel.
Traps: one card per choice, each held until the next choice's number is spoken (A: 8 gap numbers; C: 4 dividers, 5 coloured parts; D: 3 ringed stickers, gaps numbered; E: friend cards 4, 0, 5, 0). Recap: brackets with "at least 1".
