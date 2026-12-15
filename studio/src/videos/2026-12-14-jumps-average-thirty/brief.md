# Build brief: 2026-12-14-jumps-average-thirty

App-first AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c1-870` (difficulty 5). Answer **9**
(third choice, C, index 2). Variant (starts at 3, average 27) answer **10**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twin: `2026-11-29-step-lists-to-100` (list from 1 in equal steps, SUM 100, solved by splitting into ones + steps and
testing lengths). Same topic, different problem and method. **Keep visuals different**: no "ones + steps" split blocks,
no length-by-length test table. This video's look = number-line hops + a balance/pairing picture + a 3×3 prime grid.

**No bank figure.** Nothing geometric is drawn to scale for the answer (the answer is a count). The only "ruler" is the
number line; see the pre-pause rule below.

Bank prompt (verbatim on the question card): "A list of whole numbers starts at \(12\) and goes up by the same whole number
each time. The average of the numbers in the list is \(30\). How many such lists are there?"
Choices (in this order): A 6, B 8, C 9, D 18, E 36.

Hook pattern: **direct challenge** ("Bet you can't find every jump!"), character **Bodhi**. No size claim, no method, rules
out no choice.

## Global rules
- Full question card AND the A–E choice row on screen by ~8 s (by question L3 at the latest; chips slide in on L4).
- **Pre-pause (intro, question, asked, try1): never show 48, 36 as "climb", 18, 60, a mirror/balance picture, or any
  number line.** The list is shown as tiles only: `12`, `12 + ?`, `12 + ? + ?`, `…` with an "average = 30" chip. No tick
  marks or spacing that could be read as a scale.
- Never show 48 before sol1-try L3. Never show the answer 9, a ✓ on chip C, or "9 lists" before sol1-jumps L9. The
  divisor list may build up on L4–L6, but no count "9" appears before L9.
- Never show the variant's 51, 48, 10 or "5 × 2" before variant-answer; variant/try2 cards show only the variant question
  (no choices).
- Shown == said: the numbers that appear on a line are the numbers spoken on that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, one idea per row, no chained equations (write `12 + 48 = 60` and `60 ÷ 2 = 30` as two
  rows). Use `\dfrac` if any fraction; never `\tfrac`.
- Answer reveals (sol1-jumps L9, variant-answer L5): chime at the END of the line; the big number gets the one strong
  motion beat.
- Traps in error red `#ef4343`; correct in success `#21c45d`. Primary `#0cc281`, secondary `#7b61ff`.

## Shared visual: the hop line
A horizontal number line from 0 to 60 (post-pause only), x = 160 + 28·value (so 0 → 160, 60 → 1840), y ≈ 520, labelled
ticks only at the numbers being spoken. List numbers are green dots `#0cc281` with labels above; hops are purple arcs
`#7b61ff` between consecutive dots. Reuse it in sol1-try, sol1-balance, sol1-jumps L3, traps L1–L2.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: three tiles `12`, `12 + ?`, `12 + ? + ?`, then `…`, center; a chip "average = 30" to the right. A small "Bodhi"
name tag over the tiles. On "Bet you can't find every jump!" a purple "?" hop arrow bounces between tiles 1→2 and 2→3.
Numbers: 12, 30.

### question, 4 lines
Tiles shrink to the top (y ≈ 160); prompt card appears on L1 under them.
- L2: highlight "starts at 12". L3: highlight "same whole number each time" and "average … is 30".
- L4: five choice chips A–E slide in as each value is said: 6, 8, 9, 18, 36.

### asked, 2 lines
Right panel "What we know":
- L1: row "Pick one jump size (whole number, at least 1) → the list climbs from 12 and stops somewhere". Numbers: 12.
- L2: row "Different jump → different list" and "average must be exactly 30". Numbers: 30.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips visible, calm.

### sol1-try (chapter "Solution 1: balance the list"), 3 lines
Hop line appears. Jump label "jump = 6".
- L1: dots hop in one by one: 12, 18, 24, 30 (purple arcs). Numbers: 6, 12, 18, 24, 30.
- L2: a "average = 21" chip, red "too low". Then dots 36, 42 hop in; chip updates to "average = 27", "still low".
  Numbers: 21, 36, 42, 27.
- L3: dot 48 hops in; chip turns green "average = 30 ✓". Numbers: 48, 30.

### sol1-balance, 5 lines
Same 7 dots (12…48).
- L1: a vertical dashed line at 30. Two brackets: 12→30 labelled "18 below", 30→48 labelled "18 above". Numbers: 12, 18, 30, 48.
- L2: a curved link joins 12 and 48 with "12 + 48 = 60". Numbers: 12, 48, 60.
- L3: links 18–42 and 24–36, each "= 60" (rows `18 + 42 = 60`, `24 + 36 = 60`); 30 glows alone at the centre (balance
  pivot triangle under 30, like a seesaw). Numbers: 18, 42, 24, 36, 60, 30.
- L4: rule card: "Evenly spaced list: average = \dfrac{first + last}{2}". No numbers.
- L5: `\dfrac{12 + \text{last}}{2} = 30` row, then a second row `last = 48`. Numbers: 12, 30, 48.

### sol1-jumps, 9 lines
- L1: fresh hop line with only 12 and 48 marked, a "?" hop. Numbers: 12, 48.
- L2: brace 12→48 labelled "climb = 36". Numbers: 36.
- L3: jump-5 dots hop: 12, 17, … (faint), 42, 47, then the next hop overshoots to 52, red "skips 48!" at the gap. Numbers:
  5, 12, 17, 42, 47, 48 (and 52 as the overshoot label: it's not spoken, so show the hop arrow landing past 48 WITHOUT a
  "52" label).
- L4: divisor-pair rows (two columns): `1 × 36`, `2 × 18`. Numbers: 36, 1, 2, 18.
- L5: add `3 × 12`, `4 × 9`, `6 × 6`. Numbers: 3, 12, 4, 9, 6.
- L6: the nine jumps line up as chips in order: 1, 2, 3, 4, 6, 9, 12, 18, 36. No count shown.
- L7: each chip ticks green in turn (quick); a mini hop line shows jump 36: 12 → 48 in one arc. Numbers: 48, 36, 12.
- L8: chips fade back; nothing new.
- L9: big "9" (success green) + chip C ✓. Chime at the end.

### sol2 (chapter "Solution 2: the prime grid"), 6 lines
- L1: "36" card. L2: `36 = 2 × 2 × 3 × 3` (twos purple, threes green).
- L3: column header "twos used: 0, 1, 2" and row header "threes used: 0, 1, 2". Numbers: 0, 1, 2.
- L4: 3×3 grid fills, twos across (1, 2, 4 / 3, 6, 12 / 9, 18, 36), cell by cell.
- L5: `3 × 3 = 9`, grid border glows. Numbers: 3, 9.
- L6: small "when? big climb, messy divisor list" note. No numbers.

### traps (chapter "Common traps"), 6 lines
Choice chips row at the top; each wrong chip turns red when discussed.
- L1–L2 (chip A 6): hop line with 12 and 30 marked as "last?" (red), brace "climb = 18", "18 has 6 divisors" (1, 2, 3, 6, 9,
  18 small). On "middle, not the end" the 30 moves to the centre pivot. Numbers: 6, 30, 18.
- L3 (chip E 36): "36 = the climb, not a count". Numbers: 36.
- L4–L5 (chip B 8): the nine jump chips with 36 crossed out → 8 left; then 36 restored green with mini list "12, 48",
  `\dfrac{12 + 48}{2} = 30`. Numbers: 8, 36, 12, 48, 30. (L5 says "two numbers": label "2 numbers".)
- L6 (chip D 18): brace 12→30 "18 = gap, not a count". Numbers: 18, 12, 30.

### variant (chapter "Your turn: a new start"), 2 lines + try2 (pause, hold 5)
Tiles `3`, `3 + ?`, `…`, chip "average = 27". Question card, no choices. try2: `<Countdown seconds={5}>`.

### variant-answer (chapter "A new start: the answer"), 5 lines
- L1: hop line brackets "24 below" / "24 above" around 27; last = 51. Numbers: 3, 24, 27, 51.
- L2: `climb = 48`, then a separate row `48 = 2 × 2 × 2 × 2 × 3`. Numbers: 48, 2, 3.
- L3: "twos: 0 to 4 → 5 choices", "threes: 0 or 1 → 2 choices". Numbers: 0, 4, 5, 1, 2.
- L4: `5 × 2`. L5: big "10" green. Chime at the end.

### recap (chapter "Recap"), 3 lines
- L1: rule card "average = \dfrac{first + last}{2}" with the balance seesaw icon. L2: "last number → count jumps that divide
  the climb".
- L3: `<SignOff start={at('recap', 2, 0.1)} text="Have fun jumping!" />`.

## Thumb (`Thumb`, ThumbFrame)
Chip "AMC 8 Practice", hook **"Find Every Jump"** (96 px), figure: the hop line from 12 with three purple hop arcs and a
big "?" at the far end, "average 30" chip. No 48, no 9, no choice row.

## Title + thumb-hook pairs (picked #1)
1. "Starts at 12, Averages 30: How Many Lists? | AMC 8 Averages" + "Find Every Jump" ← picked
2. "A List From 12 Averages 30: How Many Lists? | AMC 8 Averages" + "Bet You Can't!"
3. "Start at 12, Average 30: Count Every List | AMC 8 Averages" + "Where Does It End?"
4. "Bodhi's List Averages 30: How Many Jumps? | AMC 8 Averages" + "Spot Them All"
5. "Equal Jumps From 12, Average 30: How Many? | AMC 8 Averages" + "Every Jump?"
#1 beat #3: both numbers up front, a plain question a parent reads in 40 chars, and "jump" stays for the thumb.
Query test: "AMC 8 average problem", "arithmetic sequence average count lists" → "AMC 8 Averages" in the title, "average" + "list" in description line 1;
"arithmetic sequence" further down.
