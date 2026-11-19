# SAT explainers: what differs from the AMC rules in SKILL.md

Model video: `2026-11-13-sat-parabola-line` (read its `studio/src/videos/<slug>/narration.json`, `brief.md`, `verify.py`
and `videos/<slug>/meta.json` before scripting). Everything in SKILL.md applies, except:

- Bank: `sat_math_{advanced_math,algebra,data_analysis,geometry_trig}_template.json` (`pick_question.py --contest sat`).
  Use `single_select` questions only: traps, the pinned comment, the quiz-post row and the short's hook need the 4 choices.
- Naming: on screen and in narration "SAT-style" ("This is a hard SAT-style question."), never "AMC". Never write "SAT" as a bare
  noun on screen ("SATs", "the SAT says"); "the digital SAT" in narration is fine. Choices are lettered A–D.
- Audience: teens 14–17 (and parents). Same Vantee voice, slightly less babyish visuals and jokes.
- Desmos: the digital SAT has the Desmos calculator built in. Add a short "check it in Desmos" solution whenever the question
  is graphable or plug-in checkable; draw our own calculator-style panel (no Desmos screenshot or logo).
- Answer leaks generalise: any numbered axis, tangent/touch picture, readout, slider or measured length that encodes the answer
  stays off screen until the reveal line. Each `brief.md` gets its own "THE ANSWER LEAK" section listing them.
- Packaging: title `SAT Math Practice: <topic in search words> — <hook>`; Thumb chip "SAT Math Practice"; `meta.json` has
  `"contest": "SAT"` (College Board footer, SAT playlists) and tags like
  `["SAT math", "digital SAT", "SAT practice", "<topic>", "<method>", "Desmos"?, "Vantee"]`.
  Shorts: chip "SAT · Challenge #N", hook "SAT challenge! …", `short.challenge` numbered in the SAT series (posting order),
  hashtags `#math #satmath #digitalsat`.
