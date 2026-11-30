# Review: 2026-11-29-marble-gift-ratio

Verdict: **FIXES: 5 MUST + 6 NICE**. Math is right.

## What checks out
- **Math**: I solved it blind and got total 11k, gift 7k − 5k = 2k < 40, so k ≤ 19 and the total is **209 (D)**.
  `verify.py` passes (209, variant 126). The variant is right: 9k total, 1 : 2 = 3 : 6, gift 2k < 30, k = 14, total 126,
  and the check 70 − 28 = 42, 56 + 28 = 84 holds. Every choice is covered: E (≤ 40 trap), A/B/C (they work, but give a smaller total). The trap stories are true as spoken.
- **Sync**: I compared the words.json segments with the WAV energy envelopes on 8 lines (sol1-parts L1, sol1-cap L3,
  sol1-check L1, sol2 L5, traps L2/L5, variant-answer L4/L7). Segment edges agree within 1–3 frames. The reveals land on the voice:
  - 209: the "?" swaps at L4 + 8 f, the D chip and chime come after "nine".
  - 126: same pattern.
  - E is struck on "it's out".
- **No leaks**: before the pause only the jars, 7 : 4 / 5 : 6, "fewer than 40", the prompt and the choices show. All 5 chips pulse equally while they're read.
  The jar fills are schematic, and no figure works as a ruler.
- **sol2 layout** (rechecked after the last change): the ÷ 11 tags end at y ≈ 310, above the work rows at y 380–720. The pointer and strike are
  clean, and the "When to use it" block (y 560–790) sits clear of the chips and captions. Nothing overlaps.
- **Packaging**:
  - The intro is 7.8 s, and the full card and choices are up at 7.8 s.
  - The title is 53 chars, hook first, ends "| AMC 8 Ratio Problem" and has no answer.
  - The thumb hook "Under 40 Given" shares no word with the title, reads at phone size and has no answer.
  - The description has the question hook, the skill-check link, "(Level 5 of 5)", and all 7 chapters ≥ 10 s (0:00 / 0:58 / 2:44 / 3:28 / 4:08 / 4:32 / 5:20, checked against the timeline).
  - pinned_comment is present. Duration is 5:41.

## Fix list

1. **MUST: traps L5, gift numbers show ~5 s before they're spoken.** The rows `176 = 11 × 16 → gift 32` etc. appear whole
   on "sixteen" / "seventeen" / "eighteen", but "thirty-two, thirty-four, thirty-six" are spoken at line frames 225/246/293
   (sixteen is at 58). Fix: make each row two parts:
   `[T\`176 = 11 \times 16\`, wf(scene,4,'sixteen')], [T\`\rightarrow \text{gift } 32\`, wf(scene,4,'thirty-two')]`, and the same
   for 187/17/'thirty-four' and 198/18/'thirty-six'.
2. **MUST: traps L2, `11 × 20 = 220` is shown but never said.** The line only says "Then k could be twenty", so the step
   from k = 20 to the total 220 is silent: shown ≠ said, and the kid has to work out the jump alone. Fix: split the line into two lines (one line
   would make a 3-line caption):
   - "It's what you'd get if fewer than forty allowed exactly forty."
   - "Then k could be twenty, and eleven times twenty is two hundred twenty."

   Key row 1 (`fewer than 40 → 2k ≤ 40`) to the first line and row 2 to the second: `k = 20 → 11 × 20 =` on "k could be twenty",
   and `220` on "two hundred twenty". Re-run TTS for these lines only.
3. **MUST: recap L2, the caption wraps to 3 lines and the rule isn't exactly true.** "Then the marbles she gives are just
   the count of parts" is wrong as worded: the gift is 2 *parts*, which is 2k marbles, not 2 marbles. Split into 2 lines:
   - "Write both ratios with the same number of parts."
   - "Then her gift is just a count of parts, like two parts."

   The on-screen rows stay. Key `→ the gift is a count of parts` to "then her gift" in the new second line.
4. **MUST: variant-answer L7, 28 shows ~3 s early and 84 ~0.6 s early.** `Gus: 70 − 28 =` appears on "gus starts" (f 36), but "twenty-eight" is spoken at f 101.
   Fix: parts `[T\`\text{Gus: } 70\`, wf(scene,6,'seventy')], [T\`- 28 =\`, wf(scene,6,'twenty-eight')], [T\`42\`, wf(scene,6,'forty-two')]`, and
   `Mia ends with 84` → `[W('Mia ends with'), wf(scene,6,'mia ends')], [T\`84\`, wf(scene,6,'eighty-four')]`.
5. **MUST: traps L3, "at most 39" shows 1.5 s before "thirty-nine".** The label `fewer than 40 → at most 39` starts at the line start (L2).
   Fix: give it `start={wf(scene, 2, 'thirty-nine')}`, or split it so "fewer than 40 →" shows on "fewer" and "at most 39" shows on "thirty-nine".
6. **NICE: intro hook is ambiguous.** "How many marbles, at most?" right after "Ella hands Finn some marbles" sounds like
   "how many did she hand over", which is not the question. New text: "Ella hands Finn some marbles, and now Finn is ahead. How
   many in all, at most?" It's the same length, so the intro stays ≤ 8 s, and it doesn't leak anything.
7. **NICE: sol1-cap L1, `gift = 2k < 40` shows whole on "two parts".** "forty" comes 5 s later, at f 154. 40 is a given, but
   splitting is cheap: `[ac('\text{gift} = 2k'), wf(scene,0,'two k')], [ac('< 40'), wf(scene,0,'forty')]`.
8. **NICE: sol1-fixed L2, the "after" cells get their "k" before L3 justifies it.** The after cells are labelled k at a5 + 30/40, about
   5 s before "So each part is still k marbles". Fix: set `textAt={wf(scene, 2, 'k marbles')}` on both after rows (the cells
   show blank on L2, then fill with k as L3 says it). This is also the "aha" of the scene.
9. **NICE: sol1-fixed L4–L5, the top "before" rows turn into a second copy of the "after" rows.** After the slide, rows 1–2 and 3–4
   both read 5 / 6. Fix: keep faint ghosts (opacity 0.25, dashed border) of Ella's 2 moved cells at their old place on row 1
   (x 360 + 5·110 and + 6·110, y 140). Row 1 then still reads "had 7, gave 2".
10. **NICE: question card text is 46 px (<48), both in `question` and `try1`.** Use `sz={48}` (the card is 1800 wide, so 3 lines still fit;
    check that the chip row at y 690 is still clear). For try1 (w 1240), keep 46 or widen to 1300 and check that it stays clear of the countdown at x ≥ 1500.
11. **NICE: question L2, the mini-jar tag reads "5 : 6" while the voice says "seven to four".** Show `7 : 4` there until
    `wf(scene, 2, 'five to six')`, then switch to `5 : 6`, as the intro does.

Hook pattern note: the two hooks before this one in hooks.txt (whole-distance-odds, ant-box) are also setup + question.
The wording is distinct, and trap-first would rule out E, the neighbour of the answer, so the builder's choice stands. No change.

## Fixed
1. done: traps gift rows split, each gift number keyed to its word (wf thirty-two/four/six).
2. done: traps L2 split into two lines (k could be twenty, eleven times twenty is two hundred twenty); rows keyed to them (traps now has 7 lines, indices shifted).
3. done: recap L2 split into two lines, "count of parts" label keyed to "then her gift" / "a count of parts".
4. done: variant-answer L7 parts keyed to seventy / twenty-eight / forty-two and mia ends / eighty-four.
5. done: "at most 39" keyed to "thirty-nine".
6. done: intro reworded ("and now Finn is ahead. How many in all, at most?").
7. done: gift = 2k, then < 40 on "forty".
8. done: after-row k text keyed to "k marbles" (L3).
9. done: dashed ghost cells for Ella's moved parts on row 1 after the slide.
10. done: question cards 48 px (try1 card widened to 1300, clear of the countdown).
11. done: question tag shows 7 : 4 until "five to six".
Voice check passes, name_check ok, words.json regenerated, description chapters updated (5:45 total), all stills read, no FAILED.
