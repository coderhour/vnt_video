# Builder brief: 2026-11-30-no-neighbor-groups

Question `amc_practice_amc10_counting_template:c5-075`. Answer **C = 301**. Variant answer **31**.
Hook pattern: **surprise** (no-neighbor rule on 8 numbers counts like no rule on 7: true, verified for all n ≤ 9).
60 lines (at the cap: do not add lines). `caption_digits: true`. `verify.py` asserts every number below.

## Visual language
- Numbers 1–8 as round number tokens (circles ~90 px, Nunito bold 52 px). Groups = rounded "bubble" containers,
  each group its own colour: G1 primary `#0cc281`, G2 secondary `#7b61ff`, G3 amber `#f59e0b`, G4 sky `#0ea5e9`.
- A blocked choice = red `#ef4343` dashed outline + small red ✕ on the bubble of the previous number's group.
- No figure in the bank; the "figure" is the row of tokens 1..8 plus group bubbles.

## Scenes
**intro (L1–2)** Frame 0: tokens 1–8 in a row (y ≈ 300). L1: they hop into 4 coloured bubbles forming a valid split,
exactly {1,4,7} {2,5} {3,8} {6} (valid: no consecutive pair in any bubble).
L2: split screen: left "1–8, no neighbors, 4 groups", right "1–7, any way, 3 groups", big "=" between with a "?" —
do NOT show 301.

**question (L3–7)** Full question card (prompt verbatim) up by ~8 s with the token row above it. L6–7: choice chips
A 63, B 90, C 301, D 350, E 1701, each chip lighting as read.

**asked (L8–11)** L8 name line. L9: highlight "4 groups", "nonempty", tokens 1–8 each ticked once.
L10: two bubbles swap places, a "= same way" tag. L11: tokens 3 and 4 try to enter the same bubble, red ✕ bounce off.

**try1 (L12)** PauseCard, `<Countdown seconds={5}>`, question still visible.

**place (L13–16)** Token row again. L14: token 1 drops into an empty bubble (G1). L15: token 2 hovers with arrows to
"new group" (+ empty dashed bubble) and to the old bubbles. L16: the bubble holding the previous number gets the red
dashed ✕ ("blocked"); keep this blocked-marker look consistent for the whole video.

**small (L17–21)** Mini tree for 1..4 into 3 groups, left→right:
- L18: {1} | {2} (2's arrow to 1's bubble shown red ✕).
- L19 branch top: 3 joins 1 → {1,3}{2}; then 4 can't join {1,3} (3 blocked) and must start new → **{1,3}{2}{4}**, label "1".
- L20 branch bottom: 3 starts G3 → {1}{2}{3}; 4 joins 1's or 2's bubble → **{1,4}{2}{3}** and **{1}{2,4}{3}**, label "2".
- L21: "1 + 2 = 3 splits" total badge.

**table (L22–27)** Table: rows n = 1..8 (label "numbers placed"), columns k = 1..4 ("groups"). Draw the grid empty first
(L22–23), fill rows 1–4 as given: row1 [1,0,0,0], row2 [0,1,0,0], row3 [0,1,1,0], row4 [0,1,3,1]. Highlight that row 4,
column 3 = 3 (= the small case just counted). L24: highlight 4 columns ("never more than four").
L25: arrow from the box up-left into the target box, labelled "new group".
L26: arrow from the box straight up, labelled "× (groups − 1)" ("join an old group, not the neighbor's").
L27 worked box: row 5, col 3: `3 × 2 + 1 = 7` (3 from row4 col3 via straight-up arrow ×2; 1 from row4 col2 via up-left).
Fill row 5 = [0,1,7,6].

**fill (L28–32)** L28 fill rows 6, 7, 8 cell by cell: row6 [0,1,15,25], row7 [0,1,31,90], row8 [0,1,63,301] — BUT keep
row8 col4 blank ("?") until L30. L29: highlight row7 col4: `25 × 3 + 15 = 90` (25 = row6 col4, 15 = row6 col3).
L30: row8 col4 working `90 × 3 + 31` (90 = row7 col4, 31 = row7 col3). L31: `270 + 31 = 301`, cell fills with 301.
L32: Answer reveal (strong motion beat), choice C 301 green, chime at END of line. Keep the table visible: later scenes
point back at 90 (row7 col4), 63 (row8 col3) and 31 (row7 col3).
Do not show 301 anywhere before L31 (careful: row 8 must fill col 3 = 63 before col 4).

**match (L33–39)** Two columns side by side: left "No rule: 1, 2, …, 7", right "Neighbor rule: 1, 2, …, 8".
L35: on the right, token 1 already sits in a bubble ("head start"). L36: connecting lines pair right-2 ↔ left-1,
right-3 ↔ left-2, …, right-8 ↔ left-7. L37: right side shows g+1 bubbles with one red-✕ blocked; left shows g bubbles —
"+1 group, −1 blocked". L38: the choice counts match: e.g. left "2 old + new = 3 choices", right "3 old − 1 blocked + new
= 3 choices". L39: `1–8, 4 groups, no neighbors = 1–7, 3 groups, any way` (the intro's "=" now without "?").

**incl (L40–46)** Three labelled boxes A, B, C; 7 tokens. Rows on right panel (one idea per row, KaTeX ≥ 48 px):
- L41 `3^7 = 2187`
- L42 `− 3 × 2^7 = − 384` (show box A crossed out once as an example of "miss a box")
- L43 `+ 3` (all seven tokens in one box picture; "taken out twice")
- L44 `= 1806`
- L45 `1806 ÷ 6 = 301` (show ABC, ACB, … 6 label shuffles as small chips), green.
- L46 text tip card: "no-neighbor rule → shrink by one, count freely".

**traps (L47–51)** Red-bordered trap cards with the working:
- L47 E 1701 = "every split of 1–8 into 4 groups, rule ignored".
- L48–49 D 350 = "1–7 into 4 groups" (show "8→7 ✓, 4→3 ✗").
- L50 B 90: flash table row7 col4 (90).
- L51 A 63: flash table row8 col3 (63) right beside 301.

**variant (L52)** card: "Split 1 to 7 into 3 groups, no two consecutive numbers together."
**try2 (L53)** PauseCard `<Countdown seconds={5}>`, variant visible.
**variant-sol (L54–57)** L54 `1–7, 3 groups, no neighbors = 1–6, 2 groups, any way`. L55 `2^6 = 64` (boxes A/B).
L56 `64 − 2 = 62`. L57 `62 ÷ 2 = 31`, then flash table row7 col3 = 31. Chime at end of L57.

**recap (L58–60)** Key-idea card: "No neighbors? Build in order — each number loses one choice → one fewer number, one fewer group."
L60 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook **"8 Acts Like 7?"** (96 px; "7?" in secondary purple). Figure: tokens 1–8 big in four coloured bubbles
{1,4,7} {2,5} {3,8} {6}, with tokens 3 and 4 shown once more beside them joined by a red ✕ link (neighbors apart).
No answer, no choices.

## Title + thumb pairs considered
1. "Split 1 to 8 Into 4 Groups, No Neighbors | AMC 10 Counting" + "8 Acts Like 7?" (chosen)
2. "Neighbors Can't Share a Group: How Many Ways? | AMC 10 Counting" + "Keep 3 & 4 Apart"
3. "Not 1701! Split 1 to 8, No Neighbors | AMC 10 Counting" + "Rule Deletes a Number?"
4. "8 Numbers, 4 Groups, No Neighbors Together | AMC 10 Counting" + "3 and 4 Apart?"
5. "The No-Neighbor Rule That Deletes a Number | AMC 10 Counting" + "1 to 8 → 1 to 7?"
#1 wins: concrete numbers from the problem and the search words "split / groups / no neighbors" in the first 40 chars;
#5 is catchier but vaguer for search, and the thumb already carries that surprise. Thumb shares no key word with the title.
