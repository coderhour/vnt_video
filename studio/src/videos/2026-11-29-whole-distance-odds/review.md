# Review: 2026-11-29-whole-distance-odds (independent, Opus)

**Verdict: FIXES, 3 MUST + 6 NICE.** The math is correct: re-solved blind, 108/300 = 9/25 (C), and `verify.py` prints ALL OK.

## Math (pass)
- 300 pairs. 100 pairs share a row or column. A slanted pair is whole only for 3×4 or 4×3 offsets: 2 positions × 2 diagonals × 2 orientations = 8.
  108/300 = 9/25.
- Dot by dot: 25 × 8 = 200 ordered straight partners. Slanted partners: the 4 corners have 2 each, and the 8 edge dots next to a corner have 1 each,
  so 16. 216/600 = 9/25. I checked by hand which dots have a partner: the dots with x ∈ {0,4} and y ∈ {0,1,3,4}, or the same with x and y swapped. That matches.
- Variant 4×4: 120 pairs, 48 straight, no slants (largest gap 3; no sum of two numbers from {1,4,9} is a square). 48/120 = 2/5. Correct.
- Traps: 1/3 = 100/300 (rows and columns only); 26/75 = 104/300 (one diagonal per box); 2/5 = 120/300 (100 plus the 2 long diagonals × 10 pairs);
  1/2 ≠ 108/300. Each story checks out arithmetically (but see item 3 for the wording).
- Packaging passes: title 59 chars, hook first, ends "| AMC 8 Probability", no answer. The thumb "What Are the Odds?" shares no key word with the title,
  reads at phone size, and its figure pair (4 across, 2 down) is not a whole distance. The intro is 7.0 s, and the card + choices are up at 7.0 s.
  The hook is distinct in hooks.txt and doesn't leak. Chapters run 0:00 / 0:58 / 3:08 / 3:56 / 4:57 / 5:21 / 5:56, all ≥ 10 s, and match timeline.json.
  The description has "(Level 5 of 5)", pinned_comment is present, and the runtime is 6:15.
- Nothing shows the answer before the pause. No slants, 3-4-5, 300 or choice highlight appear before sol1. The variant chapter hides the choice row.

## Fixes

1. **MUST: sync. Several numbers appear before the voice says them.** `wf()` places a phrase by its position in the text, but the TTS pauses
   at sentence breaks, so phrases late in a line come up 0.5–4 s early. I found the real speech times with `ffmpeg silencedetect` (−35 dB, 0.12 s) on each WAV.
   Frames below are relative to the line (`at(scene, i) + N`).
   - sol2 L5 (`Sol2`, the `Eq` at `wf(scene, 4, 'compare it')`): it shows `216/600 = 9/25` at 2.9 s, but "nine over twenty-five again" starts at 6.85 s.
     That puts the answer about 4 s early. Split it into `EqSplit` parts: `\dfrac{216}{600}` at `at(scene,4)+130` ("six hundred" ≈ 4.3 s), then
     `= \dfrac{9}{25}` at `at(scene,4)+206`.
   - traps L4 (`4 \text{ instead of } 8`, one part at 'four slanted'): the 8 shows about 2.5 s before "eight". Use parts `4 \text{ instead of}` at `at(scene,3)+148`
     and `8` at `at(scene,3)+195`. Also move the green "forgot me!" diagonal and its label from 'forget a diagonal' (1.95 s, during "Each box has two
     diagonals") to `at(scene,3)+89` (2.96 s).
   - sol1-answer L2 (`÷12` fraction at `L2 + 4`): "twelve" is said at about 1.6 s. Start it at `at(scene,1)+48`.
   - sol1-slants L4 (`25` and the green ✓ at 'twenty-five', 6.9 s): after "sixteen," there is a 7.28–7.59 s pause, so "twenty-five" starts at about 7.6 s.
     Start both at `at(scene,3)+228`. This is the aha beat, so it must land on the word.
   - sol1-slants L7 (`4` + "pairs" at 'four pairs', 5.55 s): "four pairs" starts at 6.28 s. Use `at(scene,6)+188`.
   - sol1-slants L8 ("+ 4" chip and `4 + 4 =` at 'four more', 3.9 s; `8` at 'eight', 5.2 s): "four more" starts at 4.36 s and "eight" at about 6.06 s.
     Use `at(scene,7)+131` for the chip and the row, and `at(scene,7)+182` for the `8`.
   - sol2 L4 (`216` at 'two hundred sixteen', 6.5 s): the last phrase starts at about 7.53 s (after the 7.23–7.53 s gap). Use `at(scene,3)+226`.
   - variant-answer L3 ("no slants" pill at 7.23 s): "No slants this time!" starts at 8.41 s. Use `at(scene,2)+252`.
   - Better for every video: have `wf()` add the real pause lengths. Map each sentence or comma boundary in the text to the matching silence in the WAV
     (silencedetect at build time, stored in timeline.json). Character position alone runs early after every pause.

2. **MUST: kid test. sol1-slants L4 claims "Keep trying, and the only winner is nine plus sixteen" but shows only `1 + 1 = 2 ✗` and `9 + 16 = 25 ✓`.**
   The video never shows the check that proves there are exactly 8 slanted pairs. The variant does show its check (six sums, each with ✗), so the main
   solution should too. In the L4 `Win`, keep `1 + 1 = 2 ✗` at y 250 (on "one plus one"). On "keep trying" (`at(scene,3)+102`, 3.41 s), stagger in
   the other 8 failing sums **without totals**, each with a red ✗, at 60 px in 3 columns (x = PX, PX+320, PX+640) and rows y = 360, 450, 540:
   `1+4, 1+9, 1+16 / 4+4, 4+9, 4+16 / 9+9, 16+16`. Move the `9 + 16 = 25 ✓` row to y 650. That keeps it above 860, since the row is about 100 px tall at size 80.

3. **MUST: two trap stories are stated as fact.** The bank's `choice_notes` explain only 1/3. SKILL §6 (batch 2) requires "what you'd get if…" wording for any
   other trap story. Reword these two lines, then run `tts.py --check` and `name_check.py`, and copy the new chapter times into meta.json:
   - traps L5: "Two over five is one hundred twenty over three hundred. That's what you'd get treating the two long diagonals like rows."
   - traps L7: "One over two is what you'd get thinking: it's whole or it isn't, so it must be an even split."
   (Add the matching `captions` entries: "2/5 is 120 over 300. That's what you'd get treating the 2 long diagonals like rows." /
   "1/2 is what you'd get thinking: it's whole or it isn't, so it must be an even split.")

4. **NICE: intro hook says "odds", but the question asks for a probability.** Strictly, the odds here are 9 to 16. A probability video shouldn't blur
   the two terms. Intro line: "Twenty-five dots, two picked at random. What are the chances they land a whole number apart?" (same length). Update its
   `captions` entry to match. The thumb's "What Are the Odds?" is an idiom, so it can stay.

5. **NICE: colour code.** In sol1-slants L7 and L8 (`Ln ... color={TEAL}` for the second box's diagonals), teal means "straight pairs" in this video,
   but the second box's slanted diagonals are teal. Draw them in `PUR` (e.g. `op={0.6}`, or `AMBER` if they must differ from the first box) so every slant stays purple.

6. **NICE: sol1-slants L5. The leg label "4"** (`Tx x={p30[0] + 44} y={(p30[1]+p34[1])/2 + 18}`) sits on the row-2 dots, next to the faint 4-across ghost
   hypotenuse. Move it to y = 468 (the empty cell between rows 1 and 2), keeping x = 624. The ghost line passes x 624 at y ≈ 573, so the label stays clear of it.

7. **NICE: traps L6. The √2 neighbour segment** (`Ln a={gp(MAIN,3,3)} b={gp(MAIN,4,4)} color={RED} w={12}`) is red on top of the red long diagonal, so it
   can't be seen. Draw it in `AMBER`, `w={14}`, and give it the same colour for its leader line to the "√2" label.
   traps L8: the grey crossed-out `1/2` strike (`top: 40, width: 80, rotate(-12deg)`) crosses only the numerator. Make it cross the whole fraction,
   e.g. `top: 95, left: -12, width: 110, rotate(-55deg)`.

8. **NICE: text under 48 px.**
   - QCard body is 46 px (question), 40 (asked) and 34 (both pause cards).
   - ChoiceRow is 46 (question, sol1-answer), 40 (asked) and 36 (try1). Its `\dfrac` digits come out smaller still, and SKILL §6 counts choice labels as maths, which need ≥ 48 px.
   - `Pairs300` is 44 px.
   - Fix: raise ChoiceRow to 52 in question and sol1-answer (the row fits: 5 chips at x 880–1640), Pairs300 to 48, and the question/asked QCard to 48
     (check that the card still ends above the choice row).

9. **NICE (optional): the variant's answer 2/5 is the trap value just debunked as choice D.** A kid may distrust their correct 2/5 ("that was the trap").
   One clause fixes it: variant-answer L5 "Two over five! A trap last time, but right for this grid." Keep the chime at the line end. Skip this if you'd rather not
   regenerate the voice.

## Fixed
1. Sync: done. `wf()` now looks the phrase up in words.json (real word frames, spoken pauses included), falling back to text position. All listed cues (sol2 216/600 = 9/25 split, traps 4 instead of / 8 and forgot-me diagonal, ÷12, 25 + tick, four pairs, + 4 / 8, 216, no slants) are keyed to their words.
2. Kid test: done. The 8 other failing sums (each with a red cross, no totals) appear on "keep trying"; 9 + 16 = 25 moved to y 650.
3. Trap wording: done (traps L5, L7 reworded plus captions; tts --check all lines match, name_check ok; meta.json chapter times updated).
4. "odds" to "chances" in the intro line and caption: done.
5. Second box's diagonals now PUR (op 0.6): done.
6. Leg label "4" moved to y 468: done.
7. sqrt2 neighbour segment AMBER w 14 (+ leader); 1/2 strike crosses the whole fraction: done.
8. Text sizes: done (QCard 48, ChoiceRow 52/48, Pairs300 48; pause cards 48 with layout adjusted; asked-scene formula made one line to fit).
9. Variant answer: "Two over five! A trap last time, but right for this grid." done.
