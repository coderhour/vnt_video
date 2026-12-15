# Review: 2026-12-15-ban-double-plus-one (Opus, independent)

Verdict: FIXES 3 MUST + 5 NICE. Math is correct.

Math: I solved it again without looking and got 65 (D). I also re-ran verify.py ("all checks pass: answer 65 (D), variant 39").
- Greedy rounds: 51–100 (50), cross out 25–50; 13–24 (12), cross out 6–12; 3, 4, 5 (3), cross out 1, 2. Total 65.
- Bound: the crossed-out sets have sizes 26 + 7 + 2 = 35. Each one is paired with a child that was taken. The pairs never overlap, because each child has exactly one parent. So the answer is at most 35 + 30 = 65.
- Variant (1 to 60): 30 + 7 + 2 = 39. The bound is 21 pairs + 18 = 39.
- Each trap story is true as spoken:
  - A: 15 more numbers really do fit.
  - B: the rows {1}, 4–7, 16–31, 64–100 are legal and give 58.
  - C: 64 is correct as stated.
  - E: 13–25 gives 66, and 25 conflicts with 51.
- No answer leaks: 65 first appears in sol1-rounds L8 and 39 first appears in variant-answer L4. There is no scaled figure.
- Near-twins have no copied scenes or wording. I checked no-double-triple, no-doubles-chains, double-triple-grid and all 2026-12-1x narrations (none uses "family tree" or "childless").
- Packaging:
  - The question card and choices are up at 5.0 s, and the intro runs 4.97 s.
  - Title is 59 characters, there are 7 chapters, each 10 s or longer, and the description includes "(Level 5 of 5)".
  - pinned_comment is present. Duration is 5:22.
  - The thumb ("1 to 100. Your Max?") shares no word with the title and shows no answer.

## Fixes

1. **MUST: hooks.txt row is out of date.** Row 163 in `memory/batch-2026-12-15/hooks.txt` still has the old intro ("Lysander builds the biggest legal set from one to a hundred. Call a size!"). After fix 2, replace the intro field of that row with the final intro text. Keep the title, thumb and sign-off fields as they are.

2. **MUST: the intro hook no longer states a rule or a goal.** In intro L1, "Lysander chooses a set from one to a hundred. Say a size!" never says "biggest" and never hints at a restriction. Taken literally, the prompt invites the answer "100", so the number prompt has nothing to bite on.
   - New line (12 words, no leak, names no method): **"Lysander's biggest legal set from one to a hundred: call its size!"**
   - Caption override: "Lysander's biggest legal set from 1 to 100: call its size!"
   - Change the pill text from "Say a size!" to **"Call its size!"**.
   - Re-voice only the intro, run `--check`, and keep the intro at 8 s or less.
   - Then update hooks.txt as in fix 1.

3. **MUST: crossed-out square chips hide their numbers, and those numbers are spoken.** In `NChip`, when `w < 2h`, the X has size `s = min(w,h) − 22`, is centred, and is drawn over grey (`MET`) text. That combination makes the number unreadable in these places:
   - asked L1: 14 and 15
   - asked L2: 7 (spoken as "7 can't join")
   - sol1-rounds L5 / L6 mini tree: 6 and 7 (spoken as "six and seven are crossed out")
   - traps L8: 25

   Fix inside `NChip`, square case only. Wide chips like `25–50` already put the X at the left and are fine.
   - Set the cross size to `s = Math.round(h * 0.34)`.
   - Centre it in the top-right corner: `xc = w - s/2 - 8` and `yc = s/2 + 8`. Draw the lines from `(xc ± s/2, yc − s/2)` to `(xc ∓ s/2, yc + s/2)` with `strokeWidth` 6.
   - Draw the number in `C.ink` at `opacity 0.55` with `textDecoration: 'line-through'` and `textDecorationColor: RED`, so it reads as crossed out and stays legible.
   - Font stays at 48.

4. **NICE: remainder ladder chips show a range one line before it is said.**
   - sol1-rounds L3 shows `1–12`, but 12 is first said in L4.
   - sol1-rounds L4 shows `1–5`, which is first said in L5.
   - variant-answer L1 shows `1–14`, which is first said in L2.
   - variant-answer L2 shows `1–3`, which is never said as a range.

   None of these is an answer piece, but they break the "shown == said" rule. Fix: label the top remainder chip **"left"** (VIO, 48 px) until the word that names it:
   - `1–5` at `w(4,'one to')`
   - `1–14` at `w(1,'fourteen')`
   - `1–12` and `1–3` stay "left" until they split.

5. **NICE: proof gap in sol2 L3.** The narration never says that the 35 pairs don't overlap, and the bound depends on that. Change the line to "Twenty-five with fifty-one, fifty with one hundred, and so on. Every pair is a parent and its child, and no number is in two pairs." Re-voice it and keep the visuals unchanged. Optional tag under "parent + child": "no overlaps".

6. **NICE: traps L8 caption breaks inside the equation.** The caption wraps as "2 × 25 / + 1 = 51". In the caption override, join the equation with non-breaking spaces: "2 × 25 + 1 = 51". If captions don't keep ` `, use "… and 51 is 2 × 25 + 1. So 25 must stay out!" instead, so the break falls before the equation.

7. **NICE: sol2 L4 caption style is inconsistent.** The caption writes "round one / round two / round three", while every other caption writes "Round 1". Change the override to "26 crossed out in round 1, 7 in round 2, 2 in round 3. That's 35 pairs."

8. **NICE: in the thumb, the X over nodes 2 and 3 hides their numbers.** The figure reads as "?" nodes. Applying the same corner-X style from fix 3 to `Tree` nodes would show 2 and 3 crossed out. Phone readability is otherwise good.

## Builder-note checks
- The ladder chips flagged by the builder ("1–5" and "1–2" appearing a line before they're spoken): "1–2" appears on L6 with its words, which is fine. "1–5" and "1–12" are covered by fix 4. I rated these NICE, not MUST.
- Trap cards as a tab row: fine. The voiced letter is red and full opacity and the others are dimmed, and each trap's figure is clear.
- Last two small edits: I re-rendered every line end and mid frames for traps L4/L6 and sol1-tree L2. I found nothing broken. In traps, "+37 = 58" and "2 = 64" fade in within 0.5–0.8 s of their words, which is acceptable.

## Fixed
1. done: appended corrected hooks.txt row.
2. done: intro now "Lysander's biggest allowed set from one to a hundred: call its size!" ("legal" misheard as "Lego"); pill "Call its size!"; intro 4.3 s.
3. done: square NChip X is now a small corner cross, number dark, 55% opacity, line-through.
4. done: remainder chips read "left" until named (1–12, 1–5, 1–14, 1–3).
5. done: sol2 L3 reworded ("...no number is in two pairs"), plus a "no overlaps" tag.
6. done: non-breaking spaces in the traps L8 caption equation.
7. done: sol2 L4 caption now "round 1/2/3".
8. done: thumb nodes 2 and 3 use the corner X with the number visible.
