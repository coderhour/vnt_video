# Review: 2026-11-29-corner-cut-grid (independent, Opus)

**Verdict: FIXES 1 MUST + 13 NICE.** The math is right. I solved it blind and got 51: bottom arm C(3,2)·C(5,2) = 30, left arm 30,
shared 2×2 block 9, so 30 + 30 − 9 = 51. Solution 2 also gives 51: 30 short + (3 + 4)·3 = 21 tall. The variant gives 45 + 30 − 9 = 66.
`verify.py` passes ("answer 51 (choice C), variant 66"). Every trap story is true as spoken: 30 counts the bottom rows only, and 21 tall
ones are missed; 60 skips the overlap; 42 = 60 − 9 − 9; 100 − 49 = 51.
No answer leaks: 51, 9, 21, the ✓ and the green C chip first appear on sol1-overlap L5. 66 first appears on variant-answer L8, after
"= ?" on L7. The choice row shows no highlight before the reveal. The figure is a grid, so nothing can serve as an off-scale ruler.
Packaging: intro 6.97 s; question card + choices on screen at 7.2 s; total 5:18. Chapters 0:00 / 0:52 / 2:22 / 3:13 / 3:58 / 4:22 / 4:59 match
timeline.json, and each lasts ≥ 18 s. "(Level 5 of 5)" and `pinned_comment` are present. Title is 52 chars and leaks no answer.
I rendered the mid-line animations the builder hadn't seen (frames 1900/1912/1925 and 3143–3168). The 2×3 ghost in sol1-arms L2 is a static
dashed outline, never tweened, with only the two missing cells filled red. It is correct. The arm outline's quarter turn in sol1-count L6
lands exactly on the left arm. It is illustrative and reads well.

## Fixes

Process: items 2, 5, 7, 8 (and the sign-off) change spoken text, so run `tts.py <slug> --check` and `name_check.py` after them.
Timings then shift: re-copy the chapter times into meta.json `description` (SKILL §4b.4). Items 2 and 7 must be satisfied together
(the item 7 wording must not drift back toward rectangles-dodge-corners).

1. **MUST: try1 pause card has no figure.** `Pause` (Composition.tsx ~L319) draws only `QCard` + `ChoiceRow` + `Countdown`. The prompt says
   "as shown", so a kid who pauses here has no L-shape to count on. The try2 pause does show its figure, so the two pauses are also
   inconsistent. Least disruptive fix: keep the card (x 60, y 150, w 1250, ends y ≈ 450) and the countdown where they are, move the
   chips up to `<ChoiceRow x={60} y={480} size={52} />` (y 480–560), and add a small L under them:
   `<Shape g={{ x: 520, y: 835, s: 60, cols: 4, rows: 4 }} />` (x 520–760, y 595–835, clear of the captions at y ≈ 850 and the ring at
   x ≥ 1420). Render one still of try1 to confirm. (The alternative is the question scene's layout, big L on the left with the card at
   x 900, but then the ring has no room clear of the chips.)

2. **NICE: same-batch near-twin wording (rectangles-dodge-corners / cover-middle-squares / even-area-rectangles).** These lines are
   nearly verbatim copies of lines in the twins. Reword them; the meaning stays the same:
   - asked L1 "Here, a rectangle's sides run along the grid lines, from one little square up to big ones." (dodge: "Here, a rectangle has
     its sides on the grid lines, from one little square up to…"; cover-middle: "A rectangle's sides run along the grid lines…")
     → "Rectangles here are drawn on the grid lines. Tiny ones, long thin ones, big ones: all of them count."
   - sol2 L1 "Here's a way with nothing to take away. Sort the rectangles into…" (dodge: "Here's a way with no adding back. Sort the
     rectangles by…") → "Now a second way, with no overlap at all: short rectangles in one pile, tall ones in another."
   - sol2 L9 "When would you pick this one? When you'd rather sort into piles that never overlap." (dodge: "When overlaps get
     confusing: each rectangle lands in exactly one pile.") → "When would you pick this one? When one clean cut splits the shape
     into piles, and you'd rather not subtract." Change the L9 card text to match: "one clean split" / "→ no subtracting".
   - sol1-overlap L1 "So is it thirty plus thirty, sixty? Careful! The arms share…" uses the same structure as dodge's "So we take away
     sixteen plus sixteen? Careful! Some rectangles…". Suggested: "Thirty plus thirty is sixty. But wait: the arms share the bottom-left
     two by two block."
   - variant-answer L2 "Six up-and-down lines: six times five over two, fifteen pairs." is word for word dodge's variant-answer L1.
     → "Six up-and-down lines this time: six times five, halved, is fifteen pairs." (keep the on-screen row `6 × 5 ÷ 2 = 15`).
   - Sign-off "Enjoy the hunt!" ≈ cover-middle's "Enjoy the puzzle hunt!" and even-area's "Happy rectangle hunting!". Change recap L3
     and `SignOff text` to e.g. "Snip a corner off some grid paper, and count your own rectangles. Have fun cutting!" ("Happy snipping!" is taken by straw-two-snips).
   The visuals are already distinct: green/purple arms + an amber overlap here, with no "ALL − bad" pill and no complement solution.

3. **NICE: title template = cover-middle-squares'.** "L-Shaped Grid: How Many Rectangles? | AMC 8 Counting" uses the same
   "<X>: How Many Rectangles? | AMC 8 Counting" pattern as "Cover a Middle Square: How Many Rectangles? | AMC 8 Counting". If both
   publish the same week, they read as template content. Suggested title: **"L-Shaped Grid: Which Rectangles Survive? | AMC 8 Counting"**
   (58 chars; it keeps "L-shaped grid" + "rectangles" + "AMC 8 Counting" for the query test).

4. **NICE: thumb hook "Squares Count Too?"** "Count" shares a stem with the title's "Counting". It also echoes cevians-two-corners' thumb
   "Overlaps Count Too!", and the prompt itself answers its question (yes). Suggested: **"Corner Gone. Now?"** (avoids "Snip", used by straw-two-snips' thumb "Two Snips. Odds?"). It shares no word
   with either the current title or the item 3 title. The render is fine otherwise: 3 big lines, a clear figure at 0.25 scale, no answer.

5. **NICE: hook pattern ≈ the twins'.** "Owen snipped a corner off his grid paper. How many rectangles can he still find?" has the same
   shape as dodge ("Nora's rectangle … How many rectangles could she pick?") and even-area ("Wes traces rectangles … How many have
   an even area?"): a named kid, then "how many rectangles". Optional rewrite without a name, a size claim or a method, still ≤ 8 s:
   "Cut one corner out of a four by four grid. Guess first: how many rectangles are left?" (the intro grows by ~0.3 s; check it stays ≤ 8 s).

6. **NICE: kid test, sol1-count L2 "3 lines → 3 pairs" has no "where from".** The 5-line case gets 5 × 4 ÷ 2, but the 3-line case
   is only asserted, and it comes first. While "that's three pairs" plays, show the three pairs as three small brackets to the right of the
   arm (lines 0–1, 1–2, 0–2, at x ≈ 640–700), one after another, each ~12 frames apart. The line can stay.

7. **NICE: kid test, sol1-count L3 "twenty ordered picks".** "Ordered" is jargon. Suggested line: "The arm has five up-and-down lines.
   Any one can be a side, then any other one: five times four, twenty picks." (Do NOT use "Five choices, then four: twenty";
   that is rectangles-dodge-corners' sol1-total L3 almost word for word.) Keep the `20 = 5 × 4` row. Also label the five vertical lines 1–5
   under the grid (y ≈ 775, 48 px), so the `{1st, 3rd} = {3rd, 1st}` note on L4 points at something visible.

8. **NICE: kid test, traps L6–L7, where do 100 and 49 come from?** 100 is never derived, and 49 is just 100 − 51 restated. Give 100 its
   source on screen: add the row `10 \times 10 = 100` at (830, 385) on L6, and move the 49 / `100 − 49` rows down by 85 px (and
   grow the card, see item 10). Optional reword of L6: "One hundred counts every rectangle in the full four by four grid: ten pairs times
   ten pairs." 49 can stay as a cross-check, since L7 never claims it was counted.

9. **NICE: KaTeX minus spacing in the split rows.** `T\`30 + 30 -\`` followed by a separate `9` part renders as "30 + 30−  9". The
   trailing "-" is treated as unary. Fix only the two split rows, sol1-overlap L4 (Composition ~L424) and variant-answer L7 (~L597); the reveal
   rows (~L426, ~L598) are single strings and render fine. Write `T\`30 + 30 - {}\`` / `T\`45 + 30 - {}\``. The empty group makes it a binary minus with normal spacing.

10. **NICE: text touching card borders in traps.**
    - E 100 card (`Card … h={390}`, ~L523): the `100 − 49 = 51` row (y 470, 64 px) sits on the bottom border. Use h = 420 (or 505
      with item 8).
    - A 30 card: the "21 missed" chip (y 375) touches the card's bottom-left border (card y 170–470). Move the chip to y = 365 or the card
      to h = 320.

11. **NICE: caption breaks at hyphens.** asked L2 wraps as "part of the L-" / "shape.", and sol1-overlap L3 wraps as "3 up-" /
    "and-down lines". Use non-breaking hyphens (U+2011) in the caption text for "L-shape" / "up-and-down" (caption override, or in the
    Explainer caption renderer), or reword asked L2 to "Every square inside it must be part of the L. None can sit in the missing corner."

12. **NICE: shared-block "9" in variant-answer L6** (`Label x={165} y={618}`) sits in the block's bottom-left cell, not its centre. The
    block spans x 120–300, y 520–700 after the shrink. Centre it: x = 210, y = 575.

13. **NICE: sol1-count L1, the left arm untints.** The purple tint vanishes for the whole scene until L6. That is intended ("dims"),
    but it makes the overlap block look like part of the bottom arm only. Keep the purple at ~0.08 opacity instead of removing it.

14. **NICE: description method line.** "…(inclusion-exclusion), and by sorting into short and tall rectangles (Level 5 of 5)" is
    missing a period before the parenthesis. Write "…short and tall rectangles. (Level 5 of 5)". If item 3 changes the title, edit
    meta.json `title` only (not published, so no `youtube.py meta`).

No other problems found. Spoken and shown match on every line I checked: each new number appears at its word, every count of lines
glows as it is said, and the counters (×3, ×4) step from line to line with ghosts and never tween through non-grid states. Captions stay
within 2 lines, nothing sits below y ≈ 860, and all text is ≥ 48 px.

## Fixed
1. done: try1 pause now shows the L (chips y 480, Shape under them); checked on a still.
2. done: asked L1, sol2 L1, sol2 L9 (+ card text "one clean split" / "no subtracting"), sol1-overlap L1, variant-answer L2, sign-off "Have fun cutting!" (recap L3 + SignOff). sol2 L9 shortened to "When to pick this one? When one clean cut makes piles and you'd rather not subtract." to keep a 2-line caption.
3. done: meta.json title "L-Shaped Grid: Which Rectangles Survive? | AMC 8 Counting".
4. done: thumb "Corner Gone. / Now?".
5. done: intro "Cut one corner out of a four by four grid. Guess first: how many rectangles are left?" (intro 7.2 s).
6. done: three pair brackets beside the arm on sol1-count L2.
7. done: L3 reworded ("Any one can be a side, then any other one: five times four, twenty picks."), row reordered to 5 x 4 = 20 to follow the speech, 1-5 labels under the grid.
8. done: L6 reworded ("ten pairs times ten pairs"), 10 x 10 = 100 row added, 49 / 100 - 49 rows moved down, card h 505. The ghost missing block now appears on "full" (L6 no longer mentions the missing corner).
9. done: "- {}" in the two split rows.
10. done: E card h 505; "21 missed" chip y 355.
11. done: asked L2 reworded (no hyphen); sol1-overlap L3 now "three lines up and down" (caption no longer breaks "up-/and-down").
12. done: variant-answer "9" centred (210, 575).
13. done: left arm keeps 0.08 purple tint until it turns.
14. done: period added in the description; chapter times re-copied (0:54 / 2:24 / 3:16 / 4:02 / 4:26 / 5:03); total 5:21.
