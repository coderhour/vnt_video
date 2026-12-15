# Review: 2026-12-15-five-digit-mirror (Opus, fresh)

Math: re-solved blind. Patterns 5 / 4+1 / 3+2 / 2+2+1 = 10 + 450 + 900 + 45·8·30 = 12160 → 12160/100000 = 76/625 (B).
Sol 2 (10 + 45·30 + 10800) agrees. Traps true as spoken: E = (12160+10800)/10^5 = 287/1250, A = 10800/10^5 = 27/250,
C = 12500, D = 20000 strings. Variant 10 + 45·6 = 280 → 7/250. `verify.py`: all checks pass. No answer leak (chip B plain,
empty box on sol1-total L2; variant shows no answer before try2). Intro 7.3 s, card + chips at 7.3 s, duration 5:13,
chapters match timeline (all ≥ 10 s), title 56 chars, thumb "Same Both Ways?" shares no title word and reads at phone size.
Whole video re-rendered (line-end stills + exact last-word frames): sol1-patterns ✗ row, labels and answer boxes are fine;
the "missing result" seen at the 0.93 stills (sol1-rule L1, patterns L2, count L3/L5, sol2 L4, variant-answer L2) all land on
the spoken word, so no sync fix is needed there.

## Fixes

1. **MUST, sol2 L6 caption** reads "3 different digits: 3, 1, one fails." The caption digit rule leaves the last "one" as a
   word, so it looks like "3, 1 … one fails". Reword the line (re-TTS) to:
   "Three different digits: three plus one plus one fails. Only two plus two plus one works: ten thousand eight hundred."
   (≈ 85 caption chars, 2 lines.)
2. **MUST, traps L5 layout** (Composition.tsx l.629–631): the stacked `\dfrac{1}{8}` (y=150) and `\dfrac{1}{5}` (y=340) touch.
   The 8 sits on the 1 and reads as one tall fraction tower. Put them side by side at y=150: the 1/8 row at x=680,
   the 1/5 row at x=1240 (ends ≈ 1700). Move "we have 12160" to y=400, x=680.
3. **MUST, sol1-count L5 (kid test: the ÷2 needs its reason)** (l.491): under each `\div 2` add a 48 px muted label as the
   ÷ appears: "swap the a's" under the first, "swap the b's" under the second (y ≈ 530). The tiles `a a b b c` are already on
   screen. The labels add no numbers. Optionally flash the two a tiles, then the two b tiles.
4. **MUST, sol2 L4 (where does 32 come from?)** (l.562): add a 48 px label "each slot: a or b" just above or right of
   `2^5 = 32` (e.g. x = COLX[1]+260, y = 585), shown at w(3,'fill'). It adds no number.
5. **MUST, intro hook ending duplicates the batch**: "… He's wrong." is word for word the ending of
   `2026-12-15-spheres-stacked-in-cone` ("Zeno … gets six pi. He's wrong."). Replace the line with this one (shorter, ≤ 12 caption words):
   "Linus got two hundred eighty-seven over one thousand two hundred fifty. Nope!" Keep the ✗ stamp on "Nope". Update hooks.txt.
6. **NICE, variant-answer L3**: 280 appears with no sum. Before the fraction (l.681) show a row `10 + 270 = 280` at
   y ≈ 150 (x=960, 64 px), timed to "two hundred eighty", and move the Frac to y ≈ 300 (bottom stays < 860). All of these numbers were spoken.
7. **NICE, recap L1** (l.699): the "⇔" glyph renders ~20 px tall (Nunito fallback), so it reads as a dot. Replace it with the words
   "exactly when" ("rearrange into a palindrome / exactly when at most one digit has an odd count"), or with `T\`\Leftrightarrow\``
   at 56 px.
8. **NICE, sol1-count L5**: "120 orders" has no "where from". If a line is re-voiced anyway, say "five tiles in a row: one hundred twenty orders".
   Otherwise leave it as it is (adding 5×4×3×2×1 on screen would show numbers nobody says).
9. **NICE, thumb**: the "↔" in the orange pill is small next to the "?" (≈ 40 px at 1280 wide). Drop it and leave just "?", or set it at the size of the "?".

## Fixed
1. done: sol2 L6 re-voiced "three plus one plus one fails / two plus two plus one works".
2. done: traps L5 fractions side by side (x=680 / x=1240), total at y=400.
3. done: sol1-count L5 labels "first ÷2: swap the a's" / "second ÷2: swap the b's" (stacked under the row; the two ÷ sit too close for side by side).
4. done: sol2 L4 label "slot: a or b" right of 2^5 = 32.
5. done: intro re-voiced "Linus got ... Nope!", ✗ keyed to "nope"; hooks.txt row appended; intro 6.8 s.
6. done: variant-answer row "10 + 270 = 280" above the fraction.
7. done: recap "exactly when" replaces the glyph.
8. skipped: not re-voiced (cheap-only rule); leave as is.
9. done: thumb "↔" dropped, "?" only.
