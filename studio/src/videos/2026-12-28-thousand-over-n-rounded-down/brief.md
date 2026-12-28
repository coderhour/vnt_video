# Build brief: 2026-12-28-thousand-over-n-rounded-down

Question `amc_practice_amc10_number_theory_template:c4-120` (level 4). Answer **D = 62** (index 3). Variant (500 over n) answer **43**.
Parent (TWIN): `2026-11-30-floor-2026-over-k` (2026 over k, answer 89). Copy its `Composition.tsx`, then change every number and letter below.
`narration.json` (58 lines) and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860,
maths >= 48 px, `caption_digits` on. Badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the
END of each reveal line (sol1-big L6, sol2 L7, variant-answer L5). The bank has no figure.

Prompt (verbatim): "How many different values does \(\left\lfloor \frac{1000}{n}\right\rfloor\) take as \(n\) runs over the integers from \(1\) to \(1000\)?
(Here \(\lfloor x\rfloor\) is the greatest integer not more than \(x\).)"
Choices: A \(31\), B \(32\), C \(61\), D \(62\), E \(63\).

## What differs from the parent (leftover dangers)
- The letter is **n**, not k, everywhere (axes, table, cards, formulas). The definition uses x, not y.
- The parent's square-root pair was 45, 45: value 45 at k = 45. Here `floor(1000/31) = 32` and `floor(1000/32) = 31`: the groups are 31 and 31 and
  share nothing. The first group has drops > 1 all the way through n = 31 (31 x 32 = 992 < 1000); the parent stopped the drop test at 44.
- The hook is a TIE (31 values each): no "wins" crown. In sol1-big L7 `FigA` shows "31 values" twice with an amber "tie!" tag between the blocks.
- Traps B, C and E have new stories; C has two lines and E one.
- The parent's variant was 1000 over k, so the variant here is 500 over n. There the value at n = 22 is 22 itself, so 22 must be counted in one group only.
- Recap formula: `\lfloor N/n \rfloor` with the divider `\sqrt{N}` (the parent's n over k would clash with this question's n).

## Not on screen too early
- 62, "31 + 31" or a tick on D: not before sol1-big L6 (the choice row shows 62 unmarked). "31 values": green not before sol1-small L3, purple not before sol1-big L4.
- intro..try1: no drop formula, 992, 1056, dot plot or group counts.
- variant / try2: no 22, 462, 506. 43 not before variant-answer L5.

## Figure A: split bar (intro, question, sol1-big L7), NOT to scale, with the parent's break mark and coordinates
Green block x 100-330 "n = 1 … 31", label "n up to 31". Purple block x 350-960 "n = 32 … 1000", label "all bigger n". A "?" bubble under each.
`\left\lfloor \dfrac{1000}{n} \right\rfloor` above, centre (530, 230).

## Figure B: exact dot plot (sol1-small, sol1-big), n = 15 to 60, tagged "zoom: n = 15 to 60"
`PX(n) = 120 + (n - 15) * 19.5` (15 -> 120, 31 -> 432, 32 -> 451.5, 60 -> 997.5). `PY(v) = 700 - (v - 15) * 10` (66 -> 190, 32 -> 530, 31 -> 540, 16 -> 690).
The horizontal axis is at y = 714. Dashed divider at x = 442 (n = 31.5), top label `31^2 = 961`. n ticks 15, 31, 45, 60; value ticks 66, 32, 16.
The label for 31 on the n-axis sits under n = 31. Dots n <= 31 green (17 dots), n >= 32 purple (29 dots), y = PY(floor(1000/n)):
15:66 16:62 17:58 18:55 19:52 20:50 21:47 22:45 23:43 24:41 25:40 26:38 27:37 28:35 29:34 30:33 31:32 | 32:31 33:30 34:29 35:28 36:27 37:27 38:26
39:25 40:25 41:24 42:23 43:23 44:22 45:22 46:21 47:21 48:20 49:20 50:20 51:19 52:19 53:18 54:18 55:18 56:17 57:17 58:17 59:16 60:16
Compute them with `Math.floor(1000 / n)`. The 16:62 dot is a value on the plot, not the answer: give it no label.
Value ladder on the left axis: green ticks have gaps at the top (66, 62, 58...), purple ticks 31 down to 16 have none.

## Scenes
- **intro**: Figure A from frame 0, small "round down" tag. L0 pulses green on "up to thirty-one", purple on "all bigger n", both "?" bounce on "Guess now".
- **question**: the card and choice row slide in during L0-L1. L1 pulse the floor expression. L2 "round down to a whole number" tag. L3 mark "from 1 to 1000" and
  "different values". L4 pulse A, B, C; L5 pulse D, E.
- **asked**: L0 slots n = 1, 2, 3, …, 1000 with grey covered values, "1000 answers". L1 repeats fade, tag "count DIFFERENT".
- **sol1-list**: L1 rows `n = 1 -> 1000`, `n = 2 -> 500`. L2 `n = 3 -> 333`, tag "drops by hundreds". L3 `n = 501 -> 1`, dots, `n = 1000 -> 1`.
  L4 tag "500 choices of n -> ONE value", then "? the switch". L5 `31^2 = 961 < 1000`, then `\sqrt{1000}` tagged "a bit over 31" (no decimal).
- **sol1-drop**: L0 `1000/n - 1000/(n+1)`. L1 `= (1000n + 1000 - 1000n) / (n(n+1))`, strike both `1000n`. L2 boxed `= 1000/(n(n+1))`, "the drop".
  L3 `n = 1: 1000/(1·2) = 500`, tick; the table arrow gets "-500".
- **sol1-small**: Figure B, green dots. L0 `n <= 31: n(n+1) <= 31·32 = 992`. L1 `1000/992 > 1`, tag "drop > 1" (no decimal). L2 ladder ticks, each new.
  L3 "n = 1 to 31: 31 different values", dot (31, 32) pulses with `\lfloor 1000/31 \rfloor = 32`.
- **sol1-big**: L0 purple dots; `n >= 32: n(n+1) >= 32·33 = 1056`. L1 `1000/1056 < 1`, tag "drop < 1". L2 inset with n = 44, 45, 46 (values 22, 22, 21): "stays",
  "down 1", no numbers. L3 dot (32, 31) pulses with tag 31; chip "n = 1000 -> 1". L4 ladder 31 down to 16, then "... down to 1"; "31 values: 1 to 31".
  L5 divider at value 31.5 (y = 535): "32 and up" / "31 and below". L6 boxed `31 + 31 = 62`, tick on D. L7 Figure A, counts and "tie!".
- **sol2**: L0 arrow value -> n. L1 `10 <= 1000/n < 11`. L2 `1000/11 < n <= 1000/10`, grey note `90.9… < n <= 100`. L3 number line n = 86 to 104, x = 120 + (n - 86)·48,
  window from 90.91 to 100 (91 to 100 = 10 green dots, 91 and 100 labelled; include the dot at the right edge), "window for 10".
  L4 `width = 1000/v - 1000/(v+1) = 1000/(v(v+1))`, "same formula!" beside `1000/(n(n+1))`. L5 `v <= 31: width > 1`; mini line n = 30 to 34, window for 31 =
  (31.25, 32.26], holding the dot 32; "every value up to 31 appears". Sliding the window is fine if one dot is always inside. L6 `v >= 32: n <= 31`, `width < 1`;
  window for 32 = (30.30, 31.25], holding only n = 31. L7 boxed `31 + 31 = 62`. L8 tip card "Pick this when: does a value appear at all?".
- **traps**: five cards, D stays green `62 = 31 + 31`. L0 A `31`: "only one group". L1 B `32`: "stopped at n = 32" (the values 1000 down to 31).
  L2 C `61 = 31 + 31 - 1`: "took one away". L3 beside C: "first group ends at 32 | second starts at 31", cross. L4 E `63 = 32 + 31`: "value 31 counted twice".
- **variant**: card `\lfloor 500/n \rfloor, n = 1 … 500`, "How many values?"; L1 pulse. **try2**: the card and countdown.
- **variant-answer**: L0 `22^2 = 484 < 500`. L1 `n <= 21: n(n+1) <= 21·22 = 462 < 500`. L2 "21 drops > 1, n = 1 to 22: 22 values" (green).
  L3 `n >= 22: n(n+1) >= 22·23 = 506 > 500`, "drop < 1". L4 `\lfloor 500/22 \rfloor = 22`, `\lfloor 500/23 \rfloor = 21` "down to 1: 21 values" (purple). L5 boxed `22 + 21 = 43`.
- **recap**: L0 `\lfloor N/n \rfloor` with divider `\sqrt{N}`. L1 green "every n: a new value", purple "walks down to 1, no skipping".
  L2 tag "count both, middle value once", `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Traps in one line each
A 31: one group only · B 32: distinct values for n = 1 to 32, then stops · C 61: subtracts 1 for a shared value, but 32 and 31 differ ·
E 63: 32 values through n = 32 plus the 31 values 31 to 1, so the value 31 (only from n = 32) is counted twice.

## Thumb
Chip "AMC 10 Practice", hook **"Spot the Repeats"** ("Repeats" red). Figure: `\left\lfloor \dfrac{1000}{n} \right\rfloor` big, and under it three rows
`1 -> 1000`, `2 -> 500`, `3 -> 333`, then dots and a big "?". No split bar, no 31, no 62. Title: "1000 Divisions, How Many Answers? | AMC 10 Number Theory".

## As built (differences from the plan above)
- Word timings from `words.json` (`wf`, `lineEnd`) key every reveal; `EqSplit` shows totals only when spoken. Reworded: sol2 L3 "That's every n from ninety-one…" -> "So n can be any whole number from ninety-one to one hundred. A whole window!" (TTS dropped "n").
- Question card + choices are on screen by frame 33 of `question` (absolute ~240); `asked` and both pauses keep the question card and choices visible (no figure: the bank has none).
- `asked` list is a left column (slots n=1, 2, 3, …, n=1000, 8 grey boxes) beside the card. Figure B labels are 48 px; value ticks 66 / 32 / 16.
- sol1-list: `\sqrt{1000}` + "a bit over 31" at "square root", then `31^2 = 961` + `< 1000`. sol1-big L5 divider labels "32 and up" / "31 and below"; choice row at y=782.
- sol2 mini line n = 30..34 has number labels; windows for 31 (slides, then stops on (31.25, 32.26]) and 32 (holds only n = 31). traps C extra: two amber lines instead of a mini plot.
- variant-answer rows at x=100, y 130..615, boxed at y=720. Recap uses `\lfloor N/n \rfloor` and `\sqrt{N}`.
- Thumb: floor, three rows (1 -> 1000, 2 -> 500, 3 -> 333), dots, "?"; hook "Spot the Repeats".
