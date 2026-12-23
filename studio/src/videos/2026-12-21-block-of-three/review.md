# Review: 2026-12-21-block-of-three (reviewer, 2026-12-21)

Verdict: **FIXES 4 MUST + 6 NICE**. Math is right.

## Math (checked)
- Re-solved blind: period of 1/n is 3 ⇔ n without its 2s and 5s divides 999 = 27·37 but not 9 → smallest 27 (E). Choice periods
  3→1, 7→6, 11→2, 13→6, 27→3. Variant: divisors of 9999 = 99·101 not dividing 99 → 101 (1/101 = 0.\overline{0099}). Sign-off 1/41 → 5 digits. Hook 1/97 → 96. All correct.
- `python3 verify.py` passes. Every remainder ladder (7: 3,2,6,4,5,1; 11: 10,1; 13: 10,9,12,3,4,1; 27: 10,19,1) matches the narration.
- Trap stories are true as spoken (A = the bank's own note; B/C/D = their real blocks; 7 and 13 divide 999,999, not 999).
- Recap rule is exactly true (it says "but not 9", so 1, 3, 9 are excluded).
- Intro digit tape (40 px, decorative): it scrolls at ~26 px/frame and blurs after frame 56. It is the real digits of 1/97. Substrings
  like "27" or "13" turn up inside it, but none can be read or are highlighted, so nothing that matters shows. **OK as is.**

## Fix list

1. **MUST — sol1-27 L6 ("Twenty-seven! Choice E."): the answer is on screen only 1.7 s, and the popped chip covers the green "3".**
   `Score greenAt={end6}` and `Label "Choice E" start={end6}` both start at the END of the line (frame 1135 of 1187), so the green 27 ✓,
   "Choice E" and confetti appear only after the word is said, for 52 frames. The chip's scale pop (≈1.35, settling at 1.2) also covers the green "3"
   under it (full-frame f4700). Fix: in `Sol27`, set `greenAt={L6}` (the word "twenty-seven" is at L6 + 0), `Label "Choice E" start={wf(scene, 5, 'choice')}`,
   `Confetti start={L6}`, and keep `<Chime start={end6} />` at line end. In `Score`, cap the green chip scale at 1.12 (e.g. `1 + 0.12 * min(1, gp)`)
   so it never covers the block-length digit at `top: y + dy + 82`.

2. **MUST — variant-answer L5 ("One hundred one!"): the chime lands on the spoken number.** words.json has all three words at 0 for this
   line, so `lineEnd(scene, 4)` = L5 + 14 (0.47 s). The voice runs until ≈1.45 s (RMS of `audio/ebcbf21d4e0fc2b7.wav`), so the chime covers
   "hundred one". Also, green 101 shows only 877→921 (1.5 s) before the `Win` ends at L6. Fix: `const end = at(scene, 4) + 46;` for the chime only.
   Start the green `101 ✓` chip, `Badge` and `Confetti` at `L5` (the spoken number). Extend the `Badge`'s `end` to `L6 + 45` so the green
   101 stays ≥ 2 s and overlaps the start of the 1/101 check row.

3. **MUST — sol2-nines L3: the K in "999/n = K" barely shows.** `KBox x={980} y={680} start={wf(scene, 2, 'equals k', 1)}` starts on the
   last word (L3 + 193), and the whole `Win` fades out at L4 (L3 + 216). So at the line's end the row reads "999/n =" with nothing after it
   (full-frame f5400/5410: the box shows only while fading). Fix: `start={wf(scene, 2, 'equals k')}` (the word "equals", L3 + 179). Also let row 3
   stay up longer: put the `999/n = K` EqR + KBox outside the `Win` with `end={L4 + 20}`, or add `"hold": 0.8` to sol2-nines (scene hold
   is after L4, so prefer the `end` change).

4. **MUST — traps L2 (A card): "1/3 =" is followed by "3 3 3…" with no "0.".** On screen it reads "1/3 = 333…". The line says "zero point three".
   Fix: change the EqSplit to `parts={[[T`\dfrac{1}{3} =`, w(1, 'one over three')], [T`0.`, w(1, 'zero point')]]}` and move the
   `Cells`/`Br` x from 440 to 330 (both), so the tape sits right after "0." (the `\dfrac{1}{3} = 0.` at 64 px ends near x ≈ 310).

5. **NICE — sol2-twos L1–L2: big gap between "1/6 = 0." and its tape.** The "0." ends at x ≈ 370 and the cells start at `X = 900`, so the
   tape looks detached (f7178). Fix: `const X = 420;` (the "late start" label and the "1 digit" bracket follow X). Same pattern in
   **variant** (`EqSplit x={330}` "1/n = 0.", Cells at X): put the Cells right after the "0.", about 40 px past its right edge.

6. **NICE — asked: the panel is crammed against the choice row.** The "What 'exactly 3' means" heading (y 470) touches the chip bottoms (≈480),
   and the "111 repeats too" bracket label rises into the chip row (f1400). Fix: shift the panel down 30 px: Label y 470→500,
   EqSplit y 545→575, Cells y 545→575, "shortest block" Br y 650→680, dashed Br y 528→558, grey Chip y 735→760 (its bottom stays < 860).

7. **NICE — sol1-27 L4: the `1/27 = 0.\overline{037}` row's denominator reaches y ≈ 845, touching the caption box (top ≈ 850).**
   Fix: move it to the empty lower-left, under the "1 ÷ 27" chip: `Eq x={90} y={600} center={false}` (≈ 380 px wide at 64 px, clears the
   "10" remainder at x ≥ 750).

8. **NICE — wording copied from near-twin `2026-12-01-six-digit-repeat-block`.** sol1-more L1–L2 ("Ten leaves three. Thirty leaves two.
   Twenty leaves six." / "Sixty leaves four. Forty leaves five. Fifty leaves one.") and L4 ("… Six steps again!") are near-verbatim (0.77–0.86
   similarity). The numbers are forced, but the phrasing isn't. If re-voicing: L1 "Now seven. Ten gives remainder three, thirty gives two,
   twenty gives six." / L4 "Thirteen: ten, nine, twelve, three, four, then one. Another six-step loop!" Also, the sign-off "Happy dividing!"
   is the same as `2026-12-15-one-over-n-repeats`. Change it to "…and count its block. Have fun with it!" (and `SignOff text="Have fun with it!"`).

9. **NICE — variant-answer L1 wording is cryptic for a kid:** "Four digits go over four nines" reads as if digits travel. If re-voicing:
   "A four-digit block sits over four nines, nine thousand nine hundred ninety-nine." (caption "A 4-digit block sits over 4 nines, 9999.").
   It mirrors sol2's "999/n = K" link. The second sentence stays.

10. **NICE — sol1-27 L1: the tape's first digit "0" drops in only after "zero" (the last word).** At the line's end the tape shows just "0." Fine
    for sync, but `gS = w(0, 'is zero', 1)`. Starting it at `w(0, 'is zero')` gives it a few more frames before L2 adds the "3".

## Packaging (OK)
- Intro 7.1 s; question card + choices up at 7.1 s; duration 6:04; captions ≤ 2 lines; text ≥ 48 px everywhere except the decorative intro tape.
- Hook: surprise pattern, names no method, doesn't narrow the choices. "Adele" is unique in hooks.txt.
- Title 60 chars, hook first, ends "| AMC 8 Repeating Decimals", no answer. Thumb "Which One Loops?" shares no key word with the title, reads at
  phone size, and shows no 27/037.
- Description: question, skill check line, search line ending "(Level 5 of 5)", chapters 0:00/0:58/2:37/4:06/4:48/5:07/5:47 match
  timeline.json, each ≥ 10 s (shortest: variant 18 s). pinned_comment present; meta.json valid; `"mp4": "pending"` correct.
- No answer leak before the pauses: no ladder, 999 or decimals pre-try1; 101 first appears at variant-answer L2 as a spoken factor.
- Visuals differ from the twins (ladder + block tape; no clock, no stacked 1000x/x subtraction).

## Fixed
1. done (sol1-27: green 27 at L6, Choice E at "choice", confetti L6, chime at line end, chip scale capped 1.12)
2. done (variant-answer: chime at L5+46, green 101 chip/badge/confetti at L5, badge to L6+45)
3. done (nines: K box at "equals", 999/n = K row outside Win until L4+20)
4. done (traps A: "0." added, tape x 330)
5. done (twos X=420, variant X=600)
6. done (asked panel shifted down 30)
7. done (1/27 row at x=90 y=600)
8. done (sol1-more L1, L4 reworded; sign-off "Have fun with it!"; L2 left, cues keyed)
9. done (variant-answer L1 reworded: "A block of four digits sits over four nines...")
10. done (gS at "is zero")
Voice check all match; words.json regenerated; meta chapters 2:38 / 4:49 updated; duration 364.8 s.
