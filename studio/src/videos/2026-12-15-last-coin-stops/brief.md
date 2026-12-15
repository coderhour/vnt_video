# Build brief: 2026-12-15-last-coin-stops

AMC 10-style explainer (app-first, `"mp4": "pending"`), question `amc_practice_amc10_counting_template:c5-125`
(difficulty 5, concept probability / expected value). Answer **22/7** = choice **B** (index 1). Variant (four friends)
answer **368/105**. `narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only
for TTS, and list every reworded line). `caption_digits` is on. Line numbers are 1-based within each scene.
Coordinates: px on the 1920×1080 frame (y down), stage above y ≈ 860.

**Near-twin: `2026-11-30-wait-for-both-dice`** (expected later of two dice waits, solved by "first stop, then the rest"
and "later = sum − earlier"). Same topic, different problem. Keep visuals different: NO 6×6 dice grid, no dice at all,
no "later + earlier" trick card. This video's look = coin rows on a minute timeline, a state ladder (3 → 2 → 1 → 0
friends left), and a "still going?" bar chart.

Bank prompt (verbatim on the question card): "Three friends each flip a fair coin once every minute. Each friend stops
flipping after their first head. What is the expected number of minutes until all three friends have stopped?"
Choices (in order, KaTeX `\dfrac`): A 8/3, B 22/7, C 11/3, D 94/21, E 14/3.
The narration names one friend "Pascal" (question L1 "Pascal and two friends"); the card stays verbatim. Show the three
friends as three coin tokens on the left of the rows; the top one carries a small "Pascal" label, the other two none.

Hook pattern: **surprise claim** ("Pascal's coin game could run forever, yet its average length is an exact fraction.").
True (a game has no maximum length; the mean is a fraction), names no method, makes no size claim, rules out no
choice (all five are fractions).

## Global rules
- Full question card AND the A–E choice row on screen by ~8 s: both fade in at the START of `question` (frame ≈ intro
  end, ~5 s); the voice reads them afterwards (highlight each chip as it is said on L4–L5).
- Never show 22/7, a ✓ on chip B, "11/4", "7/8 W" or "8/7" before s1-three L5–L7 as listed. Never show 8/3 before
  s1-two L4 (it is choice A; it appears there as the two-friend wait, fine).
- Pre-pause scenes (intro, question, asked, try1): no numbers except the coin rows and the choices; no "2 minutes",
  no W, no Σ, no formula.
- Never show the variant answer 368/105, 16/15 or 32/7 before variant-sol. The variant and try2 cards show only the
  variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line. Every spoken result stays on
  screen ≥ 2 s.
- Never write chained false equations (one `=` claim per row, e.g. `7/8 W = 11/4` and `W = 11/4 × 8/7` on two rows).
- Fractions with `\dfrac` (never `\tfrac`); numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880.
- Answer reveals (s1-three L7, variant-sol L5): chime at the END of the line, one strong motion beat. B chip turns success
  `#21c45d` with ✓ on s1-three L7.
- Coin faces: head = primary `#0cc281` disc with "H", tail = grey `#c9ced6` disc with "T". A stopped friend's row
  continues as faint grey empty cells. Trap cards error `#ef4343`.
- Spoken "W" is the average wait of the CURRENT scene; on screen show `W` with a small chip under it: "1 friend",
  "2 friends", "3 friends".
- No off-scale concern: there are no lengths/areas. The intro example timeline must NOT show a game length near the
  answer: use the example game in the intro below (lasts 5 minutes, and the minute columns are unlabelled).

## Shared visual: the coin timeline
Three rows (one per friend), columns = minutes, cells 90×90 px with 16 px gap, left x ≈ 300, rows at y ≈ 260 / 400 / 540.
Each flip drops in as a coin in its cell. After a friend's H, the rest of their row is faint grey. A vertical green
"game over" line sits after the column of the last H.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the coin timeline already playing, minutes unlabelled. Example game: Pascal T T T T H, friend 2 H, friend 3 T H.
Coins drop column by column (fast, ~0.4 s per column), the "game over" line slides in after column 5, then a ∞ glyph
fades in at the right end of an extended dashed row ("could run forever"), and on "exact fraction" a pill "a/b ?" (no
digits). Numbers: none.

### question, 6 lines
Timeline shrinks to the top-left (scale 0.5); question card (verbatim) + choice row (A–E chips) fade in at once.
- L1: "Pascal" label pulses on the top coin token; highlight "once every minute". Numbers: none new (AMC 10 in the
  style chip is fine).
- L2: highlight "stops flipping after their first head".
- L3: highlight "until all three friends have stopped". Numbers: 3 (in text).
- L4: chips A, B, C highlight in turn as said. Numbers: 8/3, 22/7, 11/3.
- L5: chips D, E. Numbers: 94/21, 14/3.
- L6 ("Hi, I'm Vantee."): calm, nothing new.

### asked, 1 line
Two "What we know" rows: "Expected = average game length" and "All flip together; the game ends at the LAST head"
(arrow to the "game over" line of the small timeline). Numbers: none.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the card + choice chips still visible.

### s1-one (chapter "Solution 1: count who's left"), 2 lines
Left: a **state ladder**, four stacked boxes "3 left", "2 left", "1 left", "0 left" (only "1 left" and "0 left" lit now).
Right: equations.
- L1: one coin flips: half the time H → arrow "1 left" → "0 left" labelled 1/2. Numbers: 1, 1/2.
- L2: the other arrow loops back to "1 left" (labelled 1/2, "start over"). Rows: `W = 1 + \dfrac12 W` then `W = 2`.
  Write "2 min" beside the "1 left" box (stays all video). Numbers: 1, 1/2, 2.

### s1-two, 4 lines
Light the "2 left" box. A 2×2 grid of coin pairs (TT, TH, HT, HH), each cell ~120 px.
- L1: grid appears; chip `W` + "2 friends". Numbers: 2, 4.
- L2: TT cell → loop arrow back to "2 left" label 1/4; HH cell → arrow to "0 left" label 1/4. Numbers: 1/4 (1 in 4).
- L3: TH and HT cells highlight → arrow to "1 left" label 2/4, with the "2 min" tag flashing. Numbers: 2/4, 2.
- L4: rows `W = 1 + \dfrac14 W + \dfrac12 × 2` then `W = \dfrac83`. Write "8/3 min" beside "2 left". Numbers: 1, 1/4,
  1/2, 2, 8/3.

### s1-three, 7 lines
Light "3 left". The 8 outcomes as a column of 8 three-coin rows grouped by number of heads (0 / 1 / 2 / 3 heads),
group brackets with counts.
- L1: 8 rows appear; chip `W` + "3 friends". Numbers: 3, 8.
- L2: TTT → loop back to "3 left" (1/8); HHH → "0 left" (1/8). Numbers: 1/8.
- L3: the three 1-head rows → arrow to "2 left" with "8/3 min". Numbers: 3/8, 8/3.
- L4: the three 2-head rows → arrow to "1 left" with "2 min". Numbers: 3/8, 2.
- L5: row `\dfrac78 W = 1 + \dfrac38 × \dfrac83 + \dfrac38 × 2`. Numbers: 7/8, 1, 3/8, 8/3, 2.
- L6: under it `= \dfrac{11}{4}` (right side only; the row reads `\dfrac78 W = \dfrac{11}{4}`), then `W = \dfrac{11}{4} × \dfrac87`
  (no result yet). Numbers: 11/4, 8/7.
- L7: `W = \dfrac{22}{7}` big; B chip turns green ✓; chime at line end. Numbers: 22/7.

### s2-tail (chapter "Solution 2: add up the chances"), 10 lines
Visual: a bar chart "chance the game is still going in minute m": bars for minutes 1–6, heights 1, 7/8, 37/64, …
(draw heights only, no labels beyond what is said). Equations on the right.
- L1: chart axes + title. Numbers: none.
- L2: a sample 4-minute game (coin rows of length 4); minute columns 1, 2, 3, 4 each get a +1 tick → "counted 4 times".
  Numbers: 4, 1, 2, 3.
- L3: row "game lasts more than k minutes ⇔ not all three have a head in k flips". Numbers: 3.
- L4: row `x = \left(\dfrac12\right)^k` with caption "chance one friend has no head yet". Numbers: 1/2.
- L5: row `still going = 1 - (1 - x)^3`. Numbers: 1.
- L6: row `= 3x - 3x^2 + x^3`. Numbers: 3.
- L7: a list of x values `1, \dfrac12, \dfrac14, …` under k = 0, 1, 2 (k labels), then `sum = 2`. Numbers: 0, 1, 2, 1/2, 1/4.
- L8: rows `x^2: sum = \dfrac43`, `x^3: sum = \dfrac87`. Numbers: 4/3, 8/7.
- L9: row `3 × 2 - 3 × \dfrac43 + \dfrac87`, then a separate row `= \dfrac{22}{7}` (green). Numbers: 3, 2, 4/3, 8/7, 22/7.
- L10: "When to use it" pill: "many friends → one formula, no chain of cases". Numbers: none.

### traps (chapter "Common traps"), 7 lines
One red card per wrong choice, headed by its letter + value; voiced card full opacity, others dimmed.
- L1 (A 8/3): card "2 friends, not 3" with the "2 left → 8/3 min" box from the ladder. Numbers: 8/3, 2, 3.
- L2–L3 (C 11/3): row `2 × \left(1 + \dfrac12 + \dfrac13\right) = \dfrac{11}{3}`; L3 tag "collect-all-the-prizes
  pattern ✗ here". Numbers L2: 11/3, 2, 1, 1/2, 1/3.
- L4–L5 (D 94/21): row `\dfrac87 + \dfrac43 + 2 = \dfrac{94}{21}` with word labels under the terms ("first of 3 stops",
  "first of 2 stops", "last one"); L5: highlight the 3-in-8 "two heads" rows (two stop in the same minute) → tag
  "too long". Numbers L4: 8/7, 4/3, 2, 94/21.
- L6–L7 (E 14/3): L6 the third friend's coin row slides to start after the other two finish; L7 row
  `\dfrac83 + 2 = \dfrac{14}{3}` then the row slides back under the others ("all flip at the same time"), card struck.
  Numbers: 14/3, 8/3, 2.

### variant (chapter "Your turn: a variant"), 1 line
Card: "Four friends each flip a fair coin once every minute. Each stops after their first head. Expected number of
minutes until all four have stopped?" Four coin tokens. Numbers: 4.

### try2 (pause, hold 5)
Countdown 5, the variant card visible. No choices.

### variant-sol, 5 lines
- L1: row `still going = 1 - (1 - x)^4`. Numbers: 1, 4.
- L2: row `= 4x - 6x^2 + 4x^3 - x^4`. Numbers: 4, 6.
- L3: row `x^4: sum = \dfrac{16}{15}`. Numbers: 16/15.
- L4: row `8 - 8 + \dfrac{32}{7} - \dfrac{16}{15}` (no result). Numbers: 8, 32/7, 16/15.
- L5: `= \dfrac{368}{105}` big, green; chime at line end; small note "3 friends: 22/7". Numbers: 368/105, 3, 22/7.

### recap (chapter "Recap"), 2 lines
- L1: the key idea card: "average wait = sum over minutes of P(still going)" with the bar chart miniature.
- L2: `<SignOff start={at('recap', 1, 0.1)} text="Flip a coin with two friends tonight, and time who finishes last. Happy flipping!" />`

## Thumb (`Thumb` export, `ThumbFrame`)
Chip "AMC 10 Practice". Hook (96 px): **"When's the Last Head?"** (shares no words with the title). Figure: the three-row
coin timeline, big, Pascal T T T T H, friend 2 H, friend 3 T H, the last H glowing, minutes unlabelled. No answer, no
choices, no captions.

## Title + thumb pairs (picked #1)
1. "3 Friends Flip Till Heads: How Long? | AMC 10 Expected Value" / "When's the Last Head?"  ← picked
2. "Coin Game That Could Last Forever | AMC 10 Expected Value" / "Three Coins, One Wait"
3. "Wait for the Last Head: 3 Coins | AMC 10 Expected Value" / "Who Stops Last?"
4. "Flip Until Heads, Three at Once | AMC 10 Expected Value" / "Average Wait?"
5. "Three Coins Race to Heads: Average Time? | AMC 10 Probability" / "Last One Out?"
#1 beat #2: it has the number and the search words "flip" and "heads" a parent types; #2 echoes the spoken hook word for word.
