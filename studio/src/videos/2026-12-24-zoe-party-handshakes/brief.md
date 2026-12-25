# Builder brief: 2026-12-24-zoe-party-handshakes

Question `amc_practice_amc8_mock_test_template:c2-311` (AMC 8, level 4), NEAR: no parent scenes reused.
Prompt: At a party, every two guests shook hands once, except for Zoe. Zoe shook hands with some of the other guests, but not all of them. There were \(50\) handshakes in all. How many people did Zoe shake hands with?
Choices: A 4, B 5, C 6, D 9, E 10.
Answer 5 = B (index 1): 10 other guests make 45, 45 + 5 = 50. Variant answer 3: 8 others make 28, 28 + 3 = 31.
List of handshake totals (guests → handshakes): 2→1, 3→3, 4→6, 5→10, 6→15, 7→21, 8→28, 9→36, 10→45, 11→55.

## Figure (all new)
Guests = discs on a circle, handshakes = lines between them. Zoe = orange disc OUTSIDE the circle; the others violet #7b61ff, lines grey, new lines green #0cc281.
Before the pause draw a small sketch party: 4 discs in a cloud marked "…and more" plus Zoe with one dashed line "?"; never a countable full party of 10.
List device: a two-row table "guests / handshakes", 2 to 11.

## Scenes (lines 0-based)
- intro: sketch party; lines appear among the others, Zoe waits outside.
- question: L1 all others connect; L2 Zoe's dashed line, "some, not all"; L3 counter "50 handshakes"; L4 "Zoe = ?"; L5 choices one by one.
- asked: L0 "guests = ?"; L1 the others' lines pulse. try1: pause card, 5 s.
- sol1-list: L0 Zoe slides aside, dimmed. L1 a guest walks in and draws lines to all present. L2 table 2→1, 3→3 with a 3-disc figure. L3 4→6. L4 the table fills at the word: 10, 15, 21, 28, 36, 45, 55 under 5 to 11. L5 column 11 crossed: 55 > 50.
- sol1-test: L0 column 9: 36, "50 − 36 = 14". L1 "14 > 9" in red. L2 columns 8, 7, 6… grey out leftwards. L3 column 10 lights: 45; 10-disc ring with all lines. L4 "50 − 45 = ?". L5 reveal 5, five lines from Zoe to the ring. L6 badge B; five touched, five untouched discs.
- sol2: L0 all 10 lines from Zoe, dashed. L1 table reused. L2 "50 < full". L3 "without Zoe < 50". L4 45 | 50 | 55 on a line. L5 column 11 = 55, "55 − 50 = 5 skipped". L6 "10 − 5 = 5".
- traps: table on top. L0 "50 − choice must be here". L1 46 and 44 bounce off. L2 41 bounces off. L3 ring of 10, one disc with its 9 lines lit. L4 E: "10 = everyone else", "not all" stamp.
- variant / try2: new sketch party, Max in orange, "31 handshakes". variant-sol: L0 columns 9 (36 crossed) and 8 (28). L1 column 7: 21, 31 − 21 = 10 > 7. L2 "31 − 28 = ?". L3 reveal 3.
- recap: ring + Zoe aside; SignOff on L2 "See you next time!".

## Must not be on screen early
"10 guests" / 45 highlighted before sol1-test L3 (plain in the table is fine from sol1-list L4); 5 as Zoe's number or 5 lines from Zoe before sol1-test L5; 8 others highlighted before variant-sol L2; variant 3 before L3.

## Traps (the bank has no choice_notes)
A 4 → 46 left, C 6 → 44, D 9 → 41, E 10 → 40: none is a handshake total. 9 = hands each of the ten shook among themselves. 10 = all the other guests, which the prompt forbids.

## Thumb
Hook "Who Did Zoe Skip?" Figure: the sketch party with Zoe outside and one dashed "?" line, tag "50". No 5, no 10-disc ring.
