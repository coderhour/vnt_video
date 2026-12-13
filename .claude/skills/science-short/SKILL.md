---
name: science-short
description: Make a vertical 35–42 s "guess first" fun-science Short / Reel / TikTok for a general audience (families, curious teens and adults): a surprising question, the viewer guesses in the comments, one big visual aha, the reveal, one bonus fact. Standalone (no long video), built from a fact-checked question in banks/science_fun_facts.json. Use when the user asks for a fun fact video, a surprising science short, a myth-or-fact short, or the next video in the fun-science series.
---

# Fun-science short ("guess first")

Fun first, then one thing learned. Anyone (a teen, a parent, a curious adult) should stop scrolling at the question,
want to comment a guess, and leave knowing WHY.

**Audience: general, NOT made for kids** (owner's decision, 2026-11-27; uploads send `selfDeclaredMadeForKids: false`).
Made for kids would switch off comments, which this format lives on. So the content must really be all-ages, not aimed
at under-13s: no "for kids" / "kids" in titles, descriptions or tags, no cartoon-only kid framing, no "ask your mom",
no toys or kid characters as the hook. Plain, friendly wording that a 10-year-old can follow and an adult enjoys is fine.

This is a delta on `.claude/skills/math-short/SKILL.md`: read it first and follow its rules
(frame, safe zone, word captions, voice check, SFX, build safety, checks, render) except where this file differs.
The truth rules of `.claude/skills/science-explainer/SKILL.md` (sources, no NGSS name, licensing, honesty labels,
wrong pictures to avoid) apply too.
Model short: `2026-11-26-sharks-older-than-trees` (read its `short/narration.json`, `short/Short.tsx`, `brief.md`, `meta.json`).

## Truth gate (stricter than usual: this genre is full of myths)
- Only questions from `banks/science_fun_facts.json` (generator `banks/build_science_fun_facts.py`, numbers in
  `banks/science_fun_facts_verify.py`) whose every claim has a fetched source in `metadata.sources` and that passed a
  blind Opus check. New ideas: add to the generator first, run the gate, then make the short.
- Hedge exactly as much as the evidence: "about", "more than", "at least". If scientists still disagree, say so or
  pick another fact. A myth-busting channel that gets a fact wrong loses parents for good.
- Never state a famous "fact" from memory in narration (a bonus line included); every line maps to a source in `brief.md`.
- Words with two meanings sink a fact: the blind check caught "one day on Venus" (one spin is 243 Earth days, longer than its
  year, but sunrise to sunrise is about 117). Name the exact quantity ("one spin") in the prompt, chips, narration and screen.
- Many science sites refuse automated fetches (Britannica, LoC, RSC, Smithsonian, nde-ed, NCBI captcha). What has loaded:
  NASA science.nasa.gov / NSSDC, NOAA oceanservice, USGS, OpenStax, hyperphysics.gsu.edu (not phy-astr), Cleveland Clinic
  health blog, Healthline, Popular Science, Science News Explores, Wikipedia, the Europe PMC REST API (paper abstracts), improbable.com.

## Shape (6 scenes, ~8 lines, 35–42 s)
| scene | time | what |
|---|---|---|
| `hook` | ~3.5 s | Spoken to the viewer, without repeating the on-screen headline or naming the twist ("You get one guess: which one was on Earth first?"). The chips name the choices. Everything is visible at frame 0 (no fade-in), and there is motion in the first second: chips settle 0.92 → 1 in a 4-frame stagger with a click each, and `PushIn frames={30}`. Chip "Fun Science" at y≈280. |
| `think` | ~1.5 s | "Comment your guess!" `<CommentBubble text="Comment your guess!" choices={n} />`, chips pulse. Not a stop: keep it short. |
| `aha` | 12–18 s | ONE visual that makes the answer obvious (a timeline you scroll, a doubling stack, a cutaway). Something changes every 2–3 s; zoom on the decisive moment. Honesty labels ("not to scale") where needed. |
| `reveal` | ~5 s | The answer, spoken, chip pops ON the word (riser before, chime + confetti after), then the one-sentence why. |
| `bonus` | ~4 s | ONE more surprising, sourced fact on the same picture ("The first dinosaurs never saw a single flower."). No hedging second line that shrinks the payoff. |
| `end` | ~4 s | Loop: cut back to the hook's grid (same layout as frame 0) with a share prompt ("Did you guess right? Send this to a friend and see if they can!"), bubble fading out before the last frame so the replay starts seamlessly. `hold: 0.8`. The chips are fully there from the end scene's first frame (no pop-in from 0 over dashed outlines, a bug the first nine shorts copied). |

- Counters and readouts stop on the labelled numbers (230, 390), not on a camera offset.
- Fill the stage: a diagram that runs edge to edge has to stay above y≈900, which leaves y 900…1330 empty. Keep it inside
  x 60…920 and make it tall (the sound-race lanes are 230 px each) so labels can be 56 px+ on a phone.

- No AMC chip, no challenge number, no `yourturn`, no "full lesson" line, no `CtaPill` (vantee.ai has no science yet;
  the BrandMark in the frame is enough). Badge: `badge="Fun Science"`.
- Pictures are ours: simple flat SVG drawings (shark, tree, dinosaur, flower) in the Vantee palette. Public-domain
  NASA images are fine with credit in the description. No stock footage, no other channels' clips.
- `narration.json` header as math-short. Spoken numbers in words ("four hundred million years"); captions get digits.

## Meta (short-only entry, like the screen-control series)
`videos/<slug>/meta.json`: `title` / `description` (internal), `created`, `question_id` (`science_fun_facts:f-001`),
`"folder": "Fun Science"`, `posts: []`, and
`"short": {"title": "<the choices or a hook, ≤ 40 chars, all choices equal, never the twist pair> #Shorts", "description": "<hook line>\n\n<2–3 lines of the why, plain words>\n\nSources: <short source names>\n\n#science #funfacts #sciencefacts", "tags": [...], "posts": []}`.
Never the answer in the title or the first description line. Title, frame-0 headline and spoken hook use three different
wordings (e.g. "Trees, Sharks, Dinos or Flowers?" / "Which came first?" / "You get one guess…"). Tags: no "for kids".
Render `short.mp4` (the review Player only plays 16:9 videos): `render.sh <slug> - short`.
Publishing: the site's "Publish short" works for short-only entries (`youtube.short_only`: no long video at all), and a
`science_*` question_id sends it to the @VanteeScience channel, "Fun Science in 60 Seconds" playlist. No `{full_video_url}`
in the description (there is no full video; it would be dropped anyway), no "Mark Related video set".
