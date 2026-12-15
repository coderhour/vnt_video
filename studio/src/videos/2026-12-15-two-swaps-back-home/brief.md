# Builder brief: 2026-12-15-two-swaps-back-home

Question `amc_practice_amc10_counting_template:c5-118` (AMC 10, level 5): the numbers 1 to 6 sit in a row in order; two random
places swap their numbers, then again with a fresh independent pick. Expected number of numbers that end where they started?
Choices A 32/15, B 8/3, **C 14/5** (correct_index 2), D 46/15, E 10/3. **Answer 14/5 (C).**
Variant: numbers 1 to 5, two random swaps → **2**. `verify.py` brute-forces all 225 (and 100) ordered swap pairs and asserts
every number below, every trap value and the three "kinds" counts. 60 narration lines.
APP-FIRST: meta.json has `"mp4": "pending"`. Build scenes and stills, do NOT render video.mp4. The description has a
`CHAPTERS` placeholder line to replace with tts.py's chapter list.

Duplicate check: no existing video or sibling brief has random swaps / fixed points of a random shuffle. Nearest:
`2026-11-18-one-back-in-seat` (count seatings with exactly one in own seat) and `2026-11-30-own-or-next-seat`: counting, not
expected value of random swaps. Not duplicates.

Hook pattern: **real-world setup** (as assigned): "You line up cards one to six. Your little brother swaps two of them, twice."
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.

Title: "2 Random Swaps: How Many Stay Put? | AMC 10 Expected Value" (58 chars). **Thumb hook: "Think It's 8/3?"** (8/3 in red).
Pairs considered: (1) "2 Random Swaps: How Many Stay Put?" / "Think It's 8/3?" (chosen: numbers from the problem, "expected
value" search words, the real trap B lives on the thumb, no shared words); (2) "Two Random Swaps: How Many Stay Home?
| AMC 10 Probability" / "Left… and Back?" (runner-up: "probability" is vaguer than "expected value", and "Home" would echo
the narration's own word on both); (3) "Think It's 8/3? Two Random Swaps | AMC 10 Probability" / "Who Stays Home?" (puts the
trap in the title, weaker thumb); (4) "Swap Twice: How Many Numbers Stay Put?" / "Gone and Back?"; (5) "Shuffle 1 to 6
Twice: Who Stays Home?" / "Think It's 8/3?" (61 chars, too long).

## Visual language (whole video)
- **Cards and places.** 6 number cards, 140 × 180 px, rounded, white with dark text, digit 72 px. Card centres
  x = 535, 705, 875, 1045, 1215, 1385 (left edge 465, pitch 170), card top y = 250 in the question/solution layouts
  (move the whole row as a group when a scene needs room; keep it above y ≈ 860).
  Under each card a **place slot**: grey dashed outline the size of the card, with its place number 48 px in grey BELOW
  the slot (y ≈ 470). The digit on a card = the NUMBER; the grey number under the slot = the PLACE. Never mix the two looks.
- **Swap animation**: the two cards lift (~40 px), cross along two arcs (one above, one below so they never overlap),
  and drop into each other's slots, ~0.6 s. A thin purple (`#7b61ff`) double-headed arc arrow between the two places
  marks "this swap". Never slide a card through the other cards (no in-between invalid rows).
- **Home**: a card whose number equals its place gets a green (`#21c45d`) outline + a small house icon above it.
  A card that is away from home has no outline. Number 1 (the card we follow) is primary green `#0cc281` fill in solution 1.
- **Swap list**: the 15 swaps as small chips "1–2", "1–3", …, laid out as a staircase triangle: row 1 = 1–2 … 1–6 (5 chips),
  row 2 = 2–3 … 2–6 (4), row 3 = 3–4 … 3–6 (3), row 4 = 4–5, 4–6, row 5 = 5–6. Chip text 48 px. Row 1 is exactly
  "the swaps that touch place 1", which makes 5 of 15 visible.
- Fractions with `\dfrac`, ≥ 48 px. Errors `#ef4343`, correct `#21c45d`.

## Global rules
- Never highlight 14/5 (or choice C), and never show 7/15 or 21/45, before `sol1-answer`. The choice row may show 14/5
  as a plain choice.
- Never show the variant's answer 2 (or 2/5) before `variant-sol` line 3/4.
- The hook's demo swaps must not show a "home count" equal to a choice value; use the demo below (ends with 2 home).
- Every number the voice says is on screen at that moment, and nothing else numeric appears that isn't spoken
  (exception: card digits and place numbers, which are the figure).

## Scenes

**intro** (chapter "The question", ≤ 8 s). Cards 1–6 in order on screen from frame 0, all with green "home" outlines.
L0: swap places 2 and 5 (row → 1 5 3 4 2 6), then places 1 and 3 (row → 3 5 1 4 2 6). The outlines drop off the cards
that moved; cards 4 and 6 keep theirs. L1: a big "?" next to "on average, how many still home?" (text 56 px).

**question**: full prompt card at the top (the bank prompt in plain words), the row of cards in order under it, and the
choice row A 32/15, B 8/3, C 14/5, D 46/15, E 10/3 (`Choices`, `\dfrac`). Everything visible from the scene's first frame
(≈ 7 s in). L1: one swap arc pulses between two random-looking places (e.g. 3 and 6) without moving cards. L2: a second
arc appears (e.g. 1 and 5). L3: underline "expected number" and "where they started". L4/L5: highlight the choices as read.
L6: "Hi, I'm Vantee." no new visual.

**asked**: L0: "expected = average over many tries" pill. L1: card 3 sitting in place 3 gets the green outline + house.
L2: demo the round trip on card 1: swap places 1 and 4 (card 1 goes to place 4, no outline), then swap 1 and 4 again,
card 1 returns, house pops back. Label it "leave… and come back!".

**try1**: pause card, `<Countdown seconds={5}>`, question and choices still visible.

**sol1-idea** (chapter "Solution 1: follow one number"). L0: card 1 turns primary green, the other five fade to 30 %.
L1: a scoreboard to the right: 6 small slots "1 … 6", each "+1 if home". L2: a small example chip "home in 1/2 of tries →
1/2 point on average". L3: the six scoreboard slots each show "chance", plus signs between them, then collapse into
"6 × (chance for number 1)".

**sol1-swaps**. L0: "6 × 5 = 30", then "÷ 2 (each swap counted twice) = 15", and the 15-chip staircase builds row by row.
L1: row 1 (1–2 … 1–6) highlighted green: "5 of 15 touch place 1".

**sol1-never**. Start a probability tree at the left (first swap → second swap). L0: label branch "misses 1 → misses 1".
L1: "10 of 15 = 2/3" on the first branch: dim row 1 of the staircase, the 10 other chips glow. L2: second branch also 2/3,
product row "2/3 × 2/3 = 4/9" in green under the tree.

**sol1-back**. L0: tree's other branch "first swap touches 1: 5/15 = 1/3". L1: animate swap places 1 and 4: card 1 lands
in place 4. L2: arc 1–4 again, card 1 returns home, house pops. Only chip "1–4" glows in the staircase. L3: two quick
"what if" ghosts: swap 4–5 sends card 1 to place 5 (red ✗), swap 2–3 leaves it in place 4 (red ✗). Return to the row with
card 1 at home. L4: product row "1/3 × 1/15 = 1/45" in green, next to the 4/9 row.

**sol1-answer**. L0: "4/9 = 20/45", then "20/45 + 1/45 = 21/45". L1: "= 7/15" boxed: "chance number 1 ends home".
L2: all six cards light up, "6 × 7/15". L3: "= 42/15 = 14/5", answer badge "C · 14/5" with chime at the END of the line.

**sol2-kinds** (chapter "Solution 2: sort all 225 pairs"). L0: "15 × 15 = 225 pairs". Then three columns (x ≈ 330, 960, 1590),
each a small 6-card row (cards ~80 px wide, digits 48 px) showing a worked example with its two swap arcs and the RESULT row:
- Kind 1 (L1–L2): swaps 1–4, then 1–4 → result 1 2 3 4 5 6, all six with houses. "6 home". L2: "15 pairs".
- Kind 2 (L3–L5): swaps 1–4, then 4–5 → after the first 4 2 3 1 5 6, after the second **4 2 3 5 1 6**; houses on 2, 3, 6.
  "3 home". L4: "2 × 4 = 8" (2 ways to keep a place, 4 others to add). L5: "15 × 8 = 120 pairs".
- Kind 3 (L6–L7): swaps 1–2, then 3–4 → result **2 1 4 3 5 6**; houses on 5, 6. "2 home". L7: "4 places left → 6 swaps",
  "15 × 6 = 90 pairs".

**sol2-total**. Under the three columns: L0: "15 × 6 + 120 × 3 + 90 × 2". L1: "= 90 + 360 + 180 = 630". L2: "630 ÷ 225 =
14/5" with a green check and chime at line end (second reveal, smaller). L3: two pills: "few kinds → list them",
"many cases → follow one item".

**traps** (chapter "Common traps"). One red trap card at a time, each with the choice letter + value at 56 px:
- L0 B 8/3: "6 × 4/9 = 8/3" with a crossed-out "leave and come back" piece missing (the 1/45 row greyed).
- L1 A 32/15: "1 − 1/3 − 1/3 = 1/3" in red. L2: "1/3, not 4/9" then "(1/3 + 1/45) × 6 = 32/15".
  L3: two overlapping circles "1st swap touches 1" / "2nd swap touches 1"; the overlap flashes twice (subtracted twice);
  then a green row "2/3 × 2/3 = 4/9 ✓" (no new numbers beyond these).
- L4 D 46/15: "(4/9 + 1/15) × 6 = 46/15", with a red gap where "1/3 ×" should be in front of 1/15.
- L5 E 10/3: show card 1 sitting in place 4 and the 5 swaps that touch place 4 (1–4, 2–4, 3–4, 4–5, 4–6) as chips.
  L6: 4–5 animates card 1 to place 5 (✗); only 1–4 gets a green ✓ ("only 1 of 5 brings it home").

**variant** (chapter "Your turn: a variant"). 5 cards 1–5 (same card size, centres x = 620, 790, 960, 1130, 1300). L0: two
swap arcs pulse. L1: question text "Expected number that end where they started?".

**try2**: pause card, `<Countdown seconds={5}>`, the variant still visible.

**variant-sol**. L0: "5 × 4 ÷ 2 = 10 swaps", a 10-chip staircase (row 1 = 1–2 … 1–5, 4 chips, highlighted). L1: "6/10 × 6/10 =
9/25". L2: "4/10 × 1/10 = 1/25". L3: "9/25 + 1/25 = 10/25 = 2/5". L4: "5 × 2/5 = 2", green answer chip with chime at line end.

**recap** (chapter "Recap"). L0: card "Expected count = add each item's chance → all alike: one chance × how many".
L1: two small icons: "never moves" (card stays, house) and "leaves → comes straight back" (round-trip arc). L2: SignOff
`text="See you at the next one!"`.

## Thumb (`lib/Thumb.tsx` `ThumbFrame`)
- Chip "AMC 10 Practice". Hook "Think It's 8/3?" at 96 px, "8/3" in `#ef4343`.
- Figure: the row of 6 big cards (1–6, ~150 px wide), two purple swap arcs above the row (one over places 2 and 5, one
  over places 1 and 3), and card 1 with a small round-trip arrow (leaves and comes back). No answer, no choice row,
  no 14/5 or 7/15 anywhere.
