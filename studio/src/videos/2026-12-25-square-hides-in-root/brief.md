# Builder brief: 2026-12-25-square-hides-in-root
Question `amc_practice_amc10_algebra_template:c2-009` (AMC 10, level 4).
How many integers x satisfy √(x+3−4√(x−1)) + √(x+8−6√(x−1)) = 1?
Core trick: t = √(x−1) turns both inside parts into perfect squares, so |t−2| + |t−3| = 1 → 2 ≤ t ≤ 3 → 5 ≤ x ≤ 10.

Choices A 2, B 5, C 6, D 7, E 10. **Answer 6 (C)**: x = 5, …, 10. Variant: √(x−1−2√(x−2)) + √(x+7−6√(x−2)) = 2 → **9** (x = 3, …, 11).
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4. `verify.py` asserts every number below. Line refs are `scene[line]`, 0-based.
Hook pattern: **surprise** (as assigned): the equation has endlessly many real solutions (every x from 5 to 10). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.

## Global rules
- Colours: t and the small root = purple `#7b61ff`; first big root / distance to 2 = green `#0cc281`; second big root / distance to 3 = orange `#f59e0b`. Red `#ef4343` only for traps and "too big".
- Equation: `\sqrt{x+3-4\sqrt{x-1}}+\sqrt{x+8-6\sqrt{x-1}}=1`, ≥ 64 px on cards; on the working scenes it stays pinned at the top (≥ 48 px).
- Never show t or the name "t" before `sol1-name[0]`; no perfect square before `sol1-name[3]`; no range for t before `sol1-walk[5]`; no 5 … 10 range before `sol1-count[1]`; no count 6 and no highlight on choice C before `sol1-count[3]`. No variant numbers 1, 3 (flags), 3 … 11 or 9 before their lines in `variant-sol`.
- No live readout of x, t or the total while the walker moves (values pass through choices). Move, stop, then show.
- t can be any real number from 2 to 3, never drawn as jumping only between whole numbers. x here is an integer only when we count.
- **Street(unit, t0, flags)** = one reusable component: horizontal line at y = 600, a walker dot "t" (purple), flags as poles with their number under the line, two distance bars above the line (first flag's bar at y = 500, second at y = 440, so they never overlap).
  - Wide: 300 px per unit, t = 0 at x = 210, so 2 at 810, 3 at 1110, 5 at 1710. The line starts at 0 (t is never negative).
  - Zoom (for sol1-count, sol1-check): 800 px per unit, t = 1.5 at x = 160, so 2 at 560 and 3 at 1360. Integer x sits at t = √(x−1): x = 4 → 346, 5 → 560, 6 → 749, 7 → 920, 8 → 1077, 9 → 1223, 10 → 1360, 11 → 1490. The spacing is uneven on purpose; don't even it out.
  - Variant: 300 px per unit, t = 0 at x = 360, flags 1 at 660 and 3 at 1260.

## Scenes
**intro** (chapter "The question", ≤ 8 s). Frame 0: the full equation, big, centred. [0] an ∞ pill "endless solutions" pops beside it. [1] pill "integers: ?". No interval, no example values.

**question** (hold 0.5). Full question card from the first frame (sentence + equation). [0] highlight inside the first big root. [1] highlight inside the second. [2] highlight "= 1" and "integers x". [3] choice row A 2, B 5, C 6, D 7, E 10, neutral. [4] name line, no change.

**asked** [0]: chip "integers: …, −1, 0, 1, 2, …" (tag "no fractions") and goal pill "How many x work?".

**try1** pause: question card + choices, `<Countdown seconds={5}>`.

**sol1-name** (chapter "Solution 1: Name the root").
[0] both small roots glow purple, then `t=\sqrt{x-1}`; both spots in the equation change to t: `\sqrt{x+3-4t}+\sqrt{x+8-6t}=1`.
[1] `t\ge 0`, `t^2=x-1`, `x=t^2+1` (boxed, stays).
[2] row 1: `x+3-4t = (t^2+1)+3-4t`, x travels out and t²+1 drops in, then 1 + 3 merge into 4. [3] row 2: `= t^2-4t+4`, then `= (t-2)^2`, side check `(t-2)(t-2)=t^2-2t-2t+4`.
[4] second column, orange: `x+8-6t = (t^2+1)+8-6t = t^2-6t+9 = (t-3)^2` (one row per "="), side check `(t-3)(t-3)=t^2-3t-3t+9`.

**sol1-distance** (hold 0.5).
[0] `\sqrt{(t-2)^2}+\sqrt{(t-3)^2}=1`. [1] side card `(-4)^2=16`, `\sqrt{16}=4`, and `\sqrt{16}=-4` struck out in red. [2] `\sqrt{a^2}=|a|`. [3] mini number line with one flag at 2, a dot t to its right, green bar labelled `|t-2|`. Then a dot to its left, same label (distance either way).
[4] `|t-2|+|t-3|=1`, with "distance to 2" under the first piece and "distance to 3" under the second. It stays pinned.

**sol1-walk** (hold 0.5). Wide Street, flags 2 and 3.
[0] flags pop, a brace between them labelled "gap 1", walker appears at t = 4 with no bars yet. [1] walker goes to t = 2.4 and stops; the green bar (2 → t) and the orange bar (t → 3) together cover the gap; tag "total = 1 ✓"; then it stops at 2.7: same tag.
[2] walker on flag 2, tag `0+1=1`; then on flag 3, tag `1+0=1`. [3] walker at t = 1.2; orange bar runs to 3 and is longer than the gap; red tag "more than 1". [4] walker at t = 4.1; green bar runs back to 2, longer than the gap; red tag "more than 1".
[5] segment from 2 to 3 fills purple with solid end dots; `2\le t\le 3`.

**sol1-count** (hold 1).
[0] rows `2\le t\le 3` → `4\le t^2\le 9` (tag "t ≥ 0, so squaring keeps the order") → `4\le x-1\le 9`. [1] `5\le x\le 10`. [2] zoom Street (y = 600; rows shrink to the top): ticks for x = 5, 6, 7, 8, 9, 10 light one by one on the words, labels under the line. [3] counter 1–6 above the ticks, Answer badge "C · 6", chime at the END of the line.

**sol1-check**. Zoom Street, tick 7 at x = 920 px, walker there.
[0] `t=\sqrt{7-1}=\sqrt 6`, `\sqrt4<\sqrt6<\sqrt9`. [1] bars labelled `\sqrt6-2` and `3-\sqrt6`; row `(\sqrt6-2)+(3-\sqrt6)=3-2=1`, strike BOTH √6.

**sol2-zones** (chapter "Solution 2: Split into zones"). Left: a 3-row table (zone, equation, result). Right: graph of the total y = |t−2| + |t−3|, origin (1240, 760) px, 110 px per unit both ways, t and y from 0 to 5. Points (0, 5), (2, 1), (3, 1), (5, 5). Dashed line y = 1.
[0] empty table and axes, zones shaded: t < 2, 2 to 3, t > 3; `|t-2|+|t-3|=1` pinned. No curve yet.
[1] row 1: `t<2`, `t-2<0,\ t-3<0`, "flip: 2 − t and 3 − t". [2] `(2-t)+(3-t)=5-2t`, `5-2t=1`, `t=2`; the graph draws from (0, 5) to (2, 1) with an OPEN dot at t = 2. [3] row 1 result "none ✗".
[4] row 2: `2\le t\le3`, "flip: 3 − t". [5] `(t-2)+(3-t)=1`, strike both t's; graph draws the flat floor from (2, 1) to (3, 1), end dots now solid; result "every t ✓".
[6] row 3: `t>3`, `(t-2)+(t-3)=2t-5`, `2t-5=1`, `t=3`; graph draws from (3, 1) to (5, 5). [7] result "none ✗" (the solid dot at 3 belongs to the middle zone).
[8] flat floor glows; `2\le t\le3` → `5\le x\le10` → "6 integers" with the C chip, chime at the end. [9] pill "Messier pieces? Split into zones."

**traps** (chapter "Common traps"). One card per choice, red border, letter + value.
- [0–1] **A 2**: `t=2\to x=5`, `t=3\to x=10`; [1] ticks 6, 7, 8, 9 between them turn green, `x=7:\ t=\sqrt6`.
- [2] **B 5**: `10-5=5` in red, then `10-5+1=6`; dots 5 … 10 with one end greyed, then restored.
- [3–4] **D 7**: `5,\dots,10,11` with 11 circled red; [4] zoom Street, tick 11 at 1490 px, right of flag 3; `t=\sqrt{10}>\sqrt9=3`, "total more than 1 ✗".
- [5–6] **E 10**: `(t-2)+(t-3)=1` with a red note "bars missing" ; [6] `2t-5=1`, `t=3`, `x=10`; tag "10 is an x, not how many".

**variant** (chapter "Your turn: a variant"). Card `\sqrt{x-1-2\sqrt{x-2}}+\sqrt{x+7-6\sqrt{x-2}}=2` from the first frame. [0] small roots pulse. [1] "= 2" pulses; "How many integers x?".
**try2** pause: variant card + `<Countdown seconds={5}>`.

**variant-sol** (hold 1).
[0] `t=\sqrt{x-2}`, `t^2=x-2`, `x=t^2+2`. [1] `(t^2+2)-1-2t=t^2-2t+1=(t-1)^2`. [2] `(t^2+2)+7-6t=t^2-6t+9=(t-3)^2`.
[3] `|t-1|+|t-3|=2`, variant Street with flags 1 and 3, brace "gap 2", the segment fills; `1\le t\le3`. [4] `1\le t^2\le9`, `3\le x\le11`. [5] `11-3+1=9`, list `3,4,5,6,7,8,9,10,11`, green badge "9", chime at the end.

**recap** (chapter "Recap", hold 1.5). [0] `\sqrt{\ \cdots\sqrt{\ \ }}` → "name it t" → `(t-\square)^2`. [1] `\sqrt{a^2}=|a|` = distance, mini Street with two flags, segment between them filled, "total = gap → anywhere from flag to flag". [2] SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook (96 px): **"Scary or Friendly?"** ("Friendly?" in red). Figure: the equation split over two lines so it is huge: `\sqrt{x+3-4\sqrt{x-1}}` then `+\ \sqrt{x+8-6\sqrt{x-1}}=1`, first root green, second orange, small roots purple. No t, no number line, no choices, no answer.
Title: "Square Roots in Square Roots: How Many x? | AMC 10 Algebra".
Pairs considered: (1) the chosen one; (2) "Roots Inside Roots: Which Integers Work? | AMC 10 Algebra" + "Scary or Friendly?" (runner-up); (3) "Endless Solutions, Few Integers | AMC 10 Algebra" + "Count Them"; (4) "It Looks Scary: Two Nested Roots Make 1 | AMC 10 Algebra" + "Look Underneath"; (5) "Can You Untangle These Square Roots? | AMC 10 Algebra" + "One Neat Name".
(1) beat (2) because it has the search words "square roots" and asks the exact question.
