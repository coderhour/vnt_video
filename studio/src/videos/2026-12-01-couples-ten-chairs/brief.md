# Build brief: 2026-12-01-couples-ten-chairs

AMC 10-style explainer (app-first, no full render: meta.json has `"mp4": "pending"`), question
`amc_practice_amc10_counting_template:c2-029` (difficulty 5). Answer **3120** (choice C, index 2) = 2 x 120 x 13.
Variant: 4 couples, 8 numbered chairs: **96** = 2 x 24 x 2 (no choices shown).
`narration.json` (60 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, list
every reworded line). Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on
1920x1080 (y down). Stage above y ~ 860. `caption_digits: true`.

Bank prompt (verbatim on the question card): "Five married couples sit around a round table with \(10\) numbered chairs.
Men and women sit in alternate chairs, and no one sits next to their own partner. In how many ways can they sit?"
Choices A-E: 1560, 2880, 3120, 3360, 10560.

Hook: **surprise** (as assigned). True, checkable: once the women sit, each man has 5 men's chairs and only 2 are banned,
yet only 13 of the 120 seatings of the men work (107 fail = "most"; verify.py). Never show 13 or 120 - 13 in the intro.
Related earlier videos (NOT duplicates): `2026-11-18-couples-alternate-row` (AMC 8, 3 couples in a row, women forced),
`2026-11-18-boys-girls-round-table`. This one: round table, numbered chairs, 5 couples, casework on the banned chairs + spin (rotation) check.
Sign-off: `<SignOff start={at(recap, 1, 0.1)} text="Happy solving!" />`.

## Global rules
- Never show 3120, 13, or a check on C before sol1-total L3 (chime at END of that line). 13 first appears at sol1-total L1
  (men's count only; that is fine, it is not a choice value). Variant: never show 96 before variant-answer L5 (chime at end).
- Shown == said: every spoken number on screen when said (2, 10, 120, 13, 5, 4, 240, 6.5, 12, 14, 44, 24, 96, chair numbers...).
- Colours: women = secondary `#7b61ff` discs; men = primary `#0cc281` discs; empty chair = white disc, grey `#9aa0a6` outline.
  Banned chair for the man in focus = red `#ef4343` outline + red X; allowed chair = green dashed outline.
  Partners share an initial: Ava/Adam, Bella/Ben, Cleo/Carl, Dina/Dan, Eve/Eli. Show initials (A, B, C, D, E) inside
  discs at >= 48 px; women's discs use the letter in purple fill, men's in green fill (same letter = couple).
- `\dfrac` not needed. Products as rows: `2 \times 120 \times 13 = 3120`.

## Shared figure: the round table (left half)
Table = light grey filled circle centre (520, 450), radius 230. Chairs = discs r = 48 on a circle radius 300 around (520, 450),
chair k at angle -90 + 36(k-1) degrees (clockwise on screen, chair 1 at top):
1 (520,150) 2 (696,207) 3 (805,357) 4 (805,543) 5 (696,693) 6 (520,750) 7 (344,693) 8 (235,543) 9 (235,357) 10 (344,207).
Chair numbers (36 px grey) just outside each disc, on the ray at radius 365. Bottom of figure 798 + label ~ 830 < 860. OK.
Women in odd chairs: Ava 1, Bella 3, Cleo 5, Dina 7, Eve 9. "Across" from Ava (chair 1) = chair 6 (opposite, exact diameter).
Allowed men's chairs (verify.py): Adam {4,6,8}, Ben {6,8,10}, Carl {8,10,2}, Dan {10,2,4}, Eli {2,4,6}.
Right panel x 1000-1880 for working rows / case lists.
Variant table (8 chairs): same centre, chair k at -90 + 45(k-1) deg, radius 300: 1 (520,150) 2 (732,238) 3 (820,450)
4 (732,662) 5 (520,750) 6 (308,662) 7 (220,450) 8 (308,238). Women Ava 1, Bella 3, Cleo 5, Dina 7.

## Scenes
**intro** (figure on screen from frame 0): table with the 5 women already seated (odd chairs), 5 men discs waiting at the
right (x 1150-1750, y 450). L1: highlight Adam; his 2 banned chairs (2 and 10) flash red X; the other three get green
dashed outlines. Text "5 chairs, only 2 banned" on the right. L2: big "Surprise!" pill (secondary) + text "Most seatings
of the men still FAIL". Do NOT show counts.
**question**: question card (bank prompt) top-right, table small on left (scale 0.7), choice chips A-E row by L4-L6 (chips
light up as read). Full card by ~6 s.
**asked**: L2: number labels pulse; a ghost arrow rotates the whole table by one chair with "new seating" tag (numbered
chairs => rotations are different). L3: alternating M/W pattern pulses around the ring; chair 10 and chair 1 joined by a
highlighted arc ("10 touches 1"); a couple pair with a red "no touching" bracket.
**try1**: PauseCard `<Countdown seconds={5}>`, question still visible.
**women** (chapter): L1: odd chairs glow purple / even chairs glow green, then swap, "2 choices". L2: row
`5 \times 4 \times 3 \times 2 \times 1 = 120`. L3: Ava, Bella, Cleo, Dina, Eve drop into chairs 1,3,5,7,9 (stay for
the rest of Solution 1). L4: small note "other orders: same puzzle, new names".
**men-rule**: L1: men's discs Adam..Eli appear on the right, each under his wife's initial (pairs). L2: chairs 2 and 10
turn red X (touch Ava's chair 1: draw small red ticks between 1-2 and 10-1); 4, 6, 8 green dashed; dashed diameter line
from chair 1 to chair 6 labelled "across". L3: right panel table "Allowed chairs": Adam 4 6 8 / Ben 6 8 10 / Carl 8 10 2 /
Dan 10 2 4 / Eli 2 4 6 (48 px), keep it on screen through both cases (shrink to top-right strip x 1450-1880 if needed).
**case-across**: L1: Adam disc moves to chair 6; chairs 2,4,8,10 outlined. L2: Ben's options 8/10 highlighted (red X on
2 and 4, both touching Bella's chair 3). L3: Eli's options 2/4 (red X on 8 and 10, touching Eve's chair 9);
"2 x 2 = 4 combos". L4: right panel 2x2 grid of combos: (Ben 8, Eli 2) (Ben 8, Eli 4) (Ben 10, Eli 2) (Ben 10, Eli 4),
Carl "not 4, 6", Dan "not 6, 8" notes. L5: cell (Ben 8, Eli 4): left chairs 2,10 -> "Carl/Dan swap: 2" green.
L6: other cells each "1": (8,2): left 4,10 -> Carl 10, Dan 4 (Carl blocked from 4); (10,2): left 4,8 -> Carl 8, Dan 4;
(10,4): left 2,8 -> Dan 2, Carl 8 (Dan blocked from 8). Sum "2 + 1 + 1 + 1 = 5" (say "two plus three": show 2 + 3 = 5 under it).
**case-side**: L1: reset men; Adam to chair 4; chairs 2,6,8,10 outlined. L2: Eli options 2/6, Dan options 2/10.
L3-L5 as a small tree on the right: Eli 2 -> Dan 10 -> Carl 8, Ben 6 : 1 | Eli 6 -> Dan 2 -> Ben/Carl in 8,10 : 2 |
Eli 6 -> Dan 10 -> Carl 2, Ben 8 : 1. On the table, animate one example per branch (men step chair to chair, no tweening
through women's chairs: fade-move). L6: "4"; then mirror: dashed vertical mirror line x = 520 (through chairs 1 and 6),
chair 4 <-> chair 8 swap highlight, "Adam in 8: 4".
**sol1-total**: L1: `5 + 4 + 4 = 13` (men). L2: `2 \times 120 \times 13`. L3: `= 3120`, choice C chip green + check, chime at END.
**spin** (chapter): table with women; example good seating of the men (verify.py checked): Adam 6, Ben 8, Carl 2, Dan 10, Eli 4
-> word **X X R L X** (Adam..Eli). Its spin family (each spin moves Adam's letter to Ben, Eli's to Adam):
XXRLX -> XXXRL -> LXXXR -> RLXXX -> XRLXX. The other family: LRLXR, RLRLX, XRLRL, LXRLR, RLXRL. Singles: XXXXX, LLLLL, RRRRR. L1-L2: small arrows from each wife to her husband; letter tags X / L / R (L/R from the
wife's view facing the table centre: for Ava at top, R = chair 8 side (screen-left), L = chair 4 side). L3: 5-letter word
in big tiles (one per man, Adam..Eli order) at right, y ~ 300. L4: whole ring of people rotates 72 deg clockwise (2
chairs) smoothly (people move together, valid throughout). L5: name tags shift one couple along (old Eve, now in chair 1, becomes Ava); the word tiles slide
right by one, last tile wraps to the front: XXRLX -> XXXRL. After the spin and rename the men sit Adam 6, Ben 8, Carl 10, Dan 2, Eli 4 (verify.py: code = XXXRL). L6: show "XXXXX", "LLLLL", "RRRRR" tiles with a circular arrow "no change".
L7: stack the 5 words of the example's family (above), each a fresh spin. L8:
`13 = 3 + 5 + 5`. L9-L10: table: 1560/240 = 6.5, 2880/240 = 12, 3120/240 = 13, 3360/240 = 14, 10560/240 = 44; cross out
6.5 (not whole), 12, 14, 44 (not 3 + fives); 13 green. L11: tip pill "Check a long count / cut choices".
**traps** (chapter): trap cards (red header, sums inside): A: `120 \times 13 = 1560` with "forgot x2 (odd or even chairs)".
E: `2 \times 120 \times 44 = 10560` "bans only ONE chair per man" + small sketch of Ava with one red X and one unguarded
side. B: `240 \times 12 = 2880`, D: `240 \times 14 = 3360` "a seating missed / counted twice", stamp "spin check: not 3 + fives".
**variant** (chapter): 8-chair table, question text "4 couples, 8 numbered chairs, same rules. How many ways?" (no chips).
**try2**: PauseCard `<Countdown seconds={5}>`.
**variant-answer**: L1: `2 \times 4 \times 3 \times 2 \times 1`, "24 orders". L2: women Ava 1, Bella 3, Cleo 5, Dina 7;
Adam's banned chairs 2 and 8 red X; options 4, 6. L3: Adam 4, Dan 2 (6, 8 touch Dina in 7), Carl 8, Ben 6. L4: Adam 6,
Ben 8 (2, 4 touch Bella), Carl 2, Dan 4. L5: `2 \times 24 \times 2 = 96`, chime at END.
**recap** (chapter, hold 4): key idea card: "Seat one group first. Then count the other group's chairs with careful cases."
L2: SignOff "Happy solving!".

## Thumb (`lib/Thumb.tsx` ThumbFrame, chip "AMC 10 Practice")
Hook (96 px, 3 words): **"Spouses Can't Touch?"** (shares no key word with the title "5 Couples, 10 Chairs, Partners Apart").
Figure: the round table big on the right half, 10 chairs, women's purple discs in odd chairs, men's green discs in even
chairs with two couples' touching pairs marked by red X brackets (e.g. Ava-Adam side by side crossed out). No numbers
beyond chair numbers, no answer, no 13.
