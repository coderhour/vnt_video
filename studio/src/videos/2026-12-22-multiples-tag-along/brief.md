# Builder brief: 2026-12-22-multiples-tag-along

Question `amc_practice_amc10_counting_template:c5-121` (AMC 10, level 4, counting, no bank figure).
"A set S of numbers from 1 to 10: whenever a number is in S, every multiple of it from 1 to 10 is also in S. How many such
sets are there, including the empty set?" Choices A 90 / B 96 / C 102 / **D 103** (correct_index 3) / E 128.
Contract: `narration.json` (60 lines) + `verify.py` (runs, asserts every number below). Variant: numbers 1 to 8 → **45**.
Hook pattern: **which is bigger / guess first** (assigned; fits: "more than a hundred, or fewer?", answer 103 = just over).
Sign-off: "You have got this!" (`SignOff text="You have got this!"`).

## Packaging
Title (57 chars): **Pick 2, Get 4, 6, 8, 10: How Many Sets? | AMC 10 Counting**. **Thumb hook: "Over 100?"** (shares no word with the title).
Pairs considered: (1) "Multiples Must Tag Along: How Many Sets?" / "Over 100?"; (2) "1 to 10, Multiples Included: Count the Sets" /
"90 or 128?"; (3) "Pick 1, Get Everything: How Many Sets?" / "Over 100?"; (4) "Sets Closed Under Multiples: Over 100?" / "Pick 2, Get 4?";
(5, chosen) "Pick 2, Get 4, 6, 8, 10: How Many Sets?" / "Over 100?". (5) beats (1): numbers from the problem beat a phrase, and
it shows the rule in action in ~40 chars; "Over 100?" carries the guess-first hook without the answer.
Thumb design (`<slug>-thumb`, ThumbFrame): chip "AMC 10 Practice"; hook "Over 100?" at 96 px (100 in purple #7b61ff, not red: it's
not a trap value); figure = ten number tiles 1..10 in one row, tile 2 filled green #0cc281, curved green arrows arcing ABOVE the row
from 2 to 4, 6, 8, 10, and tiles 4, 6, 8, 10 outlined green. No count, no choices, no 103.

## Figure: the number tiles (shared by most scenes)
- Ten rounded tiles, 130×130 px, digits 64 px Nunito bold, gap 30 px: x_left = 175 + 160·(n−1), so centres at x = 240, 400, …, 1680; row centre y = 400.
- "In the set" = filled green #0cc281 with white digit; "out" = white with grey #ccc border; "free switch" = dashed purple #7b61ff border with
  a small in/out toggle under it; "dragged in" = green fill arriving with a short arrow from the dragger.
- Drag arrows: arcs above the row (or between rows in the boss/follower layout), never crossing a tile digit. Each arrow appears on the
  word that names it.
- Boss/follower layout (sol1 scenes): top row = 1 (grey, later struck with "full set" badge), 2, 3, 4, 5 at y = 260; bottom row = 6, 7, 8, 9, 10
  at y = 520, 6–10 directly under 1–5 (tile centres x = 240, 400, 560, 720, 880 in both rows).
  The left 960 px hold the tiles; the right half (x 1000–1880) holds the table. Keep all above y 860.
  Arrows (top → bottom): 2→6, 2→8, 2→10, 2→4 (sideways arc above top row), 3→6, 3→9, 4→8, 5→10. Colour per boss
  (2 green, 3 purple, 4 orange #f59e0b, 5 blue #3b82f6) so the 8 arrows don't tangle; fade arrows not being discussed to 25 %.

## Scenes (line indices 0-based)
- **intro** (0–1): tiles row on screen from frame 0. Line 0: tile 2 lights, arrows fly to 4, 6, 8, 10 and they light ("tags along").
  Big question chip "More than 100, or fewer?" (two pills: "More than 100" / "Fewer than 100"). Line 1: pills pulse. No count anywhere.
- **question** (0–4): full question card (KaTeX, S on screen is fine; voice says "the set") with the tile row below, by ~8 s. Line 2
  highlights "every multiple of it, up to 10"; line 3 highlights "including the empty set" and shows the 5 choices row A–E.
  Line 4 = shared name line.
- **asked** (0–1): line 0: tile 2 in → 4, 6, 8, 10 dragged in (green arrows). Line 1: reset; tile 4 alone filled, 2 stays white, a small
  upward arrow note "rule points to multiples only" with a red ✗ on a would-be arrow 4→2.
- **try1**: pause card, `<Countdown seconds={5}>`, question card visible.
- **sol1-one** (0–1): tile 1 lights, arrows to ALL nine others, all fill. Line 1: badge "1 set: the full set" (counter "+1" kept in a
  corner tally box for the rest of sol1), then tile 1 greys out with a lock "1 stays out".
- **sol1-roles** (0–3): switch to boss/follower layout. Line 0: under each of 6..10 show its double in red-struck grey: 12, 14, 16, 18,
  20 "> 10". Label bottom row "followers". Line 1: label top row "bosses: 2, 3, 4, 5". Line 2: arrows 2→4, 6, 8, 10. Line 3: 3→6, 9;
  4→8; 5→10 (each on its word).
- **sol1-twelve** (0–1): line 0: highlight the 2→4 arrow; small row "2 in, 4 out ✗". Line 1: KaTeX $2^4 = 16$, then $16 - 4 = 12$;
  show the 4 bad picks as a small struck list: {2}, {2,3}, {2,5}, {2,3,5}.
- **sol1-table** (0–4): right-hand table, columns "bosses in | free followers | sets". Line 0: explain with the tiles: dragged followers
  fill green, free ones get dashed purple + toggle. Line 1: row "none | 6 7 8 9 10 | 2^5 = 32". Line 2: row "3 | 7 8 10 | 2^3 = 8"
  (6 and 9 dragged green on the tiles). Line 3: the other 6 no-two rows fill in one by one (fast), then sum bar **90**:
  {} 32, {3} 8, {4} 16, {5} 16, {3,4} 4, {3,5} 4, {4,5} 8, {3,4,5} 2 → 32+8+16+16+4+4+8+2 = 90.
  Line 4: table slides up/collapses to "without 2: 90"; new 4 rows: {2,4} 4 (free 7, 9), {2,3,4} 2 (free 7), {2,4,5} 4 (free 7, 9),
  {2,3,4,5} 2 (free 7) → 4+2+4+2 = 12. Row height ≥ 62 px, text ≥ 48 px; 8 rows fit in 500 px.
- **sol1-total** (0–1): line 0: $90 + 12 = 102$. Line 1: $+1$ (full set) $= 103$, answer badge (Answer component, chime at END of line 1),
  choice D highlighted. **103 must not appear anywhere before sol1-total line 1.**
- **sol2-in** (0–4): back to the ten-tile row. Line 0: tile 2 gets a "split here" scissors/fork marker. Line 1: case card "2 in": 2, 4, 6, 8, 10
  green. Line 2: remaining tiles 3, 9 grouped in a purple team box; 5 and 7 each in their own box. Line 3: the 3-9 team shows three mini
  states: both out / 9 only / both in; a red-struck 4th state "3 only" on "Three can't go alone". Line 4: 5 and 7 toggles "×2", "×2";
  row $3 \times 2 \times 2 = 12$.
- **sol2-out** (0–5): case card "2 out", tile 2 white. Team boxes: {4, 8} (orange), {5, 10} (blue), {3, 6, 9} (purple), {7} (grey).
  Line 1: team 4-8 three states (out/out, 8 only, both) "3 ways". Line 2: team 5-10 "3 ways". Line 3: team 3-6-9 with 3 in → all three
  green "1 way". Line 4: with 3 out → 6, 9 toggles "4 ways", then "1 + 4 = 5". Line 5: 7 "2 ways", row $3 \times 3 \times 5 \times 2 = 90$.
- **sol2-total** (0–2): $12 + 90 + 1 = 103$ (103 already revealed, so no second chime needed; a soft one is fine). Lines 1–2: tip card
  "One number links the teams? Split on it, then multiply."
- **traps** (0–3): one red trap card per choice (choice letter + value): A 90 = "forgot every set with 2" (the "12" and "+1" boxes from the totals
  row struck, since the full set also has 2: 90 is what is left); C 102 = "forgot the full set" ($103 - 1$); line 2: empty-set tile row (all white) with a green
  "counts!" tick, also "103 − 1 = 102"; E 128 = $2^7$ with seven toggles drawn, red ✗ "the rules tie numbers together".
- **parity** (0–5, still chapter "Common traps"): line 0: B 96 trap card appears with a "?" ; tile 7 highlighted; its double 14 struck.
  Line 1: arrow 1→7 only (grey, from the struck tile 1); tile 7 becomes a purple toggle. Line 2: two example sets side by side differing
  only in 7 (e.g. {3, 6, 7, 9} and {3, 6, 9}) joined by a "pair" bracket; label "pairs → even". Line 3: "even + 1 (full set) = odd".
  Line 4: the choices row 90, 96, 102, 128 each get "even" in red and are struck. Line 5: 103 gets "odd" in green.
- **variant** (0–1): new tile row 1..8 (tiles 150 px, centres x = 330 + 180·(n−1)), question card "Numbers 1 to 8, same rule. How many
  sets, empty set included?". **45 must not appear before variant-sol line 4.**
- **try2**: pause card, `<Countdown seconds={5}>`, variant card visible.
- **variant-sol** (0–4): line 0: 2 in → 4, 6, 8 green. Line 1: 3, 5, 7 toggles, $2 \times 2 \times 2 = 8$. Line 2: 2 out: teams {4, 8}, {3, 6},
  "3 ways each". Line 3: 5, 7 toggles, $3 \times 3 \times 2 \times 2 = 36$. Line 4: $8 + 36 + 1 = 45$, answer badge (chime at end of line),
  small "odd ✓" tag.
- **recap** (0–2): key-idea card: "Decide the numbers that force others first. Whatever isn't forced is a free choice." Line 1 adds
  "One number links everything? Split on it, then multiply." Line 2: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.

## Global rules
- Never show 103 (or the word "odd" next to the answer) before sol1-total line 1; never show 45 before variant-sol line 4.
- Every number the voice says is on screen at that moment (16, 4, 12, 32, 8, 90, 102, 103, 128, 96, 36, 45 …), and nothing numeric is shown that is not said or already on screen.
- "Six through ten never drag anything in" must show their doubles past ten, not just assert it.
- The tile 1 stays greyed with "1 stays out" from sol1-one line 1 through sol2 (both solutions count the full set separately).
- Chapters: The question / Solution 1: make a list / Solution 2: split into teams / Common traps / Your turn: a variant / Recap.
