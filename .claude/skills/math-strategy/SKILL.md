---
name: math-strategy
description: Make a 16:9 English "Core Strategy" video for the AMC 8 Core Strategies series (AMC 10 later), in which Vantee teaches ONE problem-solving method — the signals that say "use it", the steps, why it's safe, worked examples from basic to AMC-hard, the traps, and a summary card — with animated visuals, Gemini TTS narration and Remotion. Use when the user asks for a strategy video, a core-strategy video, or the next video in the strategy series.
---

# Core Strategy video

Same pipeline as the Core Formula series. **Read `.claude/skills/math-formula/SKILL.md` first** (which points to
`math-explainer/SKILL.md`); everything there applies except what's listed here. The series list, evidence and the app
plan are in `.claude/skills/math-formula/strategies.md` (take the next row of the contest without a slug in its last column).

## What differs from math-formula

- `meta.json`: `"strategy": "<strategies.md id>"` (e.g. `"amc8-strat-casework"`) instead of `"formula"`, plus
  `"contest": "AMC 8"`. Playlist "AMC 8 Core Strategies" (`youtube.py series()`), site folder of the same name.
- **No proof.** Its time goes to **When to use it**: 2–3 *signals* in the question text, each shown as a highlighted
  phrase in a real-looking question. Then **How it works**: the method as 3–4 numbered steps on screen, run once on a
  tiny example, then ONE line on **why it's safe** (cases cover everything and don't overlap; the invariant can't change).
- Every example names its signal and its deciding move before solving ("The signal: all possible values.").
- Traps must include **when NOT to use it** (a formula or the complement is faster) and link the formula by name.
- Chapters: The strategy → When to use it → How it works → Example 1–3 → Common traps → Pro tips → (challenge scenes,
  added by `challenges.py`) → Summary. Same length budget (≤ 85 lines, ≈ 6 s/line).
- **Challenge chain:** the strategy rows of `strategies.md` form their own chain per contest (`challenges.py --order`
  prints "AMC 8 Core Strategies"). Entry + `v_<slug>` check as for formulas.
- **Packaging:** title `<hook> | AMC 8 <Strategy> Strategy`; description line 3:
  `AMC 8 core strategy: <name>. When to use it, how it works, and AMC-style practice problems (basic to hard).`;
  tags `["AMC 8", "AMC 8 strategies", "<strategy name>", "math competition", "Vantee", "math for kids"]`.
  Thumbnail chip `"AMC 8 Strategy"`. Short chip `"Core Strategy"`, hashtags `#math #amc8 #mathstrategy`;
  the short's middle scene is the tiny example run through the steps (instead of a proof).
- **Contest-neutral content.** The methods work in any contest and in class, so the video and short never name a
  contest: no "AMC 8" in narration, captions or on screen (Explainer `badge="Core Strategy"`, "Example two is
  contest-style.", "shows up again and again in contest problems", formula links as "Core Formula: <name>", short hook
  "Math strategy! …", short reveal "Save this for your next contest!" via `challenges.py`). No contest-specific rules
  (scoring, number of choices) as facts. AMC 8 lives only in the packaging: title, description, tags, playlist,
  thumbnail chip. The pilot `2026-11-22-casework` predates this rule and still says AMC 8.
- App: exported like formula videos with `"series": "strategy"` (see strategies.md, vnt change `quiz-strategy-videos`);
  the review shows "Strategy: <name>" after the question's own video and the formula videos.

Reference video: `2026-11-22-casework` (the pilot).
