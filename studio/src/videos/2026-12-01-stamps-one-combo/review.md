# Review: 2026-12-01-stamps-one-combo

Verdict: **FIXES 2 MUST + 6 NICE**. The math is correct.

- I solved it blind and got 14 (the 10 makeable amounts up to 14, plus 16, 17, 19 and 22). The variant gives 11 (8 + 13, 14, 17).
- `verify.py` passes.
- Every trap story is true as spoken: A 10 stops at 14; E 46 = 50 − 4, and 46 − 14 = 32 amounts have two or more combinations; B 12 stops at 18; D 16 misses 15 and 18.
- The dot counts are right. 45, 48 and 50 get 4 dots. 30, 33, 36 and 39 get 3.
- The rule "a second combination exists exactly when amount − 15 can be made" is exactly true. So are "6+ fives only land on amounts that already have 2 dots", "every amount from 8 up can be made", "up to 500, still 14" and the recap.

No answer leak:
- No dots before the pause, and 15 is never shown before the pause.
- 14 and the ✓ on C first appear at sol1-second L7. "11" first appears at variant-answer L6.
- The thumb shows no answer.

Packaging is OK:
- Intro 7.7 s; the card and choices are up at 7.7 s.
- Title is 59 characters. Thumb "Pay It Twice?" shares no word with the title.
- Chapters are all ≥ 10 s and match the timeline.
- "(Level 5 of 5)" and `pinned_comment` are present. Duration 5:54.

Near-twin `2026-11-19-coin-problems` (Frobenius 5¢/7¢): nothing was copied.
- That video proves ab − a − b with a 5-column remainder grid. This one counts "exactly one" combinations with a 1–50 dot chart and the 15-cent swap.
- No line is shared, and no scene layout is shared.

sol2 and the thumb were re-checked on these stills (line-end sheets plus full-res frames 5895, 6757 and 8110). Both are clean.

## Fixes

1. **MUST: intro hook (narration `intro` L1, `meta.json`, hooks.txt row)**
   - Problem: the hook uses the same template as same-day `2026-12-01-two-skip-lists`. Theirs is "Ines skip counts two long lists. How many numbers land on exactly one?"; ours is "Lucia has only three-cent and five-cent stamps. How many amounts work exactly one way?". It is also close to camp-three-activities ("Who picked just one?").
   - Fix: make it a different sentence shape. New L1: **"Lucia's stamps cost three cents and five cents. Which amounts can she pay only one way?"**
   - Keep the "exactly one way?" pill, or change it to "only one way?" to match.
   - This hook has no size claim, no method and no choice ruled out. Re-voice the line and check that the intro stays ≤ 8 s.

2. **MUST: asked L1 row (`Composition.tsx` line 348)**
   - Problem: the row reads `combination = how many 3s + how many 5s`. The "+" makes it say a combination is a sum, which on a count reads as the number of stamps. That is false as a rule. The row also wraps, leaving "many 5s" alone on line 2.
   - Fix: change the text to **"combination = how many 3s and how many 5s"**, or better **"combination: (# of 3s, # of 5s)"**.
   - Set `w` to about 940 so it stays on one line at 48 px, or split it into two `Label`s at y 490 / 550.

3. **NICE: sol2 L3, kid jump**
   - Problem: "Two combinations always differ by such swaps: five or ten cents can't be paid back in threes." The card shows the conclusion ("→ differ by 3 fives, 6 fives, …") above its reason. It never shows why 4 or 5 extra fives reduce to the 5¢ / 10¢ case.
   - Fix, visual only (no new line):
     - Move the `→ differ by 3 fives, 6 fives, …` label from y 290 to y 640, so it reads last as the conclusion.
     - Under the 5¢ / 10¢ chips (y ≈ 540), add a small grey label: "4 fives = 15 + 5, 5 fives = 15 + 10". Size 48, start at `wd(s, 2, 'ten')`.
     - Move "can't be paid in 3s" to y 560 and the new label to 470, to keep the order: extra → can't → differ.

4. **NICE: variant-answer L2, missing reason**
   - Problem: "That's 8 singles" never says why the amounts below 12 are singles. Sol2 said "nothing to swap" for 15.
   - Fix: reword L2 to **"Below twelve there's nothing to swap: three, four, six, seven, eight, nine, ten and eleven. Eight singles."**
   - Caption: "Below 12 there's nothing to swap: 3, 4, 6, 7, 8, 9, 10 and 11. 8 singles." This is about 80 characters, which fits 2 lines.
   - Update the `wd` keys if the words change.

5. **NICE: captions use words for the stamp values (intro L1, question L2)**
   - Problem: the captions read "three-cent and five-cent stamps" while `caption_digits` is on and the card shows 3¢ / 5¢. Question L2 also breaks badly: "three-" / "cent".
   - Fix: add `captions` overrides "Lucia … 3-cent and 5-cent stamps …" and "Today's AMC 8-style puzzle uses only 3-cent and 5-cent stamps, as many as you like."

6. **NICE: sol2 L6–L7 `amount − 15` strip (Tiles, TW = 64 at x 40)**
   - Problem: the two-digit tiles 10–14 fill their 62 px boxes edge to edge, so "1011121314" runs together. The full-res frame 5895 shows this.
   - Fix: drop `letterSpacing: -1` and use `TW = 66` with `TX = 24`. The strip then ends at 24 + 15·66 = 1014, still left of the chart at x 1040. Or reduce the tile border to 2 px.

7. **NICE: number-chart dots are small**
   - Problem: the dots are 18 px on the sol1 chart. On a phone, the 1 / 2 / 3 / 4 dot counts that carry Solution 1 are hard to read.
   - Fix: `dsz = 24` on the sol1 chart. Cells are 120×110, so 4 dots × 28 = 112 still fit. Mini charts can stay at 12.

8. **NICE: stale title in narration.json**
   - Problem: the `title` is still "3-Cent and 5-Cent Stamps: Only One Way? | AMC 8-Style Level 5".
   - Fix: set it to the meta title "3-Cent and 5-Cent Stamps: Exactly One Way? | AMC 8 Counting". If item 1 changes the wording, the title could become "3-Cent and 5-Cent Stamps: Only One Way to Pay? | AMC 8 Counting" (59 characters). That would also separate it from two-skip-lists' "On Exactly One List?".

Checked and fine:
- No caption over 2 lines.
- Nothing below y ≈ 860 except captions. The sol1 `10 small + 4` row is at about 800.
- No overlaps. The `+15` flight pill passes over cell 21/22 only while it is moving.
- The D-trap 18¢ second strip completes. The recap ⇄ strip completes. The E trap does not strike `50 − 4 = 46` and has the "makeable ≠ exactly one" tag.
- The thumb reads at phone size. Optional: scale the stamp figure about 1.3× to fill the empty lower-right.

## Fixed
1. Intro hook re-voiced ("Lucia's stamps cost three cents and five cents. Which amounts can she pay only one way?"), pill "only one way?", hooks.txt row updated: done
2. Asked row now "combination: (# of 3s, # of 5s)", one line: done
3. Sol2 L3: reason label "4 fives = 15 + 5, 5 fives = 15 + 10" added, conclusion moved last: done
4. Variant-answer L2 reworded with "nothing to swap": done
5. Digit caption overrides for intro L1, question L2 (and the new variant line): done
6. Sol2/variant strip tiles: TW 67, TX 24, no negative letterSpacing: done
7. Sol1 chart dots 24 px: done
8. narration.json title updated to "…Only One Way to Pay? | AMC 8 Counting" (meta.json title and chapter times too): done
