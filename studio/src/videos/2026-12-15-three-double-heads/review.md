# Review: 2026-12-15-three-double-heads (Opus, independent)

Verdict: **FIXES 2 MUST + 4 NICE**. Math correct (blind re-solve: Σ C(h−1,h−4)·C(11−h,h−3) = 7+60+100+20 = 187, D;
variant 5+24+10 = 39; verify.py OK; every trap story true as spoken).

Checked and fine: no leak of 187 / ✓ before sol1-total L2, or of 39 / 5 / 24 / 10 before variant-answer (try2 card = question
only). Every end-of-line number shows at its word (re-checked the last words with `--frames`). Question card and A–E row are up
at 6.5 s (choices on screen from question L1 is fine: they are the question, and E's pulse follows the voice). Hook: the
overlap fact is the prompt's own HHHT example, makes no size claim, rules out no choice, names no method. Captions ≤ 2 lines,
nothing below y 860, duration 5:41, chapters ≥ 10 s, title 58 chars, thumb "Spot Every HH" shares no word with the title,
reads at phone size and has no answer. No near-twin wording copied (only the shared Vantee and pause lines).

## Fixes

1. **MUST: sol2-count L3 (kid test: counts with no "where from").** "fifteen ways to place them", "ten places, ten shares" just
   appear; "ten shares" (3 extras among 3 heads) is never shown. They ARE Solution 1's numbers (places = its gap picks
   C(6,2)=15, C(5,3)=10; shares = its splits C(4,1)=4, C(5,2)=10, C(6,3)=20), and saying so is the payoff of Solution 2.
   Add a line after L3 (new TTS): **"Notice: places match the gap picks from before, and shares match the splits."**
   On screen, on that line: small sub-labels under the headers, "= gap picks" under "places" and "= splits" under "shares"
   (≥ 48 px, purple), and pulse the 15 / 10 cells. No new numbers.

2. **MUST: variant-answer L4, note "only 1 left" is shown but never said** (brief: shown == said). It is not a leak (1 is none
   of 5/24/10/39) but it is an unspoken number. Re-voice L4 as
   **"Seven heads leave one tail, but four blocks need three. Add five, twenty-four and ten."** (keeps the red row and the
   "7 heads, 4 blocks need 3 tails · only 1 left" note, now said; mirrors sol1-cases L2 "Only two are left").
   Fallback without TTS: delete the "only 1 left" text.

3. **NICE: traps L2 "many ways" strip.** Places 1, 2, 3 picked → H H H H, then flip 5 is forced to T (else a 4th double).
   The strip shows six "?" tiles. Make tile 5 a T tile (grey, "T"), keep tiles 6–10 as "?".

4. **NICE: sol1-rule L1.** The "blocks" label under the strip is pale lavender (low contrast). Use solid `#7b61ff`, ≥ 48 px.
   The 10-tile strip also lacks the double arcs the brief asks for (3 arcs over HHH and HH). Add them so the L3 rule
   reads as 6 heads − 3 blocks = 3 arcs on screen, with no "6 − 3" text.

5. **NICE: sol1-cases L2.** The table stops at 8/5 with no word on 9+. Optional caption-free tag under the red row:
   "more heads → even fewer tails". No numbers.

6. **NICE: hook pattern.** "Domenico claims … He's right." has the same shape as `2026-12-15-cube-last-three-digits`
   ("Hector claims … It's true!"). The wording is distinct, so this is not a block. If you re-voice anyway (fix 2 needs TTS):
   **"Four heads in a row hide three double heads. Domenico checked."** (11 words, still a surprise, no leak).

## Fixed
1. done: sol2-count new L4 "Notice: places match the gap picks from before, and shares match the splits." + purple sub-labels "= gap picks" / "= splits", 15/10/4/10 cells pulse (rows moved down 50 px).
2. done: variant-answer L4 re-voiced ("Seven heads leave one tail, but four blocks need three. Add five, twenty-four and ten."); "only 1 left" now said.
3. done: traps L2 strip now HHHHT?????.
4. done: sol1-rule "blocks" label solid #7b61ff; L3 shows the 10-tile strip with 3 arcs (HHH, HH) and blocks.
5. done: sol1-cases tag "more heads → even fewer tails".
6. done: hook re-voiced "Four heads in a row hide three double heads. Domenico checked."
