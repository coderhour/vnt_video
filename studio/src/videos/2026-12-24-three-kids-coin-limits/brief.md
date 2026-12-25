# Build brief: 2026-12-24-three-kids-coin-limits
Question `amc_practice_amc8_counting_template:c1-603`. Answer **19 (choice B, index 1)**. Variant (11 coins, 1 to 5 each) answer **15**.
Relation: TWIN of parent `2026-11-16-candies-one-to-five` (4 kids, 12 candies, 1 to 5 each). Reuse its scenes with the changes below.

Prompt: "Three kids share 12 identical coins. Each kid gets at least 2 and at most 6 coins. In how many ways can the coins be shared?"
Choices: A 10, B 19, C 22, D 28, E 91.

## Global rules
- `narration.json` + `verify.py` are the contract. Line numbers below are 1-based within a scene (`at()` is 0-indexed).
- `caption_digits` on; sequences with a counted "one" have a `captions` override, keep them. Numbers >= 48 px, KaTeX rows >= 56 px.
- Shown == said: a number appears when its line says it. Sums and products on a "..." line appear WITHOUT the result; the result lands on the next line with the chime at line end.
- Full prompt card + A-E choice row on screen from question L1; both stay (small) through `asked` and `try1`.
- try1 / try2: `<Countdown seconds={5}>`, question card still visible. Sign-off card: `<SignOff start={at(scene, last, 0.1)} />`.
- No bank figure; nothing is a ruler, so there is no off-scale concern. Kids are labelled 1, 2, 3 (never letters: A-E are choices).

## Changes everywhere against the parent
THREE kids (centres x = 480, 960, 1440), coins (gold discs) instead of candies, TWO dividers instead of three, limit line at 6 coins (= 4 extras),
the locked minimum is TWO coins per kid. None of the parent's numbers (85, 165, 80, 20, 44) may stay.

## Must not be on screen
- Before sol1-list: any full share, dividers, "extras", 28 or 9 as counts. 19 and the check on B: not before sol1-orders L5.
- Variant 15: not before variant-answer L6.

## Scenes
- intro (parent `intro`): 12 coins in a heap over three kids; on "Too few" a pile of 1 with a red cross, on "Too many" a pile over the limit line with a cross.
- question (parent `question`): new card + choices; L3 highlight 2 and 6.
- asked (parent `asked`): L1 swap two coins, "same"; L2 6 and 2 vs 2 and 6, third kid "?", a "not equal" sign.
- sol1-list (parent `sol1-list`): L2 column "starts with 6": 12 - 6 = 6 left, tag "at least 2 each", chips 6 4 2 and 6 3 3; L3 column "starts with 5": 12 - 5 = 7, chips 5 5 2 and 5 4 3;
  L4 chip 4 4 4, then 3 + 3 + 3 = 9 crossed out.
- sol1-orders (parent `sol1-orders`): badges L1 6 4 2 gets 3 x 2 x 1 = 6; L2 6 3 3 gets 3; L3 5 5 2 gets 3, 5 4 3 gets 6; L4 4 4 4 gets 1, then
  6 + 3 + 3 + 6 + 1 (no result); L5 = 19, choice B green.
- sol2-dividers (parent `sol2-dividers`): L1 two locked coins each, 12 - 6 = 6 extras; L2 2 + 4 = 6; L3 6 coins + 2 dividers; L4 example 3 | 1 | 2, then 4 | | 2 (an empty pile = no extras);
  L5 6 + 2 = 8 spots, two highlighted; L6 8 x 7 / 2 = 28, tag "no limit yet".
- sol2-remove (parent `sol2-remove`): L1 kid 1 over the line, "5+ extras = 7+ coins"; L2 6 - 5 = 1 left, it steps through the three kids, 3; L3 3 x 3 = 9;
  L4 5 + 5 = 10 > 6, cross; L5 28 - 9 = 19; L6 the parent's list vs dividers cards.
- traps (parent `traps`): L1 D 28 with kid 1 at 2 + 6 = 8; L2 E 91 with 12, 0, 0; L3 C 28 - 2 x 3 = 22; L4 A 10 with "at least 3"; L5 habit card "at most 6" to "at most 4 more".
- variant (parent `variant`): 11 coins, at least 1, at most 5, no choices.
- variant-answer: L1 11 - 3 = 8 extras, at most 4 more; L2 8 + 2 = 10 spots, 10 x 9 / 2 = 45; L3 8 - 5 = 3 left, 3 + 2 = 5 spots; L4 5 x 4 / 2 = 10, 3 x 10 = 30;
  L5 5 + 5 = 10 > 8, then 45 - 30; L6 = 15.
- recap (parent `recap`): same three steps. L4 sign-off "Spend them wisely!".

## Traps
A 10 = at least 3 each. C 22 = bad ways removed for two kids only. D 28 = no upper limit. E 91 = neither limit.

## Thumb
Hook: "Not Too Many!" Figure: 12 coins in a heap over three kids with the dashed limit line. No piles that show a full share, no dividers, no answer.
