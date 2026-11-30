#!/usr/bin/env python3
"""Writes banks/science_ms_pilot.json: 10 original middle-school science questions (pilot for science-explainer).
Same question schema as vnt priv/quiz_banks so the file can move there later with ids intact.
metadata.standard = NGSS performance-expectation code, internal tagging only (never shown publicly; see science-explainer SKILL.md).
Numeric answers are checked by science_ms_pilot_verify.py."""
import json
from pathlib import Path

Q = []
def q(id, subject, standard, concept, difficulty, prompt, choices, correct, notes, explanation, key_idea, assumptions=(), sources=()):
    Q.append({"id": id, "type": "single_select", "difficulty": difficulty, "prompt": prompt, "choices": choices,
              "correct_index": correct, "choice_notes": {str(k): v for k, v in notes.items()},
              "explanation": explanation, "key_idea": key_idea,
              "metadata": {"subject": subject, "standard": standard, "concept": concept,
                           "assumptions": list(assumptions), "sources": list(sources)}})

q("s-001", "physical", "MS-PS2-2", "balanced_forces", 3,
  "A student pushes a heavy box across a rough floor with a steady 30 N horizontal push. The box slides in a straight line at a constant speed. The only horizontal forces on the box are the push and friction. How big is the friction force?",
  ["Less than 30 N", "Exactly 30 N", "More than 30 N", "It can't be found without the box's mass"], 1,
  {0: "Thinking the push must beat friction to keep the box moving. That is only true while it speeds up.",
   2: "Thinking a rough floor must win. If friction were bigger, the box would slow down.",
   3: "Thinking mass is needed. Constant speed in a straight line means the forces balance, whatever the mass."},
  "Constant speed in a straight line means no change in motion, so the net force is zero. The 30 N push and friction must balance: friction is 30 N.",
  "Steady motion means balanced forces: the push only has to match friction, not beat it.",
  ["push is horizontal", "air resistance is included in 'no other horizontal forces'"])

q("s-002", "physical", "MS-PS3-1", "kinetic_energy_speed", 4,
  "A cyclist and bike have a total mass of 40 kg. Moving at 3 m/s, they have 180 J of kinetic energy. They speed up to 6 m/s. How much kinetic energy do they have now?",
  ["180 J", "360 J", "720 J", "1,440 J"], 2,
  {0: "Thinking kinetic energy depends only on mass, which didn't change.",
   1: "Doubling the energy because the speed doubled. Kinetic energy grows with the SQUARE of speed.",
   3: "Using mass × speed² and forgetting the one half: 40 × 36 = 1,440."},
  "Kinetic energy = 1/2 × m × v². Doubling v multiplies v² by 4, so 180 J × 4 = 720 J. Check: 1/2 × 40 × 6² = 720 J.",
  "Kinetic energy grows with the square of speed: twice as fast means four times the energy.",
  ["mass stays 40 kg"],
  ["https://openstax.org/books/physics/pages/9-1-work-power-and-the-work-energy-theorem"])

q("s-003", "physical", "MS-PS3-4", "thermal_equilibrium_mixing", 5,
  "100 g of water at 80 °C is poured into 300 g of water at 20 °C in an insulated cup. No energy is lost to the cup or the air. What is the temperature once all the water is the same temperature?",
  ["35 °C", "50 °C", "65 °C", "100 °C"], 0,
  {1: "Averaging 80 and 20 as if the amounts were equal. There is three times as much cold water.",
   2: "Weighting the wrong way round, as if there were 300 g of hot water: (300 × 80 + 100 × 20) ÷ 400 = 65.",
   3: "Adding the temperatures. Mixing never makes water hotter than the hottest part."},
  "Energy lost by the hot water = energy gained by the cold water. With the same substance, 100 × (80 − T) = 300 × (T − 20), so 8,000 + 6,000 = 400 T and T = 35 °C.",
  "Mixing lands nearer the temperature of the bigger amount: energy lost by the hot part equals energy gained by the cold part.",
  ["insulated, no energy lost", "same specific heat (both water)"])

q("s-004", "physical", "MS-PS1-5", "conservation_of_mass_open_system", 4,
  "A 10.0 g pad of steel wool (thin iron threads) sits on a scale in open air and is set on fire. It glows, turns dark and crumbly, and nothing falls off the scale. What does the scale show after it cools?",
  ["Less than 10.0 g, because burning used up some of the iron",
   "Exactly 10.0 g, because mass is always conserved",
   "More than 10.0 g, because the iron combined with oxygen from the air",
   "Close to 0 g, because the iron turned into smoke"], 2,
  {0: "Thinking burning always destroys matter, like wood that seems to shrink to ash. Wood loses mass because its products are gases that float away.",
   1: "Mass is conserved, but the scale only weighs what is on it. Oxygen atoms from the air joined the iron, so the pad now holds more atoms.",
   3: "Thinking burning turns everything to smoke. The iron atoms stay on the scale as solid iron oxide."},
  "Burning iron combines with oxygen from the air to make solid iron oxide: iron + oxygen → iron oxide. The oxygen's mass was not on the scale before but is part of the solid after, so the reading goes up. Total mass of iron + oxygen is conserved.",
  "Mass is conserved in a reaction, but a scale in open air misses atoms that come from or leave into the air.",
  ["open air", "the pad doesn't lose bits"],
  ["https://edu.rsc.org/experiments/the-combustion-of-iron-wool/717.article"])

q("s-005", "physical", "MS-PS4-1", "echo_round_trip", 4,
  "You clap once while facing a tall cliff and hear the echo 2.0 seconds later. Sound travels at about 340 m/s in this air. About how far away is the cliff?",
  ["170 m", "340 m", "680 m", "1,360 m"], 1,
  {0: "Dividing the speed by the time (340 ÷ 2) instead of multiplying.",
   2: "Forgetting that the sound goes to the cliff AND back: 680 m is the round trip.",
   3: "Doubling the round trip instead of halving it."},
  "In 2.0 s the sound travels 340 × 2.0 = 680 m. That is there and back, so the cliff is 680 ÷ 2 = 340 m away.",
  "An echo's time is a round trip: distance to the wall is speed × time ÷ 2.",
  ["air speed 340 m/s", "reaction time ignored"])

q("s-006", "life", "MS-LS1-6", "photosynthesis_mass_source", 4,
  "An oak tree grows from a small acorn into a tree with tons of wood. Where does most of the mass of the dry wood (with its water dried out) come from?",
  ["Minerals and nutrients taken from the soil", "Carbon dioxide taken from the air",
   "Energy from sunlight turned into matter", "Water taken up by the roots"], 1,
  {0: "Thinking plants 'eat' soil. Minerals matter for health but make up only a tiny part of the mass; a classic experiment found the soil barely lost any weight while a willow grew huge.",
   2: "Sunlight is energy, not matter. It powers photosynthesis but adds essentially no mass.",
   3: "Water supplies the hydrogen and is a big part of a LIVING tree, but the question is about dry wood. Its carbon and most of its oxygen come from carbon dioxide."},
  "Photosynthesis builds sugar from carbon dioxide and water using light energy; the plant turns the sugar into wood. Dry wood is about 50% carbon, 44% oxygen and 6% hydrogen. The carbon and most of the oxygen come from CO₂, so roughly 90% of the dry mass comes from the air.",
  "Plants build their bodies mostly out of air: carbon dioxide becomes sugar, and sugar becomes wood.",
  ["dry mass", "the sugar's oxygen comes (in net terms) from CO2; the released O2 comes from water"],
  ["https://research.fs.usda.gov/treesearch/42245", "https://faculty.csbsju.edu/SSAUPE/biol115/van_helmont.htm"])

q("s-007", "life", "MS-LS2-3", "energy_pyramid_ten_percent", 4,
  "In the food chain grass → grasshopper → frog → hawk, assume about 10% of the energy at each level passes to the next level. If the grass stores 50,000 kJ of energy, about how much of it reaches the hawk?",
  ["50 kJ", "500 kJ", "5,000 kJ", "15,000 kJ"], 0,
  {1: "Stopping one step early: 500 kJ is what reaches the frog.",
   2: "Taking 10% only once: 5,000 kJ is what reaches the grasshopper.",
   3: "Adding 10% for each of three steps (30%) instead of taking 10% of 10% of 10%."},
  "Three steps: 50,000 → 5,000 (grasshopper) → 500 (frog) → 50 kJ (hawk). Each step keeps about a tenth; the rest is used for life processes and ends up as heat, or is never eaten, or passes out as waste.",
  "Energy shrinks about tenfold at every step up a food chain, so count the steps and multiply by 1/10 each time.",
  ["10% rule as given"])

q("s-008", "life", "MS-LS3-2", "punnett_conditional", 5,
  "In pea plants, the allele for tall (T) is dominant over the allele for short (t). Two Tt plants are crossed. Among the TALL offspring, what fraction would you expect to be Tt?",
  ["\\(\\frac{1}{4}\\)", "\\(\\frac{1}{2}\\)", "\\(\\frac{2}{3}\\)", "\\(\\frac{3}{4}\\)"], 2,
  {0: "1/4 is the fraction that is short (tt), or that is TT, out of ALL offspring.",
   1: "1/2 is the fraction of ALL offspring that are Tt. The question only counts the tall ones.",
   3: "3/4 is the fraction of all offspring that are tall, not the fraction of tall ones that are Tt."},
  "The Punnett square gives TT, Tt, Tt, tt equally often. Three of the four boxes are tall (TT, Tt, Tt), and two of those three are Tt, so the answer is 2/3.",
  "Read the question's 'among': cross out the boxes that don't count before you take a fraction.",
  ["simple dominance", "expected ratios"])

q("s-009", "earth", "MS-ESS1-1", "seasons_axial_tilt", 4,
  "What is the main reason it is warmer in the Northern Hemisphere in July than in January?",
  ["Earth is closer to the Sun in July",
   "The Sun gives off much more energy in July",
   "The Northern Hemisphere is tilted toward the Sun, so sunlight hits it more directly and days are longer",
   "The tilt puts the Northern Hemisphere much closer to the Sun than the Southern Hemisphere"], 2,
  {0: "Thinking distance causes seasons. Earth is actually FARTHEST from the Sun in early July, and the two hemispheres have opposite seasons at the same time.",
   1: "The Sun's output barely changes over a year; it can't explain opposite seasons in the two hemispheres.",
   3: "Tilt changes the distance by less than one Earth width, tiny compared with 150 million km. Tilt matters through the angle of sunlight and day length, not distance."},
  "Earth's axis is tilted about 23.5°. In July the Northern Hemisphere leans toward the Sun: sunlight arrives at a steeper angle (more energy per square metre) and days are longer. Earth is farthest from the Sun in early July.",
  "Seasons come from tilt: direct sunlight and long days, not distance from the Sun.",
  [],
  ["https://spaceplace.nasa.gov/seasons/", "https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html"])

q("s-010", "earth", "MS-ESS1-1", "moon_phases", 4,
  "Why does the Moon look like a thin crescent on some nights and a full circle on others?",
  ["Earth's shadow covers part of the Moon",
   "We see different amounts of the Moon's sunlit half as it orbits Earth",
   "Clouds high in Earth's atmosphere block part of it",
   "The Moon spins, turning a dark side toward us"], 1,
  {0: "Earth's shadow falls on the Moon only during a lunar eclipse, and only at full moon. A crescent happens when the Moon is nearly between Earth and the Sun, far from Earth's shadow.",
   2: "Clouds would block the Moon in random shapes, not the same neat cycle every month.",
   3: "The Moon does spin, but exactly once per orbit, so the same face always points at us. Phases come from where the sunlight falls, not from spinning."},
  "The Sun always lights half of the Moon. As the Moon orbits Earth about once a month, we see that lit half from different angles: all of it (full moon), none of it (new moon), or part (crescent, quarter, gibbous).",
  "Half the Moon is always lit; the phase is how much of that lit half faces us.",
  [],
  ["https://science.nasa.gov/moon/moon-phases/"])

out = {"title": "Middle school science (pilot)", "format": 1, "seed_key": "science_ms_pilot", "questions": Q}
Path(__file__).with_name("science_ms_pilot.json").write_text(json.dumps(out, indent=2, sort_keys=True, ensure_ascii=False) + "\n")
print(len(Q), "questions")
