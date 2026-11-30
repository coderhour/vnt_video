# Review: 2026-11-29-seven-team-loops (independent, SKILL §8)

Verdict: **FIXES 2 MUST + 7 NICE**. Math is right.

Checked: verify.py re-run (ALL OK: all 2640 regular 7-team leagues give 14 loops; variant 30); blind re-solve
C(7,3) − 7·C(3,2) = 35 − 21 = 14, variant 84 − 9·6 = 30. Every trap story is true as spoken (a 4,4,3,3,3,2,2 league
really has 12 loops; 35/21/7 as worded). Sol2's "walk clockwise, each beats the next, jumps ≤ 3, sum 7" holds (beats
only ever go 1–3 steps clockwise, three jumps ≤ 9 so exactly once around). Line-end stills (41) + mid-line frames
(intro, question L1, asked L2, sol1-total L2, sol1-count L3, sol2 L1/L2/L4/L7, traps L3/L4) + thumb.
Pre-pause: only the 7 badges, 6 faint undirected lines from team 1 and the one loop 1→3→5→1; never the 21 arrows, no
35/21/14/boss/rule. No answer leak: 14 appears only on sol1-count L5 ("14!" on its own line), 30 only on variant-answer L4.
Packaging: intro 7.7 s, card + chips by ~7.9 s, hook distinct in hooks.txt and leaks nothing, title 57 chars (hook first,
"| AMC 8 Counting", no answer), thumb hook shares no word with the title, description has the search line ending
"(Level 5 of 5)" and 7 chapters matching timeline.json (each ≥ 10 s), pinned_comment present, 5:05. Captions all ≤ 2 lines,
stage text ≥ 48 px, nothing below y ≈ 860.

## Fixes

1. **MUST — Thumb (`Thumb` in Composition.tsx, `em`): the rock-paper-scissors emojis contradict the arrows.** Arrows are
   1→3, 3→5, 5→1 with ✊ at 1, ✋ at 3, ✌️ at 5, so the thumbnail says rock beats paper, paper beats scissors, scissors
   beat rock — every one backwards, on the image whose hook is "Rock, Paper, Scissors?". Swap the two emojis at teams 3
   and 5 (keep positions):
   `const em = [['✊', [q(1)[0] + 95, q(1)[1] - 40]], ['✌️', [q(3)[0] + 58, q(3)[1] + 72]], ['✋', [q(5)[0] - 85, q(5)[1] + 70]]];`
   (now ✊→✌️ rock beats scissors, ✌️→✋ scissors beat paper, ✋→✊ paper beats rock). Re-still `<slug>-thumb`. The intro
   and asked-scene triangles are correct; only the thumb is wrong.

2. **MUST — traps L6 (B, 12): the boss-group counts 6, 6, 3, 3, 3, 1, 1 have no "where from".** Sol1 only showed
   "pick 2 of 3 → 3"; a kid can't see why a 4-win team bosses 6 groups or a 2-win team 1 (the "pick 2 of 4 = 6" idea
   first appears in the variant answer, later). Add one muted label under the boss row that gives the rule, not new
   numbers (it reuses sol1-count L2's "pick 2 of 3"):
   `<Label x={830} y={490} start={wd(scene, 5, 'boss') + 20} center={false} size={52} color={C.muted}>👑 groups = pick 2 of its wins</Label>`
   inside the `Win from={at(scene, 5)}` block, and move the two sum rows down 40 px to make room (bottom ≈ 800, inside the
   card): `y={560}` → `y={600}`, `y={670}` → `y={710}`. The chips already sit under each win count, so the kid can match
   4 → 6, 3 → 3, 2 → 1 column by column. Fallback if that still reads as a jump: a numeric label
   "4 wins → 6, 3 wins → 3, 2 wins → 1" at 48 px (check it ends before x ≈ 1880).

3. **NICE — sol2 L4: the "+3" jump chip sits on top of the red dashed "jump of 4?" arrow** (both at about (900, 456)).
   Move the third chip inside the triangle, right of the 5→1 arrow: `mids[2]` `[900, 456]` → `[995, 470]`.
   Optionally bulge the dashed arrow further out (`bulge={110}` → `bulge={150}`) so it no longer hugs the green 5→1 arrow.

4. **NICE — traps L4 (A, 7): "the shape one, three, three gives seven more" shows one copy, not seven.** Spin it like
   the 2, 2, 3 shape on L3: replace the static `<Shape cx={1360} … v={[0, 1, 4]} … />` with
   `<Spin cx={1360} cy={480} r={165} v={[0, 1, 4]} t0={wd(scene, 3, 'gives')} step={8} color={VIO} />` and give its
   `MiniCircle` `lit={spinLit(f, wd(scene, 3, 'gives'), 8)} litColor={VIO}`.

5. **NICE — sol1-count L3: the stepping crown lands on teams 2–7 while only team 1's three arrows are drawn**, so the
   still at line end shows a crown on 7 next to team 1's wins. Either fade team 1's three arrows to grey at `c0`
   (`greyAt={c0}` on the `arr` arrows) so the crown reads as "each team in turn", or end the crown walk back on team 1.

6. **NICE — arrow glyphs render tiny** in Nunito fallback: "Not a loop ⇔ exactly 1 boss" (sol1-boss L5),
   "3 games → 3 wins to share", "pick 2 of 3 → 3 ways", "beats the next 3 →". Replace ⇔ with "means"
   ("Not a loop means exactly 1 boss") and the → with a KaTeX `\to` part or a 48 px+ span, so the arrow is as heavy as
   the words.

7. **NICE — sol1-count L5: confetti at (1400, 420) sprays over the "−" in 35 − 21 and the D 21 chip** right when 14 lands.
   Move it off the maths: `<Confetti x={1700} y={250} …/>`.

8. **NICE — overlap with 2026-11-17-tournament-four-wins (unpublished).** Same 7-team round robin, same "each beats the
   next k clockwise" circle build, and both variants are "nine teams" with identical chapter names ("Your turn: nine
   teams", "Nine teams: the answer"). The questions are different (max teams with ≥ 4 wins vs. cyclic triples), so it
   is not a duplicate, but: publish them at least a week apart, and rename this video's variant chapter to
   "Your turn: nine teams, four wins each" (words, as on the rest of the channel). The on-screen chapter pill reads
   `studio/public/<slug>/timeline.json`, so change `chapter` in BOTH `narration.json` and `timeline.json` (or re-run
   tts.py's timeline step without re-voicing), plus the description chapter line.

9. **NICE — sol2 L5 (kid test): "The three jumps go once around the circle" is asserted, not reasoned** (why not twice
   around?). Only if the builder re-voices anything: "Three jumps of three or less make at most nine, so they go once
   around: seven." Narration only; don't put another 14 on screen in sol2.

No other issues: question card/choices, asked-scene L2 pill ("each wins 1 in the group", top right, clear of the RPS
triangle and the "1 win" chips), sol2 L1–L8 and the traps E/D/A/B cards are clean in the stills.

## Fixed
1. MUST thumb emojis: done (rock beats scissors beats paper beats rock; re-stilled thumb).
2. MUST boss-group rule: done (label "groups = pick 2 of its wins", sum rows moved to y 600/710).
3. NICE sol2 L4 chip/arrow overlap: done (chip to [995, 470], bulge 150).
4. NICE traps L4 spin of 1, 3, 3: done (Spin + lit circle). Line reworded to "And the shape one, three, three? That's seven more." (the "But ... gives" read failed the voice check twice); cues re-keyed.
5. NICE count L3 crown: done (team 1's arrows go grey at the crown start).
6. NICE tiny arrow glyphs: done (KaTeX \to; "means"; arrow labels reworded).
7. NICE confetti: done (moved to 1700, 250).
8. NICE variant chapter: done ("Your turn: nine teams, four wins each" in narration.json, timeline.json via tts.py, meta.json description). Publish gap vs tournament-four-wins still a publishing note.
9. NICE sol2 L5 reasoning: done ("Three jumps of three or less make at most nine, so they go once around: seven.").
Voice check all lines match, name_check ok, words.json re-run, all 47 stills read, no FAILED. Duration 307.5 s (5:07).
