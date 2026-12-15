# Review: 2026-12-15-even-friend-party (Opus, independent)

Verdict: **FIXES 2 MUST + 3 NICE**. Math is right: re-solved blind (even-degree graphs on n labelled vertices = 2^C(n-1,2)),
so 6 people gives 2^10 = 1024 (C) and 5 people gives 2^6 = 64. The small cases are 2 (3 people) and 1+4+3 = 8 (4 people). verify.py passes.
Every trap story is true as spoken. No leaks: nothing before the try1 pause shows 10, 1024, "forced" or "leave one out". 1024 and ✓C
first appear on sol1-count L3, 64 on variant-answer L4. The figure has no lengths, so nothing can be off-scale.
Packaging passes: card + choices are up at 6.3 s, the intro is 5.3 s, the title is 57 chars and ends "| AMC 10 Counting", and the thumb
"Six Guests. Your Guess?" shares no word with the title. At phone size the thumb reads fine on 4 lines: big type, nothing else on the
left. The description has chapters, each ≥ 10 s, and "(Level 5 of 5)". pinned_comment is there. Length 4:52.
Builder note on sol2 L4: the red panel is fine as built. It gets a red strike plus an "odd" label on the word "odd", and no "6", so it needs no label.

1. **MUST — sol1-forced L4, the red ✕ marks sit on the 1–4 friendship line.** `xs` uses `mid(0, b)`: the Celine–3 ✕ lands at
   (640, 450), exactly where the 1–4 line crosses. The Celine–2 ✕ at (744, 390) is also on the 1–4 line. A kid reads these as
   "1–4 is crossed out". Fix: let `xs` take a `t` like `togs` (`mid(m.a, m.b, m.t ?? 0.5)`) and give all three `t: 0.3`.
   The ✕ marks then sit at (702, 318), (640, 354) and (578, 318), at least 60 px from any solid line.
2. **MUST — sol1-free L3, two switches overlap.** The 2–5 switch (t 0.3, at about (723, 498)) sits on the 1–3 switch (midpoint
   (744, 510)), so one switch is half-hidden and the board reads as 9. Fix: in `togs`, set `t: 0.7` for the 2–5 pair. It moves to
   (557, 402), clear of the 1–4 switch at (723, 402) and the 3–5 switch at (536, 510).
3. **NICE — traps L1, the 6th "÷2" tick lands after the line ends.** At frame 6095, 2 frames before the end of the line, only 5 of 6
   ticks show, but the voice has already said "6 times". Fix: space the ticks so the 6th pops by `wf(scene, 0, 'times')`, e.g.
   step = (wf('times') − wf('half')) / 6.
4. **NICE — the wording echoes the near-twin `2026-11-17-even-shading-grid`.** Its sol1-free L1 reads "Welcome back! Our strategy:
   find the squares we can shade freely, then see what's forced." This video says "…choose what's free first, then see what's
   forced." The recap L1 ("The big idea: choose what's free…") follows the same frame. The near-twin is the one to change if it is
   re-voiced. Otherwise reword sol1-free L1 to "Welcome back! Some friendships we pick. The rest get decided for us." Then re-run
   tts.py --check for that one line and re-copy the chapter times.
5. **NICE — sol1-check L2, the "+1" tokens land on the guest number labels.** Mid-line, "+1" covers the "1" and "2" inside the dots.
   Fix: end each token 56 px out from the dot centre, along the edge direction away from the line, beside the badge.

## Fixed
1. MUST sol1-forced X marks: done (Xm gets `t`, all three t 0.3).
2. MUST sol1-free switches: done (2-5 switch t 0.7).
3. NICE traps ticks: done (6th tick starts before 'times').
4. NICE wording echo: done (sol1-free L1 now "Welcome back! Some friendships we pick. The rest get decided for us."; tts check ok, name_check ok, words.py rerun, chapters re-copied; chips re-keyed to 'pick' / 'rest').
5. NICE +1 tokens: done (end 56 px out from dot centre along edge direction).
