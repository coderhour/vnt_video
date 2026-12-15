# Review: 2026-12-15-last-coin-stops (Opus, independent)

Math: re-solved blind. Ladder: W1 = 2, W2 = 8/3, (7/8)W3 = 1 + 1 + 3/4 = 11/4, so W3 = 22/7 (B). Tail sum: 3·2 − 3·4/3 + 8/7 = 22/7.
Variant: 4·2 − 6·4/3 + 4·8/7 − 16/15 = 368/105. verify.py OK. The trap stories are true as spoken (8/7 + 4/3 + 2 = 94/21 is the
"one at a time" chain; 8/3 + 2 = 14/3; 2(1 + 1/2 + 1/3) = 11/3). No answer leak found: 22/7, ✓ and 368/105 first show on their
reveal lines, and the try2 card has no choices. Intro 7.0 s, card + chips at 7.0 s, total 5:26, chapters all ≥ 10 s, title 60 chars,
meta valid. Hook: true, names no method and makes no size claim; it narrows nothing, since all five choices are fractions. Name
and hook differ from hooks.txt. The near-twin (dice) shares no scenes or wording.

## Fixes

1. **MUST: s1-three L5, kid jump "seven eighths of W".** The 1/8 W from TTT is never shown going to the left side, so 7/8
   comes from nowhere. Reword L5 → "So W is one, plus one eighth of W, plus three eighths of eight over three, plus three eighths of two."
   with row 1 (x 290, y 20) `W = 1 + \dfrac18 W + \dfrac38 \times \dfrac83 + \dfrac38 \times 2` (~1250 px wide at 64 px, ends < x 1600).
   Reword L6 → "Move one eighth of W to the left: seven eighths of W is eleven over four." with row 2 (y 200)
   `\dfrac78 W = \dfrac{11}{4}`. Add a new line before the reveal: "Multiply both sides by eight over seven, and W is…" with row 3 (y 380)
   `W = \dfrac{11}{4} \times \dfrac87`. L7 stays the same.
2. **MUST: s1-two L2, the two 1/4 notes overlap.** The orange note (Note y 295) has its denominator 4 touching the green note's
   numerator 1 (Note y 445). The "HH: done" text also never shows on screen, because `done` is the last word and the note ends at L3.
   Move the HH note to y 480 (level with the HH cell) and keep both notes until `at(scene, 2) + 45` so "HH: done" is up ≥ 1.5 s.
3. **MUST: traps L4, 94/21 is shown in the D header but never spoken** (A, C and E all say their value). L4 → "Choice D,
   ninety-four over twenty-one, is eight over seven, plus four over three, plus two." L5 → "That assumes friends stop one at a time,
   but two can stop in the same minute: too long." (Move the "too long" chip timing to the new `long`.)
4. **MUST: the thumb hook "When's the Last Head?" shares "Head(s)" with the title** "3 Friends Flip Till Heads: How Long?". Use the
   brief's alternative **"Who Stops Last?"** (shares no word with the title, 3 words, no answer). Keep the same figure.
5. **MUST: s2-tail L4, the label "chance one friend has no head yet" (Label y 490) runs through the bottom of the big
   `\left(\dfrac12\right)^k` parenthesis.** Move the label to y 530. Then move the `still going` row (y 565 → 600) and
   `= 3x − 3x² + x³` (y 665 → 700). Re-check that the last row stays above y 860.
6. **MUST: s1-one L2, the "1" in W = 1 + ½W is never explained** (where the first minute comes from; s1-two and s1-three reuse the same
   pattern). L2 → "Otherwise we start over. W is one minute for this flip, plus one half of W. So W is two."
   (On screen, put a small muted "this minute" label under the `1`, 48 px.)
7. NICE: traps L3 (C), "it doesn't fit this game" gives no reason. → "That pattern is for time that flows smoothly, not whole-minute flips."
   (true: 2(1+½+⅓) is the exact answer for continuous waits with mean 2). Keep the ✗ tag.
8. NICE: TCard header. The strike line sits exactly on the value's fraction bar, so it can't be seen, and the 66 px letter disc
   touches the fraction bar. Shift `val` 24 px right and draw the strike as a diagonal across the whole value (or strike the
   card's red label), so "struck" reads.
9. NICE: card A text "2 friends,not 3" has no space after the comma (`2 friends,</span> <span>` collapses). Use `2 friends,&nbsp;`.
10. NICE: the "where from" for the sums: s2-tail L8 says 4/3 and 8/7, variant-sol L3 says 16/15 and L4 says "eight, minus eight", with
    no working. Add small muted rows (≥ 48 px): `1 + \dfrac14 + \dfrac1{16} + \dots = \dfrac43`, `1 + \dfrac18 + \dots = \dfrac87`, and in
    variant-sol L4 first `4 \times 2 - 6 \times \dfrac43 + 4 \times \dfrac87 - \dfrac{16}{15}`, then the existing row.
11. NICE: s1-three L6, the "eleven over four" has no working shown. Under row 1 put `1 + 1 + \dfrac34` in muted text (3/8·8/3 = 1, 3/8·2 = 3/4).
12. NICE: trap E, the "others"/"third" bars are small (147×44 / 110×44) and their slide-back is easy to miss. Make the bars 260×56
    and 200×56 and pulse the third bar when it slides under "others" on "same time".

## Fixed
1. done: s1-three split into 5 lines (1/8 W row, 3/8 rows, move 1/8 W left, multiply by 8/7, reveal) with the three new rows plus muted `1 + 1 + 3/4` (item 11 too); rows at y 130/300/470 (x 580) so they clear the chapter pill and ladder.
2. done: s1-two notes at y 285 / 385 / 485, TT and HH notes held to L3 + 45 so "HH: done" shows.
3. done: traps L4/L5 reworded (94/21 spoken, "too long" kept on its line).
4. done: Thumb hook "Who Stops Last?"; corrected row appended to hooks.txt.
5. done: s2-tail L4 label y 530, still-going row y 600, expansion y 700.
6. done: s1-one L2 reworded, small muted "this minute" label under the 1.
7. done: trap C line reworded ("flows smoothly, not whole-minute flips"), strike on "flips".
8. done: TCard val shifted 24 px, strike is now a diagonal across the value.
9. done: `2 friends,&nbsp;`.
10. done: muted sum rows for 4/3 and 8/7 (48 px) and variant-sol `4 x 2 - 6 x 4/3 + 4 x 8/7 - 16/15` row; rows re-spaced.
11. done: see 1.
12. done: bars 180x56 / 135x56 (260/200 would overflow the card), third bar pulses on "same time"; D card 1090 wide, E card 745 wide.
Voice re-checked (all lines match, name_check ok), words.json regenerated, meta chapter times updated (new total about 5:34).
