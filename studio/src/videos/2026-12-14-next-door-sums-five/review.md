# Review: 2026-12-14-next-door-sums-five (Opus reviewer)

Verdict: **FIXES 2 MUST + 2 NICE**. Math is right.

Math: I solved it blind and got the same answer. A carry through k trailing nines changes the digit sum by 1 − 9k, and the
first k with 9k − 1 ≡ 0 (mod 5) is k = 4. 9999 has digit sum 36, so the front digit must be 4, giving 49999 (C).
`verify.py` passes. The variant (7) gives k = 4 again and 36 + 6 = 42, so 69999. Every trap story is true as spoken:
A has 2 nines, B has 3, E has 5, and each one's n + 1 has digit sum 5. For D, 41 and 6 both fail.
Leaks: before sol1-front L5 no odometer shows 49999, 50000 or a run of trailing nines. The variant card and try2 show no
choices and no 69999. Hook, title and thumb leak nothing. No figure, so no off-scale risk.
Packaging: the title is 54 characters, starts with the hook and ends "| AMC 8 Number Theory". The thumb ("Small or Huge?" +
two "?" odometers) shares no word with the title, reads at phone size and shows no answer. The description chapters match
timeline.json and each runs at least 10 s. The description says "(Level 5 of 5)", `pinned_comment` is present, and the
video runs 5:48. The near-twins (digit-sums-eight-twice, digit-sum-drop-8) use different visuals: this video has the
odometer, the drop ladder and the remainder clock.

## Fix list

1. **MUST: intro is 9.3 s (278 frames). The limit is 8 s.** `narration.json` intro L1 has 14 words, and the voice alone
   runs 8.2 s. Replace the line with this 12-word hook. It keeps Quentin, makes no size claim, rules out no choice and
   names no method:
   `"Quentin's next-door numbers have digit sums divisible by five. Small or huge?"`
   Then re-run tts.py with `--check` and rebuild the timeline. Keep the small ↔ huge slider. Move the "Guess first!" pill
   so it starts at "Small or huge?" in the intro. Today it first appears in the question scene, and the new line no longer
   says "Guess!". Keep the question card and choices fading in near the end of the intro, so they are up by about 7 s.
   After the new timeline, regenerate the chapter times in the meta.json description: everything shifts by about 1.5 s.
   Append the corrected row to `hooks.txt`.

2. **MUST: recap L1 says "a hit of 9", but the "−9" chip is on screen for under 1 s.** In Composition.tsx `Recap`, the
   `−9` Chip starts on the last word ("nine", about frame 10065), and its `<Win from={0} to={L2}>` closes at L2 (frame
   10091). The end-of-line still and the frame-10040 still show only "0  digit sum". Fix: make the first Win
   `to={L3}` so the 9 → 0 wheel and the −9 card stay up through L2. Move the L2 labels below them:
   "count the resets that make the drop fit" to y = 520, and "→ smallest front digit" to y = 650, both still 64 px.
   Keep the chip's start on "nine": it must not appear before it's spoken.

3. **NICE: sol2 L5, a kid jump.** "Its smallest front digit is 5" never says why 5. Add a row under the n + 1 odometer
   with no new voice. Use a Label at x = 100, y = 330, 52 px, starting at `wd(scene, 4, 'smallest')`, with the text
   "digit sum of n + 1 = front digit → multiple of 5". Then the 5 dropping into the "?" wheel shows the reason.

4. **NICE: poster.jpg is missing, and the builder says the Thumb's last tweak was not rendered.** The `<slug>-thumb`
   composition renders correctly now (checked at scale 1). Write it to the poster from `studio/`:
   `VNT_ONLY=2026-12-14-next-door-sums-five npx remotion still src/index.ts 2026-12-14-next-door-sums-five-thumb ../videos/2026-12-14-next-door-sums-five/poster.jpg --image-format=jpeg < /dev/null`.
   render.sh would also make it later.

Checked and fine: captions never go past 2 lines. Text is at least 48 px. Nothing on stage sits below y ≈ 860.
Both pause cards show the question card (try1 with choices, try2 with the variant only). Each answer chip and badge
appears on the reveal line. The result readouts ("8", "17", "5") land within a few frames of their spoken word.

## Fixed
1. done: intro line reworded (12+ words, "Quentin needs next-door numbers with digit sums divisible by five. Small or huge?"), intro now 7.0 s (210 frames); "Guess first!" pill starts at "Small", card/choices up by 6.6 s; meta chapters updated; hooks.txt row appended. ("Quentin's" was heard as "Quinton", so "needs" kept.)
2. done: recap first Win runs to L3, L2 labels moved to y=520 / 650.
3. done: sol2 L5 label added at y=470 (y=330 collides with the odometer).
4. skipped: poster.jpg (orchestrator override, app-first).
