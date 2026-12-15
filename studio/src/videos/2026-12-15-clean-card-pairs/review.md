# Review: 2026-12-15-clean-card-pairs (Opus reviewer, 2026-12-15)

Math: re-solved blind. P((a,b) clean) = 1/(7-d), d = b-a; sum (6-d)/(7-d) = 5/6+4/5+3/4+2/3+1/2 = 213/60 = 71/20 (C).
Variant: 1/6+1/5+1/4+1/3+1/2 = 87/60 = 29/20. verify.py passes. Every trap story is true as spoken: A = expected
neighbour ascents 5 x 1/2; B = drop (1,6); D = (1,6) counted as always clean, 71/20 - 1/2 + 1; E = both orders, x2.
Sol2 (3/4 x 1/3) and the 3-card check (counts 3,1,1,1,1,0 = 7, 7/6) are correct. Hook claim P(1,6 clean)=1/2 is true.
No answer leak before the pauses; no lengths, so no off-scale issue. Packaging: question card + choices on screen by
8 s (frame 240 checked), intro 6.6 s, title 60 chars, thumb hook "Blocked or Not?" shares no word with the title, no
answer on the thumb, chapters match timeline.json (recap 14 s), "(Level 5 of 5)", pinned_comment present, 5:30 total.
Emil is unique in hooks.txt. Twins: no copied wording (no-step-up-pairs says "tile", this one "block"; no "break").

## Fixes

1. **MUST, sol1-table L4-L5, chance column too dense.** The five `\dfrac` chances (size 48) nearly fill the 125 px
   row pitch, so the column reads as a stack of digits "5 6 4 5 3 4 2 3 1 2" (end stills of L4/L5; also at frame 5095).
   Fix in `Composition.tsx` Table: `RYT = (k) => 175 + k * 140`; header labels `y={100}`, header rule `top: 165`;
   separators `top: RYT(k) + 124`; chance cells `size={50}` at `y={RYT(k) + 8}`. Row 4 then ends at about y 850.
   The "1–6" chip and the Emil pill keep `RYT(4) + 34` (y 769). Re-check the L5 end still afterwards.
2. **MUST, sol1-table L5, Emil pill lands on top of the "1–6" chip** (frame 5095: "1–6Emil" overlap). The pill flies to
   x 1340, while the "1–6" chip spans about x 1230–1360. Change the Emil target to x 1400 (interpolate `[1500, 1400]`), or
   per the brief fly it onto the 1/2 cell (x ≈ CX[3] + 130 = 1130, y RYT(4) + 34), and keep it clear of the chip.
3. **MUST, traps L1, the red 5/2 of Choice A sits on the card's top red border** (x 520, y 175 cuts the box line at
   y ≈ 250; sheet-08). Use the same spot as B/D/E: `<Fr x={1300} y={330} … tex={rc(\dfrac{5}{2})} size={80} />`.
   The 1/2 gap labels and `5 × 1/2 = 5/2` row below stay as they are.
4. **MUST, sol2-check L1, kid test: "two over three" has no source.** A kid has just seen 1/(cards left) for six
   cards. Nothing says that 2/3 = two neighbour pairs (1–2, 2–3) at 1/3 each. Replace L1 with two lines:
   "Use it on three cards. Pairs one-two and two-three each get one over three."
   "One and three ignore the two: one over two. Total, seven over six."
   Visual: show `\dfrac{1}{3} + \dfrac{1}{3}` (on "one over three"), then `+ \dfrac{1}{2} = \dfrac{7}{6}`. Drop the
   standalone `\dfrac{2}{3}`, or show `= \dfrac{2}{3}` under it, because it is never spoken now.
   (Re-run tts for these 2 lines and shift the L2/L3 timings.)
5. **NICE, sol1-answer L3, reveal beat timing.** `Chime`, `Confetti`, `Badge` and `greenAt` all fire at `lineEnd(scene, 2)`,
   about 2.6 s after "Seventy-one over twenty" starts, while the green 71/20 is already up. The brief puts the chime at the
   START of the reveal line. Use `at(scene, 2)` (or `wf(scene, 2, 'seventy-one')`) for all four.
   The same applies to `Badge` in variant-answer if it also uses `end`.
6. **NICE, captions mix words and digits:** "cards one and 6", "One and 6 are clean … between one and 6", "one over 2",
   "3, 1, one, one, one and zero", "card one must be on the left", "one over 6, 1 over 5". Add `"captions"` overrides in
   narration.json for those lines (e.g. "Clean pairs in each: 3, 1, 1, 1, 1 and 0.", "… cards 1 and 6 come out clean …",
   "… which is 1 over 4.", "And 1 and 6 give 1 over 2."), then re-run tts.py (audio is cached).
7. **NICE, sol2-neighbor L2, add "equally likely".** "Then its right neighbor is one of three cards." A kid needs
   to know that each of the three is equally likely before multiplying by 1/3. New text: "Then its right neighbor is one of
   three cards, each equally likely." The chips stay the same.
8. **NICE, sol1-table L3/L5, pair counts shown but never said.** The "3" pairs for 3 apart and the "2" pairs for 4 apart
   appear without being spoken. L3: "Five pairs are one apart, four are two apart, three are three apart, … down to one
   pair five apart: one and six." L5: "Two pairs four apart, two over three each. And one and six give one over two.
   That's Emil's half!" (Only if retiming is cheap; the "down to" pattern does carry it.)
9. **NICE, traps L3 (Choice B), the struck "1–6 · 1/2" pill.** The red strike line runs past the pill's right edge
   (x 70–220 vs pill 75–180 in the sheet), and the 1/2 inside is cramped in a 150 px-tall pill. Size the strike to the
   pill width (left 150, width = pill width) and set the pill height to 110 with the fraction at 50 px.
10. **NICE, sol1-answer layout.** `= 213/60` is 52 px and the big 71/20 has no "=", so the column reads
    "…/60, = 213/60, 71/20". Make 213/60 64 px and give the green one a leading `= \dfrac{71}{20}` at 80 px.
11. **NICE, sol1-split L1, 720 has no "where from".** Show a small `6 × 5 × 4 × 3 × 2 × 1 = 720` under "720 orders" at
    "seven hundred twenty". The narration stays the same.

Not verified (builder notes): mid-line frames of the slide and arc draw-ons were not rendered. I checked line-end stills,
frames 240, 1700, 1720, 5095, 5560, 5600, 7210, 8095 and 8130, and the Thumb.

## Fixed
1. done (RYT 170+k*132, header y 100, chance cells 50 px; slightly tighter than the review's numbers so row 5 clears the caption).
2. done (Emil flies to x 1400, clear of the 1-6 chip).
3. done (Choice A 5/2 moved to x 1300 y 330, size 80).
4. done (2 lines: "Pairs one-two and two-three each get one over three." / "One and three ignore the two: one over two. Total, seven over six."; visual 1/3+1/3, +1/2, =7/6; verify.py extended and passes).
5. done (chime/confetti/badge/green at start of the answer line in sol1-answer and variant-answer).
6. done for the sol2-check lines (captions overrides in narration.json); other mixed-digit lines skipped.
7. done (split into its own line: "Then its right neighbor is one of three cards, each equally likely.").
8. skipped (retiming not cheap).
9. done (pill 120 px tall, fraction 44, strike sized to pill).
10. done (213/60 at 60 px, green "= 71/20" at 80 px).
11. skipped.
