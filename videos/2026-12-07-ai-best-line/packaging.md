# Packaging: ep 5 "Teaching a Line to Guess" (math-ai, designed before the script)

Familiar thing: a real-looking bean seedling in a pot with a ruler beside it, `studio/public/2026-12-07-ai-best-line/bean.jpg`
(AI-generated with `tools/gen_image.py`, dark background; declare AI imagery on posting). The AI view: the episode's own
data, glowing: 4 dots (days 1–4: 3, 4, 7, 10 cm), the line of rule A or B and its red error bars (numbers from `verify.py`).
Never on a thumbnail: the challenge's answer (3), so no "3" as a hook number.

## 5 title + thumb-hook pairs (title ≤ 60, hook first, search words at the end, hook shares no key word with the title)

| # | title | chars | thumb hook | why a 12-year-old clicks |
|---|---|---|---|---|
| 1 | How Does AI Learn? It Measures Its Mistakes \| Math Behind AI | 60 | Being WRONG Helps? | a question they've wondered + a paradox on the image (wrong is good?) |
| 2 | AI Gets It Wrong on Purpose? \| How AI Learns (Math for Kids) | 60 | Off by HOW Much? | "on purpose" is a surprise; but half-true (it starts with a guess, not on purpose): rejected |
| 3 | The Secret to How AI Learns: Count Your Errors \| Math Behind AI | 63 | Which Line WINS? | too long (63): rejected |
| 4 | How AI Learns From Mistakes, Explained With a Bean Plant | 56 | Being WRONG Helps? | concrete and friendly, but no series search words at the end |
| 5 | Machine Learning Explained: Errors and Lines (Math for Kids) | 60 | Which Line WINS? | best keyword match, reads as homework |

Picked 3 for variants: **1** (a question kids literally type + "mistakes" makes it human), **4** (the bean plant makes it
concrete; backup title), **5** (search-only fallback). Final: **title 1**.

Query test (searches a kid or parent types): "how does AI learn", "how does AI learn from mistakes",
"math behind AI for kids", "machine learning for kids". Title 1 has "How Does AI Learn", "Mistakes", "Math Behind AI";
description line 3 adds "learns from data", "error", "graph", "mean"; tags add "machine learning for kids".

## Thumbnail variants (`Thumb`, prop `v`; AIThumbFrame, dark series look)
- **a** `thumb-a.jpg`: split: the bean photo left (`bean.jpg`, big, the pot + ruler) → arrow → right, the glowing chart:
  4 green dots, rule B's line ("triple the day", amber), three big red error bars (days 2, 3, 4: each 2 cm) with a
  "2" next to each (≥ 60 px). Hook "Off by HOW Much?" ("HOW" amber).
- **b** `thumb-b.jpg` (default): ONE image, the ep 1 lesson: the bean plant photo fills the left 60 %; from the plant's
  leaf tips a glowing grid takes over the right side (scan-line edge, as ep 1's half-cat), the 4 dots climbing like the
  plant, rule A's line in green and its two red error bars (days 2 and 4, each 1 cm, the bars ≥ 14 px thick, glowing
  red). Hook "Being WRONG Helps?" ("WRONG" in amber).
- **c** `thumb-c.jpg`: chart only, bigger: the 4 dots, BOTH lines (A green, B amber) with all red bars, a small bean
  sprout icon on the x-axis. Hook "Which Line WINS?" ("WINS" green). Test & Compare challenger only (no photo: the
  ep 1 lesson says the familiar thing usually wins).

Exact gen_image prompts (builder runs them; 1:1, 2K):
- `bean.jpg`: `python3 tools/gen_image.py studio/public/2026-12-07-ai-best-line/bean.jpg 1:1 "Photorealistic studio photo of a young green bean seedling growing in a small terracotta pot, about ten centimeters tall, a thin pale stem with two broad heart-shaped first leaves and a tiny new leaf at the top. A plain light wooden school ruler stands upright right beside the plant, touching the soil, with only black tick marks and no printed numbers or text. Soft warm light from the left, the plant and pot sharp, plain very dark navy background fading to black, centered with space on the right side, no text, no logos, no hands, no people."`
- `bean-wide.jpg` (hook scene, 16:9): same prompt with `16:9` and "the pot in the left third of the frame, empty dark space on the right", passing `bean.jpg` as the reference image so it is the same plant.
If the ruler comes out with numbers, re-run (fake numbers on a ruler would contradict the data).

Feed test and blind check: the builder renders the three variants, then makes the 320×180 / 168×94 sheets next to 2–3
existing posters and runs the blind check (SKILL.md steps 4–5). Expectation to match: "a plant, a graph of how it grows,
and the red bars are how wrong the guess is".

## Pick: title 1 + thumb b
Why: b repeats what won ep 1 (one big familiar thing changing into its AI view in one image, the biggest object at phone
size); the paradox hook "Being WRONG Helps?" is answered by the episode (the AI measures being wrong to get better) and
shares no key word with the title (title: Learn, Measures, Mistakes). Test & Compare: b / a / c.

## The episode must deliver (first 15 s)
Frame 0: this bean plant photo (`bean-wide.jpg`) with the ruler. L0 asks whether an AI can learn to guess its height;
at L1 "First, it guesses wrong" a scan line turns the right side into the glowing chart from thumb b (4 dots, rule A's
line), and on "how wrong" the two red error bars grow. Done by ~0:08.
