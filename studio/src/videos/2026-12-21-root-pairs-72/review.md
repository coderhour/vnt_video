# Review: 2026-12-21-root-pairs-72 (reviewer, 2026-12-21)

Verdict: **FIXES 1 MUST + 6 NICE**.

## Checked and OK
- **Math.** Solved blind: √a + √b = 6√2. Squaring gives 12√(2b) = 72 + b − a, which is whole, so 2b is an even square below 144.
  That gives b ∈ {2, 8, 18, 32, 50}: **5** ordered pairs. Variant √75 = 5√3 gives 3b square, 3b < 225, b ∈ {3, 12, 27, 48}: **4**.
  `verify.py` passes ("ANSWER 5 VARIANT 4 all checks pass"). All five wrong-choice stories are true as spoken:
  7 = letting 0 in, 3 = unordered, 6 = letting the split run to 6 blocks, 2 = unordered and dropping (18, 18),
  and "perfect squares only" finds 0.
- **No leak.** The 5 chip goes green only on "5!", with the chime at the line end. Nothing in the pre-pause scenes shows
  blocks, 6√2 or pairs. The variant card and try2 show only the equation and "positive whole numbers · ordered".
  The variant chips and table rows appear as they are said, and the divider steps match the pairs: g3 uses the 2nd
  "twenty-seven".
- **Intro and choices.** The intro is 5.63 s. The full prompt card is up at about 5.8 s and all five chips by about 6.6 s
  (frame 200 checked). The voice reads the choices only at 20.5 s, but each chip pulses as its value is said. This is
  the intended trade-off for the "card + choices by ~8 s" rule, and it works. No chip has a letter.
- **Chapters.** 0:00 / 0:48 / 2:03 / 3:20 / 4:11 / 4:33 / 5:03 match timeline.json, and every chapter is at least 15 s.
  Duration is 5:18. The spoken text (timeline `text`) matches the captions, and every trap is true as spoken.
- **Packaging.**
  - Title: 51 characters, hook first, ends "| AMC 8 Square Roots", no answer.
  - Thumb "Your Gut Number?" shares no key word with the title, reads at phone size and has no answer, blocks or choices.
  - Description follows §7 and ends with "(Level 5 of 5)"; pinned_comment is present.
  - meta.json is valid JSON, and `"mp4": "pending"` is correct.
  - The hook wording ("gut number") is unique in hooks.txt, and the hook names no character. Gordon (variant only)
    appears nowhere in hooks.txt. The pattern is not unique, though: five other hooks in this batch are also
    "name your number" prompts (candy, lionel, shuffled, two-picks-square, three-or-four-runs). See fix 7.
- **Layout.** No caption runs over 2 lines, no text is under 48 px, and nothing sits below y ≈ 860. In sol1-count the
  choice row's bottom edge is about 850.

## Fixes

1. **MUST: variant-answer, the pair chips overlap.** The chips `(3, 48) (12, 27) (27, 12) (48, 3)` are 230 px wide on a
   235 px pitch. Their borders touch on every frame from L3 to the reveal, and they overlap during the 1.1× pop
   (frame 8775 and the "4!" still). Fix: `cX = [880, 1150, 1420, 1690]` and `w={250}` (`x={cX[k] - 125}`). The chips then
   span x ≈ 755–1815, clear of the table on the left and the badge at y 340.

2. **NICE: asked scene, prompt card (`Asked`, `<QCard x={60} y={130} w={1800} sz={48} />`).** The KaTeX equation breaks
   across lines as "… satisfy √a +" / "√b = √72?". Fix: in `QCard`, wrap the equation in
   `<span style={{ whiteSpace: 'nowrap', display: 'inline-block' }}>…</span>` (around `mk(m3, <Tex tex={EQ72} …/>)`).
   The whole equation then drops to line 2, as it already does in the question scene.

3. **NICE: sol2 L8–L9, the struck `2b = 144` row appears late.** The struck `2b = 144` and the chip "b = 72 gives a = 0"
   appear 26–40 frames after "fifty" and stay up through L9. They compete with "Exactly our block pairs!" and are not tied
   to any spoken word. Keep the row, which is in the brief and shows why 144 is out, but move it to where "below 144" is
   said. Move the three elements (`EqSplit` `2${B_} = 144`, `Strike`, `Chip`) from the L8 `Win` into the L7 `Win`:
   - `EqSplit x={120} y={470}`, start `w(6, 'one hundred')`
   - `Strike x={110} y={508} w={380}`, start `w(6, 'one hundred', 0, 20)`
   - `Chip x={560} y={470}`, start `w(6, 'one hundred', 0, 30)`

   They then leave with the L7 window.

4. **NICE: sol2 L4, reading order and spacing.** The side derivation `2 × √72 = 2 × 6√2 = 12√2` (≈ 810 px wide) sits
   *below* the morphed row `a = 72 − 12√2b + b`, so the kid reads the result before the reason. Fix: move it right of
   line 1, to `EqSplit x={960} y={250} size={56}` (ends near x 1770; nothing else at y 250 past x ≈ 560). The morphed row
   (the `div` at top 345) also has uneven gaps ("72−␣␣12√2b␣␣+b") from flex `gap: 14`: use `gap: 4` there.

5. **NICE: sol2 L3, kid jump at the squaring step.** "Square both sides" goes straight to `a = 72 − 2 × √72 × √b + b`
   without showing where the middle term comes from. Add the identity from the brief's storyboard (a visual aid with no
   new numbers): `<Eq x={1100} y={345} size={56} color={C.muted} start={w(2, 'square both')} end={w(3, 'twelve')} tex={T`(x - y)^2 = x^2 - 2xy + y^2`} />`.
   It ends near x 1740, and the L3 row ends at about x 840.

6. **NICE: sol2 L6–L7, two "why" gaps (re-voice only if other lines get re-voiced anyway).**
   - L6 says "a root is whole or never ends" but not why √(2b) must then be whole. Re-voice it as
     "A whole number's root is whole, or never ends. Twelve times a never-ending root can't be whole. So two B is a
     perfect square."
   - L7 "Root B is less than root seventy-two" skips the reason. Re-voice it as "Root A is positive, so root B is less
     than root seventy-two, and two B is an even square below one hundred forty-four."
   - Update `captions` and the timings to match. The current spoken chain is still correct, so leaving this is fine.

7. **NICE: hook pattern overused in this batch.** "What's your gut number?" is unique wording, but it is the 6th
   "name your number" opener of 2026-12-21 (see packaging above), and its pill also says "Your number?". If the batch is
   published close together, consider a surprise hook instead (≤ 12 words, no size claim), e.g. "Two square roots add up to
   root seventy-two. How many ways?" Keep the thumb "Your Gut Number?" either way.

## Fixed
1. done: variant-answer pair chips now cX 880/1150/1420/1690, w=250; no overlap on stills.
2. done: QCard equation wrapped nowrap; drops whole to line 2 in asked.
3. done: struck 2b = 144 row, Strike and chip moved into the L7 window, keyed to 'one hundred'.
4. done: side derivation moved to x=960 y=250; morphed row gap 4.
5. done: (x - y)^2 identity shown on L3.
6. skipped: re-voice would exceed ~95 chars or need a line split that shifts every line index; current chain is correct.
7. done: hook now "Two square roots add up to root seventy-two. How many ways?" (10 words); pill "Your guess?"; hooks.txt row appended; thumb kept.
Voice check passed, name_check ok, words.json rewritten, duration 5:18 (9554 frames), chapters unchanged. All 12 sheets read.
