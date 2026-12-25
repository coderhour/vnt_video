# Builder brief: 2026-12-25-ann-bo-type-report

Question id: `amc_practice_amc10_algebra_template:c7-013` (AMC 10, level 4)
Prompt: Ann and Bo type an \(840\)-word report. Ann types \(35\) words per minute, and Bo types at a different constant speed. If they split the words so that both finish at the same moment, the report is done at a certain time. If instead each types exactly half of the words, the report is done \(5\) minutes later than that. What is the sum of all possible speeds for Bo, in words per minute?
Choices: A 21, B 64, C 85, D 100, E 106. Answer **106 (choice E)** = 85 (Bo faster) + 21 (Bo slower).
Variant: 240 jars, Green 20 a minute, equal halves 4 minutes longer → Purple 100 or 10, sum **110**.
Core trick: with equal halves the SLOWER typist sets the finish time, so split into cases (Bo faster / Bo slower) and add both speeds.

`verify.py` asserts every number. Contract: `narration.json` (chapters: The question / Solution 1 / Solution 2 / Common traps / Your turn / Recap).
App-first: meta has `"mp4": "pending"`; do NOT render an mp4. Replace the `CHAPTERS` line in meta.json with tts.py's chapter lines.
Hook pattern: **which is bigger / guess first** ("which plan is faster?"), as assigned; answered in `asked` L0. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.
Captions: per-line overrides in `narration.json` `captions` carry the digits. If a line is reworded for TTS, update its caption key too.

Title + thumb pairs:
1. CHOSEN "840 Words, 2 Typists: How Fast Is Bo? | AMC 10 Work Problem" / **"Half Each?"**
2. "Split It in Half or Finish Together? | AMC 10 Rate Problem" / "5 Minutes Late"
3. "The Slowest Typist Trap: Find Bo's Speed | AMC 10 Algebra" / "Who's Last?"
4. "Find Every Speed Bo Could Type | AMC 10 Word Problem" / "Just One?"
5. "Same Report, 5 Minutes Longer. Why? | AMC 10 Rate Problem" / "Share It Fair?"
(1) beats (2): it leads with the puzzle's own numbers and asks its real question, and the thumb adds the tempting plan without sharing a word.

## Global rules
- Before s1-setup: never hint who is slower and never say "two cases"; 420 first appears at s1-setup L1.
- 85 as Bo's speed first appears at s1-fast L4, 21 at s1-solve L2, 106 at s1-solve L4 (end of the line). Earlier they appear only in the neutral choice row (question L4, try1).
- A bar whose length would give away an unknown speed is drawn with a faded, torn right edge until that speed is found.
- In the variant, 100 appears at variant-sol L1, 10 as a speed at L5, 110 at L6, never earlier.
- Colors: Ann / Green = teal #0cc281, Bo / Purple = violet #7b61ff, team = dark #333 outline, traps red #ef4343, final answer green #21c45d with ✓. Always label the bars too; never rely on color alone.
- One idea per row, KaTeX ≥ 48 px with \dfrac, stage above y ≈ 860, rows end before x ≈ 1880.
- "Plan 1" = finish together, "Plan 2" = equal halves, same labels in every scene.

## Figure A: the two plans (intro, question, try1)
Two word bars, x 300–1500, height 110. Plan 1 at y 240, Plan 2 at y 460. Left part teal "Ann", right part violet "Bo".
Plan 2 is split exactly at x = 900, tick marks "half | half". Plan 1's split is a soft gradient zone x 660–1140 with a "?" over it (the split point is unknown; do not draw a sharp line).
Under them a time arrow, y 700, x 300–1500: flag "Plan 1 done" at x 900, flag "Plan 2 done" at x 1200, bracket "5 min" between them. No other minute numbers on it.

## Figure B: time lanes (all solution scenes)
x = 300 + 60 × minutes, so 7 min = 720, 12 = 1020, 15 = 1200, 20 = 1500. Ann lane y 220–310, Bo lane y 340–430, minute axis at y 470 with a tick each minute and numbers only where the voice has said them. Equation rows go below, y 540–840.

## Scenes
**intro** Both bars of Figure A from frame 0, without the time arrow. L0 pulse Plan 2 on "equal halves", Plan 1 on "finish together". L1 two equal neutral pills "Plan 1 ?" / "Plan 2 ?".

**question** Full question card up at once (top), Figure A smaller below. L0 underline "840-word". L1 underline "35 words per minute", then "different constant speed"; Ann avatar chip "35 / min", Bo chip "? / min". L2 Plan 1 pulses, its flag drops. L3 Plan 2 pulses, its flag drops 5 min to the right, bracket "5 min". L4 underline "sum of all possible speeds"; choices A–E fade in, neutral. L5 no change.

**asked** L0 the Plan 1 pill gets a ✓ "faster"; two equal-length lanes with no idle gap, versus Plan 2 with a dashed "waiting…" gap (draw the waiting lane with a "?" label, not a name). L1 "ALL" enlarges, goal chip `? + … = ?`.

**try1** PauseCard, `Countdown seconds={5}`, question and choices visible.

**s1-setup** L0 the two lanes start and stop together; bracket "Ann's speed + Bo's speed" (b is not named yet). L1 `840 ÷ 2 = 420` on both halves; a finish flag snaps to the longer lane, tag "slower one sets the time" (lanes labelled "slower" / "faster", no names). L2 two case cards: "Case 1: Bo faster" / "Case 2: Bo slower".

**s1-fast** Figure B. L0 Ann lane long; Bo lane shorter with a torn edge; flag on Ann's end. L1 `\dfrac{420}{35} = 12`, axis number 12. L2 `12 - 5 = 7`, Plan 1 line at x 720. L3 `\dfrac{840}{7} = 120` labelled "team speed". L4 `120 - 35 = 85`; Case 1 card fills "b = 85", and docks top right.

**s1-slow** L0 Bo lane now the longer one, torn edge, flag on it; chip "Bo's speed = b". L1 `\dfrac{420}{b}` over Bo's lane. L2 `\dfrac{420}{b} - 5 = \dfrac{840}{35+b}`, the right side tagged "team time". L3 first sentence: all three terms get "÷ 5": `\dfrac{84}{b} - 1 = \dfrac{168}{35+b}`; second sentence: "× b(35+b)" on both sides, `84(35+b) - b(35+b) = 168b`; show both denominators cancelling.

**s1-solve** L0 `2940 + 49b - b^2 = 168b`, small working `84b - 35b = 49b`, then `b^2 + 119b - 2940 = 0`. L1 highlight 2940 and 119, slots `(b - ?)(b + ?) = 0`. L2 `(b - 21)(b + 140) = 0`; `b = -140` struck through "not a speed"; `b = 21` boxed, Case 2 card fills. L3 Figure B to scale: Bo `420 ÷ 21 = 20` (x 1500), team `35 + 21 = 56`, `840 ÷ 56 = 15` (x 1200). L4 bracket "5 min ✓", then both case cards slide together: `85 + 21 =`, and 106 ✓ with choice E green on the spoken number (the scene's strong beat, chime at line END).

**s2-idea** Figure B with lanes labelled "slower" / "faster". L0 equal halves. L1 first sentence: Plan 1 line; the slower lane's last piece, exactly 5 minutes wide (300 px), hatched and tagged "5 min"; second sentence: the hatched piece lifts off and moves to the end of the faster lane, changing width as it lands (same words, faster typist): show it as a "same words" card in flight, not a stretched bar. Both lanes then end at the Plan 1 line.

**s2-fast** L0 Ann lane 0–12, hatched 7–12, `5 × 35 = 175`. L1 her lane ends at 7; Bo's lane = `420` + hatched `175`, ending at 7. L2 `420 + 175 = 595`, `595 ÷ 7 = 85`, "✓ same".

**s2-slow** Not to scale: use torn edges and symbols only. L0 Bo's last 5 minutes hatched, moves to Ann's lane as a piece k minutes wide, label `k`. L1 `35k` on the piece; `35k ÷ 5 = 7k` = Bo's speed. L2 Ann's lane: `12` + `k`, total `12 + k`. L3 Bo's original half: `12 + k + 5 = 17 + k`.

**s2-solve** L0 `7k × (17 + k) = 420`. L1 `k × (17 + k) = 60`. L2 `3 × 20 = 60` ✓, with small up / down arrows "bigger k → more", "smaller k → less". L3 `7 × 3 = 21`, then `85 + 21 = 106` ✓, soft chime at line END. L4 tip card "Two plans, a few minutes apart → follow the words that move".

**traps** One card per line, red ✗ at each line's end. L0 C 85: Case 1 card lit, Case 2 card dashed "missing". L1 A 21: the reverse. L2 B 64: `85 - 21 = 64`, "sum" underlined. L3 D 100: `85 + 15 = 100` with units `words/min + min`, the 15 pointing back at the 15-minute team time.

**variant** Card with the full variant: "Two machines label 240 jars. Green labels 20 jars a minute, and Purple has a different steady speed. Equal halves take 4 minutes longer than splitting the jars so both finish at the same moment. What is the sum of all possible speeds for Purple?" L0–L2 underline as spoken. No hint of who is slower.
**try2** PauseCard, `Countdown seconds={5}`, variant card visible.

**variant-sol** L0 Case card "Green slower": `120 ÷ 20 = 6`, `6 - 4 = 2`. L1 `240 ÷ 2 = 120`, `120 - 20 = 100`. L2 Case card "Purple slower": `20k` jars, handed-over piece `k`. L3 `20k ÷ 4 = 5k`; `6 + k + 4 = 10 + k`. L4 `5k × (10 + k) = 120`, `k × (10 + k) = 24`. L5 `2 × 12 = 24`, `k = 2`, `5 × 2 = 10`. L6 `100 + 10 = 110` ✓ on the spoken number, chime at line END.

**recap** L0 lanes with the flag on the longest one. L1 two case cards, 85 and 21, both ✓. L2 SignOff.

## Thumb (`ThumbFrame`)
Chip "AMC 10 Practice". Hook "Half" / "Each?" at 96 px, "Each?" in red. Figure, right side: one report page labelled "840 words", cut by a dashed line down the middle, with a teal chip "Ann 35/min" on the left and a violet chip "Bo ?/min" on the right.
No choices, no 85, 21 or 106, no "slower", no cases. Check at scale 0.25.
