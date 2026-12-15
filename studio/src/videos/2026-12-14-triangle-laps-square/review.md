# Review: 2026-12-14-triangle-laps-square (Opus, independent)

Math: re-solved blind. The corner that lands on square corner n (TL=0, TR=1, BR=2, BL=3, …) has color n mod 3.
Home = TR holds purple at the end of a trip: 4m+1 ≡ 1 (mod 3), so m = 3 → **3 trips** (12 rolls). Turning check:
4·210 = 840 = 720 + 120, and 120·k ≡ 0 (mod 360) → k = 3. Variant: 3·210 = 630 ≡ 270, and 270·k ≡ 0 → k = 4 (colors:
3k ≡ 0 mod 4 → k = 4). `verify.py` → OK. Every trap story is true as spoken ("what you'd get if…" wording on 2 and 6).
No answer leak: "3", "3 trips" and B ✓ come in at the start of "Three!" (L6 + 3 frames), the chime at its end; nothing in
the intro / question / try1 shows a counter or a number. Variant 4 appears only on "Four!". No lengths are drawn → no off-scale issue.
Packaging: intro 6.1 s, question card + choices at 6.1 s, chapters all ≥ 10 s, total 5:10, title 56 chars, thumb
"Back Home Yet?" shares no word with the title, reads at phone size, no answer. Pilar is unique in hooks.txt.
Near-twin (`2026-11-29-triangle-tips-around-square`; "rolling-triangle-square" doesn't exist): the 360 − 90 − 60 split is
the same math but drawn as a side zoom panel; no copied scene. Wording clashes listed below (NICE).

## Fixes

1. **MUST** · `try1` (`Pause1`, Composition.tsx line ~492): the figure is `s={0.3}` (square 72 px, corner dots r ≈ 4 px), a
   speck above "Pause & try it!". The pause card must show the figure legibly. Change to
   `<Fig cx={1600} cy={190} s={0.55} ay={366}>` and give the triangle `dr={26}` (dots r ≈ 14 px): the figure then spans
   y ≈ 67–313, x ≈ 1534–1666, clear of the "Pause & try it!" title (y ≈ 375) and the countdown ring. Re-check with
   `--scenes try1`.
2. **NICE** · `question` (Composition.tsx line ~446), the figure the notes asked about: `s={0.62}` gives a 149 px square with
   r ≈ 10 px dots. It reads as "triangle on a square" (colors don't matter until `asked`), so it is legible, but there is
   room for more: `<Fig cx={1612} cy={470} s={0.72}>` keeps the clockwise arrow (r 372 → 268 px) inside x 1348–1880
   (card ends at x 1340) and the rolled triangle in L3 inside x ≈ 1848; raise the `Shape` dots to `dr={22}`.
3. **NICE** · `recap` L3 / `SignOff` text: "…and watch the colors come home" nearly copies
   `2026-12-01-three-gears-marks-home` ("watch the marks come home"), and "a paper triangle … around a …" copies the twin's
   sign-off ("Cut out a paper triangle and tip it around a book"). New line (same in narration.json and `SignOff text`):
   "Grab a coaster and a cracker, and race them around the table. Have fun rolling!" — or any line without
   "paper triangle" / "come home".
4. **NICE** · `variant-answer` L1: "Two hundred ten again!" is word-for-word the twin's sol2 L4 line. Reword to
   "Each roll: three hundred sixty minus sixty minus ninety. Still two hundred ten!" (same numbers on screen).
5. **NICE** · `sol1-pattern` L7: the "trip 3" row ends with a bare green dot until `homeAt`; on the end-of-line still the
   "✓ home" label is not yet visible. Start the `✓ home` Label at `w(6, 'green')` (it is spoken in the same breath) so
   the row reads "trip 3 · ● ✓ home" while "green is home" is said.
6. **NICE** · thumb: "Back Home Yet?" is close to the batch's "All Marks Home?" (three-gears) and "Home a New Way?". It
   still differs; optional swap to the runner-up "Colors Swapped?" (shares no word with the title, no answer).

## Fixed
1. done: try1 figure s=0.42 (0.55 hit the header/title), dr=26; checked on still.
2. done: question figure s=0.72, cx 1612, dr=22.
3. done: new sign-off line in narration.json + SignOff (coaster and cracker).
4. done: variant-answer L1 "Still two hundred ten!".
5. done: "✓ home" label starts at w(6,'green').
6. skipped: thumb kept ("Back Home Yet?"), optional.
Voice check all match, name_check ok, words.json rebuilt, duration 308.1 s, meta chapters unchanged, all 12 sheets read.
