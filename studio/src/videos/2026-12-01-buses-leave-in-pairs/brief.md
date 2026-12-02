# Build brief: 2026-12-01-buses-leave-in-pairs

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-716` (difficulty 5). Answer **28** (choice B,
index 1). Variant (buses every 9, 12, 15 min, 7:00 AM to 1:00 PM inclusive) answer **18**.
`narration.json` (46 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, with caption overrides for times ("6:00 AM") and "Buses 1 and 2" / "all-three".
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "The table shows how often three buses leave the same stop. All three leave
together at 6:00 AM. From 6:00 AM to 6:00 PM, including both times, how many times do exactly two of the three buses leave
together?"
Choices (in this order, lettered A–E): 23, 28, 33, 38, 43.

**Figure:** the bank SVG is a plain 3-row table. Redraw it as a clean "schedule board": three rows, each a bus chip
(Bus 1 teal `#0cc281`, Bus 2 purple `#7b61ff`, Bus 3 amber `#f59e0b`) and "every 12 min" / "every 18 min" /
"every 30 min". Keep those three bus colors everywhere (timeline dots, pair chips). No timeline, ticks or clock face before
the pause (a to-scale timeline would show the pair spacing = method). There is no length/area ruler in this problem,
so no off-scale concern beyond that.

Hook pattern: **real-world setup** (one line of story, then the question): "Wren watches three buses at one stop. How often
do exactly two leave together?" No size claim, no choice ruled out, no method named.

## Global rules
- **Full question card AND the A–E choice row are on screen by ~8 s** (from question L2 at the latest; the intro is one
  line, ~5 s). The schedule board is on screen from frame 0.
- Never show 28, a ✓ on choice B, "7 per block", "× 4", "180", "3 hours", "36 / 60 / 90" or "43" before the pause and
  before the line that says them. 28 first appears in sol1-block L8 (its own line).
- Never show the variant's answer 18, "9 per block", or 36/45/60 for the variant before variant-answer. variant and try2
  show only the variant schedule board (9 / 12 / 15 min, 7:00 AM → 1:00 PM), no choices.
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. Fractions with `\dfrac`
  (never `\tfrac`). No chained false equations: write `720 ÷ 36 = 20` and `20 + 1 = 21` as two rows.
- Answer reveals (sol1-block L8, variant-answer L4): chime at the END of the line, strong motion beat.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`.
- An "all-three moment" is always drawn as a tall gold/dark marker on timelines (three stacked bus dots); a pair moment as
  two stacked dots in the two buses' colors.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: schedule board big, center (scale 1), a bus-stop sign icon left of it. Small chip "6:00 AM → 6:00 PM" fades in.
On "exactly two" a "2 of 3?" pill pops. Numbers on screen: 12, 18, 30 (on the board), plus 3 / 2 spoken words "three",
"two" → the pill "2 of 3?" covers them.

### question, 5 lines
Board slides left/up (scale 0.7, x ≈ 80–700, y ≈ 140–520); prompt card on the right; choice row (A 23, B 28, C 33,
D 38, E 43) along the bottom of the stage. Both appear at L1 ("Hi, I'm Vantee.") so they're up by ~7 s.
- L2: highlight the three board rows one by one (12, 18, 30).
- L3: highlight "All three leave together at 6:00 AM".
- L4: highlight "6:00 PM", "including both times" and "exactly two".
- L5: pulse the choice chips one per value as said.

### asked, 2 lines
Right panel "What we want":
- L1: icon row: two bus dots lit + one bus dot greyed with a ✗ → "2 leave, the 3rd doesn't". Numbers: 2 (the "third" is
  a word).
- L2: rows `12 hours = 720 minutes` and a chip "minute 0 = 6:00 AM". Numbers: 12, 720, 6.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + board + choice row still visible, calm.

### sol1-lcm (chapter "Solution 1: one three-hour block"), 5 lines
- L1: three chips 12, 18, 30 and the question "all divide ?". Numbers: 12, 18, 30.
- L2: factor rows `12 = 2 × 2 × 3`, `18 = 2 × 3 × 3`. Numbers: 12, 2, 3, 18.
- L3: row `30 = 2 × 3 × 5`; then highlight the max copies: both 2s of 12, both 3s of 18, the 5 of 30 (same color glow).
  Numbers: 30, 2, 3, 5.
- L4: row `2 × 2 × 3 × 3 × 5 = 180` (built from the glowing factors flying in), then the chip `180 min = 3 hours`.
  Numbers: 2, 3, 5, 180, 3.
- L5: a long horizontal day timeline (x 120 → 1800, y ≈ 560) with five all-three markers labelled 6, 9, noon, 3, 6 (the
  last one "6 PM"), appearing in order; the four gaps shade alternately with a "block" label and a counter "4 blocks".
  Numbers: 6, 9, 3, 4. This day timeline is to scale (it's the method, after the pause).

### sol1-block, 8 lines
Zoom into the first block: a big timeline from minute 0 to minute 180 (x 160 → 1760, y ≈ 520), all-three markers at both
ends. Above it, three thin rows of bus ticks (Bus 1 every 12, Bus 2 every 18, Bus 3 every 30), faint.
- L1: Bus 1's row brightens; ticks at 12, 24, 36 label in turn. Numbers: 1, 2, 12, 24, 36.
- L2: Bus 2's row brightens; ticks 18, 36 label; the two ticks at 36 connect with a vertical line → pair marker (teal +
  purple) at 36; chip `LCM(12, 18) = 36`. Numbers: 2, 18, 36. (The chip's 12 and 18 were on screen already.)
- L3: pair markers (teal+purple) step in one at a time at 36, 72, 108, 144 (step, don't tween); counter "× 4".
  Numbers: 36, 72, 108, 144, 4.
- L4: Bus 1 + Bus 3 pair markers (teal+amber) at 60, 120; chip "every 60 min"; counter "× 2". Numbers: 1, 3, 60, 120, 2.
- L5: Bus 2 + Bus 3 pair marker (purple+amber) at 90; chip "every 90 min"; counter "× 1". Numbers: 2, 3, 90, 1.
- L6: the two end markers (all three) glow gold with a tag "all three only here"; every pair marker gets a small ✓
  ("true pair"). No new numbers.
- L7: rows `4 + 2 + 1 = 7 per block`, then `7 × 4 = ?` (the ? stays). Numbers: 4, 2, 1, 7, 4.
- L8: `?` becomes **28** in success green; choice B chip turns green with ✓. Chime at line end. Numbers: 28.

### sol2 (chapter "Solution 2: count every pair, then fix"), 7 lines
Three "pair list" columns: "Bus 1 + 2 (every 36)", "Bus 1 + 3 (every 60)", "Bus 2 + 3 (every 90)".
- L1: first column header; a mini day line minute 0 → minute 720 with ticks every 36 (no count yet). Numbers: 1, 2, 36, 0, 720.
- L2: rows `720 ÷ 36 = 20` and `20 + 1 = 21` (the +1 badge points at minute 0). Numbers: 720, 36, 20, 1, 0, 21.
- L3: second and third columns fill: `720 ÷ 60 = 12`, `12 + 1 = 13`; `720 ÷ 90 = 8`, `8 + 1 = 9`. (720 is on screen
  from L1.) Numbers: 60, 12, 1, 13, 90, 8, 9.
- L4: row `21 + 13 + 9 = 43`; then in each column the all-three moments (minutes 0, 180, 360, 540, 720) flash gold —
  they're in every list. Numbers: 21, 13, 9, 43.
- L5: a gold marker with three arrows into the three columns, tag "5 moments × 3 lists"; row `3 × 5 = 15`.
  Numbers: 5, 3, 15.
- L6: row `43 − 15 = 28` (28 green). Numbers: 43, 15, 28.
- L7: pill "When to use it: the window stops partway through a block". No numbers.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by its letter and value; the voiced card full opacity, others dimmed.
- L1 (E, 43): card `21 + 13 + 9 = 43`, tag "all-three moments left in". Numbers: 43.
- L2 (D, 38): card `43 − 5 = 38`, tag "taken away once". Numbers: 38, 5, 43.
- L3 (C, 33): card `43 − 10 = 33`, tag "taken away twice" → then "= at least 2 buses". Numbers: 33, 43, 10, 2.
- L4: a gold all-three marker with three arrows into three lists; row "in 3 lists → take away 3 times"; the C and D
  cards' rows get struck (they're trap results, so the strike is right); green chip "exactly 2". Numbers: 3, 2.
- L5 (A, 23): card `43 − 20 = 23`, tag "taken away 4 times: one too many". Strike it. Numbers: 23, 4, 43, 20.
- L6: the day timeline with its two end markers (6:00 AM, 6:00 PM) glowing gold, tag "all three, not exactly two".
  Numbers: 6.

### variant (chapter "Your turn: three new buses"), 2 lines
New schedule board (same style): Bus 1 every 9 min, Bus 2 every 12 min, Bus 3 every 15 min; chip "7:00 AM → 1:00 PM,
both included". L1: board + "7:00 AM"; L2: "1:00 PM" + pill "exactly 2 together: how many times?". Numbers: 9, 12, 15, 7,
1, 2. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant board. Countdown 5.

### variant-answer (chapter "Three new buses: the answer"), 5 lines
- L1: chip `LCM(9, 12, 15) = 180 min = 3 hours`; row `6 hours = 2 blocks`. Numbers: 180, 3, 6, 2.
- L2: one block timeline 0 → 180 (same style); pair markers step in: every 36 (36, 72, 108, 144) "× 4", every 45 (45, 90,
  135) "× 3", every 60 (60, 120) "× 2". Only label the counters and the 36 / 45 / 60 chips (no minute labels: they're not
  said). Numbers: 36, 4, 45, 3, 60, 2.
- L3: rows `4 + 3 + 2 = 9 per block`, `9 × 2 = ?`. Numbers: 4, 3, 2, 9.
- L4: `?` → **18** green, chime at line end. Numbers: 18.
- L5: rows `11 + 9 + 7 = 27`, `3 × 3 = 9`, `27 − 9 = 18` (three separate rows). Numbers: 11, 9, 7, 27, 3, 18.

### recap (chapter "Recap"), 3 lines
- L1: card "Two buses meet on their least common multiple. Count one block, or every pair." Numbers: 2 (the voice says
  "two"; write "Two").
- L2: card "Each all-three moment is in all 3 pair lists → take it away 3 times." Numbers: 3.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy bus spotting!" />`.

## Titles (5 title + thumb-hook pairs)
1. `Buses Every 12, 18, 30 Min: Exactly 2 Together? | AMC 8 LCM` (59) + thumb "Two Go, One Waits?" ← **picked**
2. `3 Buses, One Stop: When Do Exactly 2 Leave? | AMC 8 LCM Problem` (63, too long) + "Just a Pair?"
3. `Which Buses Leave in Pairs? | AMC 8 LCM Problem` (47) + "12, 18, 30 Minutes"
4. `3 Bus Schedules, Exactly 2 Together | AMC 8 Number Theory` (57) + "Who Leaves Alone?"
5. `Buses Every 12, 18, 30 Minutes: Only 2 Leave? | AMC 8 LCM` (57) + "Count the Pairs"
Pick 1 over 5: same numbers, but "Exactly 2 Together" matches the question's wording and the search "buses leave together LCM".
Query test: "AMC 8 LCM problem", "buses leave together every 12 18 30 minutes", "inclusion exclusion AMC 8": LCM + buses +
numbers in the title, "inclusion-exclusion" in description line 4.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Two Go, One Waits?"**. Figure: the schedule board (three colored bus chips,
every 12 / 18 / 30 min) big, with two bus icons lit and one greyed. Never 28, no choice row, no 36 / 180 / timeline.

## meta.json
Written at `videos/2026-12-01-buses-leave-in-pairs/meta.json` (title, description, pinned_comment). The builder adds the
chapter lines from tts.py and "Sound effects: Freesound (CC0)." to the description.
