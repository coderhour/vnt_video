# Build brief: 2026-11-17-lights-blink-42

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-382` (difficulty 5). Answer **20, choice C**
(a = 6, b = 14: red blinks 7 times, blue 3 times up to 42 s; they first meet at 42). `narration.json` (52 lines) and
`verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list it). `caption_digits` is on;
lines with × / + have caption overrides in `narration.json` `captions`. Keep them.
Line numbers below are 1-based within each scene. Coordinates are px on the 1920×1080 frame (y down). Keep the stage above
y ≈ 860 (captions).

Hook pattern: **trap-first** (13 = 6 + 7, from thinking the periods must multiply to 42). Intro = 1 line, 14 words, ~5 s.
The hook is paid off in traps L1–L2 (and traps L5–L6 say why "multiply" fails).

The bank has **no figure** and no `choice_notes`. Choices (letters fixed): A 13, B 17, C 20, D 23, E 27.
Question card text (KaTeX for a, b): "A red light blinks every \(a\) seconds and a blue light every \(b\) seconds, where \(a\) and
\(b\) are whole numbers and \(1 < a < b\). Both blink at time \(0\), and they next blink together at \(42\) seconds. From
\(1\) second to \(42\) seconds, the red light blinks \(4\) more times than the blue light. What is \(a + b\)?"

TTS watch-outs: question L2–L3 and "a plus b" use the bare letters a / b ("every a seconds" may be heard as "every eight
seconds"). Don't capitalize them (caps = emphasis). If `--check` flags a line, reword it minimally (e.g. "every a seconds"
→ "every a seconds, where a is a whole number", or "the letter a") and list the change.

## Visual vocabulary (one meaning each, whole video)
- **Two lamps**: a red lamp (left, label `red: every a s`) and a blue lamp (label `blue: every b s`), small round bulbs with a
  glow when they "blink". Lamps use a distinct red (e.g. `#ff6b5a`) so error red `#ef4343` stays reserved for traps. Blue `#3b82f6`.
- **Blink timeline**: one horizontal axis from t = 0 to t = 42 s: x(t) = 160 + t·(1600/42) (so 0 → 160, 21 → 960, 42 → 1760),
  axis y = 520, tick labels below at y ≈ 580 (≥ 48 px, only the labelled ones). Red blinks = red dots on a row at y = 440,
  blue blinks = blue dots on a row at y = 600 (labels then go at y ≈ 660). A blink that both lights share = a tall gold
  vertical bar through both rows (the "together" mark). t = 0 always has the gold bar. Dots appear one by one, left to right
  (a "count by" hop), never all at once. Blink count readout at the row's right end: `7 blinks` (row color).
- **Try table** (sol1): columns `red period | red blinks | blue needs | blue period`, one row per try, right panel
  x 1000–1840, y 160–760, ≥ 48 px. Failed rows end with a grey ✗ and a short reason; possible rows with an amber `?`
  (not green yet: green only after the meeting check).
- Correct answer: success green `#21c45d` ring/glow + soft chime at the END of the line. Traps: ✗ badge + error red `#ef4343`.
- Strike-throughs: always strike a whole claim with its result (e.g. the whole row `6, 7 → gap 1` struck), never a lone number.

## Scenes

**intro** (chapter "The question"; one line; on screen from frame 0)
- Frame 0: the two lamps top-center, and the timeline with only the gold bars at 0 and 42 (`together again at 42 s`).
  `a + b = ?` under it.
- On "Six times seven is forty-two": `6 × 7 = 42` writes in (≥ 72 px). On "six plus seven, thirteen": `6 + 7 = 13?` beside it in
  error red, tilted, as a chip. On "It isn't": a ✗ stamps the chip. Do not show any blink dots or 14 / 20.

**question** (no chapter)
- The question card goes up at the START of this scene (during "Hi, I'm Vantee.") so the full question is on screen by ~8 s
  (≥ 50 px, x 120–1800, top area), choice row `(A) 13  (B) 17  (C) 20  (D) 23  (E) 27` under it (≥ 56 px). Lamps shrink
  into the card's corner.
- L2 Mark-sweep "every a seconds" / "every b seconds"; L3 Mark `1 < a < b`, `whole numbers`; L4 Mark "time 0" and "42 seconds";
  L5 Mark "4 more times"; L6 Mark `a + b`, then each choice chip lights as it is read.
- Numbers shown == said: L4 0, 42; L5 1, 42, 4; L6 13, 17, 20, 23, 27.

**asked** (no chapter)
- L1 the timeline returns (card shrinks up): gold bars at 0 and 42; the gap between them shaded with a label
  `no shared blink in here` and `first together: 42` over the 42 bar.
- L2 a bracket over 1…42 `count blinks from 1 to 42` (the 0 bar is outside the bracket, greyed); equation chip
  `red blinks = blue blinks + 4`.
- L3 goal card "Find a + b" (green outline) and a small label on the lamps: `a, b = periods (wait between blinks)`.
  Choice row stays visible.

**try1** pause card `<Countdown seconds={5}>`, the question card + choice row still visible.

**sol1-periods** (chapter "Solution 1: try each red period")
- L1 the gold bar at 42; `42 = multiple of a` and `42 = multiple of b`.
- L2 factor-pair rainbow: `1 × 42, 2 × 21, 3 × 14, 6 × 7` (arcs joining each pair), then the divisor row
  `1, 2, 3, 6, 7, 14, 21, 42`.
- L3 strike `1` (a > 1) and `42` (red < blue ≤ 42), each with its reason tag (`a > 1`, `a < b`); the rest `2, 3, 6, 7, 14, 21`
  become the red-period chips that feed the try table.
- L4 rule chip `blinks = 42 ÷ period`; demo on the timeline: red dots every 6 s hop in at 6, 12, 18, 24, 30, 36, 42
  (counter `1…7`), readout `42 ÷ 6 = 7 blinks`.

**sol1-try** (no chapter). Timeline goes small (top-left) or away; the try table fills, one row per line.
- L1 row `2 | 21 | 21 − 4 = 17 | 42 ÷ 17 ✗` (tag `17 doesn't go into 42`).
- L2 row `3 | 14 | 10 | 42 ÷ 10 ✗`.
- L3 row `6 | 7 | 3 | 42 ÷ 3 = 14` amber `?` (possible).
- L4 row `7 | 6 | 2 | 42 ÷ 2 = 21` amber `?` (possible).
- L5 row `14 | 3 | −1 ✗` and a faint row `21 | 2 | −2 ✗` (tag `even worse`).
- Never show the sum 20 here.

**sol1-check** (no chapter). Full-width timeline again.
- L1 pair `7 & 21`: red dots every 7 (7, 14, 21, …), blue dots at 21, 42; a gold bar lights at **21** with an error-red tag
  `meet at 21: too early!`; label `21 = 3 × 7`. The `7 | 6 | 2 | 21` table row gets ✗ (whole row struck).
- L2 clear; red dots every 6 hop in: 6, 12, 18, 24, 30, 36, 42 (labels under the red row).
- L3 blue dots every 14: 14, 28, 42; at 14 and 28 a tiny "no red here" grey check; the gold bar lights at 42:
  `first together: 42` ✓. Row `6 | 7 | 3 | 14` turns green.
- L4 `a = 6, b = 14`, then `a + b = 20` in success green with a ring, chime at the END of the line; chip (C) 20 lights green.
- Numbers shown == said: L1 21, 3 × 7, 7, 21; L2 6 … 42; L3 14, 28, 42; L4 6, 14, 20, C.

**sol2** (chapter "Solution 2: work from the counts")
- L1 card `count × period = 42` with the example `7 × 6 = 42` from sol1 (small).
- L2 count chips `1, 2, 3, 6, 7, 14, 21` on a number strip, plus a greyed `42` chip tagged `period 1: not allowed` (a value line from 0 to 21 at y ≈ 320; chips at their values).
- L3 arcs of length 4 between `3 ↔ 7` and `2 ↔ 6` (labelled `4 apart`); every other chip dims. Tag `that's all`.
- L4 `6 & 2` both get an `even` badge; the timeline below with the halfway mark at 21 s: a bracket over 0–21 with
  `red: half of 6 = 3 blinks` and `blue: half of 2 = 1 blink` (no dot positions or periods labelled: they aren't said), and the gold bar lights at 21.
- L5 rule card: "A number bigger than 1 divides both counts → they meet early." (`6 ÷ 2, 2 ÷ 2 → meet at 42 ÷ 2 = 21` small
  under it is OK only if the builder can say nothing extra; preferred: no extra numbers, just the rule + the 21 bar).
  The `6 ↔ 2` arc gets ✗.
- L6 `7 & 3` gets a ✓ `nothing bigger than 1 divides both`; `red: 7 blinks → 42 ÷ 7 = 6 s`.
- L7 `blue: 3 blinks → 42 ÷ 3 = 14 s`; `6 + 14 = 20` in success green (no second chime needed, or a quieter one).
- L8 card "Lots of divisors? Work from the counts."

**traps** (chapter "Common traps")
- Choice row at the top; each wrong chip gets a ✗ badge when its trap starts. Order: A, B, D, E. Use one **trap table**
  (columns `pair | product | first meet | red blinks | blue blinks | gap`), one row per trap, the gap cell in error red.
  Blink cells show their derivation: `42 ÷ 6 = 7`, `42 ÷ 7 = 6`, not a bare `7`.
- L1 chip A `13`; the intro's `6 × 7 = 42` chip returns; header tag `idea: periods multiply to 42?`.
- L2 row `6, 7 | 42 | 42 ✓ | 7 | 6 | 1` (gap 1 in red, `need 4`).
- L3 chip B `17`; row `3, 14 | 42 | 42 ✓ | 14 | 3 | 11`.
- L4 chip D `23`; row `2, 21 | 42 | 42 ✓ | 21 | 2 | 19`.
- L5 the true pair row in green: `6, 14 | 84 | 42 | 7 | 3 | 4 ✓`; the `84` vs `42` cells highlighted; `both even` badge.
- L6 rule card: "First meeting = product only when no number bigger than 1 divides both periods." (examples under it, no
  extra numbers: just ✓ on the 6, 7 / 3, 14 / 2, 21 rows' `42 = 42`, and ✗ on 6, 14's `84 ≠ 42`).
- L7 chip E `27`; row `6, 21 | — | 42 ✓ |`: mini timeline check `21 ✗ (not a multiple of 6), 42 ✓`.
- L8 the row finishes `7 | 2 | 5` (gap 5 in red, `not 4`).
- Do not mention the variant here.

**variant** (chapter "Your turn: thirty seconds")
- Card: "Red every \(a\) s, blue every \(b\) s, whole numbers, \(1 < a < b\). Both blink at \(0\) and next together at \(30\) s.
  From \(1\) s to \(30\) s, red blinks \(3\) more times than blue. What is \(a + b\)?" (no choices). Mark-sweep 30 and 3.
- L1 numbers: 30. L2: 1, 30, 3.

**try2** pause card `<Countdown seconds={5}>`, the variant card still visible. Show NO divisors, counts or timeline here.

**variant-answer** (chapter "Thirty seconds: the answer")
- L1 `count × period = 30`; count chips `1, 2, 3, 5, 6, 10, 15` on a value strip (0–15), plus a greyed `30` chip tagged `period 1: not allowed`.
- L2 arcs of length 3: `3 ↔ 6` and `2 ↔ 5` (`3 apart`).
- L3 `6 & 3`: badge `3 divides both`; `30 ÷ 6 = 5`, `30 ÷ 3 = 10`.
- L4 mini timeline 0–30: dots every 5 and every 10, gold bar at 10 `meet at 10: too early!`; the `6 ↔ 3` arc gets ✗.
- L5 `5 & 2` ✓ `nothing bigger than 1 divides both`; `30 ÷ 5 = 6`, `30 ÷ 2 = 15`.
- L6 mini timeline: blue at 15 (grey `15 ÷ 6 ✗`), gold bar at 30 `first together: 30` ✓; then `a + b = 6 + 15 = 21` in success
  green + chime at the END of the line.
- Never show 21 (as the variant's answer), 6 & 15 or 5 & 2 before this scene.

**recap** (chapter "Recap")
- L1 card row 1: "Blink count = meeting time ÷ period." (mini `42 ÷ 6 = 7`).
- L2 card row 2: "Test the divisors → match the gap in blinks → check they don't meet early." (three small icons:
  divisor chips, a `4 apart` arc, a gold bar).
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Go count some blinks!" />` (0-based line index 2).

## Numbers that must be on screen per line (shown == said)
- intro: 6 × 7 = 42, 6 + 7, 13.
- question: see above. asked L1: 0, 42; L2: 1, 42, 4.
- sol1-periods L1: 42; L2: 42, 1 & 42, 2 & 21, 3 & 14, 6 & 7; L3: 1, 42; L4: 42, 6, 7.
- sol1-try L1: 2, 21, 4, 17, 42; L2: 3, 14, 10, 42; L3: 6, 7, 3, 14; L4: 7, 6, 2, 21; L5: 14, 3, −1, 21.
- sol1-check: L1 21, 3 × 7, 7; L2 6, 12, 18, 24, 30, 36, 42; L3 14, 28, 42; L4 6, 14, 20, C.
- sol2 L1: 42; L2: 1, 2, 3, 6, 7, 14, 21; L3: 7, 3, 6, 2, 4; L4: 6, 2, 21, 3, 1; L5: 1 (in "bigger than 1"); L6: 1, 7, 3, 6;
  L7: 3, 14, 6 + 14, 20.
- traps L1: A, 13, 42; L2: 6, 7, 42, 7, 6, 1; L3: B, 17, 3 + 14, 42, 14, 3, 11; L4: D, 23, 2 + 21, 42, 21, 2, 19; L5: 6 × 14 = 84, 42; L6: 1; L7: E, 27, 6, 21, 42; L8: 7, 2, 5, 4.
- variant L1: 30; L2: 1, 30, 3. variant-answer L1: 30, 1, 2, 3, 5, 6, 10, 15; L2: 3, 6, 3, 5, 2; L3: 3, 6, 3, 30 ÷ 6,
  30 ÷ 3, 5, 10; L4: 5, 10, 10; L5: 1, 5, 2, 30 ÷ 5 = 6, 30 ÷ 2 = 15; L6: 15, 6, 30, 21.
- recap: none required beyond the mini example.
- Never show 20 / (6, 14) before sol1-check L3–L4 (the try table's `6 | 7 | 3 | 14` row in sol1-try L3 is fine: it's said;
  but no sum). Never show 21-as-variant-answer before variant-answer L6.

## Thumb (`lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px) in error red: **"Think it's 13?"** (the trap; wrong, so no reveal). Figure: the red and
blue lamps big, glowing, over a short timeline with only two gold "together" bars at `0` and `42 s`, and `a + b = ?`.
No 20, no 6 / 14, no blink dots, no choice row, no captions.

## meta.json text (step 7)
- **title** (68 chars): `AMC 8 Practice: Blinking Lights, Divisors and Multiples — Not 6 × 7!`
- **description** line 1: `AMC 8 practice problem on two blinking lights and their first meeting time, solved with divisors, multiples and blink counts. (Level 5 of 5)`
  then: `Two lights blink together at 0 and again at 42 seconds, and red blinks 4 more times than blue. What is a + b?`
  `Vantee tries each red period, then shows a faster way that works from the blink counts, and explains the trap behind every wrong choice.`
  `Then try a variant on your own!`
  blank line, then the chapter lines from tts.py.
- **pinned_comment**: `A red light blinks every a seconds and a blue light every b seconds (whole numbers, 1 < a < b). They blink together at 0 and next at 42 seconds, and from 1 to 42 seconds red blinks 4 more times than blue. What is a + b? Comment your answer before you watch the solution!`
- `question_id`: `amc_practice_amc8_number_theory_template:c1-382`, `created`: `2026-11-17`, `posts`: [].
