# 2026-12-24-ivy-leads-race-to-three (amc_practice_amc8_counting_template:c1-913)
**Answer:** 11/16, choice D (index 3). **Variant** (first to 4, Ivy leads 2 to 0): 13/16.
**Parent:** none (NEAR). Coins: borrow the coin component of `2026-11-18-coin-no-two-heads` (`coin.tsx`). Badge "AMC 8-style · Level 4".

**Prompt (verbatim):** Ivy and Jon play a game. Each round a fair coin is flipped: heads gives Ivy a point, tails gives Jon a point. The first to reach \(3\) points wins. Ivy leads \(1\) to \(0\). What is the probability that Ivy wins?
**Choices:** A \(\frac{1}{2}\), B \(\frac{5}{8}\), C \(\frac{2}{3}\), D \(\frac{11}{16}\), E \(\frac{3}{4}\)

Look: scoreboard with two tracks of 3 circles. Ivy = violet, Jon = orange; H coins violet rim, T coins orange rim. Lines are 0-based per scene.

## Scenes
- intro:0 scoreboard, Ivy 1 of 3 filled, Jon 0 of 3, a coin spinning between them.
- question:0 coin and names; :1 H arrow to Ivy, T arrow to Jon, "first to 3"; :2 "Ivy 1, Jon 0", question marked, choice row; :3 name line.
- asked:0 the two tracks big, Ivy's goal circle ringed. try1:0 pause card, countdown 5, prompt + choices.
- sol1-need:0 empty circles pulse: "Ivy: 2 more H", "Jon: 3 more T"; :1 "no winner yet: at most 1 H, 2 T"; :2 "at most 3 flips open", then "flip 4 settles it".
- sol1-four:0 four coin slots, the game over after H H, the last two slots drawn dashed; :1 dashed coins fill in (HHTH), winner stays Ivy; :2 2 × 2 × 2 × 2 = 16;
  :3 "2+ H → Ivy wins"; :4 "0 or 1 H → at least 3 T → Jon wins".
- sol1-count:1 six rows HHTT, HTHT, HTTH, THHT, THTH, TTHH one by one in the spoken order, "6"; :2 THHH, HTHH, HHTH, HHHT "4", then HHHH "1";
  :3 "6 + 4 + 1" with NO sum; :4 "11"; :5 "?/16"; :6 REVEAL 11/16, D green, chime.
- sol2 (table: endings / chance):0 "stop at Ivy's 2nd head"; :1 HH 1/4; :2 HTH, THH 1/8 each; :3 HTTH, THTH, TTHH 1/16 each;
  :4 4/16 + 4/16 + 3/16 = 11/16, check; :5 when-to-use chip.
- traps: cards in spoken order A (0–1), B (2), C (3–4), E (5–6). E shows a 2 to 1 scoreboard, then the real 1 to 0 one.
- variant:0 tracks of 4 circles, Ivy 2, Jon 0; :1 question. try2:0 pause.
- variant-answer:0 "Ivy 2 more H, Jon 4 T"; :1 "open: at most 1 H, 3 T → 5 flips"; :2 2^5 = 32, "count the losses"; :3 TTTTT 1, five rows with one H 5, "6";
  :4 32 − 6 = 26, 26/32; :5 REVEAL 13/16.
- recap:0 the three steps as chips; :1 sign-off.

## Traps
- A 1/2: ignores the lead (0 to 0 race). Bank note.
- B 5/8: 10/16, HHHH left out. Bank note.
- C 2/3: no natural slip; impossible, since 16 equal lists can't give thirds.
- E 3/4: the chance from 2 to 1, where only TT loses.

## Not on screen early
"4 flips" and 16 before sol1-need:2 / sol1-four:2; 11 before sol1-count:4; 11/16 only as a choice before :6; variant 5 flips before variant-answer:1; 13/16 before :5.

## Thumb
Hook "Who Gets 3?"; the scoreboard with Ivy 1, Jon 0 and one spinning coin. No fractions, no list of flips. Chip "AMC 8 Practice".

## As built
- Voice: the narration text spells Jon as "John" (same sound; the transcriber always writes "John", so the check failed 7 lines). `captions` overrides show "Jon"; keep both in step.
- No code from another video: own coin (H gold / violet rim, T silver / orange rim, smallest 84 px so letters stay >= 48 px) and `Race` (circles numbered 1-3, goal ringed amber).
- question / asked / try1: card, choices and tracks together; no arrows, but "H = 1 point for Ivy", "T = 1 point for Jon".
- `Need` first shows "Ivy wins with H H" and "Jon wins with T T T (T)", until "nobody / no winner".
- sol1-need and variant-answer:0-1 share `Need`: the coins H T T (H T T T) also fill the tracks, so both players "still need 1 more" before the deciding flip.
- sol1-four:3-4 two panels (2 or more heads / 0 heads or 1 head). sol1-count: three columns; the reveal is a big 11/16 with a "D" chip (no choice row).
- traps: the choice row stays up, the current chip is red and struck when the idea fails. C: 16 tiles split 5 + 5 + 5 with 1 extra.
- variant card repeats what heads and tails do. Sign-off starts at "and I'll see you", so step 3 stays up long enough.
