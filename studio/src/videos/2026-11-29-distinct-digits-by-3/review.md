# Review: 2026-11-29-distinct-digits-by-3 (independent, SKILL §8)

**Verdict: FIXES 1 MUST + 10 NICE.** The math is right. I re-solved it without looking at the bank: groups {3,6,9} / {1,4,7} / {2,5,8},
3 + 27 = 30 sets, × 6 = 180. Solution 2 gives 18 + 162 = 180. The variant gives 2 + 18 = 20 sets, × 6 = 120. `verify.py` prints
`OK: answer 180 (choice index 4) variant 120`. Every trap story is true as spoken: 30 forgets the orders, 84 = 9·8·7/6, 90 uses
3 orders, and 504/3 = 168. With repeats allowed, 243 of 729 numbers work, exactly 1 in 3, so that claim holds. Nothing leaks:
no remainders before the pause, the 180 ✓ appears only on sol1-count L6, and 120 appears only on variant-answer L5.
Packaging passes. The intro is 6.9 s. The question card and choices are on screen at 7.2 s. The title is 60 characters.
The thumb hook "No Repeats Allowed!" shares no word with the title and reads at phone size. The chapters are 0:56 / 2:37 /
3:43 / 4:36 / 4:56 / 5:32, all ≥ 10 s. The description has "(Level 5 of 5)" and `pinned_comment` is set. Total length is 5:49.
**Studio-wide blocker (not this video's fault):** the full studio bundle fails, because `2026-11-29-lamp-post-corners/Composition.tsx`
imports a `words.json` that doesn't exist yet and `Root.tsx`'s `require.context` pulls in every Composition. Until that file exists
or that composition is parked, `render.sh`, `export_vnt.py` and the site's Player build fail for every video. I rendered these
stills with a copy of the stills tool (`scratchpad/tools/stills-dd3.mjs`) that bundles only this slug's composition.

## Fixes

1. **MUST — traps L7, 168 card (`Composition.tsx` Traps, the `504 ÷ 3 =` EqSplit).** The `<Struck>` puts the red line through
   the 168 in `504 ÷ 3 = 168`. That row is true arithmetic, so the strike reads as "504 ÷ 3 ≠ 168". The brief says to strike the
   chip, not the sum. Fix: render a plain `168` in the EqSplit. At `ns`, add a strike over the red header chip instead:
   `<Strike x={ex(a3) - 6} y={a3[1] + 18 + 38} w={150} start={ns} />`.
2. **NICE — confetti covers both answers (sol1-count L6 and variant-answer L5).** In the stills, confetti lies over the green
   "180" and over the "120 numbers" chip. Fix: in `Count`, move `<Confetti x={1230} y={610} …/>` above the
   `<Num … >180</Num>` line in the JSX, so it draws under the number, and move its origin to `x={1560} y={470}` (empty space
   right of the 180). In `VarAnswer`, move `<Confetti …/>` above the `<Num>120</Num>` and the `120 numbers` Chip, and use
   origin `x={1620} y={820}`, below the chip.
3. **NICE — traps L5, 90 card. This goes against the brief, which asked for `30 × 3 = 90` struck: it's a judgment call.** The red strike runs through `30 × 3 = 90`, which is also true arithmetic. Fix: drop the
   `<Strike>`. At `wf(scene, 4, 'but')`, add `<OkMark bad x={ex(a2) + 400} y={row(a2, 0) + 4} …/>` and a red Label
   "only 3 orders?" at `x={ex(a2) + 480}`.
4. **NICE — traps L6 wording.** "One hundred sixty-eight is a guess." states the wrong-choice story as fact. SKILL §6 wants
   "what you'd get if…". New line: "One hundred sixty-eight is what you'd get from a shortcut. Mia can make nine times eight
   times seven, five hundred four numbers." Leave L7 unchanged.
5. **NICE — kid jump, sol1-mixes L4: "Any other mix … fails" has no reason.** The row also shows a sum "2" that is never said.
   Add a line after L4: "The six other mixes total one, two, two, four, four or five. None is a multiple of three."
   (≈ 5 s). Show six small grey rows (`0+0+1=1`, `0+0+2=2`, `1+1+0=2`, `1+1+2=4`, `2+2+0=4`, `2+2+1=5`), each with a red ✗, in
   a 2 × 3 grid at x ≈ 1100–1860, y ≈ 280–560, stepping in on each spoken total. Keep the existing `1 + 1 + 0` row, or replace
   it with this grid. If no line is added, at least remove the sum `2` from the `1 + 1 + 0` MixRow, so nothing unsaid is shown.
6. **NICE — kid jump, sol2 L3.** "The mix must be one, one, one" doesn't link back to the good mixes. New line: "Two ones need
   a third one: one, one, one is the only good mix. So the last digit is seven. One choice." Update the `captions` entry, and
   the `sq(scene, 2, 'one one one', 'be')` anchor to `'need a third one'`.
7. **NICE — intro tile row is left-heavy (builder's note, confirmed).** The cards span x ≈ 104–1296, leaving the right third
   and the area below empty. Fix: `IX0 = 364`, which centres the row: 364–1556. Move the `Mia` chip to `x={364}` and the
   `÷ 3 ?` chip to `left: 1420, top: 150`. Optionally raise the row's y from 380 to 400.
8. **NICE — text under 48 px.** The remainder badges under the cards in sol1-groups L4 are `Dot size={64}` (42 px digits); use
   `size={76}` with `y={ty + 132}`. The sol2 `SlotDot` is size 70 (46 px); use 76. The question scene's top row of cards is at
   scale 0.42 (33 px digits); use `s = 0.62` (78 × 0.62 = 48 px digits; the row is ≈ 730 px wide and ends at y ≈ 229, just above the card at 235). The
   other option is to call that row decorative and exempt from the 48 px rule.
9. **NICE — mixed fonts in the equation rows.** `\text{sets}`, `\text{pairs}`, `\text{orders}` and `\text{numbers}` render in
   KaTeX serif next to Nunito, and split parts such as `9`, `\times 2` show as "9 ×2". Fix: build these rows (sol1-count L5,
   the sol2 rows, all the trap rows, the variant-answer rows) with the Nunito `Num` style the scene already uses
   (`30 × 6 =`), or at least start each split `\times` part with `\,`.
10. **NICE — wording too close to the related video `2026-11-16-three-numbers-sum-mult-3`, and to its sibling
    `consecutive-digits-by-36`.** Variant-answer L1 "Sort again. Remainder zero: three and six. Remainder one: …" nearly copies
    the older video's variant-answer L1 ("Sort again. Remainder zero: three, six, nine. Remainder one: …"). New line: "Regroup
    the eight cards. Three and six leave zero. One, four, seven leave one. Two, five, eight leave two." Update the caption, the
    `wf(scene, 0, 'sort')` anchor to `'regroup'`, and the `nth(scene, 0, 'remainder', g)` label timing to the words `'zero'`,
    `'one'` and `'two'` after each group. The sign-off "Shuffle some digit cards…" sits next to the sibling's "Happy
    shuffling!". New line: "Deal yourself three digit cards, add them up, and catch you next time!" Update `SignOff` text to
    "Deal yourself three cards!". Sol1-groups L4 "only the remainders matter" is verbatim from the older video. New line: "For
    the digit total, the remainders are all we need. So which remainder mixes make a multiple of three?" (update the `badgeAt`
    anchor from `'remainders'` to `'remainders are'`).
11. **NICE — hook and title too close to same-day siblings (`hooks.txt`).** The hook's tail "How many can she make?" uses the same
    construction as `wedge-equal-sticks` ("How many can she draw?"). New hook: "Mia has nine digit cards and wants a multiple of
    three. Count every number she could build!" The title follows `stair-moves-by-three`'s pattern ("Ella's 10 Stairs: Moves a
    Multiple of 3? | AMC 8 Counting"), and both go into the same playlist. Option: runner-up title 3 from the brief, "Shuffle 3
    Digit Cards: How Many Work? | AMC 8 Counting", with the description's first lines keeping "divisible by 3" for search.

No other problems found. The captions stay within 2 lines, nothing on the stage goes below y ≈ 860, and the longest row
(`18 + 162 = 180`) ends at x ≈ 1790. Visuals land on the spoken words, and the pause cards and countdowns are correct.

## Fixed

1. done: 168 plain in the EqSplit; strike now over the red 168 header chip at "one in three".
2. done: confetti moved under the 180 (origin 1560,470) and under the 120 / chip (origin 1620,820).
3. done: 90 card: strike dropped; red OkMark + "only 3 orders?" at "but".
4. done: traps L6 reworded ("what you'd get from a shortcut"); the 9x8x7 cues now keyed after "shortcut" (the old 'eight' cue hit "sixty-eight").
5. done: new sol1-mixes L5 ("The six other mixes total one, two, two, four, four or five. None is a multiple of three."); L4 now "Any other mix fails."; 1+1+0 row replaced by a 2x3 grid of the six failing mixes, each total and red X keyed to its spoken word. Unspoken "2" gone.
6. done: sol2 L3 reworded ("Two ones need a third one ..."); anchors and caption updated.
7. done: IX0 = 364, Mia chip and ÷ 3 ? chip moved, row y 400.
8. done: remainder badges and SlotDot size 76; question-scene card row at scale 0.62.
9. skipped: KaTeX serif rows left (cosmetic, risk of layout shifts).
10. done: variant-answer L1 "Regroup the eight cards ...", sol1-groups L4 "the remainders are all we need", sign-off "Deal yourself three digit cards ..." / "Deal yourself three cards!"; cues re-keyed.
11. done: intro hook "Count every number she could build!". Title unchanged (kept; description still says divisible by 3).
Also: voice check all lines match, name_check ok, words.json regenerated, chapters re-copied to meta.json (new length 5:57).
