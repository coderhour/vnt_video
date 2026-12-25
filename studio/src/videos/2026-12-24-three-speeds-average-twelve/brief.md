# Builder brief: 2026-12-24-three-speeds-average-twelve

Question `amc_practice_amc10_algebra_template:c7-010` (AMC 10, level 4): three equal parts, three different whole speeds ≤ 30 km/h, average exactly 12 km/h. How many sets of speeds?
Choices A 4, B 6, C 9, D 10, E 22. Answer **6 (B)**: (6,20,30) (6,21,28) (7,14,28) (8,12,24) (9,12,18) (10,12,15). `verify.py` asserts every number below.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. 58 narration lines, `caption_digits: true` + `captions` map.
Hook pattern: **which is bigger / guess first** (10-12-14 ride vs 12). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.
`CHAPTERS` in meta.json = placeholder for the chapter lines from tts.py.
Duplicate check: none. Nearest: `2026-12-21-four-slices-one-pizza` (four unit fractions = 1, no speeds, no cap) and `2026-11-16-unit-fractions-sixth` (two fractions, factor trick). This one is about average speed → minutes, a capped window for each case, and a prime-family sieve.

Title (54 chars): "Can 10, 12, 14 km/h Average 12? | AMC 10 Average Speed". Thumb hook: **"Same or Slower?"**
Pairs considered: (1) the chosen one; (2) "Three Speeds, Average 12: How Many Sets?" + "Not the Middle?" (dry); (3) "10, 12, 14 Does NOT Average 12!" + "Do the Times" (gives the guess away);
(4) "Mia's Bike Ride: Count the Speeds" + "Top Speed 30" (no puzzle); (5) "Think It's 22 Ways? Nope!" + "You Missed a Limit" (nobody knows why 22 yet).
The chosen one beats (3) because it asks the same trap as a question the viewer can guess.

## Global rules
- Never show the answer 6 as a count, a highlighted choice B, or "2 + 4 sets" before `sol1-rest` line 5 (chime at the END of that line). No running total "n sets" before it either: found sets simply collect in a list. Speed 6, "6 minutes" and "60/10 = 6" are fine, but never in green or in an answer badge.
- Do not reveal whether 10-12-14 averages less than 12 before `sol1-minutes` line 5 (no "15 2/7", no "11.8", no unequal bars in the intro).
- Never show any of the six valid sets, 10-12-15 included, before its own line. No example of a valid set in `question` / `asked` / `try1`.
- "15 minutes" not before `sol1-minutes` line 2. The range "6 to 11" not before `sol1-bounds` line 4.
- Variant answer 2 only at `variant-sol` line 4, chime at its end.
- Bars of time are to scale. Road parts are always equal in length: the speeds change the TIME, never the drawn length.
- Fractions with KaTeX `\dfrac`, digits ≥ 48 px; rows end before x ≈ 1880; stage above y ≈ 860. No decimals on screen: use mixed numbers (26 2/5).
- Screen unit is "km/h", minutes "min"; the voice often drops the unit.

## Colors
slowest speed a = blue, middle b = violet, fastest c = amber (road part, time bar and chip share the color); answer = green; traps / failed tests = red; crossed-out speeds = gray.

## Shared pieces
- **Road**: horizontal bar of three equal parts, x 260–1660 (each 466 wide), split by small flags, speed chip above each part.
- **Clock bar**: 0–15 min, x 260–1660 (93.33 px per min), ticks each minute, labels at 0, 5, 10, 15.
- **Test table** (sol1-six / sol1-rest): one row per slowest speed.

## Scenes (line numbers from 0)
**intro** (≤ 8 s, all on screen from frame 0): road at y ≈ 420 with chips 10, 12, 14 km/h. Below it two equal cards: "exactly 12?" and "less than 12?". Line 0: the three chips pulse on "ten, twelve, fourteen", cards on "twelve" / "less". Line 1: a "?" pops between the cards.

**question**: full question card visible at once (by ~8 s), road above it with chips "?". Mark as spoken: 0 "three parts of equal length"; 1 "whole number", "all different", "none is more than 30"; 2 "average exactly 12 km/h"; 3 "How many sets?"; 4 choices A–E pop in as spoken, all the same look; 5 name line, nothing new.

**asked**: 0: "average speed = total distance / total time"; next to it "(a + b + c) / 3" with a red cross. 1: three chips a, b, c shuffle places, label "same set".

**try1**: `<Countdown seconds={5}>`, question and choices visible.

**sol1-minutes**: 0: road; distance ×2 and time ×2 beside "distance / time", both ×2 cancel. 1: each part labelled "1 km". 2: "3 km ÷ 12 km/h = 1/4 h = 15 min", clock bar 0–15 draws itself. 3: "speed v → 60/v min", "60/10 = 6 min". 4: extend the axis to 16; to-scale blocks 6 (blue), 5 (violet), 4 2/7 (amber) fill it as spoken: "60/10 = 6, 60/12 = 5, 60/14 = 4 2/7". 5: the end passes the 15 mark: "15 2/7 > 15", the part over 15 flashes red; intro card "less than 12" gets a check.

**sol1-bounds**: clock bar 0–15 with three unknown blocks (blue longest), labelled "NOT the real sizes".
0: "60/a + 60/b + 60/c = 15", a < b < c. 1: thirds marked at 5 and 10; blue block goes past 5: "60/a > 5 → a < 12". 2: "60/30 = 2 min → each part ≥ 2". 3: two tail blocks of 2 at the right end, one slightly longer: "60/b + 60/c > 4 → 60/a < 11". 4: "60/5 = 12, too long", number strip 1–12 with 6–11 lit blue: "a = 6, 7, 8, 9, 10, 11".

**sol1-six**: clock bar: blue block 10, five minutes empty.
0: "60/6 = 10, left 5". 1: the empty 5 has a cut line in the middle (2½) and a "leave ≥ 2" tail. 2: "2½ < 60/b ≤ 3" → "20 ≤ b < 24", chips 20, 21, 22, 23. 3: violet 3 + amber 2 fill the bar, "60/20 = 3, 60/2 = 30" → set card (6, 20, 30) with check.
4: 21: "60/21 = 20/7, left 15/7 → c = 28" → card (6, 21, 28). 22: "c = 26 2/5", 23: "c = 25 1/11", both with a red cross ("not whole").

**sol1-rest**: test table, columns: a | time left | middle speeds tested (chips) with the last speed c under each. Exact c under each chip (small print ≥ 36 px is fine for failures; may be shown as "not whole" crosses if tight):
- a = 7, left 6 3/7: 14 → **28**; 15 → 24 12/17; 16 → 22 2/5; 17 → 20 16/23; 18 → 19 5/13
- a = 8, left 7 1/2: 11 → 29 1/3; 12 → **24**; 13 → 20 4/5; 14 → 18 2/3; 15 → 17 1/7
- a = 9, left 8 1/3: 10 → 25 5/7; 11 → 20 16/19; 12 → **18**; 13 → 16 4/29; 14 → 14 14/17
- a = 10, left 9: 11 → 16 12/13; 12 → **15**; 13 → 13 13/19
- a = 11, left 9 6/11: 12 → 13 1/5
Lines 0–4: one row each; on row 7 show why 14 to 18: "3 3/14 < 60/b ≤ 4 3/7". The rule reminder "more than half of what's left, leave ≥ 2" stays at the top. Winning chip turns green, set card joins the list at right: (7,14,28), (8,12,24), (9,12,18), (10,12,15).
5: six set cards lined up, brackets "2 with a = 6" and "4 more"; "2 + 4 = 6", green Answer badge, choice B, chime at the end.

**sol2-primes**: speed strip 1–30 (3 rows of 10 tiles, x 260–1660, y 240–560).
0: "1/a + 1/b + 1/c = 1/4 (hours)"; tiles 1–4 go gray with the note "1/4 alone is already the whole trip". 1: "1/11", "1/22", "1/11 + 1/22 = 3/22", the 11 in each bottom circled. 2: tiles 11, 22 crossed out. 3: cross out in turn 13, 26 ("3/26"), 17, 19, 23, 29, then 16, 25, 27 with the note "only one speed with a 16, a 25, a 27 on the bottom".
Remaining: 5, 6, 7, 8, 9, 10, 12, 14, 15, 18, 20, 21, 24, 28, 30.

**sol2-families**: strip shrinks to the top; work below. The list of six sets from solution 1 is hidden here; sets are found again.
0: "1/5 = 12/60, 1/10 = 6/60, 1/15 = 4/60, 1/20 = 3/60, 1/30 = 2/60". Target "1/4 = 15/60".
1: "6 + 4 = 10 → (10, 15) + 12" and "3 + 2 = 5 → (20, 30) + 6" with checks; small red rejects "12 + 3 = 15: whole trip already used" and "12 + 6 + 2 = 20: too much". Then the five tiles go gray.
2: "1/7 = 12/84, 1/14 = 6/84, 1/21 = 4/84, 1/28 = 3/84", target "21/84"; "4 + 3 = 7 → (21, 28) + 6", "12 + 6 + 3 = 21 → (7, 14, 28)". Tiles 7, 14, 21, 28 go gray. (Same tops 12, 6, 4, 3 as the fives: label the two rows "/60" and "/84" clearly.)
3: note "only 8 and 24 have an 8 on the bottom"; "1/8 + 1/24 = 4/24 = 1/6", "1/4 − 1/6 = 1/12" → (8, 12, 24). Tiles 8, 24 go gray.
4: tiles 6, 9, 12, 18 left: "tops over 36: 6, 4, 3, 2, target 9", "4 + 3 + 2 = 9" → (9, 12, 18). Green check "2 + 2 + 1 + 1 = 6", choice B, chime at the end. 5: tip card "Bottoms with a limit → few partners for each prime".

**traps** (red cards, one per line, each with its working):
0: E "no limit: (5, 21, 420) counts too, 420 km/h!" with total "22 sets". 1: C "6 + 3 = 9": extra (6, 24, 24), (8, 16, 16), (10, 10, 20); light up 8, 16, 16 with "1/8 + 1/16 + 1/16 = 1/4". 2: D "9 + 1 = 10": extra (12, 12, 12), "all different" stamp crosses it. 3: A slowest speeds 6, 6, 7, 8 lit = 4; "9 and 10 never tested".

**variant**: road with "?" chips. 0: "average 6 km/h", "≤ 15 km/h" (both changed numbers highlighted). 1: "How many sets?". No minutes yet.
**try2**: `<Countdown seconds={5}>`, variant card visible.
**variant-sol**: clock bar 0–30.
0: "3 km ÷ 6 km/h = 30 min", "60/15 = 4 min". 1: "30 ÷ 3 = 10 < 60/a < 30 − 8 = 22" → "a = 3 (20 min), 4 (15 min), 5 (12 min)". 2: "left 10: 5 < 60/b ≤ 6 → 10, 11": 10 → 15 check, 11 → 13 1/5 cross. 3: "left 15: 7½ < 60/b ≤ 11 → 6, 7": 6 → 12 check, 7 → 9 1/3 cross. 4: "left 18: only 6 → 7½" cross; "(3, 10, 15), (4, 6, 12)" and "2 sets" green badge, chime at the end.

**recap**: 0: three speed chips turn into three time blocks that join on the clock bar ("add times"), next to "(a + b + c)/3" crossed out. 1: strip 6–11 with the blue chip boxed in by "> 5 min" and "< 11 min". 2: SignOff.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice"; lines "Same or", "Slower?" ("Slower?" in red). Right side (~680 px wide): two roads of the same length, each with three equal parts: top chips 10 | 12 | 14, bottom chips 12 | 12 | 12, a small bike above each, a "?" between the roads. Chip digits ≥ 76 px, readable at scale 0.25. Both roads have equal length and neither bike is ahead (that would give the guess away). No 6, no choices, no captions.
