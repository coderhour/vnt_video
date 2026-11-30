# Review: 2026-11-29-erase-zeros-and-ones

Reviewer: independent Opus pass (SKILL §8). Duration 12050 frames = 6:41.7 (≤ 7:00).

**Maths: correct.** Re-solved blind: 9 + 180 + 401 × 3 = 1392 written; zeros 9 + 4 × 20 + 2 = 91; ones 50 + 50 + 100 = 200;
1392 − 291 = **1101** (choice B). Survivor count 400 + 400 + 301 = 1101 matches. Variant (1–400, erase 0 and 5):
1092 written, 71 zeros + 80 fives = 151, 1092 − 151 = **941** = 320 + 320 + 301. `verify.py`: all checks pass.
All four wrong choices are explained and their arithmetic is right (1192, 1301, 1092, 1111).
No answer leak: choice chips pulse evenly on the question line, no ✓ / green before sol1-answer L3, "?" box on L2,
variant card has no numbers past 1, 400, 0, 5, and 941 only fills on variant-answer L6. No figure, so no off-scale risk.
Near-twin wording check (printer-runs-out, page-digits, pages-sevens-vs-zeros): no copied lines. Shared phrases are the
series' stock ones ("When would you pick this one?", "Same answer!"). Hook wording differs from everything else in hooks.txt.

## Fixes

1. **MUST: intro is 8.07 s (242 frames), over the 8 s cap.** `narration.json` scene `intro`: change `"hold": 0.3` to
   `"hold": 0`. That makes the scene 233 frames (7.77 s). Intro's absolute frames (tape tween 196→222, QCard 206,
   ChoiceRow 214) all still fall inside the scene. Card + choices are up at 6.9 s / 7.1 s, which is fine. Re-run the timeline step
   (no new audio) and refresh the description chapter lines from tts.py. Each later chapter moves 0.3 s earlier, so check
   that "1:00 Solution 1" (now 59.6 s) still prints as the tool rounds it.

2. **MUST: the 1092 trap story doesn't add up as spoken** (traps L4). "Gave all five hundreds twenty zeros each. But one
   to ninety-nine has only nine!" tells the kid the only error is 1–99 counted as 20 instead of 9. That error alone gives
   91 + 11 = **102** zeros, not 100. The 5 × 20 = 100 story also silently drops 500's two zeros. A careful kid who just
   heard "five hundred adds two more" will notice. Fix the line so both halves are said:
   - traps L4 new text: `"That's what you'd get from twenty zeros in each of five hundreds, and none for five hundred. But one to ninety-nine has only nine!"`
   - caption override: `"That's what you'd get from 20 zeros in each of 5 hundreds, and none for 500. But 1 to 99 has only 9!"`
     (2 lines; split after "500." if it wraps to 3).
   - On screen (Traps, L4 block): add a small amber `500 → 0?` chip (size 52) at x 1300, y 310, timed to
     `t(3, 'none for')`, next to the existing `5 × 20 = 100` row, so "500" is shown when it's said.
   Re-voice that one line only.

3. **MUST: tape digits are 35 px in the question scene** (and the end of the intro tween). `TAPE_S = 0.55` × 64 px.
   Set `TAPE_S = 0.75` (digits 48 px). The strip is then ~1295 px wide (x 312–1608) and y 105–175, clear of the chapter pill,
   the "AMC 8-style · Level 5" badge and the QCard at y 205. Nothing else in Composition.tsx is under 48 px: Chip / Label
   defaults (46 / 44) are never used without an explicit `size`, and the 100–199 grid digits are 48.

4. **NICE: intro pill vanishes while "stay" is being said.** `How many digits stay?` Chip has `end={190}`, and "stay" starts
   at frame 188. The stage is empty from 190 to 206. Set `end={210}` so it hands off straight to the QCard.

5. **NICE: sol1-zeros L4 "Four hundreds give eighty": which four?** Add a muted Label (size 48) under the `4 × 20 = 80` row
   at x 400, y 320: `100s, 200s, 300s, 400s`, start `wf(scene, 3, 'four hundreds')`. (Move the 500 tape/`→ 2` row from y 380/390
   to y 400/410 if needed.)

6. **NICE: sol1-ones L2 "one in every ten numbers, so fifty": the 500 isn't shown.** Change the KaTeX to
   `500 \div 10 =` … `50` (keep it at x 800, size 60), or add `of 500` after "numbers". The line already says "fifty".

7. **NICE: sol2 L6 doesn't say why the hundreds column starts at 200.** On screen only: add a struck grey chip
   `100 to 199` (size 48) at COLX[0], y 380 in the Hundreds column, before the `500` tape (move that tape to y 450), timed to
   `wf(scene, 5, 'two hundred to')`. Its hundreds digit is a 1, so they're all erased. Optional voice tweak (keep it if re-voicing
   anyway): "Hundreds place: one hundred to one hundred ninety-nine lose their one. Two hundred to four hundred ninety-nine give three hundred…"
   (only if the line stays ≤ 2 caption lines; otherwise visual only).

8. **NICE: sol2 L5 "Even one to ninety-nine gets its eighty"** has no "where from". Change the chip text from
   `1 to 99 too: 80` to `20 to 99: 80` (same size and place). That's 1–9 with no tens digit and 10–19 erased, which is what makes it true.

9. **NICE: "Same answer!" chip bottom ≈ y 880** (sol2 L7, `y={795}`, size 52). Move it to `y={770}` so it stays above 860.

10. **NICE: traps L7 shows `200 − 10 = 190`, but "two hundred" isn't said in L6–L7.** Either say it ("Then you'd erase two hundred
    minus ten, one hundred ninety ones, …", only if re-voicing for item 2 anyway), or leave the row: 200 has been on screen as
    the ones total since sol1. Low priority.

11. **NICE: title shares "What's Left?" with `2026-11-29-root-past-a-million`** ("√1,000,000.1 − 1000: What's Left?") in the
    same batch. Optional swap: `Erase Every 0 and 1 in 1–500: What Stays? | AMC 8 Counting` (58 chars; thumb "How Many
    Survive?" still shares no key word). Or keep it: the two videos are on different topics.

## Checked and fine
- Question card + all five choices on screen at 6.9 s / 7.1 s; hook = real-world setup, no size claim, no method, no ruled-out choice.
- Captions all ≤ 2 lines; nothing over the caption band; erased digits grey-strike (never vanish); amber 0 / purple 1 throughout.
- Thumb: "How Many / Survive?" at 96 px plus big 99 / 100 / 101 chips, half-erased (amber 0s, purple 1s, grey strikes) with an eraser.
  It reads at phone size, shows no answer or choices, and shares no key word with the title.
- Chimes at the end of sol1-answer L3 and variant-answer L6; countdowns 5 = hold 5.
- meta.json: title 59 chars, hook first, ends "| AMC 8 Counting", no answer; description line 1 = question, line 2 = skill check link,
  method line ends "(Level 5 of 5)"; chapters each ≥ 10 s (shortest: "Your turn" 18.7 s, "Recap" 16 s); pinned_comment present;
  `"mp4": "pending"` correct.

## Fixed
1. done: intro `hold` 0.3 -> 0 (video now 12112 frames = 6:44; chapters 0:59 / 3:18 / 4:22 / 5:25 / 5:43 / 6:27, meta description updated).
2. done: traps L4 re-voiced and captioned as specified; amber `500 → 0?` chip at `none for`; `5 × 20` / `100` re-keyed to `twenty zeros` / `five hundreds`.
3. done: `TAPE_S` 0.75.
4. done: intro pill `end={210}`.
5. done: muted `100s, 200s, 300s, 400s` label (500 row moved to y 410/420).
6. done: ones-place equation now `500 ÷ 10 = 50`.
7. done (visual only, no voice change): struck `100 to 199` chip in the hundreds column, 500 tape moved down.
8. done: chip text `20 to 99: 80`.
9. done: "Same answer!" chip y 770.
10. skipped: low priority, 200 already on screen.
11. skipped: optional title swap.
