# Review: 2026-12-21-front-back-same-sum (reviewer, 2026-12-21)

Verdict: **FIXES 1 MUST + 5 NICE**. No math error.

## Checked and OK
- **Math**: re-solved blind. Targets 1–9 give s(s+1), sum 330; targets 10–18 give (19−s)², sum 285; total 615 (E). Solution 2 checks out:
  1²+…+10²+9²+…+1² = 385 + 285 = 670, and the leading-zero fakes are Σ(d+1) for d = 0…9 = 55, so 670 − 55 = 615. Variant (digits 0–4):
  counts 1,2,3,4,5,4,3,2,1, squares sum 85, fakes 1+…+5 = 15, answer 70. `verify.py` prints `answer 615 choice E variant 70 / OK`.
  The trap stories are true as spoken: A = only 10–18, B = only 1–9, C = both halves become squares (285 × 2 = 570),
  D = "just a round number, 15 short" (no invented cause).
- **Reveal timing** (the builder's question): the WAVs for sol1-total L2 ("Six hundred fifteen!") and variant-answer L4 ("Seventy!") have
  no leading silence (silencedetect: speech from 0.00 s). So the `615` / `70` row values that appear at line start show at the same
  moment the number is spoken, not before. The lead-in rows show `= ?` / `=?` until then. Badge, ✓ on E and chime come at line end. OK.
- **Results ≥ 2 s**: 615 row 3.4 s, badge 2.2 s; 70 row 3.2 s, badge 2.3 s; 16 (sol1-fifteen) 2.2 s; 670 2.4 s; 20, 330, 285, 55, 85, 15, 570
  all stay longer. OK.
- **Packaging**: intro 7.9 s, question card + choice row on screen at 7.9 s. Hook is a true fact with no size claim, no ruled-out choice and
  no method named; "Wilma" and "ticket" appear in no other hooks.txt entry. Title 56 chars, hook first, ends "| AMC 8 Counting", no answer.
  Thumb "Front = Back?" shares no key word with the title, reads at phone size, no answer. Description has the question hook, the skill
  check line, "(Level 5 of 5)" and chapters; every chapter is ≥ 15 s (recap 15.4 s). pinned_comment present, meta.json valid, 5:43 total.
- **Near-twins**: no A/B/C/D letter tiles, no "A+B = C+D" text, no stars and bars. Only the standard pause-card lines repeat.
- Text ≥ 48 px everywhere I measured. Captions are all ≤ 2 lines. Nothing sits below y ≈ 860.

## Fix list

1. **MUST: traps, L1 (and L2 until "one"): empty white boxes.** At the start of traps (e.g. frame 7300) both table-half blocks
   fade in at `aT` with no label. The left block stays an empty white rectangle through all of L1 (~5.6 s), and both are empty for
   the first second. They read as stray or broken shapes. Fix in `Traps` → `blk()`: fade each box in with its own label
   (change the outer div's `opacity: ease(f, aT, 10)` to `opacity: ease(f, labelAt, 10)` and drop the inner span's separate fade). The
   right box then appears on "ten" in L1 and the left box on "one" in L2.
2. **NICE: intro, frame 0 is blank.** `Ticket` in `Intro` has `start={0}`, so its opacity is `ease(0, 0, 8) = 0`: the first frame has no
   figure and no title. SKILL §3.1 asks for the figure on screen from frame 0. Fix: `start={-10}` on the intro `Ticket`. The digits
   still appear as spoken, because `show` is unchanged.
3. **NICE: sol1-four L1: the count badge "4" pops in early.** `<Num … start={w(0, 'four', 1)}>` matches the "four" in "four zero"
   (frame 191), not the one in "That's four choices" (frame 241), so the badge lands 1.7 s early, over the 40 card. Fix:
   `w(0, 'four', 2)`.
4. **NICE: asked L2: the ✗ hides the 0.** In `tile0` the red ✗ (fontSize 100, `inset: 0`) covers the "0" completely, so the tile reads
   as a red mark, not "can't start with 0". Fix: make the ✗ a corner mark so the 0 stays readable, e.g. replace its span style with
   `{ position: 'absolute', right: -34, top: -40, fontSize: 64, color: RED }`. The row's slot can grow if needed, since nothing sits to
   its right.
5. **NICE: sol2-zero L4–L5: the top labels crowd.** "9² 10² 9²" touch each other at the peak, and in L5 the `385 + 285 = 670` row
   (y 118) ends about 10 px above the `10²` label. Fix: `HU = 36` (was 40). The peak label then drops about 40 px. Bars and labels keep
   their size.
6. **NICE (optional): variant-answer L1: bars 4, 3, 2, 1 appear on "then fall" with their labels unspoken.** It is symmetric and L2
   speaks the squares, so this is minor. If the line is re-voiced for another reason, use "…climb one, two, three, four, five, then
   fall back to one." Otherwise leave it.

## Fixed
1. done: traps `blk()` boxes fade in with their own label (right box on "ten", left on "one").
2. done: intro Ticket `start={-10}`.
3. done: sol1-four badge `w(0, 'four', 2)`.
4. done: asked tile0 ✗ now a 64px corner mark, 0 readable.
5. done: `HU = 36`.
6. skipped: optional, no re-voice.
