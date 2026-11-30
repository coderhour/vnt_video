# Review: 2026-11-29-leaving-lifts-mean (independent, SKILL §8)

**Verdict: FIXES (2 MUST + 7 NICE).** The math is right. Nothing leaks the answer. Packaging passes, with one stale chapter
time.

## Checks that passed
- **Math:** I solved it blind: 20n + 50 = 22(n + 1) gives n = 14 and a total of 280. 13 × 21 = 273, so x = 7 (B).
  `verify.py` prints OK. Variant: 25n + 49 = 28(n + 1) gives n = 7 and a total of 175. 6 × 27 = 162, so the answer is 13. ✓
  The trap stories hold as spoken. Removing 19 gives 261/13 = 20 + 1/13. Removing 6 gives 274/13 ≠ 21.
  "14 is how many numbers" and "21 is the new mean" are both true.
- **Leaks:** the list is always drawn as 4 + … + 1 cards before the pause. The first 7, ✓ or green B appears on
  sol1-remove L5, and 13 first appears on variant-answer L5. The "?" box covers the variant answer through L4. The
  answer lines stand alone, and each chime sits at the end of its line. Sol1-remove L4's caption ends at "So x equals".
- **Packaging:** the intro is 6.5 s. The question card and choices are up at 6.5 s. The runtime is 5:26. The title is
  58 chars and the hook doesn't leak. The thumb hook "Removed… Yet Higher?" shares no key word with the title, reads
  at phone size and shows no answer. The description has "(Level 5 of 5)". `pinned_comment` is present. Every chapter
  is ≥ 10 s. The hook wording differs from everything in hooks.txt.
- **Text sizes:** grepping Composition.tsx for `size`/`fontSize`, the smallest value is 48. The 48 px uses are the
  traps meter "20"/"21" labels and the base QCard/ChoiceRow in asked/try1. Nothing is below 48. HList at scale 0.6
  draws "?" at 54 px and the "50" card at 48 px. The `\dfrac{1}{13}` digits look about the same size as the 60 px row.
- **Title topic:** "| AMC 8 Mean Problem" fits the "<Topic> Problem" suffix used across this batch ("AMC 8 Rate
  Problem", "AMC 8 Ratio Problem", "AMC 8 Polygon Problem"). The other statistics titles use "AMC 8 Mean and Median" and
  "AMC 8 Statistics", but those fit lists with a median. "Mean Problem" is the right search phrase, so keep it. See
  item 7 for an optional variant.

## Fix list

1. **MUST: `videos/<slug>/meta.json` description, chapter line.** "3:59 Your turn: a new list" is stale. `tts.chapters()`
   on the current timeline gives **"4:00 Your turn: a new list"** (variant starts at frame 7211 = 240.37 s). Replace that
   one line. The other six match.

2. **MUST: sol2 L8 caption runs to 3 lines** (sheet 8, bottom-left). "When would you pick this one? When one number joins
   or leaves, and you can see its gap from the mean." is 101 chars. Split it into two narration lines in `sol2`:
   - L8: "When would you pick this one?"
   - L9: "When one number joins or leaves, and you can see its gap from the mean."

   Re-voice only these two lines. In `Sol2`, `L8 = at(scene, 7)` still starts the "When to use it" pill on L8, so no
   code change is needed. Optionally start the pill text (`Label` at y 430) at `at(scene, 8)`.

3. **NICE: sol2, "When to use it" pill text wraps with "mean" orphaned on line 2** (sheet 8). In `Sol2` change the
   `Label x={960} y={430} … w={1750} size={64}` text to "One number joins or leaves? Check its gap from the mean". You
   can also drop it to `size={60}` and keep w 1750, so it fits on one line or splits evenly.

4. **NICE: sol1-count L6, the subtraction is shown on one side only** (sheet 4). The row fades `20n` on the left and
   `+22` on the right. Nothing shows 22n → 2n or 50 → 28, but the next row is already "28 = 2n" (SKILL §6: put the
   in-between row on screen). Add a row at y ≈ 700 (move `28 = 2n` to y ≈ 790; it still ends above 860), timed to
   `w(5,'twenty-eight') - 10`:
   `Terms x={100} y={700} terms={[[T\`50 - 22\`, …], [T\`=\`, …], [T\`22${GN} - 20${GN}\`, …]]}`.
   Then "28 = 2n" lands under it on "twenty-eight". If that's too tall, add one-line tags instead: "− 22" under `+50`
   and "− 20n" under `22n`, in place of the two chips at x 900/1170.

5. **NICE: traps L3 (card 19), the `+1/13` is cramped** (sheet 9). The fraction sits between the "20 − 1 = 19" row
   and the meter line, and its numerator touches the row. Move the `EqSplit` for `+\dfrac{1}{13}` to the right end of
   the card: `x={p2[0] + 700} y={p2[1] + 150}`. Keep the 'one' timing. Start the meter dot's nudge at the same time, so
   the eye goes from the dot to the label.

6. **NICE: variant-answer L1, "25 + 3 =" appears while the voice says "forty-nine"** (shown ≠ said for about 0.5 s). In
   `VarAnswer` change the first part's start from `w(0, 'forty-nine') + 8` to `w(0, 'twenty-eight') - 4`. "28" stays at
   `w(0,'twenty-eight')`.

7. **NICE: near-twin wording against 2026-11-16-mean-11-add-29 and 2026-11-17-mean-median-up-2** (these risk reading as
   template content).
   - Recap L1 "The big idea: turn every mean into a total." is almost the same as 11-17's "Here's the big idea. Turn
     each mean into a total". Suggest: "Here's the trick to keep: a mean is a total in disguise. Total equals mean
     times count." Re-voice it, and update the `Recap` `wd(scene,0,'turn')` / `'total',1` anchors to the new words.
   - Sol2 L1 "Think of the mean as leveling: everyone gets the same amount." echoes 11-16's "think of the mean as
     leveling everything out". Suggest: "Here's a way with no equations. A mean is a fair share: everyone ends up with
     the same amount." Change the on-screen label to "fair share: everyone gets the same" and the `wd` anchor 'leveling'
     to 'fair'.
   - The description's method line "solved by turning means into totals and by sharing out the extra" splices the
     method lines of both twins. Suggest: "AMC 8 practice problem on the mean (average) of a list: find how many
     numbers there are, then the one that left (Level 5 of 5)".
   - Title (optional): "Add 50, Mean Up 2" sits close to 11-16's hook "Add twenty-nine to a list with mean eleven" and
     11-17's "Both Up by Two?". If either twin is retitled into the new format, keep it from starting "Add 29…" or
     using "Up 2". Optional variant here that avoids saying "Mean" twice and adds the "average" search word:
     "Add 50, Mean Up 2: Which Number Left? | AMC 8 Averages" (54).

8. **NICE: sol2 L5, x's bar shrinks to 7 at the very start of the line, before anything explains it** (sheet 7,
   bottom-right). The kid has just seen every bar "sit at 20", and the narration only says x sat 13 below the mean on
   L6. In `Sol2`, change `hx` to start its shrink at L6: `f >= L6 ? lerp(20, 7, ease(f, L6, 14)) * K : 20 * K`, so x
   leaves at the shared height. Then on "x sat thirteen below" it drops to its real height while the +1 blocks fill
   the gap.

9. **NICE: the thumb has no gap in the card row.** The x card floats above five intact cards, so it reads as an extra
   card, not a removed one. In `Thumb`, draw the 2nd card slot (i = 1) as a dashed empty outline
   (`border: 5px dashed #cfd4e2; background: transparent`, "?" removed) and keep the x card above it (left ≈ 150).
   The brief asked for "lifted out above the gap".

Not checked: audio loudness. App-first, so no video.mp4; `"mp4": "pending"` is correct.

## Fixed
1. done: meta.json chapters re-copied (now 3:20 / 4:01 / 4:26 / 5:07 after the re-voice; runtime 5:27).
2. done: sol2 L8 split into two lines ("When would you pick this one?" / "When one number joins or leaves, ...") and re-voiced; the pill text now starts on the new L9.
3. done: pill text is now "One number joins or leaves? Check its gap from the mean" at size 60 (one line).
4. done: sol1-count shows "50 - 22 = 22n - 20n" (y 722) before "28 = 2n" (y 802), timed to 'twenty-eight' - 10.
5. done: +1/13 moved to the card's right end; the dot nudge now starts on 'one'.
6. done: "25 + 3 =" now starts at 'twenty-eight' - 4.
7. done: Recap L1 and Sol2 L1 re-worded (label and wd anchors updated: 'trick', 'fair'); description method line rewritten; title now "Add 50, Mean Up 2: Which Number Left? | AMC 8 Averages" (54 chars).
8. done: x's bar starts to shrink at L6.
9. done: the thumb's 2nd slot is a dashed empty outline, with the x card above it.
