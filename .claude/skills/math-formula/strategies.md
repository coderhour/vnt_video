# Core Strategies series: plan and spec (not started)

Status: plan only, 2026-11-19. Nothing here is built yet. When starting, turn this into a `math-strategy` skill
(copy the shape of `math-formula/SKILL.md`) and run the vnt part through `v-spec` / `v-ship` in `/home/brad/code/vnt`.

## Why

The 2026-11-19 gap scan (Haiku read every AMC 8 / AMC 10 bank question with no formula video and named the one
reusable idea it needs) found that the biggest gaps are **methods, not formulas**: casework alone unlocks 260
questions. A Core Formula video can't teach these, because there is no statement to prove. A strategy video instead teaches
*when to reach for the method* and *how to run it without losing cases*. Counts below are questions that need the
strategy AND have no formula video; many already-tagged questions use these strategies too, so they are lower bounds.

## Series list

One series for both contests ("AMC Core Strategies"; strategies aren't contest-specific). Examples come from both
banks, with the ladder ending on an AMC 10-level example. Ids are `strat-<name>`. Order = questions served, prerequisites first.

| id | strategy | gap Qs (AMC 8 / AMC 10) | difficulty 4–5 | core move | status |
|---|---|---|---|---|---|
| strat-casework | Casework | 260 (119 / 141) | 99 | split by one deciding feature; cases cover everything, never overlap | todo |
| strat-parity | Parity (odd and even) | 107 (52 / 55) | 34 | track only odd/even; an impossible parity ends the search | todo |
| strat-working-backward | Working backward | 75 (58 / 17) | 12 | start from the end state, undo each step in reverse | todo |
| strat-estimate-bound | Estimation and bounding | 77 (48 / 29) | 17 | squeeze the answer between easy bounds, then test what's left | todo |
| strat-restricted-arrangements | Arrangements with restrictions (glue and gap methods) | 70 (35 / 35) | 30 | glue "together" items; place others first and drop "apart" items in gaps | todo |
| strat-patterns | Patterns and small cases | 60 (36 / 24) | 10 | try n = 1, 2, 3, 4, spot the cycle or rule, then justify it | todo |
| strat-symmetry | Symmetry | 58 (14 / 44) | 18 | find the swap or reflection that leaves the problem unchanged; use it to halve or match | todo |
| strat-substitution | Substitution (change of variables) | 55 (5 / 50) | 11 | rename the repeated chunk, solve the simpler problem, change back | todo |
| strat-overcounting | Overcounting and double counting | 40 (11 / 29) | 26 | count each thing from the side that's easy, then divide by the repeats | todo |
| strat-logic-games | Logic puzzles and games | 34 (23 / 11) | 10 | knights/liars by assuming one case; games by working back from losing positions | todo |
| strat-invariants | Invariants and coloring | 31 (10 / 21) | 17 | find a quantity (or a checkerboard colouring) no move can change | todo |

Not planned: extremal principle (10 questions), "Other". Pigeonhole is a formula row (`amc8-pigeonhole`) in `formulas.md`.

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

- `meta.json`: `"strategy": "strat-casework"` instead of `"formula"`, `"contest": "AMC"` for the playlist/tags (new
  "AMC Core Strategies" playlist in `videos/playlists.json`, tags `AMC 8`, `AMC 10`, `math strategies`).
- `videos/formula_tags.json`: add one entry per strategy with `"kind": "strategy"` (`tag`, `name`, `slug`, `use_when`).
  `use_when` names the signals, not the topic (casework fits almost everything if worded loosely).
- Tagging (`tools/formula_tags.py`): strategy tags are offered to both contests. Rules for the tagger:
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
- **Requirement: review entries say which series.** Each `formula_videos` entry carries `"series"`. The 3-entry cap is
  shared, with formulas ranked before strategies when ranks tie.
  - *Scenario:* a question tagged with Pythagorean (rank 1) and Casework (rank 2) reports both, the formula first.
- **Requirement: button label per series.** The quiz challenge shows "Learn the formula: <name>" for formula entries
  and "Learn the strategy: <name>" for strategy entries. The panel title matches.
  - *Scenario:* the row shows "Learn the strategy: Casework", and the panel opens titled the same with no Ask.
- **Requirement: tracking.** `quiz_video_opened` carries kind `formula` for both series, plus a `series` property.
  - *Scenario:* opening a strategy video tracks `series: "strategy"`.
- **Tasks:** loader validation, `formula_videos_for` adds `series`, SDK sanitizer keeps it and `watchFormula` uses it
  for the title, seed label, `mini-app-builder.md`, tests. No migration, no new flag.

## Order of work

1. Pilot one video (`strat-casework`) end to end, including the vnt change, before batching the rest.
2. Then the tagging pass and the Sonnet check, then export. Measure precision before adding more strategies.
3. Then the remaining rows in table order.

Cost guide: about 750K tokens and 1.5 h of agent time per video (app-first explainer pilot). 11 videos ≈ 8M tokens.

## Open questions

- One series for both contests (planned), or AMC 8 / AMC 10 strategy series like the formula ones?
- Should strategy buttons show on questions that already have a formula button, or only where no formula fits?
- The 400 AMC 8 questions whose confirmed best video is an AMC 10 one (modular arithmetic and others; held, see the
  2026-11-19 gap scan): allow AMC 10 videos for AMC 8 questions, or make AMC 8 versions?
