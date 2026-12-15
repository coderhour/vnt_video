# Build brief: 2026-12-15-even-friend-party

AMC 10-style explainer, question `amc_practice_amc10_mock_test_template:c4-057` (difficulty 5, counting / parity).
Answer **1024** (choice C, index 2). Variant (five people, same rule) answer **64**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin (method): `2026-11-17-even-shading-grid`** (3×3 grid, even rows/columns: same "free block, forced rest,
parity check" idea). Different problem, so not a twin, but keep the visuals different: no grids, no shaded squares here.
This video is a friendship GRAPH: six people as round avatar dots, friendships as lines. Space the two when publishing.

Bank prompt (verbatim on the question card): "Six people are at a party. Each pair of them either are friends or are not,
so there are \(2^{15}\) possible friendship patterns. In how many of these patterns does every person have an even number
of friends? (Zero counts as even.)"
Choices (in this order, lettered A–E): 32, 512, 1024, 2048, 4096.

Hook pattern: **guess-first** (asks for a number guess: "Guess how many patterns!"). No size claim, no method named, no
choice ruled out. Celine is the assigned name: she is one of the six people (the host), and person 6 in Solution 1.

## Global rules
- Full question card AND the A–E choice row on screen by ~8 s (they come in at question L1, "Hi, I'm Vantee.").
- Outside the choice row, never show 1024, 2¹⁰, "10 pairs", "ten free", "2 to the 10th" or a ✓ on choice C before **sol1-free L2** ("10 pairs"
  first appears there; `2^{10}` first at sol1-free L3). The value 1024 as the answer appears only on **sol1-count L3**
  (chime at the END of that line; the C chip turns green ✓ there).
- Never show 64, `2^6`, "6 pairs" for the variant before **variant-answer L1** (6 pairs) / **L4** (64). The variant
  and try2 cards show only the variant question (no choices).
- Pre-pause scenes (intro, question, asked, try1) must not show "leave one out", "forced", "10", or any count of good
  patterns. The intro/question figure shows ONE example pattern whose friend counts are all even (see Figure).
- Shown == said: the numbers per line below are the full set of NEW numbers; nothing else new appears.
- Every spoken result stays on screen ≥ 2 s. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880.
  Use `\dfrac` for "six times five, over two" etc. (`\dfrac{6 \times 5}{2} = 15`), never `\tfrac`. No chained equations:
  one `=` claim per row.
- Trap cards red `#ef4343`; correct results green `#21c45d`. Friendship lines in text grey `#333333`; a FORCED link to
  Celine in secondary violet `#7b61ff`; a guest with an odd count gets a red count badge, even = green badge.

## Figure: the party (shared)
Six avatar dots (r ≈ 44, white fill, 4 px outline) on a circle, center (960, 430), radius 260, as a regular hexagon
(angles −90°, −30°, 30°, 90°, 150°, 210°). Celine = top dot (−90°), label "Celine" above it, ring in primary `#0cc281`.
The other five are "1"…"5" clockwise from upper right (1 at −30°, 2 at 30°, 3 at 90°, 4 at 150°, 5 at 210°).
A small count badge (circle, 36 px number) sits outside each dot showing its friend count when the scene says so.
Not to scale concerns: no lengths, so nothing to mis-measure. Check that friendship lines don't pass through a dot
(on a regular hexagon, long diagonals pass through the center but not through other dots: fine).
**Example pattern (intro/question):** the hexagon loop Celine–1–2–3–4–5–Celine (everyone has 2 friends, all even). Counts hidden in intro; badges "2" may appear in asked L2.
**Worked example (Solution 1):** friendships among guests 1–5: 1–2, 1–3, 1–4, 2–3, 4–5 → counts 3, 2, 2, 2, 1.
Then forced links Celine–1 and Celine–5 (violet) → counts 4, 2, 2, 2, 2 and Celine 2. (All in verify.py.)

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the party figure (hexagon loop pattern), big, center. Celine's name tag pulses. A "Guess first!" pill fades in on
"Guess". Numbers on screen: none (don't show counts yet).

### question, 6 lines
Figure shrinks to the left half (center (520, 430), radius 200). Right: the full prompt card + A–E choice row appear on L1
(so card + choices are up by ~6–8 s).
- L2: highlight "Six people". Number: 6.
- L3: highlight "Each pair … friends or are not"; one line in the figure blinks on/off (yes/no).
- L4: highlight `2^{15}`. Numbers: 2, 15.
- L5: highlight "every person has an even number of friends" and "(Zero counts as even.)". Number: 0.
- L6: choice chips pulse one by one as said: 32, 512, 1024, 2048, 4096 (no ✓).

### asked, 2 lines
Right panel "What we know".
- L1: all 15 possible lines drawn faint on the figure, counting up to 15; row `\dfrac{6 \times 5}{2} = 15`; then a small
  "yes / no" toggle icon. Numbers: 6, 5, 2, 15.
- L2: row "most friends: 5", then three chips "0", "2", "4" (green) labelled "even". Numbers: 5, 0, 2, 4.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the question card + choice row still visible, calm.

### sol1-free (chapter "Solution 1: leave Celine out"), 3 lines
Figure back to center-left (center (640, 450), radius 240).
- L1: two pills "free" (grey) and "forced" (violet). No numbers.
- L2: Celine's dot dims to 30% with a "later" tag; the 10 possible lines among guests 1–5 draw in faint, counting to 10;
  row `\dfrac{5 \times 4}{2} = 10`. Numbers: 5, 4, 2, 10.
- L3: each of the 10 faint lines gets a tiny yes/no switch; row `2 \times 2 \times \cdots \times 2 = 2^{10}` with
  "10 twos" under the brace. Numbers: 2, 10. (Do NOT write 1024 here.)

### sol1-forced, 4 lines
Draw the worked-example friendships 1–2, 1–3, 1–4, 2–3, 4–5 solid (Celine still dim).
- L1: guest 1 badge "3" in red, tag "odd". Number: 3.
- L2: a violet line Celine–1 draws in; guest 1 badge 3 → "4" green. Number: 4.
- L3: guest 5 badge "1" red → violet line Celine–5 → badge "2" green; guests 2, 3, 4 badges "2" green. Numbers: 5, 1, 2
  (and 3 as guest label only).
- L4: dashed grey "no" crosses on Celine–2, Celine–3, Celine–4; caption pill "every link to Celine: forced". No new numbers.

### sol1-check, 3 lines
- L1: Celine's dot to full opacity, badge "2" with a "?" ; then text "always even?". Number: 2.
- L2: each friendship line flashes, and two "+1" tokens fly from it to its two ends (one line at a time for 2 lines, then
  all at once); row "total of all counts = 2 × friendships" → green tag "even". Number: 2.
- L3: row "even + even + even + even + even + Celine = even" then → Celine "even" (green). Numbers: 5 (as "five guests"
  tag above the five badges).

### sol1-count, 3 lines
- L1: left: a small switch board (10 switches) → arrow → right: one finished party pattern; then the arrow becomes a
  double arrow `↔`. No numbers.
- L2: row `2^{10}`. Numbers: 2, 10.
- L3: row `2^{10} = 1024` (one equation), big; the C chip (1024) in the choice row turns green with ✓, strong motion beat.
  Chime at line END. Numbers: 1024 (and C). Keep 1024 on screen ≥ 2 s (hold 1).

### sol2 (chapter "Solution 2: try smaller parties"), 5 lines
Small party figures side by side, no grids.
- L1: title pill "small parties". No numbers.
- L2: a 3-person triangle of dots: two mini panels: "no lines" and "all 3 lines". Under them "2 patterns". Numbers: 3, 2.
- L3: 4 dots in a square: one panel "no lines" (label 1), then the 4 triangles, one per left-out dot, stepping in (label 4).
  Numbers: 4, 1, 3 (in "triangle of three"), 4.
- L4: the 3 loops of all four (square, and the two "bow-tie" loops 1–2–4–3, 1–3–2–4: each dot has 2 lines) stepping in
  (label 3). Then a red mini panel "all 6 lines", each badge "3", red "odd", struck. Numbers: 4, 3. (The 6 lines in
  that red panel are drawn, not labelled: don't write 6.)
- L5: row `1 + 4 + 3 = 8`. Numbers: 1, 4, 3, 8.

### sol2-pattern, 4 lines
A table with columns "people", "leave one out: pairs", "patterns".
- L1: rows "3 | 1 pair" and "4 | 3 pairs". Numbers: 2, 1, 3 (two people / three people). Show the left-out dot greyed.
- L2: patterns column: `2^1 = 2` ✓ and `2^3 = 8` ✓ (two rows, one equation each). Numbers: 2, 1, 8, 3.
- L3: row "6 | 10 pairs | `2^{10}`". Numbers: 6, 5, 10, 2.
- L4: "When to use it" pill: "Too big to list? Start small and find the pattern." No numbers.

### traps (chapter "Common traps"), 6 lines
Trap cards, red, one at a time; others dimmed.
- L1: card "512": rows `2^{15} \div 2^6` (six halvings shown as six "÷2" ticks) and `2^9 = 512`. Numbers: 512, 2, 15, 6.
- L2: six rule tags "1 even", …, "Celine even"; Celine's tag turns green "free". Number: 6.
- L3: rows `15 - 5 = 10` and `2^{10}` (green). Numbers: 5, 15, 10, 2. Don't strike the true row `2^9 = 512`;
  strike the card's choice chip "512" instead.
- L4: card "32": row `2^5 = 32` with tag "5 pairs?"; then "10 pairs" in green (show the 10 lines among five dots again,
  small). Strike the "32" chip. Numbers: 32, 5, 10 (and 2 as base).
- L5: cards "2048" and "4096" side by side. Numbers: 2048, 4096.
- L6: the 10-switch board → "≤ 1024" badge; strike both chips. Numbers: 10, 1024.

### variant (chapter "Your turn: five people"), 2 lines
A five-dot party (regular pentagon, center (960, 420), radius 240), one example even pattern: the pentagon loop. Text card:
"Five people. In how many friendship patterns does everyone have an even number of friends?" Numbers: 5. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer, 4 lines
- L1: one dot greyed ("later"); the 6 faint lines among the other four, counting to 6; row `\dfrac{4 \times 3}{2} = 6`.
  Numbers: 4, 3, 2, 6.
- L2: 6 switches; violet forced links to the last dot; its badge "even" green. Numbers: 6.
- L3: row `2^6`. Numbers: 2, 6. (Not 64 yet.)
- L4: row `2^6 = 64`, green "64 patterns" badge, chime at line END. Number: 64. Stays ≥ 2 s.

### recap (chapter "Recap"), 3 lines
- L1: card "Choose what's free. Let the rules force the rest." (text only).
- L2: card "Check the last rule: a total that counts everything twice is even." (text only).
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep hunting for free choices!" />` (exact sign-off line spoken:
  "Count the friend pairs at your next party, and keep hunting for free choices!").

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook at 96 px: **"Six Guests. Your Guess?"**. Figure: the six-dot party, plain hexagon loop
pattern only, every dot with a green "2" badge, Celine's tag on top.
Never 1024, no choice row, no "2^10".

## Title / thumb pairs (pick: #1)
1. "Everyone Has an Even Number of Friends? | AMC 10 Counting" / "Six Guests. Your Guess?"  <- picked
2. "Party of Six, Even Friend Counts: Guess! | AMC 10 Counting" / "Who's Friends?"
3. "Guess First: The Even Friends Party | AMC 10 Counting" / "Six Guests. Your Guess?"
4. "How Many Even Friendship Patterns? | AMC 10 Counting" / "Celine's Party"
5. "Six People, All Even Friend Counts | AMC 10 Counting" / "Your Guess?"
#1 beats #4: it is the puzzle as a question a kid would ask, and it carries the search words "even number of friends";
#4 leads with "How Many" (avoided this batch). Query test: "AMC 10 counting problem" (title end), "even number of
friends problem" (title), "friendship pattern parity" (description line 1/3).

## meta.json
Written at `videos/2026-12-15-even-friend-party/meta.json` (title, description without chapters, pinned_comment,
`"mp4": "pending"`). The builder adds the chapter lines from tts.py to the description.
