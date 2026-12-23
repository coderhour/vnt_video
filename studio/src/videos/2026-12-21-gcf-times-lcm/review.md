# Review: 2026-12-21-gcf-times-lcm (independent, Opus)

Verdict: **FIXES 3 MUST + 7 NICE**. The math is right, the trap stories are true as spoken and there is no answer leak.

## Checked and OK
- **Math.** I re-solved it blind: 720 = 2⁴·3²·5 has 30 factors, so 15 pairs. The coprime splits number 2³/2 = 4: (1,720) (5,144) (9,80) (16,45). 15 − 4 = **11 (C)**.
  `verify.py` passes. The bank (`pick_question.py --show`) matches the card: same prompt, choice order and correct_index 2.
  The bank's choice_notes only cover 15, and the video explains all four wrong choices.
  The variant: 420 = 2²·3·5·7 has 24 factors, so 12 pairs. The coprime pairs number 2⁴/2 = 8, and 12 − 8 = **4**. The trap values check out (E 15, A 4, D 14, B 14 − 4 = 10).
- **Packaging.**
  - The question card and choices are up at 6.9 s, and the intro is 6.9 s.
  - The title is 58 chars, puts the hook first, ends "| AMC 8 Number Theory" and has no answer.
  - The thumb hook "Share a Factor?" shares no word with the title, reads at phone size and shows no answer.
  - The description has "(Level 5 of 5)". Each chapter lasts ≥ 10 s and the chapter times match timeline.json. `pinned_comment` is present, meta.json is valid JSON and the duration is 5:22.
- **Sync and leaks.** Visuals are cued from `words.json` and land on the words. Nothing appears before it is spoken: the 216s, LCM 36, `= 8`, the packet cards, the slots and the ✓ all wait.
  - The reveals stay up ≥ 2 s: 11 for 3.5 s, `14 − 4 = 10` for 2.9 s, the variant 4 for 2.7 s and the 8 in variant L3 for 2.4 s.
  - Every caption is ≤ 2 lines, and nothing sits below y ≈ 860.
  - Text props in the code are ≥ 48 px. Only the shared badge and chapter chip are smaller, and they are lib components.
- **Not copying.** Stock lines shared with the twins ("Pause the video, and go for it!" is in 133 videos, "The big idea:" in 524) are channel template, not copying.
  sol1 (the pair ladder) and the sol2 counting dials are original to this video.

## Fixes

1. **MUST: intro L1, hook wording copies a batch twin.** "Rosa's two secret numbers: …" has the same frame as
   `2026-12-21-ten-apart-lcm-gcf` ("Walter's two locker numbers are ten apart…"). "their GCF times their LCM is …" also mirrors
   `gcf-plus-lcm-fifty` ("GCF plus LCM equals fifty"). All three are GCF/LCM videos in this batch.
   Fix: re-voice as `"Rosa's secret pair: GCF times LCM gives seven hundred twenty."` (10 words). "secret pair" and "gives" appear in no other hooks.txt row, and the name stays.
   Keep the Rosa tag and boxes, and cue the pill's "= 720" on "seven". Update the hooks.txt row.

2. **MUST: variant-answer L2, "3 choices" has no "where from".** The 420 packets are labelled only 4 / 3 / 5 / 7.
   The chips "3 choices, 2 choices…" and `3 × 2 × 2 × 2 = 24` then appear, but nothing shows that the 4-packet is 2², with powers 0, 1, 2.
   In sol2 the kid saw "16 = 2⁴" plus a 0–4 dial. Visual fix only, no TTS:
   - First card: replace the text `4` with `<Tex tex="4 = 2^2" size={60} color="#fff" />`. It fits the 250 × 96 card. The other three cards stay as they are.
   - Add `<Label x={1300} y={322} start={w(1, 'three')} size={48} color={GRN}>power of 2: 0, 1 or 2</Label>` to the right of the card row.
     The cards end at x = 1260; the label ends at x ≈ 1760 and does not touch the chips at y = 405.

3. **MUST: three restated results leave the screen before 2 s.** Each one's `Win` closes at the next line:
   - **sol2 L5, "720 is not a square":** cued on "seven" (frame 998 of the scene). The Win closes at 1043, so it shows for 1.5 s.
     Fix: `start={wf(scene, 4, 'since')}`, which shows it for 3.8 s.
   - **sol2 L8, "4 pairs with GCF 1":** cued on "gcf" (1713). The Win closes at 1748, so it shows for 1.2 s.
     Fix: `start={wf(scene, 7, 'only')}`, which shows it for 2.9 s.
   - **variant-answer L3, "pairs with GCF 1":** cued on "gcf" (665). The Win closes at 698, so it shows for 1.1 s.
     Fix: `start={w(2, 'eight')}`, which shows it for 2.4 s.

4. **NICE: variant-answer L5, the four pair chips get too little time.** "2 × 210 … 14 × 30" are unspoken. The last chip lands about 53 frames (1.8 s) before the recap cuts in.
   Fix: raise variant-answer `hold` from 0.6 to 1.2, re-run the timeline step, then re-check the description chapter "Recap" (5:03 → 5:04 if it moves).

5. **NICE: sol2 L6, the device and phrase are close to the twin.** "each packet goes whole to one side" is near
   `gcf-plus-lcm-fifty` sol2 ("Each block goes whole to one number"). That video also slides prime blocks into two number cards.
   The visual here is different (an a-or-b table with "2 ways" chips), so only the wording needs a change.
   Fix (TTS): `"Now the pairs with GCF one. They share no prime, so no packet can be split between them."`

6. **NICE: sol1-list L5, nothing shows why 5 & 144 and 9 & 80 share nothing.** The notes only repeat the claim.
   Fix: change the labels to `144 = 2⁴ × 3²: no 5` and `80 = 2⁴ × 5: no 3` (same slots y = 598 / 656, 50 px).

7. **NICE: traps L5, 14 is shown but never said.** `14 − 4 = 10` appears with no spoken fourteen.
   Fix: change the card text to `started the list at 2 (14 pairs)`. It fits before x = 1380.

8. **NICE: sol2 L8, a label wraps badly.** "each pair twice (both orders)" wraps to "(both / orders)" in the 540-wide label at x = 1330.
   Fix: change the text to `both orders count` (one line, 48 px).

9. **NICE: sol2 L6 start (frames ≈ 5725–5745 of the video), packets overlap in transit.** The 9 and 5 packets slide diagonally over each other while the
   a/b boxes pop in at tiny scale. Fix: stagger the moves (`moveAt` = L5, L5 + 6, L5 + 12).

10. **NICE: intro, frame 0 is empty and the pill shows as an empty outline.** The boxes start on "two" and "secret" (frames 5–24), so frame 0 is a blank stage.
    The pill's white outline is full width while only "GCF" is in it.
    Fix: give both NumBoxes `start={0}`. Fade the pill box in on "lcm" instead of "gcf", or let the outline grow with the parts.

## Fixed
1. done: intro L1 re-voiced "Rosa's secret pair: GCF times LCM gives seven hundred twenty."; hooks.txt row appended.
2. done: variant-answer first card `4 = 2^2` + "power of 2: 0, 1 or 2" label.
3. done: three restated results re-cued (since / only / eight).
4. done: variant-answer hold 1.2; chapters re-copied to meta description (2:35, 3:40, 4:15, 4:34, 5:04).
5. done: sol2 L6 reworded.
6. done: list notes now show 144 = 2^4 x 3^2 / 80 = 2^4 x 5.
7. done: traps card "started the list at 2 (14 pairs)".
8. done: label "both orders count".
9. done: packet moves staggered (L5, +6, +12).
10. done: intro boxes start at 0; pill outline fades in on "lcm".
