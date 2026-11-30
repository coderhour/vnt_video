# Review: 2026-11-29-angles-from-160-down (built, 5:53)

Verdict: **FIXES 3 MUST + 6 NICE**. The math is correct. `verify.py` passes (answer 9, variant 6). I re-solved it blind:
the turns 20…60 add to 9 × 40 = 360. The traps check out: 8 turns make 300, 10 make 425, 12 make 570 and 16 make 920.
Solution 2 checks out: last = 5n + 15, n(5n + 35) = 720, so n(n + 7) = 144 and n = 9. The variant checks out:
10 + 30 + … + 110 = 360, six turns, smallest angle 70°. Every trap story is true as spoken.

Packaging passes:
- intro 7.5 s, with the question card and choice row up at 7.5 s
- title 57 chars; the thumb hook "Where Does It Close?" shares no key word with the title and shows no answer
- chapters all ≥ 10 s, "(Level 5 of 5)" present, pinned_comment present, `"mp4": "pending"`
- the hook is distinct from the others in hooks.txt

## Fixes

1. **MUST: sol1-total L4 leaks the answer.** "We added nine turns, so the polygon has…" says 9 before the reveal line
   "Nine sides!", and the caption shows "9". New line:
   `"Count the turns we added: one turn for every corner. So the polygon has…"`
   It speaks no number, and the indices 1–8 already pop in under the chips during this line, so the screen matches. It
   also gives the missing "where from" (one turn per corner, and corners = sides). Re-voice only this line and keep
   `idxAt` (L4 + 4 + i·7, 9th on "nine" in L5).

2. **MUST: variant-answer L4 has the same leak.** "That's six turns, so the polygon has…" says 6 before "Six sides!".
   New line: `"Count those turns, one per corner. So the polygon has…"`. The indices 1–5 under the chips stay as they are.

3. **MUST: sol2 L4 states a rule without its reason (kid test).** "Every column adds to twenty plus the very last turn"
   is asserted, not explained, and it is the whole trick of Solution 2. Split L4 into two lines:
   - `"Now write the same row backward, right under it."`
   - `"Top row grows by five, bottom row shrinks by five. So every column adds to twenty plus the last turn."`

     That caption is about 100 chars. If it wraps to 3 lines, split it at "So".

   On screen, add a small "+5 →" over the top row and a "−5 →" under the bottom row, in violet at 48 px, when "grows"
   and "shrinks" are said. The `20 + last` brackets then appear on "column" as they do now. This adds one line (about
   5 s), which is fine at 5:53.

4. **NICE: Solution 1 opener reads like a copy of the batch twin two-size-corners.** sol1-turn L1 "Welcome back! Let's
   walk around the outside of the shape. At each corner, you turn." is almost word for word that video's "Welcome back!
   Picture walking around the edge of the shape. At each corner, you turn." New wording:
   `"Welcome back! Picture a tiny car driving along the edges. At every corner, it steers left."`
   "Left" is true here: the chain bends counterclockwise on screen. The walker dot already acts as the car.

5. **NICE: traps L2 is copied from the cross-bank duplicate 2026-11-18-polygon-angles-step-5.** That video's trap line
   is "Sixty down to twenty is forty degrees, eight jumps of five. But eight jumps join nine angles!", and ours follows
   the same pattern. New wording, matched to the rows already on screen (160 − 120 = 40, 40 ÷ 5 = 8 steps, the dot row):
   `"One hundred sixty minus one hundred twenty is forty. Forty over five is eight steps. But count the dots: nine angles!"`
   The numbers spoken stay the same (160, 120, 40, 5, 8, 9). Change the red tag to "8 steps, but 9 dots".
   - Everything else differs enough from the twin: the hook, the walk from the top angle, the reverse-and-add
     Solution 2, the meter visuals, the title and the thumb.
   - Minor: both videos' variants also answer 6 sides. That is acceptable, since the questions differ.

6. **NICE: meter readouts lag the spoken totals by about 0.5–0.8 s.** `words.json` puts every token of a multi-word
   number ("one hundred ten") on the frame of its last word, so each total readout pops in after the voice has finished
   it. Measured with silencedetect against the line WAVs:

   | Line | Total | Spoken at | Readout pops at |
   |---|---|---|---|
   | sol1-total L1 | 110 | 8.06 s (frame 242) | frame 257 |
   | sol1-total L2 | 195 | 3.89 s (frame 117) | frame 140 |
   | sol1-total L2 | 245 | 6.92 s (frame 208) | frame 226 |

   Fix: in `SolTotal` `steps`, the variant-answer meter and the traps meters, anchor each multi-word total at
   `wd(...) - 18` frames, or at the onset of that speech segment measured from the WAV.

7. **NICE: traps L1 shows an empty card.** For L1 (4.8 s) the "8: you counted steps, not angles" card has an empty
   body. Fade in the 9 blue dots and 8 grey links of the L2 dot row during L1, without the 160°/120° labels or the
   "−5" tags. Those labels and tags then arrive in L2 as now.

8. **NICE: sol2 L9 puts the results under the wrong numbers.** "n + 7 = 16" (grey) sits under the 9, and "n = 9" sits
   off to the right, under nothing. Swap them: the `EqSplit` for `n = 9` goes to x = 100, and `n + 7 = 16` goes to
   x = 360, y = 715 (it still ends before x ≈ 620, well clear of the algebra column at x = 1000). Also in sol2 L3,
   "20 +5 × (n − 1)" renders with a tight "+5" because `+5` is split across `EqSplit` parts. Put the `+` in the
   preceding part, or add `\,`.

9. **NICE: small styling issues.**
   - traps L2: "8 steps join 9 angles" renders in the KaTeX serif font. Use a Nunito `Label`, as the other trap tags do.
   - Thumb: the "155°" and "150°" labels sit left of and between their arcs, so at phone size "155°" can read as the
     first corner's label. Move each label just above the centre of its own arc. For 150° that is about +60 px in x.

Checked and fine:
- **Answer leaks:** no 9, closed shape or ✓ before sol1-total L5. The thumb and every frame before the pause show only
  the open 3-corner chain. Nothing in the variant shows before its pause.
- **Captions:** every caption is ≤ 2 lines.
- **Stage:** everything sits above y ≈ 860, and the text and numbers are ≥ 48 px.
- **Figure B** (the 9-gon) appears only from L5.
- **Recap and sign-off** are in place.

## Fixed
1. done: sol1-total L4 reworded, speaks no number.
2. done: variant-answer L4 reworded.
3. done: sol2 L4 split into two lines; violet "+5 →" / "−5 →" labels at 48 px on "grows" / "shrinks"; later cues shifted by one line.
4. done: sol1-turn L1 now the tiny-car wording.
5. done: traps L2 reworded; tag now "8 steps, but 9 dots" in Nunito.
6. done: multi-word totals anchored at word frame - 18 (sol1-total, variant-answer, traps meters).
7. done: traps L1 shows the 9 dots and 8 links; labels and -5 tags still arrive in L2.
8. done: n = 9 at x=100, n + 7 = 16 at x=360; "+" moved into the preceding part with a thin space (also "5n + 15").
9. done: traps tag was already a Nunito Label (now replaced per 5); thumb 155 and 150 labels moved +60 px in x (new `dx` on `Lab`).
Notes: tts --check all lines match; name_check flags only the shared "Hi, I'm Vantee." clip (en-hi-im-vantee.wav, not reworded here). Duration 6:01 (360.9 s).
