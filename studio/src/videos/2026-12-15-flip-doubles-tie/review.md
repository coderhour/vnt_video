# Review: 2026-12-15-flip-doubles-tie (Opus reviewer)

Verdict: **FIXES 2 MUST + 4 NICE**. The math is right: re-solved blind, answer 140 (D) and variant 40. `verify.py` passes.
Every trap story is true as spoken (252 − 140 = 112 kept with matching ends; HTTTTTHHHH has 3 HH and 4 TT).
There is no answer leak: 140 first shows on sol1-count L6, 40 on variant-answer L4, and the try2 card has no choices.
Intro is 5.6 s, the card and choices are up by 8 s and the duration is 5:08. All chapters match the timeline and each is ≥ 10 s.
Title is 50 chars, meta.json is valid, and pinned_comment is present. Thumb "Tie Game?" reads at phone size, shows no answer
and shares no word with the title. The hook "Believe it or not" and the name Nell are unique in hooks.txt.
Mid frames I checked: the sol1-ends walker flips at each bolt and reads fine. The sol2 hands are covered in item 5.
The variant-answer end still is covered in item 4.

1. **MUST** (sol1-count L3–L4, `Count`): the `H … T` and `T … H` chips at `y={770}` run into the 2-line caption box. Their bottom
   border is hidden at about y 850, over the 860 line. Fix: move both `EqSplit` rows (`\binom{8}{4} = 70` and the violet `70`)
   from `y={600}` to `y={560}`. Move both chips from `y={770}` to `y={715}` (bottom about 800).
2. **MUST** (sol2 L7, kid test): "With ten flips, it's five each" skips why 6/4 is ruled out. A difference of at most one
   with an even total forces a difference of 0. New line: "So heads and tails differ by at most one. Ten is even, so it's five each, and
   the ends differ." On screen, change the `10 flips` pill to `10 is even` (start it on "even"). Keep the green
   "5 of each + ends differ" card.
3. **NICE** (traps L2, TTS/clarity): "Try heads, five tails, four heads" sounds like a typo ("heads" = one coin).
   New line: "Try one head, five tails, then four heads: five of each, yet three double heads and four double tails."
4. **NICE** (variant-answer L4, `VAns`): the Confetti at (1500, 735) sprays over the mirror row's violet "20" chip at
   (1480, ≈506–590), right on the reveal. Move `Badge` and `Confetti` to `x={1150} y={760}`. Move the "40 strings" `Label` to `x={700}`
   so both stay clear of the rows (row 2 bottom is about 586).
5. **NICE** (sol2 L1–L2, `HandSvg`): the "hands" are 24-px stubs with 9-px dots, so the row reads as a chain of beads, not
   hands holding. Fix: draw each hand as an arm angled up and out from the coin's upper side (from (cx ± 40, y − 20) to
   (gap centre, y − 52)), with a hand circle r = 13. Two neighbours' hands then meet in a visible "handshake" above each gap.
   Put the amber join dot there (y − 52). The free end hands angle up and out the same way, with "free" above them.
6. **NICE** (near-twin `2026-12-15-three-double-heads`): the visuals are fully distinct (round coins, link chips, bolts,
   underlines, hands; no tiles/arcs/outlines/carets). The wording overlaps on the shared fact only. Here it is "Each run holds one double
   fewer than its length" (sol1-runs L2) and "Three heads in a row already hold two of them" (asked L1). The twin has "always one fewer than its heads" and
   "four heads in a row hold three". That is acceptable. Titles share "10 Coin Flips" ("…in 10 Coin Flips?"), so publish them far apart.
   Or use runner-up title 2: `When Do HH and TT Tie in 10 Flips? | AMC 10 Counting`. The other batch coin videos
   (last-coin-stops, heads-tails-heads-wait) share no hook, sign-off or visuals with this one.

## Fixed
1. done: EqSplit rows to y=560, H…T / T…H chips to y=715 (clear of captions).
2. done: sol2 L7 reworded ("Ten is even, so it's five each, and the ends differ."); pill now "10 is even", starts on "even".
3. done: traps L2 reworded ("Try one head, five tails, then four heads: ...").
4. done: VAns Badge/Confetti at (1150, 760), "40 strings" label at x=700.
5. done: hands redrawn as angled arms with r=13 hand circles meeting above each gap; amber join dot and free rings moved to y-52; "2 hands each" chip moved up to y=90 to clear the arms.
6. done: title changed to "HH as Often as TT? Count the Coin Strings | AMC 10 Counting" (59 chars, no shared "10 Coin Flips", shares no word with thumb "Tie Game?"); hooks.txt row appended.
Voice check all match, name_check ok, words.json rebuilt, chapters now 4:16 / 4:53 (meta description updated). Text-size grep: none under 48. Whole-video stills read.
