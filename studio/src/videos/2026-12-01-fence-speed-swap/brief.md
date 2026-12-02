# Build brief: 2026-12-01-fence-speed-swap

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c1-495` (difficulty 5). Answer **18** (choice A,
index 0). Bob alone = 36 (trap E). Variant (Milo and Lily, shed in 12 h; Milo ×2, Lily ×1/3 → 9 h) answer **20**
(Lily alone 30, never shown or said).
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Ann and Bob can paint a fence together in 12 hours. If Ann worked twice as
fast and Bob worked half as fast, they would finish in 8 hours. How many hours would Ann take alone?"
Choices (in this order, lettered A–E): 18, 24, 27, 30, 36.

Hook pattern: **surprise / real-world setup** ("Speed up Ann, slow down Bob, and this fence gets painted four hours
sooner!"). It restates a given fact (12 → 8 h), makes no size claim, names no method and rules out no choice.

## Global rules
- **Full question card AND the A–E choice row on screen by ~8 s** (they appear at question L1 "Hi, I'm Vantee.", before
  the choices are read in L4).
- Never show 18, a ✓ on the 18 chip, "6 more" or "12 + 6" before sol1-answer L2 ("6 more"); the value 18 / the ✓ / "18 hours"
  appear only on sol1-answer L4. The lead-in L3 shows no number.
- Never show "36 = Bob alone" or Bob's time before traps L1. Never show 20 (or 30) for the variant before variant-answer L5;
  the variant and try2 cards show only the variant question (no choices).
- **No rulers before try1:** times appear only as numeral badges ("12 h", "8 h"), never as proportional time bars. 12 + 8 = 20,
  2 × 8 = 16 and 12 × 1.5 = 18 would all point at 18 (checked in verify.py). The pre-pause fence has **10 pickets** (24 boards
  is choice B; the 24-board fence appears only in sol2). The sol1 "work piles" are blocks only from sol1-trade L2 on.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. Fractions with `\dfrac` or `1/2`,
  never `\tfrac`. No chained equations (`2+1/2 = 5/2` is one row; never `a = … = … + …` across different facts).
- Answer reveals (sol1-answer L4, variant-answer L5): soft chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct value uses success `#21c45d`. Ann in primary `#0cc281`, Bob in secondary
  `#7b61ff` everywhere (avatars, hour blocks, a/b in equations). Milo = primary, Lily = secondary in the variant.

## TTS notes
- "Ann" can be heard as "and" (SKILL batch 2). No line starts with "Ann". Risky spots: question L2 "… Ann and Bob can paint",
  question L3 "If Ann worked…", sol1 "of Ann's hours", sol2 "four Ann speeds". If `--check` hears "and", reword minimally
  (e.g. "the painters Ann and Bob", "Ann's speed, four times") and list the change.
- "two and a half" is spoken, never "2.5". "two thirds" / "one third": if misheard, "two over three of the fence".

## Shared visuals
- **Fence**: 10 white pickets with a rail, ~900 px wide; painted pickets turn warm yellow. Two simple painter avatars (Ann
  green, Bob purple; plain circles + name labels, not the Vantee mascot).
- **Hour blocks** (sol1, variant-answer): one block = one normal hour of a painter, Ann blocks green, Bob blocks purple,
  ~44 px squares, in rows. Two "piles" (left: pretend plan, right: real plan) with a big "=" ("same fence") between them.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the fence (half painted) with Ann and Bob. On "Speed up Ann": a green "×2" badge on Ann; "slow down Bob": a purple
"×1/2" badge on Bob; on "four hours sooner": a clock badge "12 h → 8 h" with a "−4 h" tag. Numbers: 4 (12, 8 as badges are
the problem's givens; they are read in question L2–L3; OK to show early only as badges).

### question, 4 lines
Fence + avatars shrink to the top-left; the full prompt card + A–E choice row appear on L1.
- L2: highlight "together in 12 hours". Numbers: 12.
- L3: highlight "twice as fast", "half as fast", "8 hours". Numbers: 8.
- L4: highlight "Ann take alone"; the chips pulse one by one as read: 18, 24, 27, 30, 36.

### asked, 2 lines
Two side-by-side plan cards, **equal width** (not to scale):
- L1: card "Real plan: Ann ×1, Bob ×1 → 12 h" (both cards show the same fence icon). Numbers: 12.
- L2: card "Pretend plan: Ann ×2, Bob ×1/2 → 8 h", then a goal pill "Ann alone: ? hours". Numbers: 8.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice row still visible, calm.

### sol1-trade (chapter "Solution 1: trade painting hours"), 8 lines
- L1: legend: one green block = "1 normal hour of Ann", one purple block = "1 normal hour of Bob". No numbers.
- L2: left pile title "Pretend plan, 8 h". Ann at ×2 for 8 h: 8 green blocks appear, then each doubles → 16 green blocks
  (row `8 × 2 = 16`). Numbers: 8, 16.
- L3: 8 purple half-blocks shrink to 4 purple blocks (row `8 × 1/2 = 4`). Numbers: 8, 4.
- L4: left pile = 16 green + 4 purple, labelled "= 1 fence". Numbers: 16, 4.
- L5: right pile "Real plan, 12 h": 12 green + 12 purple, "= 1 fence". Numbers: 12.
- L6: big "=" between the piles ("same fence"); then 12 green and 4 purple blocks fade out of BOTH piles together.
  Numbers: 12, 4.
- L7: left: 4 green remain; right: 8 purple remain. Row `4 Ann hours = 8 Bob hours` (aha beat). Numbers: 4, 8.
- L8: pill "Bob: twice as long → half as fast" (no halved rows like 2 = 4: those numbers are unsaid). No new numbers.

### sol1-answer, 4 lines
- L1: back to the real pile 12 green + 12 purple; the 12 purple blocks regroup in pairs and each pair turns into one green
  block → 6 green blocks (row `12 Bob hours = 6 Ann hours`). Numbers: 12, 6.
- L2: the pile now reads 12 green + 6 green. Row `12 + 6` (no total yet). Numbers: 12, 6.
- L3: "Ann alone: ?" pill pulses. No numbers.
- L4: row completes `12 + 6 = 18`; big "18 hours" badge; choice A chip (18) turns green with a ✓. Chime at line end.
  Numbers: 18.

### sol2 (chapter "Solution 2: count the boards"), 9 lines
Fence redrawn with 24 boards (small numbers optional; don't number them). Speeds in boards per hour, a (Ann, green) and b
(Bob, purple), legend "a = Ann's boards per hour, b = Bob's".
- L1: fence of 24 boards; row "12 and 8 both go into 24". Numbers: 24, 12, 8.
- L2: row `24 ÷ 12 = 2` "boards an hour together". Numbers: 24, 12, 2.
- L3: row `24 ÷ 8 = 3` "pretend plan". Numbers: 24, 8, 3.
- L4: equation ① `a + b = 2`. Numbers: 2.
- L5: equation ② `2a + b/2 = 3` (use `\dfrac{b}{2}`). Numbers: 2, 3 (the "2" in 2a = double).
- L6: ② × 2: `4a + b = 6`. Numbers: 4, 1 ("one Bob speed": show it as `+ 1b`→ write `4a + 1b = 6` for one beat, then `4a + b = 6`), 6.
- L7: subtract ①: `4a + b − (a + b) = 6 − 2`, the b's struck (both b's struck, so the row stays true), then `3a = 4`.
  Numbers: 3, 4 (6, 2 already on screen).
- L8: pill "4 boards every 3 hours"; then the 24 boards group into 6 bundles of 4, a ×6 counter, row `6 × 3 = 18`.
  Numbers: 4, 3, 24, 6, 18.
- L9: pill "When to use it: trading hours gets messy → write one equation per plan". No numbers.

### traps (chapter "Common traps"), 8 lines
One red trap card per wrong choice (value + letter header); the voiced card is full opacity, others dimmed.
- L1–L2 (E, 36): "Bob alone, not Ann". L2: row `12 Ann hours = 24 Bob hours` (purple blocks doubling), then `24 + 12 = 36`.
  Numbers L1: 36. L2: 12, 24, 36.
- L3–L5 (B, 24): row `12 × 2 = 24` with tag "same speed?". L4: two avatars each with "1 board/hour". L5: row
  `2 + 1/2 = 2 and a half` boards an hour, beside a red "≠ 3" tag; then strike the `12 × 2 = 24` row (a trap product).
  Numbers L3: 24, 12. L4: 1. L5: 2, 1/2, 3.
- L6–L8 (C 27, D 30): L6 card "27 or 30 → Ann slower". L7: a 12-hour bar split at less than half (Ann) / more than half
  (Bob), drawn schematic, labelled "< half" and "> half" (no numbers on it). L8: the true split: fence bar 2/3 green, 1/3
  purple, labelled "Ann 2/3, Bob 1/3"; red X over the 27 and 30 cards. Numbers L6: 27, 30. L7: 12. L8: 12, 2/3, 1/3.
  (verify.py checks 12/27 and 12/30 < 1/2 and that both fail the 8-hour plan.)

### variant (chapter "Your turn: Milo and Lily"), 3 lines
A shed icon with Milo (green) and Lily (purple). L1: card "Milo + Lily: shed in 12 h". L2: badges "Milo ×2", "Lily ×1/3",
"→ 9 h". L3: goal pill "Milo alone: ? hours". Numbers: 12; 9 and 1/3; none. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Milo and Lily: the answer"), 5 lines
Hour blocks again (Milo green, Lily purple).
- L1: 9 green → 18 green (`9 × 2 = 18`). Numbers: 9, 18.
- L2: 9 purple → 3 purple (`9 × 1/3 = 3`); left pile "= 1 shed". Numbers: 1/3, 3, 1.
- L3: right pile 12 + 12; remove 12 green and 3 purple from both: row `6 Milo hours = 9 Lily hours`. Numbers: 12, 6, 9.
- L4: row `12 Lily hours = 8 Milo hours` (scale ×4/3 shown as 6→8, 9→12 arrows); then the real pile 12 green + 8 green,
  row `12 + 8` (no total). Numbers: 12, 8.
- L5: `12 + 8 = 20`, green "20 hours" badge; chime at line end. Numbers: 20.

### recap (chapter "Recap"), 2 lines
- L1: card "One fact for each plan → combine them so one painter cancels." No numbers.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Enjoy the teamwork!" />`.

## Title and thumb (5 pairs)
1. `Fence in 12 Hours, Then 8: Ann Alone? | AMC 8 Work Problem` (58) + thumb "Double vs Half?"  **← picked**
2. `Twice as Fast, Half as Fast: Ann Alone? | AMC 8 Work Problem` (60) + "12 h → 8 h?"
3. `Speed Up Ann, Slow Down Bob: Ann Alone? | AMC 8 Work Problem` (60) + "4 Hours Sooner?"
4. `Ann x2, Bob x1/2, 4 Hours Sooner? | AMC 8 Work Problem` (54) + "Who Paints Faster?"
5. `Painting a Fence Together: How Long Alone? | AMC 8 Work Problem` (63, too long) + "Swap Their Speeds?"
Pick 1: numbers from the problem in the hook and "Fence … Alone" match what people search ("paint a fence together how
long alone"); #2 is all adjectives and at the 60-char edge.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Double vs Half?"**. Figure: the 10-picket fence big, Ann (green, "×2" badge) and Bob
(purple, "×1/2" badge), a "?" over Ann. Never 18 or 36, no choice row, no time bars.

## meta.json — written at `videos/2026-12-01-fence-speed-swap/meta.json` (builder adds chapters to the description).
