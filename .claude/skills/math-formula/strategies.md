# Core Strategies series: plan and spec (AMC 8 first; scripts written)

Status, updated 2026-12-31: AMC 8 all 13 and AMC 10 all 10 built and reviewed. AMC 8 #1 casework: video + short, audio only on the main node. All others: app-first (`"mp4": "pending"`, no mp4 or short yet), built on meridian without Gemini (Ming voice, checked by Qwen ASR + Whisper; `tts.py --check` never ran; audio there until `pull_node.sh`). AMC 8 questions are linked (`videos/strategy_links.json`, 697 questions); AMC 10: 1,036 of 7,597 questions linked (10 AMC 10 videos + the 6 reused AMC 8 ones; `formula_tags.py batches --contest amc10 --strategy …`, Haiku tags, then a strict Sonnet check that dropped 20%). The last AMC 10 video (#10) promises its challenge's answer (C, 10) in the pinned comment. The vnt side is built (spec `quiz-formula-videos`, 2026-12-31) and all 23 are exported. Open: the hooks run 11–16 s (target 8 s).
Skill: `.claude/skills/math-strategy/SKILL.md`. Run the vnt part through `v-spec` / `v-ship` in `/home/brad/code/vnt`.
Evidence: `strategies-research-amc8.md` beside this file (past-AMC 8 frequency, prep programs, test facts, real problems).

## Why

The 2026-11-19 gap scan (Haiku read every AMC 8 / AMC 10 bank question with no formula video and named the one
reusable idea it needs) found that the biggest gaps are **methods, not formulas**: casework alone unlocks 119 AMC 8
questions. A Core Formula video can't teach these, because there is no statement to prove. A strategy video teaches
*when to reach for the method* and *how to run it without losing cases*. On YouTube, nobody runs a one-method-per-video
AMC 8 series: there is no AMC 8 video on parity, symmetry, extremal reasoning, logic puzzles or pairing (research §5).

## Decisions

- **One series per contest**, like the formulas: "AMC 8 Core Strategies" first, AMC 10 later. Ids `amc8-strat-<name>`,
  playlist "AMC 8 Core Strategies" (+ "… Shorts") in `videos/playlists.json`. Examples climb to AMC 8 level 5, not AMC 10.
- **Complementary counting, pigeonhole, inclusion-exclusion stay formula videos** (already made); strategy videos link them.
- **Test format and scoring are not re-taught**: the channel's "AMC 8 Explained: Format, Scoring and Test-Day Strategy" (`2026-11-05-amc8-guide`)
  covers them; the answer-choice video links it.

## AMC 8 Core Strategies (13 videos; #11–13 approved 2026-12-31 after the reading pass, research "Second look")

Evidence columns:
- **past** = past AMC 8 problems with the strategy tag on Po-Shen Loh's LIVE concept index: 2015–2026 / all time
  (1,025 problems, 1985–2026). Tags lean to topics, so these are lower bounds.
- **bank** = Vantee AMC 8 bank (6,263 questions) supply: `gap` = questions with no formula video that need it (gap scan),
  `skill` = questions with the matching bank skill tag.

Order: the counting pair first (most app value), then the contest tactics that apply to almost every question,
then the rest by past-contest frequency.

| # | id | strategy | past (recent / all) | bank | signals in the question | core move | model problems (research §4) | status |
|---|---|---|---|---|---|---|---|---|
| 1 | amc8-strat-casework | Casework | 18 / 61 | gap 119; skill 499 (cases or complement) | "how many", a condition that changes with one choice | split by one deciding feature; cases cover everything, never overlap | 2022 #3, 2024 #17 (kings), 2013 #14 | 2026-11-22-casework |
| 2 | amc8-strat-lists | Organized lists and trees | 5 / 20 | skill 285 (paths and lists) | small totals, "how many different", repeated steps | list in a fixed order (or a tree), cross out repeats | 2013 #8, 2024 #8, 2015 #13 | 2026-11-24-organized-lists |
| 3 | amc8-strat-extreme | Push to the extreme | 22 / 70 | gap 10 (undercounted) | "least / greatest possible", "at most", "at least" | make everything else as big (or small) as allowed, then check it can happen | 2019 #7, 2012 #7, 2014 #24 | 2026-11-24-push-to-extreme |
| 4 | amc8-strat-answer-choices | Use the answer choices (test, work backward, eliminate) | not tagged; working backward 1 / 13 | gap 58 (working backward) | "which of the following", five numbers, a process with a known end | plug in from the middle choice; undo the steps from the end; cross out what can't be | 2024 #5, 2016 #7, 2010 #21, 2013 #6 | 2026-11-24-answer-choices |
| 5 | amc8-strat-estimate | Estimate and eliminate | 6 / 34 | skill 211 (compute and estimate) | "closest to", huge or ugly numbers, choices far apart | round to one digit / powers of 10, keep track of over or under | 2017 #4, 2023 #11, 2024 #22 | 2026-11-24-estimate |
| 6 | amc8-strat-parity | Parity (odd and even) | 5 / 27 | gap 52; skill 134 | sums of primes, "is it possible", "even / odd" | track only odd/even; an impossible parity ends the search | 2014 #4, 2019 #18, 2014 #13, 2024 #7 | 2026-11-24-parity |
| 7 | amc8-strat-patterns | Find the pattern | 3 / 14 | gap 36; skill 418 | huge position ("the 2026th"), repeating figures | try the first few, spot the cycle or rule, check it, then jump | 2009 #18, 2023 #16, 2023 #4 | 2026-11-24-find-the-pattern |
| 8 | amc8-strat-logic | Logic puzzles | 9 / 28 | gap 23; skill 95 | clues, liars, who / which, win-loss tables | place the most fixed fact first; assume one case and look for a contradiction | 2017 #13, 2026 #10, 2020 #6, 2017 #8 | 2026-11-24-logic-puzzles |
| 9 | amc8-strat-symmetry | Symmetry | 7 / 18 | gap 14 | "first ≥ second", folding, figures with mirror lines | find the swap that leaves it unchanged; use it to halve or match | 2011 #18, 2019 #6, 2023 #2 | 2026-11-24-symmetry |
| 10 | amc8-strat-pairing | Pairing and grouping | 5 / 13 | – | long alternating sums, 1 + 2 + … with signs | pair terms that cancel or repeat, then count the pairs | 2018 #5, 2016 #8, 2026 #1 | 2026-11-24-pairing |
| 11 | amc8-strat-cut | Cut and rearrange | read 26 of 275 | – | an odd shape, a shaded part, "what fraction is shaded" | cut it, slide or flip a piece, complete the shape, or outside minus inside | 2017 #25, 2018 #20, 2023 #19 | 2026-12-31-cut-and-rearrange |
| 12 | amc8-strat-whole | Whole first | read 20 of 275 | – | every piece unknown, but totals given; pairs or groups that overlap | write the total two ways, or add / subtract whole facts, before finding any piece | 2017 #13, 2022 #16, 2024 #24 | 2026-12-31-whole-first |
| 13 | amc8-strat-pick-number | Pick an easy number | read 12 of 275 | – | only fractions, percents or ratios, no actual amount; "what fraction / percent" | choose an amount that divides well (100, a common multiple), work it through, answer as a ratio | 2016 #12, 2019 #22, 2020 #15 | 2026-12-31-pick-an-easy-number |

Model problems are for shape only: examples come from the Vantee bank (`pick_question.py --grep`), never copied from MAA.

Dropped for the AMC 8 (move to the AMC 10 list): invariants and coloring (5 / 0 past), substitution (gap 5),
overcounting (gap 11), restricted arrangements (gap 35, but a counting technique: revisit as a formula row).
Candidates if the series does well: "Draw a picture / make a table" (every program teaches it, no LIVE tag).

## AMC 10 Core Strategies (10 videos, list approved 2026-12-31)

Evidence: `strategies-research-amc10.md`. **read** = of 240 hard past problems (#11–25, 2020–2026), how many turn on the method; **gap** = bank questions that need it.
"new" = no AMC 8 video teaches it; "harder" = the AMC 8 video teaches the idea and can stand in until this one exists.

| # | id | strategy | read | gap | kind | signals in the question | core move | next to | status |
|---|---|---|---|---|---|---|---|---|---|
| 1 | amc10-strat-missing-line | Draw the missing line | 17 | – | new | odd shape, tangent circles, equal angles, an unknown area | add a radius, height or extension; cut or complete into known shapes | special right triangles, similar triangles | 2026-12-31-missing-line |
| 2 | amc10-strat-picture | Turn it into a picture | 21 | – | new | absolute values, two random numbers, "how many solutions" | draw the graph, region or grid; read the answer off it | geometric probability (one use of it) | 2026-12-31-turn-it-into-a-picture |
| 3 | amc10-strat-substitution | Clever substitution | 12 | 50 | new | a repeated piece, x + 1/x, symmetric sums, a floor or root | name the piece (sum, difference, shift), solve, go back | Vieta, factoring identities | 2026-12-31-clever-substitution |
| 4 | amc10-strat-restrictions | Count with restrictions | 10 | 35 | new | "no two adjacent", "at least twice", "every row" | place the most restricted first; glue, gaps, slot by slot | combinations | 2026-12-31-count-with-restrictions |
| 5 | amc10-strat-easier-count | Count something easier | 11 | 29 | new | paths, digits in order, "different" boxes or groups | match one-to-one with a simple count, or overcount evenly and divide | arrangements with repeats, stars and bars | 2026-12-31-count-something-easier |
| 6 | amc10-strat-states | States and first steps | 7 | – | new | frogs, coins, "until", turns | one unknown per state, write one step, use symmetry to merge states | recursion (counts, not chances) | 2026-12-31-states-first-steps |
| 7 | amc10-strat-casework | Casework, level 2 | 41 | 141 | harder | several conditions at once, small grids | choose the split that kills most cases; cases inside cases; merge equal ones | AMC 8 casework | 2026-12-31-casework-level-2 |
| 8 | amc10-strat-squeeze | Squeeze, then check | 27 | 29 | harder | floor, "how many integers n", least or greatest | bound to a few values, test each, show it can happen | AMC 8 push to the extreme | 2026-12-31-squeeze-then-check |
| 9 | amc10-strat-parity-mod | Parity and remainders as a filter | 21 | 55 | harder | squares, primes, digits, "divisible" | pick the modulus that kills the most cases | AMC 8 parity, modular arithmetic | 2026-12-31-parity-and-remainders |
| 10 | amc10-strat-symmetry | Symmetry, level 2 | 18 | 44 | harder | equal chances, reflections, two players | find the swap or reflection; mirror moves; pair the outcomes | AMC 8 symmetry | 2026-12-31-symmetry-level-2 |

Order: the six new ones first, because the AMC 8 videos can cover 7–10 in the app meanwhile.
Reuse the AMC 8 video, no AMC 10 one: patterns (9 / gap 24), pairing (7), logic (4 / 11), answer choices + working backward (8 / 17), estimate, organized lists.
Stay formula videos: complementary counting, recursion for counts, Simon's factoring trick (factor pairs decide 9 of the 240). Candidate #11: invariants and coloring (3 / gap 21).

## Lesson structure (differences from math-formula)

Same tutor, pipeline, voice, branding, length budget (7–9 min, ≤ 85 lines, ≈ 6 s/line) and review as `math-formula`.
Only the middle changes: no proof, and the "when to use it" signals get the time the proof had.

1. **The strategy** (≤ 8 s): hook with a question that looks impossible to brute-force, then "One idea makes it easy." Then
   the shared `"Hi, I'm Vantee."` line and where the strategy shows up.
2. **When to reach for it**: 2–3 *signals* in the question text, shown as highlighted phrases ("at least", "how many
   ways… if no two…", "the sum is odd"). This is the strategy's "formula card".
3. **How it works**: the method as 3–4 numbered steps on screen, run once on a tiny example. Add one line on **why it's
   safe** where it applies (cases cover everything and don't overlap; the invariant can't change). That line replaces the proof.
4. **Example 1 (basic)**, **Example 2 (AMC-style, pause card)**, **Example 3 (challenge, pause card)**, as in math-formula.
   In each, name the signal that triggered the strategy before using it.
5. **Traps**: missed case, overlapping cases, a case that can't happen, and **when NOT to use it** (a formula is faster).
6. **Pro tips**: how to choose the split (smallest number of cases), checking with a total, combining with complementary counting.
7. **Summary card**: signals + steps + one memory hook. The screenshot frame.
8. **Challenge chain** (YouTube only): same `challenges.py` mechanism, its own chain (`strat-*` rows in order).
   The app cut drops it automatically (`export_vnt.APP_DROP_SCENES`).

Pause-card lines must not say "Comment your answer!" in new videos: say "Pause the video and try it." so the app
cut needs no re-voicing (or keep the comment line and add it to `export_vnt.APP_LINES`).

## vnt_video changes

- `meta.json`: `"strategy": "strat-casework"` instead of `"formula"`, `"contest": "AMC 8"`, playlist "AMC 8 Core Strategies"
  (new id in `videos/playlists.json`), tags `AMC 8`, `math strategies`, the strategy name.
- `videos/formula_tags.json`: add one entry per strategy with `"kind": "strategy"` (`tag`, `name`, `slug`, `use_when`).
  `use_when` names the signals, not the topic (casework fits almost everything if worded loosely).
- Tagging (`tools/formula_tags.py`): AMC 8 strategy tags are offered to AMC 8 questions (AMC 10 questions only once the AMC 10 list is decided). Rules for the tagger:
  - at most ONE strategy tag per question, and only when the explanation's main move IS that strategy;
  - formulas first, then the strategy; still at most 3 tags in total.

  Run a strategy-only pass over ALL questions, not just the untagged ones: a question may need a formula and a
  strategy. Then run the same Sonnet re-check as the formula run (sample per tag, then filter weak tags).
- `tools/export_vnt.py`: treat `meta["strategy"]` like `meta["formula"]` and write `"series": "strategy"` into the file.

## vnt change (draft for v-spec): `quiz-strategy-videos`

Builds on `quiz-formula-videos` (formula files, `formula_videos`, `watchFormula`, watch-only panel).

- **Requirement: formula files carry a series.** A `"kind": "formula"` file MAY carry `"series"`: `"formula"` (default) or
  `"strategy"`. Any other value drops the file (`dropped/0`).
  - *Scenario:* a strategy file is registered and its links indexed like any formula file.
- **Requirement: review entries say which series.** Each `formula_videos` entry carries `"series"`. Order on the
  review row (user's decision, 2026-11-22): the question's own video first ("Watch Vantee explain", step 1), then formula
  videos, then strategy videos (both in step 2, before the lessons). Strategies sort after every formula regardless of
  rank; the 3-entry cap counts formulas first, so a strategy shows only when fewer than 3 formulas are linked.
  - *Scenario:* a question tagged with Pythagorean (rank 2) and Casework (rank 1) shows "Video: Pythagorean theorem"
    before "Strategy: Casework".
- **Requirement: button label per series.** Since the 2026-11-19 review redesign, formula buttons sit in step 2 "Practise
  the skill" as "Video: <name>" (panel "Learn the formula: <name>"). Strategy entries show "Strategy: <name>" in the
  same step, and the panel title is "Learn the strategy: <name>".
  - *Scenario:* the row shows "Strategy: Casework" under Practise the skill, and the panel opens titled
    "Learn the strategy: Casework" with no Ask.
- **Requirement: tracking.** `quiz_video_opened` carries kind `formula` for both series, plus a `series` property.
  - *Scenario:* opening a strategy video tracks `series: "strategy"`.
- **Tasks:** loader validation, `formula_videos_for` adds `series`, SDK sanitizer keeps it and `watchFormula` uses it
  for the title, seed label, `mini-app-builder.md`, tests. No migration, no new flag.

## Order of work

1. Pilot `amc8-strat-casework` end to end (YouTube cut, app cut, the vnt change) before batching.
2. Strategy tagging pass over all AMC 8 questions + the Sonnet re-check; measure precision before adding more tags.
3. Then rows 2–10 in table order (each new video: tag pass for its strategy only, then export).

Cost guide: about 750K tokens and 1.5 h of agent time per video (app-first explainer pilot). 10 videos ≈ 7.5M tokens.

## Open questions

- Answer-choice video: the research found A and E are correct about half as often as B, C, D (14% vs 24%). Mention it as
  a last-resort tiebreak for a blind guess, or leave it out as gaming the test?
- The 400 AMC 8 questions whose best video is an AMC 10 one (held from the gap scan) are still undecided.
