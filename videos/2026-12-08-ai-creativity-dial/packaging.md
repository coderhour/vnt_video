# Packaging: ep 8 "The Creativity Dial" (math-ai, designed before the script)

Familiar things: (1) a generic chat app (no brand UI) where the same story start gets two different endings, and (2) a
real-looking chrome control knob, `studio/public/2026-12-08-ai-creativity-dial/knob.jpg` (AI-generated with
`tools/gen_image.py`, dark background; declare AI imagery on posting). The AI view: the episode's own glowing spinner,
slices from `verify.py` (dragon 1/2 = 180°, cat 1/3 = 120°, toaster 1/6 = 60°), with flat dragon / cat / toaster icons.
Never on a thumbnail: the challenge's answer (2/3) or the try-it answers (noodles, 20).

## 5 title + thumb-hook pairs (title ≤ 60, hook first, search words at the end, hook shares no key word with the title)

| # | title | chars | thumb hook | why a 12-year-old clicks |
|---|---|---|---|---|
| 1 | Why Does AI Give Different Answers? \| Math Behind AI | 52 | Dragon or TOASTER? | a question kids have noticed themselves + a funny, odd pair on the image |
| 2 | Ask AI Twice, Get Two Answers. Why? \| Math Behind AI | 52 | AI Spins a WHEEL? | the experience in 5 words; but "Answers" can't go in the hook, and the "Why?" is weaker than a real question |
| 3 | The Hidden Dial Inside a Chatbot \| Math Behind AI | 50 | Same Story, 2 ENDINGS | "hidden" is a curiosity gap; a bit mysterious-hype, and "chatbot" is less searched than "AI" |
| 4 | How AI Picks Its Next Word: a Spinner and a Dial | 48 | Dragon or TOASTER? | concrete, sets up the toy; no series search words at the end |
| 5 | AI Temperature Explained \| How AI Works (Math for Kids) | 55 | Same Story, 2 ENDINGS | best keyword match for parents, reads as homework |

Picked 3 for variants: **1** (a question kids literally type: "why does AI give different answers"), **2** (backup:
the experience itself), **5** (search-only fallback). Final: **title 1**.

Query test (searches a kid or parent types): "why does AI give different answers", "why does chatgpt give different
answers to the same question", "what is temperature in AI", "math behind AI for kids". Title 1 has "Why Does AI Give
Different Answers" + "Math Behind AI"; description line 1 adds "same question … different answer each time", line 3
adds "next word", "temperature setting", "probability"; tags add "AI temperature".

## Thumbnail variants (`Thumb`, prop `v`; AIThumbFrame, dark series look, `chip={false}`)
- **b** `thumb-b.jpg` (default): ONE image: the knob photo big on the left (≈ 520 px, `knob.jpg`), its pointer turned
  far right toward MAX, a glowing amber arc of tick marks around it from a small "0" (left) to "MAX" (right); from the
  knob a glowing spinner fills the right side (≈ 460 px): dragon slice half the circle (green), cat a third (blue),
  toaster a sixth (amber), each with a big flat icon (dragon, cat, toaster; ≥ 90 px), the spinner's arrow stopping on
  the small TOASTER slice with a motion-blur arc. Hook "Dragon or TOASTER?" ("TOASTER" amber).
- **a** `thumb-a.jpg`: the familiar chat: two identical white question bubbles stacked ("Once upon a time, there was a…"),
  each answered by a reply bubble with a big icon: "…dragon." and "…toaster!"; between them on the right a smaller
  glowing spinner. Hook "Same Story, 2 ENDINGS" ("ENDINGS" green).
- **c** `thumb-c.jpg`: the spinner alone, big and centred-right, slice fractions 1/2, 1/3, 1/6 at ≥ 60 px, the arrow
  mid-spin (motion arc), a small knob photo bottom-left. Hook "AI Spins a WHEEL?" ("WHEEL" amber). Test & Compare only.

Exact gen_image prompts (builder runs them):
- `knob.jpg` (1:1): `python3 tools/gen_image.py studio/public/2026-12-08-ai-creativity-dial/knob.jpg 1:1 "Photorealistic studio product photo of one large round control knob, like the volume knob on a vintage hi-fi amplifier, seen exactly straight on from the front so it is a perfect circle, centered. Brushed silver aluminium top with fine circular machining lines, a knurled black rim, and one single bright white pointer line on the knob's face running from the center to the top edge, pointing straight up. Soft even light from straight above so the knob looks the same when rotated, a soft glow around its rim. Plain very dark navy background fading to black, no panel markings, no numbers, no text, no logos, no hands."`
  Check: perfectly round, straight-on, pointer straight up, no text anywhere. The builder rotates this one image for
  every dial position (rotate around its centre), so re-run if the lighting has a strong one-side highlight that would
  visibly spin with it.
- `knob-wide.jpg` is NOT needed: the intro composes `knob.jpg` with SVG chat bubbles and the spinner.
- Icons (dragon, cat, toaster) are flat SVG in the Vantee palette, friendly (a small round green dragon, an orange cat
  face, a chrome toaster with two slices popping): drawn, not generated, so they stay crisp at 60 px.

Feed test and blind check: the builder renders the three variants, then makes the 320×180 / 168×94 sheets next to 2–3
existing posters and runs the blind check (SKILL.md steps 4–5). Expectation to match: "the AI picks its next word by
spinning a wheel, and a dial changes which word comes out (dragon or toaster)".

## Pick: title 1 + thumb b
Why: b repeats what won ep 1 and 5 (one big real-looking object changing into its glowing AI view in one image); the
knob and the spinner are both big round shapes that read at 168 px; "Dragon or TOASTER?" is a funny either-or a kid
wants answered, the episode answers it in the first minute (dragon is the top word; toaster only by chance), and it
shares no key word with the title (title: Why, AI, Give, Different, Answers). Runner-up a ("Same Story, 2 ENDINGS"):
clearest about the chat experience but no photo, so it may lose at feed size; Test & Compare b / a / c.

## The episode must deliver (first 15 s)
Frame 0: thumb a's chat: the story start asked twice, the two endings "…dragon who loved to sing." / "…toaster who
wanted to fly!" typing in (L0). L1 "One big reason is a dial": the knob photo slides in and turns from 0 toward MAX,
and as it turns, thumb b's glowing spinner (dragon / cat / toaster slices) spins up beside it and stops on toaster.
Done by ≈ 0:09.
