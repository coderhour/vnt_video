# Builder brief: 2026-12-01-gaps-five-eight

Question amc_practice_amc10_mixed_template:c2-023. Answer 24 (choice C). Variant: 1..40, no gaps of 3 or 4 -> 18.
59 lines. Hook pattern: surprise. Sign-off: "See you at the next one!" (SignOff text same). verify.py passes.
No bank figure: everything is drawn. Colours: gap-5 lines primary #0cc281, gap-8 lines secondary #7b61ff,
chosen numbers filled green #21c45d, clashes red #ef4343. Never show 24 (or any choice value as a running count) before sol2-build line 3.

## Shared figure: THE LOOP (ring of 13)
13 nodes on a circle, centre (560, 470), radius 300 (stage left; right panel x 1000-1880 for rows).
Node k (k = 0..12) at angle -90 deg + k*360/13, labels in LOOP ORDER: 1, 6, 11, 3, 8, 13, 5, 10, 2, 7, 12, 4, 9.
Edge k->k+1: +5 steps (green): 1-6, 6-11, 3-8, 8-13, 5-10, 2-7, 7-12, 4-9 (8 edges);
-8 steps (purple): 11-3, 13-5, 10-2, 12-4, 9-1 (5 edges). Node discs ~70 px, labels 52 px.
The ring is a plain 13-gon: no chords, nothing that suggests extra structure.

## Shared figure: THE 13-HOUR CLOCK
Same centre/radius, but hours 1..13 in NATURAL order clockwise, hour 13 at top (angle -90 + h*360/13).
Star = chords h -> h+5 (mod 13) = the {13/5} star polygon; trace in order 1,6,11,3,8,13,5,10,2,7,12,4,9,1.

## Scenes
- intro (2 lines): The LOOP visible from frame 0, drawing itself edge by edge in loop order during line 0 (done by ~6 s).
  On-screen text "gaps of 5 and 8" + "a loop of 13". No answer.
- question (4 lines): question card by ~8 s: "Choose numbers from 1 to 50. No two may differ by 5 or by 8. Largest number you can choose?"
  Choices row A 22, B 23, C 24, D 25, E 26 (line 3). Number strip 1..50 (5 rows x 10) can sit small under the card.
- asked (2): strip 1..50; line 0 highlight "as many as we can" + "banned gaps: 5, 8"; line 1: mark 3 and 11 red with an arc labelled "8 apart" (11 - 3 = 8).
- try1: pause card, Countdown seconds=5, question still visible.
- sol1-loop (6, chapter "Solution 1: follow the lines"): numbers 1..13 on the ring positions but appearing one by one as the path is walked:
  l1: rule row "+5, or if too big, -8". l2: 1 -> 6 -> 11 (green arrows, "1+5=6", "6+5=11"). l3: "11+5=16 too big", "11-8=3" (purple arrow).
  l4: walk 8, 13, 5, 10, 2, 7, 12, 4, 9 dot to dot (step, no tween through other nodes), green/purple per step. l5: 9-8=1 closes the loop; pulse the whole ring "one loop of 13".
- sol1-cap (4): l0: list on the right "gap 5: (1,6)(2,7)(3,8)(4,9)(5,10)(6,11)(7,12)(8,13) = 8", "gap 8: (1,9)(2,10)(3,11)(4,12)(5,13) = 5", "8 + 5 = 13 lines".
  l1: two neighbour nodes chosen -> red X. l2-l3: example of 6 chosen around the ring (loop positions 0,2,4,6,8,10 = 1,11,8,5,2,12), each with an empty grey spot after it; then the 7th try clashes;
  row "chosen <= empty", "13 spots -> at most 6".
- sol1-blocks (3): strip 1..50 in rows of 13 (1-13, 14-26, 27-39, 40-50). Brackets: "<= 6" on each of the first three rows; line 2: "3 x 6 = 18".
- sol1-tail (4): row 40..50: draw pairs as 40-45, 41-46, 42-47, 43-48, 44-49 (two rows of 5 aligned in columns, links "5 apart"), 50 alone. "5 pairs + 1 -> at most 6".
  Line 3: "18 + 6 = 24 maximum" (this is the CAP, show as "at most 24", not as the answer reveal). Then "Can we reach it?" with a "?".
- sol2-clock (5, chapter "Solution 2: a 13-hour clock"): l0 "5 + 8 = 13". l1 CLOCK appears; numbers 1..13 placed, then 14..26 wrap onto hours 1..13 (l2: show 14 landing on hour 1, 26 on hour 13).
  l3: on the clock, an arc 8 steps forward from hour 1 to hour 9 and an arc 5 steps back, same landing spot; "clash = hours 5 apart". l4: hour 1 stack "1, 14, 27, 40" with "13, 26, 39 apart: never clash".
- sol2-star (4): l0: trace the star chords in loop order; then morph/highlight showing it is the same ring as the LOOP (side-by-side small copy of the LOOP lighting the same order). l1: plan row.
  l2: table: hours 1-11 x4 ("1, 14, 27, 40" ... "11, 24, 37, 50"). l3: hours 12 (12, 25, 38) and 13 (13, 26, 39) x3, greyed and crossed out; star breaks into chains 5-10-2-7 and 4-9-1-6-11-3-8.
- sol2-build (5): l0: in short chain colour 5 and 2 green. l1: long chain 4, 1, 11, 8 green (every other one, starting at the end).
  l2: hours 1, 2, 4, 5, 8, 11 lit on the clock; full set appears in 4 rows: 1 2 4 5 8 11 | 14 15 17 18 21 24 | 27 28 30 31 34 37 | 40 41 43 44 47 50, counter "6 x 4 = 24".
  l3: ANSWER reveal (strong beat): Answer badge "24 (C)", chime at line end. l4: tip card "gaps add to a small number -> use a clock".
- traps (7, chapter "Common traps"): red trap cards.
  26 card (l0-1): "1-8, 17-24, 33-40, 49-50: 8+8+8+2 = 26", then strike: 1 and 6 circled red "5 apart".
  25 card (l2-3): "1-5, 11-15, 21-25, 31-35, 41-45: 5 x 5 = 25", then 3 and 11 circled red "8 apart".
  l4: odd loop: the 13-ring with 6 chosen, 7 empty, "half of 13 doesn't fit".
  23 card (l5): "50 x 6/13 ~ 23.08 -> 23" (say "about"). l6: "40-50 fits 6: 40 41 43 44 47 50" (from our set); 22 and 23 crossed "too small".
- variant (2, chapter "Your turn: a variant"): card "Choose from 1 to 40. No two differ by 3 or by 4. Most you can choose?" try2: pause, Countdown 5.
- variant-sol (6): l0 "3 + 4 = 7", 7-hour clock (hours 1..7, 7 at top). l1: star chords h -> h+3 traced 1,4,7,3,6,2,5,1: one loop; "<= 3 per 7".
  l2: "1-35: 5 x 3 = 15". l3: 36-39, 37-40 pairs, 38 alone, "<= 3", "15 + 3 = 18". l4: hours 1,2,3 lit; set 1 2 3 | 8 9 10 | 15 16 17 | 22 23 24 | 29 30 31 | 36 37 38. l5: answer 18 badge.
- recap (3, chapter "Recap"): line 0: ring with green/purple lines "banned gap -> line, find the loop". line 1: "cap each loop + repeating pattern hits the cap". line 2: SignOff text="See you at the next one!".

## Thumb
ThumbFrame chip "AMC 10 Practice", hook "Hidden 13 Loop" (96 px; no word shared with the title), figure = the LOOP ring big (13 nodes, green/purple lines),
nothing chosen, no 24, no choices row.

## Title / packaging
Title "No Two Differ by 5 or 8: How Many? | AMC 10 Counting" (52 chars). Picked over "Why 5 + 8 = 13 Cracks This Puzzle" because it carries the searched wording ("no two differ by 5 or 8") and the problem's numbers.
Description has a "CHAPTERS" placeholder line for the chapter list from tts.py.
