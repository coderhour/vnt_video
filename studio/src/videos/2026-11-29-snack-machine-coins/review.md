# Review: 2026-11-29-snack-machine-coins (independent, SKILL §8)

Verdict: **FIXES 1 MUST + 6 NICE**. The math is correct. Packaging passes.

## Checked and OK
- **Math.** Solved blind. In nickels, the target is 7 with parts 1, 2, 5. Orders of 1s and 2s that add to 7: 21 (that is 1+6+10+4).
  With the 5, the rest is 1+1 (3 orders) or 2 (2 orders), so 26 in all. The last-coin table gives 1, 1, 2, 3, 5, 9, 15, 26.
  The variant is w(40) = 26 + 15 + 3 = 44. `verify.py` passes (`ok: 35c -> 26 ; 40c -> 44`).
  Each trap is true as spoken: 21 + 2 = 23, and 21 + 6 + 2 = 29. "34 is too many" is an acceptable short close.
- **No answer leak.** Before the pause there are no case numbers, no 7, no table and no 21/5. The 21 total does not light its
  chip. 26 first appears at the end of sol1-q L5, with the chime at line end. The sol2 table stops at 35¢, and the 40¢ row's
  "?" becomes 44 only on variant-answer L4. The variant and try2 cards carry no choices. There is no figure, so the off-scale
  check does not apply.
- **Spoken vs shown.** These lines are word-timed and correct at line end: sol2 L3 (the `+ ways(10¢)` term), traps L2
  (`21 + 2 = 23`), traps L4 and the table rows. The bands light the right rows each time (15 = 10, 5; 25 = 20, 15, 0;
  30 = 25, 20, 5; 35 = 30, 25, 10; 40 = 35, 30, 15).
- **Variant-answer table.** Same row grid as sol2. The 40¢ row is at y ≈ 760 (under 860), and nothing shifts or clips.
- **SignOff.** The 1400 px span renders as 2 centred lines under the tagline and nothing clips. The `as unknown as string`
  cast works. It would be cleaner to widen `SignOff`'s `text` prop to `React.ReactNode`, but that is optional.
- **Packaging.**
  - Intro: 6.5 s.
  - Question card and all 5 choices: on screen from 6.5 s.
  - Hook: a real-world setup with no size claim, no choice ruled out and no method named. Its wording differs from every
    line in hooks.txt.
  - Title: 55 characters, hook first, ends "| AMC 8 Counting", no answer.
  - Thumb: "Nickel, Dime, Quarter?" shares no key word with the title and reads at phone size. It shows the machine and
    coins, and no 26.
  - Description: has its search line, "(Level 5 of 5)" and 7 chapters. The shortest chapter runs 18 s (recap).
  - `pinned_comment`: present.
  - Duration: 5:34.
  - Query test passes: "AMC 8 coin problem" and "nickels dimes quarters order 35 cents" both hit the title or line 1.
- **Near-relative `stair-moves-by-three`.**
  - Methods: different. That video sorts by the number of two-steps and chooses spots. This one splits by the quarter and
    builds a last-coin table.
  - Wording overlap: small. asked L2 ("a dime, then a nickel, is a different way from…") has the same shape as stair's "one
    then two is different from two then one". Both videos also use a "pick 2 spots, halve" step. This is acceptable as is.
  - Visuals: no overlap (coins, slots and a table here; stairs there).

## Fixes

1. **MUST: `Slide` (Composition.tsx about lines 198–222) shows rows that aren't valid arrangements and hides the base coins.**
   - The bug: in visited slots (`i < pos`), the base coin is replaced by a faint ghost of the *moving* coin. Every step after
     the first therefore shows fewer real coins than the line says.
   - Mid-slide example: frame 2762 (sol1-noq L2) shows 3 faint D, a D and 2 N. That is "1 dime and 2 nickels", not
     "1 dime and 5 nickels".
   - At the end of every slide, only the moving coin kind is left on screen:
     - sol1-noq L5 ends as N N N N while the caption says "3 dimes and 1 nickel".
     - sol1-q L2 ends as Q Q Q for "a quarter and 2 nickels".
     - sol1-q L3 ends as Q Q.
     - recap L2 has both rows wrong the same way.
   - A kid sees "4 nickels" where the voice says 3 dimes and 1 nickel. SKILL §5 says "never animate through invalid states".
   - **Fix:** in `Slide`'s map, render the base coin solid in *every* slot except `pos`:
     `if (i === pos) return null; return <Coin key={i} k={base} cx={slotCx(x, i)} cy={cy} start={start + i * 2} end={end} still={i < pos} />;`
   - Mark the visited spots *under* the row, not inside the slots. Option one: a small ghost of the moving coin at
     `cy + SL / 2 + 46`, with `sc={0.5}` and `op={0.35}`, one per visited `i`. Option two: a small amber tick at the same
     spot.
   - The row then always shows a real order (for example D N N N, then N D N N…), the ghosts show where the moving coin has
     been, and ×n stays as the count.
   - Re-check these stills after the change: sol1-noq L2 and L5, sol1-q L2 and L3, and recap L2. In the recap the "+" sits
     at x = 960, between the rows.

2. **NICE: sol1-noq L3. The finished N D N D N row is on screen for only about 10 frames.**
   - `fill = wf(scene, 2, 'dimes', 0, 0, 1)` is the last word of the line, and the `Win` closes at `L(3)`.
   - Fix: set `fill = wf(scene, 2, 'choose') + 20`, so the nickels drop in while "Choose 2 of the 5 spots" is spoken and the
     row then holds for about 1.5 s.

3. **NICE: traps L3. As spoken, the 29 story is slightly loose.**
   - "Treated the 2 nickels as different coins" could mean every nickel. If all nickels were distinct, the 21 would change
     too.
   - New line: "29 is what you'd get if you treated the 2 nickels with the quarter as different coins." This is 2 lines of
     caption and keeps the "what you'd get if" framing.
   - It needs a re-voice and `--check`, then a re-copy of the chapter times.

4. **NICE: sol2 L5. Nothing says why 10¢ to 20¢ have no quarter term.**
   - The rule was just stated as three terms. A careful kid will ask where the third term went.
   - Fix (visual only, no re-voice): add a small grey label "Q doesn't fit yet" (56 px, no numbers) to the right of the 10¢
     and 15¢ rows, in the empty space at about x = 1300. Fade it in at `wf(scene, 4, 'ten')` and out at L6, where "lone Q"
     shows the quarter entering.

5. **NICE: sol2 L8 and L9. The bracket arrows run into the tags.**
   - The arrows from the 25¢ and 30¢ rows start at about x = 1300, right where the "Q after N" tag ends (about x = 1284) and
     close to "lone Q".
   - Fix: move the tags left by 40 px (`TGX` 1010 → 970), or start the arrows 30 px further right.

6. **NICE: the KaTeX "= 26" crowds the equals sign.**
   - sol1-q L5 reads "21 + 5 =26", with the green 26 touching the "=". The same happens on the green "= 26" / "= 44" in the
     tables.
   - Fix: write the last part as `T\`=\\;26\`` (and the same for 44), or give the `EqSplit` parts a small gap.

7. **NICE: small text in sol1-split L2.**
   - The "Case 1" / "Case 2" tag chips above the case cards are about 32 px, under the 48 px floor.
   - Fix: raise them to 48 px and move them up about 10 px so they don't touch the cards. Don't delete them: the line says
     "2 cases".
   - Same fix if it's cheap: the grey "nickels / dimes / quarters" labels under the tokens (question L3–L4, asked) and the
     "cents / ways" table headers are also a little under 48 px. They are words rather than maths, so they don't block.

## Fixed
1. MUST Slide: done. Base coins stay solid in every slot except the mover; visited spots are small ghosts under the row. Checked on stills.
2. sol1-noq L3: done. `fill = wf(scene, 2, 'choose') + 20`; the N D N D N row now holds.
3. traps L3: done. Re-voiced ("...treated the 2 nickels with the quarter as different coins."), --check matches, words.json rerun, chapter times re-copied (4:34 / 4:55 / 5:17).
4. sol2 "Q doesn't fit yet": done on the 10¢ and 15¢ rows (x = 1300, 56 px), from `wf(scene, 4, 'ten')` to L(5).
5. sol2 tags vs arrows: done (`TGX` 1010 -> 970).
6. "= 26" / "= 44" crowding: done (`=\;26`, `=\;44`, and `\;26` in the EqSplit).
7. Small chips/labels: Case chips and the grey labels were already 48 px in source (no values under 48 found by grep); no change.
Duration 5:35. name_check flags only the shared en-hi-im-vantee.wav clip (not touched).
