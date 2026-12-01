# Builder brief: 2026-12-01-flip-or-subtract

Question `amc_practice_amc10_algebra_template:c6-121`: start with a positive rational x; if x ≥ 1 subtract 1, if 0 < x < 1 replace x by 1/x;
stop at 0 (example 3/2 → 1/2 → 2 → 1 → 0 = 4 steps). How many positive rationals reach 0 in exactly 12 steps?
Choices A 55, B 89, **C 144** (correct_index 2), D 233, E 377. `verify.py` passes (brute force over all p/q ≤ 400 → 144; tree rows,
S/F-word bijection, trap values and the variant (13) all asserted).
59 narration lines, `caption_digits: true`. Hook pattern: **real-world setup** (as assigned: Maya's calculator game).
Sign-off: "Happy solving!" (`<SignOff start={at("recap", 2, 0.1)} text="Happy solving!" />`). No bank figure (algebra): the figures below are ours.
Duplicate check: no existing video uses this problem; the Fibonacci staircase videos (2026-10-31-coin-staircase, 2026-11-19-steps-one-three-move,
2026-11-29-stair-moves-by-three) count climbs, not a backward tree of a forced process.

## Visual language
- Colours: subtract / "+1" = primary green #0cc281; flip = secondary purple #7b61ff; "big" (> 1) numbers get an amber ring (#f5a524);
  traps red #ef4343; correct green #21c45d. Text #333.
- **Calculator prop** (intro, question, thumb): a rounded calculator ~420×560 with a screen (KaTeX number ≥ 96 px) and two big buttons
  "−1" (green) and "flip  ⅟x" (purple; label "flip" + `\tfrac{1}{x}` is fine, ≥ 48 px).
- **Chain strip**: numbers as KaTeX chips joined by arrows labelled with a small S (green) or F (purple) under each arrow.
- **Backward tree** (sol1): rows top→bottom = steps from zero. All fractions as `\dfrac` KaTeX ≥ 56 px, nodes as rounded chips.
  Edges: green = "+1" (undo subtract), purple = "1/y" (undo flip). Coordinates (left panel, stage 0–1100 wide):
  row0 `0` (612, 140) · row1 `1` (612, 250) · row2 `2` (612, 360) · row3 `3` (395, 470), `1/2` (830, 470) ·
  row4 `4` (250, 580), `1/3` (540, 580), `3/2` (830, 580) · row5 `5` (160, 700), `1/4` (340, 700), `4/3` (540, 700), `5/2` (740, 700), `2/3` (920, 700).
  Parents (all checked in verify.py): 0←1 (+1); 1←2 (+1); 2←3 (+1), 2←1/2 (flip); 3←4 (+1), 3←1/3 (flip); 1/2←3/2 (+1, NO flip edge: 1/2 is not > 1);
  4←5 (+1), 4←1/4 (flip); 1/3←4/3 (+1 only); 3/2←5/2 (+1), 3/2←2/3 (flip).
  Big (> 1, amber ring): 2, 3, 4, 3/2, 5, 4/3, 5/2. Small (< 1): 1/2, 1/3, 1/4, 2/3. The number 1 is neither (no ring).
  (The edges go DOWN to the parent, i.e. the earlier number; label the arrow direction "before" so nobody reads the tree as the forward process.)
- **Count column** (right panel, x ≈ 1300–1820): "row n → count", rows 1–12, KaTeX ≥ 56 px, two columns if needed (rows 1–6 | 7–12) so it stays above y ≈ 860.

## Scenes
**intro** (chapter "The question", L1–2, ≤ 8 s): calculator on screen from frame 0, screen shows 3/2. L1: press "−1" (screen 1/2), press "flip" (screen 2)
— a quick demo of the two buttons; screen ends on 0 by the end of L1 (presses: −1, flip, −1, −1; each press lights the button). L2: the screen shows "?" and a
counter "12 moves" pill pops next to it.
**question** (L3–9): full question card by ~8 s (prompt in KaTeX, compact): rule box with two rows "x ≥ 1 → x − 1" (green) and "0 < x < 1 → 1/x" (purple),
"stop at 0". L5: the example chain strip `3/2 → 1/2 → 2 → 1 → 0` builds arrow by arrow, arrows labelled S, F, S, S (letters small; they pay off in sol2).
L6: "4 steps" brace under the chain; "exactly 12 steps?" highlighted (Mark sweep). L7–8: choice row A 55 · B 89 · C 144 · D 233 · E 377 (≥ 48 px), each lights as read.
L9: name line, no visual change.
**asked** (L10–11): L10: next to the rule box, a small note "one rule applies each time → one path per number". L11: goal pill "count starts with path length = 12".
**try1** (L12): pause card, `<Countdown seconds={5}>`, question + choices still visible.

**sol1-undo** (chapter "Solution 1: run it backward", L13–18): L13: the example chain strip runs in reverse (arrow reverses, "backwards" label).
L14: chip `0`, above it (earlier) chip `1` with green arrow "+1"; a faded flip arrow into 0 gets a red ✗ ("1/x is never 0").
L15: a generic chip `y`, two empty slots above it. L16: left slot fills `y + 1` (green arrow, "✓ always"; small check line `y+1 \ge 1 \to` subtract `\to y`).
L17: right slot fills `\dfrac{1}{y}` (purple arrow) with condition tag `y > 1`. L18: mini number line 0 — 1 — 2: a dot below 1 jumps (purple arc) to above 1, "flips land above 1".
**sol1-tree** (L19–24): build the tree at the coordinates above, one row per line: L19 rows 0–1; L20 row 2 (`2`) + a faded purple stub on `1` crossed out
("1 is not > 1"); L21 row 3 (`3`, `1/2`); L22 row 4 (`4`, `1/3`, `3/2`) — `3/2` pulses gold ("our example!"); L23 row 5 (five chips). Count column fills rows 1–5:
1, 1, 2, 3, 5 as each row appears. L24: label "Fibonacci?" with a "?" that stays until L29.
**sol1-why** (L25–30): L25: amber rings appear on all big chips (2, 3, 4, 3/2, 5, 4/3, 5/2); every green-arrow parent from row 2 down is ringed — highlight that all
green arrows end on a ringed chip. L26: purple-arrow parents (1/2, 1/3, 1/4, 2/3) flash "< 1, no ring". L27: bracket row 4's big ones (4, 3/2 → 2 chips)
against row 3 (2 chips): "big in row 4 = all of row 3", one-for-one lines. L28: equation pill `\text{row } n = (\text{row } n-1) + (\text{big in row } n-1)`.
L29: second pill `\text{big in row } n-1 = \text{row } n-2` → final `c_n = c_{n-1} + c_{n-2}` (boxed); the "?" on "Fibonacci?" turns into "✓".
Show it on numbers: 5 = 3 + 2 next to row 5. L30: small note "forward path is unique → no repeats".
**sol1-count** (L31–33): the count column extends 1, 1, 2, 3, 5, 8, 13, 21 (L31), 34, 55, 89, **144** (L32; row 12 boxed). Each new entry shows "= a + b" faintly.
L33: answer reveal: choice C 144 green, chime at END of L33, the strongest motion beat. (Rows 10 and 11 show 55 and 89 as plain row counts; do not
colour them as choices.)
**sol2** (chapter "Solution 2: spell the path", L34–45): L34: chain strip `3/2 → 1/2 → 2 → 1 → 0` again; letters under arrows. L35: the word **S F S S** pulls out
big (≥ 96 px), green S / purple F. L36: an "F F" tile with a red ✗ and the reason chip "after a flip: > 1 → must subtract". L37: the last two slots of a 12-slot
word bar get locked as "S S" (lock icons); note "flip → never exactly 1". L38: a 12-slot bar: slots 1–10 empty ("free, no F F"), slots 11–12 locked S S.
L39: arrow from the bar back to a number chip: "word → undo from 0 → one start". L40–41: two cases: "…S" (add S to a length n−1 word) and "…SF" (add SF to a length
n−2 word) → `w_n = w_{n-1} + w_{n-2}`. L42: base words listed: length 1: S, F (2); length 2: SS, SF, FS (3) (FF struck red). L43: lengths 1–10 counter:
2, 3, 5, 8, 13, 21, 34, 55, 89, 144. L44: "10 free letters → 144" boxed, choice C green again (no chime or a softer one). L45: tip pill "forced moves → spell the path, count the words".
**traps** (chapter "Common traps"), one red trap card per line, each with its little working:
- L46 A 55: "55 = row 10 → 10 steps, not 12" (count column with row 10 highlighted red, row 12 = 144 shown faintly).
- L47 B 89: chain of 12 chips (numbers) with only 11 arrows between them: "12 numbers = 11 moves → row 11 = 89".
- L48 D 233: 12-slot bar with only slot 12 locked: "11 free letters → 233" (the 11th slot shown unlocked, red).
- L49 E 377: 12-slot bar with no locks: "12 free letters → 377".
**variant-q** (chapter "Your turn: a variant", L50–51): calculator again with rule box; question card "less than 1, exactly 9 steps: how many?" (LESS highlighted).
**try2** (L52): pause card, Countdown 5.
**variant-a** (L53–56): 9-slot bar. L53: slots 1–2 lock "F S" (reason: below 1 → flip first, flips land above 1 → subtract). L54: slots 8–9 lock "S S"; slots 3–7 = "5 free".
L55: counter 2, 3, 5, 8, **13** → reveal 13 (green, chime at END of L55). L56: tree check pill: "row 9: 34 = 21 big + 13 small" (13 in green).
**recap** (chapter "Recap", L57–59): L57 card "Forced moves? Run it backwards and count the branches." L58 card with `c_n = c_{n-1} + c_{n-2}` and the strip
1, 1, 2, 3, 5, …, 144. L59: `<SignOff start={at("recap", 2, 0.1)} text="Happy solving!" />`.

Never let a counter or animation pass through 144 before L32 / show a choice value as an answer before L33.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook (96 px): **"Flip or Minus 1?"** (shares no key word with the title "12 Steps to Zero: How Many Fractions? | AMC 10 Recursion").
Figure: the calculator prop big, screen showing a large "?" and its two buttons "−1" (green) and "flip" (purple) prominent; to its right a short chain
"? → … → 0" with a "12" badge on the dots. No 144, no Fibonacci list, no choice row, no tree counts.

## Title (meta.json)
Pairs considered: (1) "12 Steps to Zero: How Many Fractions? | AMC 10 Recursion" / "Flip or Minus 1?" ← chosen; (2) "Flip or Subtract 1: Which Fractions Take 12 Steps?
| AMC 10 Recursion" / "12 Moves to 0?" (69 chars, too long); (3) "Flip It or Subtract 1: Count the 12-Step Fractions | AMC 10" / "Which Start?" (no topic word);
(4) "Hidden Fibonacci in a Fraction Game | AMC 10 Recursion" / "12 Moves to 0?" (gives the method away); (5) "Think It's 233? Count the 12-Step Fractions | AMC 10 Algebra"
/ "Flip or Minus 1?" (trap-first clashes with the real-world hook). (1) beat (5): the puzzle reads in ~37 chars and "Recursion" is the search word a parent types.
Query test: "AMC 10 recursion problem" (title), "reciprocal subtract 1 steps to zero" (description line 1), "AMC 10 Fibonacci counting" (description line 3).
meta.json description has a "CHAPTERS" placeholder line for the chapter list.
