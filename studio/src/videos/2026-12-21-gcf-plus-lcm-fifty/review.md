# Review: 2026-12-21-gcf-plus-lcm-fifty

Verdict: FIXES, 5 MUST + 7 NICE. The math is right: I re-solved it blind and got 5, with pairs (1,49) (2,48) (5,45) (6,16) (10,40).
verify.py passes. The variant answer 4 is right: (1,45) (5,9) (2,44) (4,22). All five trap stories are true as spoken.
Timing checked from timeline/words.json: "= 5" stays up for 4.2 s, the "4" badge for 2.5 s and "28" for 3.0 s. Intro 7.2 s, question card
and choices up by 7.6 s, total 5:42, chapters each ≥ 10 s and matching the description. Nothing shows before it is spoken except
item 8. The end-of-line stills where items were still missing (b = g·y, "= 50", 4·6, the [4] tile, option 2 in sol2 L7) are just the 0.93 sample
landing before the last word. They are not bugs.

## MUST

1. **traps L5–L6 (choice E): the count to 8 has no "where from".** Only (4, 24) is named and shown, so a kid cannot get from
   6 to 8. (8, 12) never appears. Re-voice:
   - traps L6 → "That lets in four and twenty-four, and eight and twelve. Six plus two is eight."
   - add traps L7 → "But four and twenty-four have GCF four and LCM twenty-four. Only twenty-eight!"
   Screen (E `Win`): add `pr(8, 12, 440, 430, <"eight and twelve">)` with GCF/LCM cells moved to a new row: `(4, 24)` row stays y=430,
   put "GCF 4" / "LCM 24" at y=545 (x 470 / 730) on L7, the `4 + 24 = 28` EqSplit + "≠ 50" chip at y=650 (bottom ≈ 735, under 860).
   Add EqSplit `6 + 2 = 8` at x=1130, y=430, cued on "six plus two" / "eight", with lastColor RED. Scene `hold` 1.5 stays.

2. **sol1-table L5: the "GCF 2, LCM 48" check bubble sits in the g = 5 row** (x=1250, y=ry(2)−6), so it reads as row 5's data.
   Move it beside the pair it checks: `x={1440} y={ry(1) - 6}` (it then runs to about x 1840, clear of (6, 16), which ends at about 1372).
   Its end cue stays the same.

3. **Copied wording from the same-batch twin `2026-12-21-ten-apart-lcm-gcf`.** Both videos are in the same batch, back to back.
   - The chapter is identical: "Solution 1: pull out the GCF". Rename it in narration.json `sol1-setup.chapter` and in
     meta.json `description` to **"Solution 1: the GCF ladder"**.
   - The asked L1 sentence is the twin's almost word for word ("The GCF is the biggest number dividing both. The LCM is the smallest number
     …"). Re-voice it → "The GCF is the biggest factor they share. The LCM is the first number on both times tables."
     Chips: "GCF = biggest shared factor" / "LCM = first number on both times tables" (48 px, about 1000 px wide, fits).
   - sol1-setup L1–L2 repeat the twin's "Call the GCF g… share no factor bigger than one… g wouldn't be the greatest". Re-voice:
     - L1 → "Welcome back! Name the GCF g. Then the smaller number is g times x, the bigger g times y."
     - L2 → "Here x is less than y. If x and y shared a factor, g wouldn't be the GCF."
     (Re-check the `w()` cues 'smaller', 'is g', 'times x/y', 'less than y', 'share'.)

4. **Intro hook repeats the twin's pattern and a key word.** "Lydia's one clue: GCF plus LCM equals fifty." has the same shape as
   `gcf-times-lcm`'s "Rosa's secret pair: GCF times LCM gives seven hundred twenty." Its "one clue" also matches
   `square-on-tangent`'s thumb "One Clue Only" (hooks.txt). Re-voice the intro →
   **"Lydia wrote GCF plus LCM equals fifty. How many pairs fit?"** (10 words). Retime the Board cues:
   'gcf', 'plus', 'lcm', 'equals', 'fifty', and the cards + wiggle on 'how many pairs'. Update hooks.txt.

5. **variant-answer L2: the "share 3" tag sits after (5, 9)** (x=AX+500, at the end of the row), so it reads as "(5, 9) is out".
   It belongs to the struck 3·15. Move it into the empty header slot above 3·15: `x={730} y={VH}`. The header "factor pairs" ends at about
   668 and "(a, b)" starts at 980.

## NICE

6. **sol1-table L8 + kid jump: g = 25 gives xy = 1** (shown in the xy column, never said), and the reason both numbers are 25 is skipped.
   Re-voice L8 → "If g is twenty-five, x y is one: both are twenty-five. If g is fifty, x y is zero. Both are out!" Cue the "1"
   cell on 'one'.
7. **variant-answer L4: "Forty-six leaves zero" is cryptic.** → "If g is twenty-three, the numbers are equal. If g is forty-six, x y is
   zero. So the count is…" (the `out` cue 'zero' still matches).
8. **variant-answer: "Four!" has no visible sum.** sol1 shows 1 + 2 + 1 + 1, but here a kid has to add the rows in their head. If
   L4 is re-voiced anyway (item 7), end it "…Two plus two, so the count is…". Then add count Dots "2" at x=1700, y=vy(0)−4 / vy(1)−4
   on those words. They must not overlap (5, 9) / (4, 22), which end at about 1480.
9. **sol2 header row reads as one run-on line:** "GCF  LCM = 50 − GCF  LCM ÷ GCF" (24 px gap at x≈806→830). Move the
   `LCM = 50 − GCF` EqSplit up beside the chip (`x={660} y={140}`, the chip ends at about 590), and put a plain header Cell "LCM" (48 px,
   BLU) at x=250, y=238 in its place.
10. **sol2 L7: a kid jump.** Why can't the smaller number take the 8? Add the reason to L7 → "Twenty-four is two blocks, eight and three.
    The smaller number gets no block, or just the three." This could be made fuller only if it stays under 100 characters. Otherwise leave it and
    show a ghost [8] on the smaller card, struck, with the tag "too big" (48 px), at `smX+92, cardY+90` during L7.
11. **Title shape matches the twin's:** "GCF + LCM = 50: How Many Pairs?" vs "GCF × LCM = 720: Which Pairs Count?". Consider
    "Find Every Pair: GCF + LCM = 50 | AMC 8 GCF & LCM" (49 chars). It shares no word with the thumb "Lydia's Clue".
12. **sol2 overlap with `gcf-times-lcm` sol2** (its tiles go "to a or b", "no packet can be split"). Ours deals prime blocks onto
    smaller/bigger cards, with different words ("block", "whole to one number"). The concept is the same, but it is drawn and worded
    differently enough to keep. One tweak: the L5 demo slides a [4] tile while the narration says "two". Showing the [4] splitting into
    [2][2], one on each card, struck red, would match "if both got a two" exactly.

Thumb (f0): clean. The hook reads at phone size, there is no answer, choices or pairs, and it shares no word with the title. meta.json is
valid. pinned_comment is present. "(Level 5 of 5)" is there. `"mp4": "pending"` is correct.

## Fixed
1. done: traps L6 re-voiced + new L7; (8, 12) shown, 6 + 2 = 8, GCF/LCM row moved to y=545, sum row y=650; verify.py checks (8, 12).
2. done: "GCF 2, LCM 48" bubble moved to x=1440, y=ry(1)-6.
3. done: chapter "Solution 1: the GCF ladder" (narration + meta); asked L1 and chips re-voiced; sol1-setup L1-L2 re-voiced, cues rechecked.
4. done: intro "Lydia wrote GCF plus LCM equals fifty. How many pairs fit?"; Board cues retimed; hooks.txt row appended.
5. done: "share 3" moved to x=730, y=VH.
6. done: sol1-table L8 re-voiced; "1" cell cued on 'one'.
7. done: variant-answer L4 re-voiced (split in two lines).
8. done: "Two plus two, so the count is…" line with two Dot "2"s at x=1700.
9. done: sol2 header row split (EqSplit at x=660, y=140; header Cell LCM at x=250).
10. done: sol2 L7 reason added ("The smaller can't take eight: no block, or three."); no ghost tile.
11. done: title "Find Every Pair: GCF + LCM = 50 | AMC 8 GCF & LCM" in meta.json; chapter times in the description updated.
12. skipped: optional, concept already drawn differently enough.
