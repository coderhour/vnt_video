# Review: 2026-12-14-six-or-ten-sieve

Verdict: **FIXES 2 MUST + 6 NICE**. Math is correct: re-solved blind (166 + 99 − 33 = 232; 15 | n and (6 | n or 10 | n) ⇔ 30 | n, so 33 are
kicked out, leaving 199 = B). Variant: 49 + 21 − 7 = 63, then 21 | n on the list ⇔ 42 | n, so 63 − 7 = 56. verify.py passes. Every trap story
is true as spoken (265, 166, 232, 232 − 66 = 166 with 66 = ⌊999/15⌋, 232 − 30 = 202). Nothing leaks before the pauses: the circles are equal,
nothing shows 199/133/66 or 56/63/7/42 early, and the trap chips are not lit before traps. Twin check against `sixes-not-four-nine`: no
copied scenes (that one uses cross-out and blocks of 36; this one uses a Venn and piles). Only the template lines are shared.

1. **MUST: intro, packaging.** The intro is 253 frames (8.4 s), so the question card and choices only arrive at 8.4 s. Replace the intro
   line (14 words) with this one (12 words):
   `"Petra keeps multiples of six or ten, never fifteen. Guess: how many?"`
   That is about 6.5 s with hold 0.3, which puts the card and choices on screen by about 7 s. It also drops "survive" (see 2). Re-run
   the TTS for this line only, rebuild timeline.json, and update the description chapters, which all move earlier by about 1.5–2 s (recompute
   from the new timeline). Also update the `hooks.txt` entry.
2. **MUST: thumb hook "Who Survives?"** It clashes with `2026-12-14-six-in-front` "Which N Survive?" (same batch), and also with
   "How Many Survive?" (erase-zeros) and "What Survives?" (triangle-fraction-chain). Use the brief's option **"Count the Keepers"**
   (96 px). It is not in hooks.txt and shares no key word with the title. Update `Thumb` in Composition.tsx and hooks.txt.
3. **NICE: KaTeX operator spacing.** Each `EqSplit` part that starts with an operator renders it as a unary sign: you see
   "232 −33 =", "166+ 99", "6× 166", "63− 7", "200 −1". Start each such part with an empty group, e.g. T`{}- 33 =`, T`{}+ 99 =`,
   T`{}\times 166 =`, in every EqSplit (sol1-*, sol2-*, traps L4/L6, variant-answer L4, sol1-answer L3 `200 {}- 1`).
4. **NICE: traps L4.** The red strike over the chip "all 66 multiples of 15" starts at 'away' in the same line, so the chip is crossed out
   (and unreadable) before L5 says why. Start the Strike (`c4b`) at `wf(scene, 4, 'never')`, i.e. L5, so the chip reads first and
   gets crossed when "never on the list" is said.
5. **NICE: sol1-ten L2, kid test.** "Six and ten both divide → multiples of thirty" has no "where from". Many kids will think the
   answer is 60 = 6 × 10. Reword: `"The middle holds numbers six and ten both divide: thirty, sixty, ninety… the multiples of thirty."`
   (Numbers shown: add a small row "30, 60, 90, …" next to the lens label at 52 px.)
6. **NICE: thumb figure.** The "× 15" stamp sits right on the lens. That half-shows the key insight (15 kicks out exactly the overlap).
   Move the stamp to the upper right, off the lens (center ≈ (1060, 190) at the current scale, rotated −8°), with the same size and
   no overlap with the "× 10" label (shift the label left about 40 px if needed).
7. **NICE: intro frame 0.** Frame 0 is an empty stage: the Venn and stamp fade in later. The brief says the Venn is on screen at frame 0.
   Start the Venn and stamp at opacity 1 on frame 0 (the app player's poster frame).
8. **NICE: sol2-piles captions.** The caption reads "Pile one: …" in L1 but "Pile 2: …" in L2 (caption_digits). Make them match:
   change L2 to "Second pile: multiples of ten, but not thirty. …", or L1 to "Pile 1" through the caption override. Keep the audio.

Checked OK: captions ≤ 2 lines; no text < 48 px on stage; nothing below y ≈ 860 except the countdown pause layout; the try1 and try2
cards show the Venn; answer chimes sit at the line ends; title is 57 chars and ends "| AMC 8 Number Theory" with no answer; the
description has "(Level 5 of 5)" and every chapter is ≥ 10 s; pinned_comment is present; meta.json is valid; duration is 4:58;
`"mp4": "pending"` is correct.

## Fixed
1. done: intro reworded ("Guess: how many?"), TTS + words.json redone, chapter 2:21 -> 2:22 in meta.json, hooks.txt row appended.
2. done: thumb hook "Count the Keepers"; hooks.txt row appended.
3. done: `{}` before leading operators in every EqSplit (operators moved onto the following part).
4. done with a change: the strike starts 24 frames after the 232 equation lands (end of line 4), because the R(3) window ends where line 5 starts, so a strike at 'never' would never show.
5. done: sol1-ten line reworded + "30, 60, 90, ..." row at 52 px.
6. done: thumb stamp moved off the lens to the lower right (upper right overlapped "x 10"); label nudged.
7. done: Venn and stamp on screen at frame 0.
8. done: L2 now "Second pile: ...".
