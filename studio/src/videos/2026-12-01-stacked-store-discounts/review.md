# Review: 2026-12-01-stacked-store-discounts

Verdict: **FIXES 3 MUST + 8 NICE**. Math is correct.

Checked:
- **Math**: re-solved blind. (100 − a)(100 − b) = 4800 with 1 ≤ x, y ≤ 99 gives y ≥ 49 (4800/99 ≈ 48.5) and y ≤ 69 (70² = 4900).
  The divisors of 4800 = 2⁶·3·5² in 49..69 are 50, 60 and 64, so there are **3** pairs: (4, 50), (20, 40), (25, 36). `verify.py` passes (answer 3, variant 5).
  Variant: 3600, y from 37 to 60, divisors 40, 45, 48, 50, 60, so **5**. Each trap story is true as spoken: 6 is both orders; 4 adds (0, 52);
  1 is the only pair that is all multiples of ten (20, 40); 2 is the pairs with a factor ending in 0 (50×96, 60×80); 20 + 40 = 60 ≠ 52.
  In sol2 L5, "too many 3s" is exactly 54 = 2·3³. "51…59" and "65…69" have no divisors of 4800.
- **No leaks**: before the pause the screen shows only the prompt, 52 %, 1–99, the choices and an unlabelled price strip. 3 first appears on sol1-reveal L3,
  and 5/36/3600 first appear after try2. The strip's proportions can't act as a ruler for a count.
- **Packaging**: the intro runs 7.1 s, and the full card plus choice chips are up at about 7.2 s. The hook is a guess-first imperative with no size claim, no
  method and no ruled-out choice. Its wording differs from hooks.txt. The title is 58 chars, hook first, ending "| AMC 8 Percent", with no answer. The thumb
  "Sale on a Sale?" shares no key word with the title, reads at phone size and has no answer. The description has the hook line, the skill-check line,
  "(Level 5 of 5)" and 7 chapters, all ≥ 10 s and matching timeline.json (1:01 / 2:40 / 3:27 / 4:19 / 4:40 / 5:20). pinned_comment is present.
  Duration is 5:40. All captions are ≤ 2 lines, and nothing sits over y ≈ 860 except the choice row on the reveal (y 700, fine).

## Fix list

1. **MUST: sol1-pairs L1, kid jump ("where from" for the start of the list).** The list jumps straight to 48 × 100, and nothing says why it
   doesn't start at 1 × 4800 (sol2 L3 explains it only later). Reword L1 (TTS re-run of one line):
   "Let's list factor pairs of four thousand eight hundred. x is at most ninety-nine, so y starts near forty-eight."
   (caption "Let's list factor pairs of 4800. x is at most 99, so y starts near 48."). On screen, keep the header at (100, 180) and add a
   `Label x={1000} y={180} center={false} size={52}` reading "<V>x</V> ≤ 99 → <V>y</V> near 48", with start = `wf(scene, 0, 'ninety-nine')`.
   Update `wf` calls for the changed words ('factor' is still in the line).
2. **MUST: sol2 L4, "69" is spoken but never shown.** The caption says "from 49 to 69", but the window's right label is the red "70" from L3.
   Fix: give the `70` Label `end={wf(scene, 3, 'sixty-nine')}` and add `<Label x={px(69)} y={LY + 36} start={wf(scene, 3, 'sixty-nine')} size={50} weight={900} color={OK}>69</Label>`
   (the window's right edge is already at 69.5).
3. **MUST: the answer chimes overlap the spoken answer.** `lineEnd` gives `from + 14` for the one-word lines "Three!" (speech segs end at 18)
   and "Five!" (segs end at 16), so the chime lands on the tail of the number. Fix `lineEnd` to use the end of the last speech segment:
   `const segs = WORDS[\`${s.id}:${i}:segs\`]; return s.lines[i].from + segs[segs.length - 1][1] + 3;` (still clamped to `frames - 4`).
4. **NICE: sol2 L5, the note touches the tiles.** The "needs a 7 or more, or too many 3s" EqSplit at y = 745 sits right on the chip bottoms (~742).
   Move it to `y={800}`; the text then ends at about y 855.
5. **NICE: sol1-setup L5, a gap inside the equation.** "x × y =" ends at about x 1240, but `BigNum` 4800 starts at x 1360, so the row reads as two pieces.
   Set `BigNum x={1265}`.
6. **NICE: lopsided × spacing.** KaTeX fragments that end in `\times` render × as an ordinary symbol ("48× 100", "64× 75", "40× 90"). Affected:
   the Pairs rows, the Traps sneaky-pair row and the VarAnswer rows. Fix: end each first fragment with `\times {}`, e.g. ``T`48 \times {}` ``.
7. **NICE: sol1-limits L2, the bars don't show x vs y.** The voice compares x with y, but the two mini-bars compare two values of x
   ("small a / big a"). Relabel them to show the actual claim, with no voice change: top bar (green 0.85) label "<V>x</V> = 100 − <V>a</V>", bottom bar
   (green 0.6) label "<V>y</V> = 100 − <V>b</V>", and keep the `a ≤ b → x ≥ y` row. The bottom bar's start moves to `wf(scene, 1, 'so')`.
8. **NICE: traps, every value shown twice.** Each card shows its value in a red header chip at top-left AND in the side ValChip column at x 1600 (the
   "6" twice on L1). Drop the side column (the `ValChip`s) and keep the headers, or keep the column and remove the `hdr(...)` chips.
9. **NICE: asked L2, a stray "off $100?" label.** It floats at (90, 730), far from the bar, and the red strike over grey text is hard to read. Move it under the
   bar's left end at `x={640} y={785} center={false}`, which is clear of "↑ off the new price" (spans x ≈ 950–1375).
10. **NICE: sol2 L3, a label that looks like a tick mark.** "bigger ≤ 99" at x = 1180 sits over the middle of the window, as if it marked a point.
    Replace the two labels at 640 and 1180 with one `EqSplit x={660} y={385} center size={66}` whose parts are
    `[W('smaller ≥ 49'), w49]` and `[W('(bigger ≤ 99)'), wf(scene, 2, 'ninety-nine')]`. It spans x ≈ 330–990, clear of "smaller < 70" at 1580.
11. **NICE: batch overlap with the other percent videos.**
    - The traps L5–L6 idea "a factor not ending in zero hides" matches the up-down-one-dollar trap ("twenty-five … hides because it isn't a
      multiple of ten"). Reword L6 to "The sneaky pair is sixty-four times seventy-five. Neither ends in zero, so it's easy to skip."
      and change the "hidden!" chip to "easy to skip!".
    - The thumbs of this video and raise-then-sale are both price tags with red "% off" stickers. They're distinct enough to publish, but
      don't schedule the two (or up-down-one-dollar) back to back.
    - Recap L1 "discounts multiply" repeats raise-then-sale's "each change multiplies". That's fine as a shared idea.
    - The hooks, titles, thumb hooks and sign-offs ("Happy shopping!" / "Enjoy the bargains!" / "See you at the checkout!") are all distinct.

## Fixed
1. done: sol1-pairs L1 reworded, "x ≤ 99 → y near 48" label keyed to 'ninety-nine'.
2. done: 70 label ends at 'sixty-nine', green 69 label added.
3. done: lineEnd uses the last speech segment end + 3.
4. done: sol2 note moved to y 762 (size 72, clear of chips and caption).
5. done: BigNum x 1265.
6. done: `\times {}` on all first fragments (pairs, sneaky, VarAnswer).
7. done: limits bars relabelled x = 100 − a / y = 100 − b, bottom bar on 'so'.
8. done: side ValChip column removed (headers kept).
9. done: "off $100?" moved to (640, 785).
10. done: single EqSplit "smaller ≥ 49 (bigger ≤ 99)".
11. done: traps L6 reworded ("This sneaky pair ... easy to skip", first take "The" was misheard), chip "easy to skip!". Chapters re-copied into meta.json (+3 s).
