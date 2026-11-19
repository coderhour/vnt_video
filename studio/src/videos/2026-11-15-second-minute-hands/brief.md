# Builder brief: 2026-11-15-second-minute-hands

Contract: `narration.json` + `verify.py` (re-run `python3 verify.py` after any reword). Don't change any maths or meaning.
Question: bank `amc_practice_amc8_arithmetic_template:c2-158` (no figure in the bank; we draw our own clock). AMC 8-style, Level 5.
Hook pattern = which is bigger / guess first ("more times than 720, or fewer?"). 59 lines (~6:40).
Copy structure from `2026-11-15-marbles-red-ahead` (newest layout). Line indices below are 0-based (`at(scene, i, t)`).

## The clock (one shared component, used in almost every scene)
- Clock face: circle centre (cx, cy), radius R ≈ 300 (smaller copies as noted), white fill, `#333` rim. 60 minute ticks
  (every 5th one long), numerals 1–12 at ≥ 48 px.
- Angles: clockwise from straight up ("12"), screen coordinates: tip = (cx + L·sin θ, cy − L·cos θ).
- **Second hand**: long thin, secondary `#7b61ff`, length 0.9R, small tail. θ_s(t) = 6·t degrees (t = seconds after noon).
- **Minute hand**: medium, primary `#0cc281`, length 0.75R, thicker. θ_m(t) = 0.1·t degrees.
- **Hour hand**: short, grey `#9aa0a6`, length 0.5R. θ_h(t) = t/120 degrees. Faded (opacity ~0.35) everywhere: "doesn't matter here".
- Drive all three from ONE time value t so the hands are always consistent (smooth motion is valid here: the hands do move smoothly).
- Optional digital readout under the clock, e.g. `12:01:01`, only where noted.
- Colour key chips next to the clock: "second hand · fast" (purple), "minute hand · slow" (green).
- A "lap race" view (sol1, variant-sol): the same dial seen as a round track; a small purple runner dot rides the second-hand tip,
  a green runner dot rides the minute-hand tip, each with a lap counter.

## THE ANSWER LEAK (most important)
- No 707 shown or highlighted before sol1-count L5 ("…seven hundred seven! Choice A"). Choice A highlight + Answer chip + chime
  (at the END of that line) only there.
- No running pass counter that sweeps up toward 707/708. The only counters: "pass #1" (sol1 L7) and "59 per hour" (sol1-count L1).
  Fast-forward clocks (intro/question/asked) must not show any pass count.
- 708 first appears on sol1-count L3 as working (`12 × 59 = 708`), not highlighted as a choice.
- Variant: no 11 / 10 before variant-sol (11 on L1, 10 on L3).

## Scenes (key visuals per line)
- **intro** (frame 0, clock already on screen): clock big, centre-left. L0: fast-forward the clock (second hand whirls), a
  purple counter "second-hand laps: 720" next to it with a "noon → midnight" tag (720 = 12 × 60 is fine to show; it's not the answer).
  L1: two neutral grey chips "more than 720?" / "fewer?" with a "?" between the hands; hold. No verdict colour.
- **question**: full prompt card + choices by ~8 s, clock shrinks to the left (R ≈ 220), hands sitting at 12:00:00 (both up).
  Prompt: "Assume the hands of a clock move smoothly. From noon to midnight, not counting noon or midnight themselves, how many
  times does the second hand point in exactly the same direction as the minute hand?"
  Choices: A 707 · B 708 · C 709 · D 719 · E 720 (KaTeX or plain, ≥ 48 px). Answer **A = 707**.
  L1 "move smoothly": a soft sweep on the second hand (no ticking). L2 a timeline bar "12:00 noon ──── 12:00 midnight" with HOLLOW
  ends crossed out (✗ "not counted"). L4–L5 choices highlight one by one, all neutral. L6 "Hi, I'm Vantee." nothing new.
- **asked**: L0 colour key chips appear (purple fast / green slow), hour hand fades to ~0.35 with a "doesn't matter" tag.
  L1 short live demo: hands overlap once (use t ≈ 61.02 s, i.e. the true first meeting) with a glow where they coincide and a
  label "same direction". L2 the timeline bar again with the open interval highlighted: "count only in here".
- **try1**: PauseCard, `Countdown seconds={5}`, prompt + choices visible.
- **sol1** (title "A lap race"): L0 the dial becomes a track (runner dots on the hand tips). L1 lap counters per hour:
  "second hand: 60 laps / hour", "minute hand: 1 lap / hour". L2 t = 0, both hands up, "start" flag at 12. L3 tag on noon:
  "starting line — not a pass" (grey). L4 rule row: "gain 1 full lap → 1 pass".
  L5–L7 the first-pass zoom (slow motion): run t from 55 s to 61.02 s. At t = 60 (readout 12:01:00) the second hand is at the 12
  while the minute hand is at the 1-minute tick (6°): L5 freeze there with the second hand highlighted at 12; L6 highlight the
  minute hand at the first tick, a small arc from 12 to that tick labelled "crept ahead". L7 resume to t = 3600/59 ≈ 61.02 s
  (readout 12:01:01), hands coincide at ≈ 6.1°, pop "pass #1".
- **sol1-count**: rows on the right panel.
  L0 `60 - 1 = 59` "laps gained per hour". L1 "59 passes each hour". L2 clock jumps to 1:00:00: second hand AND minute hand both
  straight up (hour hand faded at the 1), glow "pass #59 = 1:00 exactly". L3 a row of 12 hour blocks "×59" each, then
  `12 × 59 = 708`. L4 the timeline: the last block's right end (midnight) shows a pass dot that gets a red ✗ "midnight not counted".
  L5 `708 - 1 = 707`, Answer chip, choice A highlight, chime at the END of the line.
- **sol2** (title "Catch-up speed"; clock small left, rows right; one idea per row, all rows end before x ≈ 1880):
  L1 "second hand: 360° per minute". L2 `360° ÷ 60 = 6°` "minute hand: 6° per minute". L3 `360° - 6° = 354°` "gap grows per minute"
  (a growing purple-green wedge between the hands on the clock). L4 "catch up = gain 360°". L5 `\dfrac{360}{354} = \dfrac{60}{59}` min
  (show the in-between: divide top and bottom by 6). L6 "just over 1 minute" + a fence-post strip: evenly spaced posts along a line.
  L7 `12 × 60 = 720` min. L8 `720 \div \dfrac{60}{59} = 720 \times \dfrac{59}{60} = 12 \times 59` (show the flip-and-multiply step).
  L9 `= 708` gaps (gaps highlighted between posts on the strip, schematic, not 709 drawn posts). L10 "708 gaps → 709 posts"
  with the two END posts (noon, midnight) marked. L11 the two end posts get ✗, `709 - 2 = 707` (small check, green, no chime).
  L12 two badges: "lap race: quick count" / "catch-up speed: exact meeting times".
- **traps**: four cards, wrong value in red `#ef4343`, fix underneath (green).
  L0 header "counts an end · or forgets a hand moves". L1 card **708**: timeline with midnight dot ✗ "midnight doesn't count".
  L2 card **709**: fence-post strip with BOTH end posts circled red ✗ "noon and midnight both excluded".
  L3 card **720**: clock with the minute hand frozen at 12 (grey lock icon), "1 meeting per lap → 720".
  L4 the minute hand unfreezes and creeps; "minute hand: 12 laps in 12 hours". L5 row `720 - 12 = 708`, then `708 - 1 = 707` (small).
  L6 card **719**: `720 - 1 = 719` in red, tag "still-hand mistake". L7 habit row: two checks "Does the slow hand move?" "Do the ends count?"
- **variant**: card "Noon to midnight, not counting noon or midnight: how many times do the MINUTE hand and the HOUR hand point the
  same way?" Clock with the hour hand now full colour (e.g. orange `#f59e0b`) and the second hand hidden. try2 PauseCard seconds=5.
- **variant-sol**: L0 "minute hand: 12 laps in 12 h". L1 "hour hand: 1 lap" and `12 - 1 = 11` "laps gained". L2 "11 passes" +
  clock at 12:00 midnight both hands up, red ✗ on that one. L3 `11 - 1 = 10`, Answer chip, chime at END.
  L4 the 10 meeting spots as dots on the dial at angles 360°·k/11 (k = 1…10), filling in order, with two time labels
  "≈ 1:05" (true 1:05:27) and "≈ 2:10" (true 2:10:55), matching "five past one / ten past two". The 12 o'clock spot hollow (midnight, excluded).
- **recap**: 2 rule rows ("Count the laps the fast hand gains" / "1 lap gained = 1 meeting · check the ends") + small clock icon,
  then `<SignOff start={at(scene, 2, 0.1)} text="Eyes on the clock!" />` on the last line (index 2).

## Thumb (`ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px): **"More or fewer than 720?"** (720 can be in purple). Figure: the big clock with the second
hand and minute hand almost on top of each other just after 12:01 (t ≈ 60.5 s: second hand at ≈ 3°, minute at ≈ 6°), hour hand faded.
No 707, no choice row, no counter. If the hook can't fit at 96 px on one or two lines, fall back to "Think it's 720?" (720 in red).

## Packaging (write `videos/2026-11-15-second-minute-hands/meta.json`)
- title: `AMC 8 Practice: Clock Hands & Relative Speed — More or Fewer Than 720?` (70 chars)
- description:
  ```
  AMC 8 practice problem on clock hands and relative speed, solved with a lap race and fence-post counting (Level 5 of 5).
  From noon to midnight, how many times do the second hand and the minute hand point the same way?
  We count the laps the fast hand gains, then check whether noon and midnight count.

  <chapter lines from tts.py>
  ```
- pinned_comment: `From noon to midnight, not counting noon or midnight, how many times does a clock's second hand point in exactly the same direction as its minute hand? Comment your answer before you watch the solution!`
- created `2026-11-15`, question_id `amc_practice_amc8_arithmetic_template:c2-158`, posts `[]`, no status.
