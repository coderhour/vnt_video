#!/usr/bin/env python3
"""Writes banks/science_fun_facts.json: "guess first" fun-fact questions for the fun-science series (science-short skill).
Same question schema as vnt priv/quiz_banks (see build_science_ms_pilot.py). Numbers checked by science_fun_facts_verify.py;
every factual claim needs a fetched source in metadata.sources before a video is made."""
import json
from pathlib import Path

Q = []
def q(id, subject, concept, difficulty, prompt, choices, correct, notes, explanation, key_idea, sources=(), assumptions=()):
    Q.append({"id": id, "type": "single_select", "difficulty": difficulty, "prompt": prompt, "choices": choices,
              "correct_index": correct, "choice_notes": {str(k): v for k, v in notes.items()},
              "explanation": explanation, "key_idea": key_idea,
              "metadata": {"subject": subject, "series": "fun_facts", "concept": concept,
                           "assumptions": list(assumptions), "sources": list(sources)}})

q("f-001", "earth", "deep_time_sharks_trees", 3,
  "Which of these appeared on Earth FIRST?",
  ["Trees", "Sharks", "Dinosaurs", "Flowers"], 1,
  {0: "Trees feel ancient, but the oldest known fossil forest is about 390 million years old. The first sharks were already swimming before that.",
   2: "Dinosaurs appeared only about 230 million years ago, long after both sharks and trees.",
   3: "Flowering plants are the newest of the four: the oldest flower fossils are about 130 million years old. The first dinosaurs lived in a world without flowers."},
  "The first sharks lived more than 400 million years ago: shark teeth about 418 million years old, and a whole fossil shark about 409 million. The oldest known fossil forest is about 390 million years old. Then came dinosaurs (about 230 million years ago) and the oldest flower fossils (about 130 million years old). Today's kinds of sharks are much younger; the question is about the first sharks.",
  "Sharks were swimming before the first forests grew.",
  ["https://doi.org/10.1038/nature02001", "https://www.cam.ac.uk/stories/earths-earliest-forest-somerset"])

q("f-002", "life", "eye_blind_spot", 3,
  "Each of your eyes has a 'blind spot' where it sees nothing at all. Why?",
  ["It's a tiny scar most people get as babies",
   "It's where the nerve to the brain leaves the eye, so there are no light-sensing cells there",
   "Your nose blocks that part of the view",
   "It's the spot where the eye makes tears"], 1,
  {0: "Everyone has a blind spot in each eye from birth. It's built into how the eye is made, not an injury.",
   2: "The nose does hide part of what each eye could see, but the blind spot is a different thing: a hole inside each eye's own picture, off to the side.",
   3: "Tears are made by glands above and to the outer side of each eye, not inside the eyeball."},
  "Light-sensing cells (rods and cones) cover the back of the eye, except at one spot, the optic disc, where the optic nerve leaves the eye for the brain. That spot can't detect light. You never notice because your other eye covers it and your brain fills in the gap.",
  "Your eye has a hole in its picture, and your brain quietly paints over it.",
  ["https://isle.hanover.edu/Ch03Eye/Ch03BlindSpot.html", "https://en.wikipedia.org/wiki/Blind_spot_(vision)",
   "https://www.yorku.ca/eye/retdist.htm", "https://www.webvision.pitt.edu/book/part-i-foundations/simple-anatomy-of-the-retina/",
   "https://en.wikipedia.org/wiki/Photoreceptor_cell"])

q("f-003", "physical", "exponential_paper_folding", 4,
  "A sheet of paper is about 0.1 mm thick. Suppose you could fold it in half as many times as you like. What is the fewest number of folds that would make it thick enough to reach the Moon, about 384,000 km away?",
  ["42", "420", "42,000", "About 4 trillion"], 0,
  {1: "Underestimating doubling. After 420 folds the stack would be far, far bigger than the whole observable universe.",
   2: "Same mistake, even bigger: doubling grows so fast that 42 folds is already enough.",
   3: "Thinking each fold ADDS one sheet's thickness. That's how stacking works; folding DOUBLES the thickness every time."},
  "Each fold doubles the thickness: 0.1 mm × 2 × 2 × … After 41 folds it's about 220,000 km; after 42 folds about 440,000 km, past the Moon. (The record for folding one real sheet of paper in half is 12 times, so this is a thought experiment.)",
  "Doubling grows shockingly fast: 42 doublings turn a sheet of paper into a tower to the Moon.",
  ["https://www.guinnessworldrecords.com/world-records/494571-most-times-to-fold-a-piece-of-paper",
   "https://science.nasa.gov/moon/facts/", "https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html",
   "https://www.bachelorprint.com/printing-guide/printer-paper/paper-weight/paper-thickness/"], ["thought experiment: the real record is 12 folds", "average Earth–Moon distance"])

q("f-004", "life", "spine_height_daily", 3,
  "A grown-up measures their height right after waking up and again just before bed. What will they usually find?",
  ["Exactly the same height", "About 2 cm taller in the morning",
   "About 2 cm taller at night", "About 10 cm taller in the morning"], 1,
  {0: "Bones don't change in a day, but the soft discs between the bones of the spine do.",
   2: "The other way round: standing and sitting all day squeezes the spine a little shorter.",
   3: "The change is real but small: about 2 cm, not 10 cm."},
  "Between the bones of the spine are squishy discs. During the day, body weight squeezes them and a little water seeps out, so you shrink slightly, most of it in the first hour after getting up. Lying down to sleep, the discs soak water back up. A grown-up is about 2 cm taller in the morning, about 1% of their height (kids change less, about half a centimeter over a school day). In space, with no gravity pressing down, astronauts get up to about 3% taller, and shrink back on Earth.",
  "Your spine is like a stack of sponges: squeezed shorter by day, back to full height by morning.",
  ["https://doi.org/10.1097/00007632-198503000-00011", "https://doi.org/10.1111/j.1442-200x.2005.02144.x", "https://doi.org/10.1097/00007632-199404150-00012",
   "https://www.space.com/19116-astronauts-taller-space-spines.html", "https://doi.org/10.1097/brs.0000000000001873"])

q("f-005", "life", "goldfish_memory_myth", 3,
  "People say a goldfish only remembers things for 3 seconds. In experiments, how long have goldfish remembered something they learned?",
  ["About 3 seconds", "About 1 minute", "For a month or more", "They can't learn anything"], 2,
  {0: "That's the myth. Scientists have trained goldfish and tested them much later.",
   1: "Still far too short: trained goldfish still remembered their lesson a month later.",
   3: "Goldfish can learn tricks, like swimming over a barrier when a light comes on, or pressing a lever for food at the right time of day."},
  "In a lab experiment (Agranoff and colleagues, 1966), goldfish learned to swim over a little barrier whenever a light came on, to avoid an electric shock. After a break of an hour, a day, a week or even a month, they still remembered how. In another study (Gee and colleagues, 1994), goldfish learned to press a lever for food, and to expect it during a one-hour window at the same time each day.",
  "Don't trust a 'fact' just because everyone repeats it: test it, like scientists did with goldfish.",
  ["https://web.archive.org/web/2/https://deepblue.lib.umich.edu/bitstream/2027.42/33473/1/0000878.pdf", "https://researchportal.plymouth.ac.uk/en/publications/temporal-discrimination-learning-of-operant-feeding-in-goldfish-c/"])

q("f-006", "life", "octopus_three_hearts", 3,
  "How many hearts does an octopus have?",
  ["1", "2", "3", "8"], 2,
  {0: "Like us, you'd think one is enough. But an octopus has extra hearts just for its gills.",
   1: "Close: two of its hearts pump blood through the two gills, but there's one more.",
   3: "Eight arms, but not eight hearts: one heart per arm is a guess from the arms, not how octopuses are built."},
  "An octopus has three hearts. Two small ones each pump blood through one of the two gills, where the blood picks up oxygen. The third heart pumps that blood to the rest of the body. Its blood carries oxygen with a copper-based protein (hemocyanin). When an octopus jet-swims, its heartbeat stops for a moment.",
  "Two hearts for the gills, one for the body: three hearts in all.",
  ["https://www.livescience.com/how-many-hearts-does-an-octopus-have", "https://doi.org/10.1242/jeb.131.1.175"])

q("f-007", "physical", "lightning_hotter_than_sun", 3,
  "Which one is the hottest?",
  ["Lava from a volcano", "The surface of the Sun", "A lightning bolt"], 2,
  {0: "Lava is hot (Hawaii's Kilauea erupts at about 2,140 °F, 1,170 °C), but it's the coolest of the three.",
   1: "The Sun's surface is about 10,000 °F (5,500 °C). A lightning bolt heats the air around it to about 5 times that."},
  "As lightning passes through air, it can heat the air to about 50,000 °F (about 28,000 °C): about 5 times hotter than the surface of the Sun, which is about 10,000 °F (5,500 °C). Lava from Hawaii's Kilauea erupts at about 2,140 °F (1,170 °C). The sound of thunder travels about a mile every 5 seconds.",
  "For a split second, a lightning bolt is about 5 times hotter than the surface of the Sun.",
  ["https://www.weather.gov/safety/lightning-science-overview", "https://science.nasa.gov/sun/facts/",
   "https://www.usgs.gov/faqs/how-hot-hawaiian-volcano"], ["the Sun's surface = the photosphere; its core is much hotter"])

q("f-008", "life", "banana_is_a_berry", 3,
  "Botanists (plant scientists) have their own rule for what counts as a berry. Which one of these do they call a berry?",
  ["Strawberry", "Raspberry", "Banana", "Blackberry"], 2,
  {0: "The juicy red part of a strawberry grows from the base of the flower, not its ovary, and the 'seeds' on the outside are each a tiny fruit. Not a berry, to a botanist.",
   1: "A raspberry is an aggregate fruit: a cluster of many tiny fruits, not one berry.",
   3: "Like the raspberry, a blackberry is an aggregate fruit, not a true berry."},
  "To a botanist, a berry is a fleshy fruit whose seeds and pulp develop from the ovary of a flower. A banana fits: its soft flesh grows from the flower's ovary (even seedless supermarket bananas count, like seedless grapes). A strawberry's red part grows from the receptacle (the base of the flower), and each 'seed' on the outside is really a tiny dry fruit with one seed inside. Raspberries and blackberries are aggregate fruits. Pumpkins and oranges are berries too.",
  "A berry's seeds and pulp come from the flower's ovary, so bananas are berries and strawberries aren't.",
  ["https://www.lsop.colostate.edu/?p=4277", "https://www.mcgill.ca/oss/node/6843"], ["the botanical definition, not the everyday word"])

q("f-009", "earth", "sunlight_travel_time", 3,
  "Light is the fastest thing in the universe. How long does light from the Sun take to reach Earth?",
  ["It arrives instantly", "About 8 seconds", "About 8 minutes", "About 8 hours"], 2,
  {0: "Light is very fast, but not instant: it still needs time to cross the 150 million km to Earth.",
   1: "8 seconds would get light only about 2.4 million km, a tiny part of the way.",
   3: "Far too long: in 8 hours light could go about 58 times the distance from the Sun to Earth."},
  "The Sun is about 150 million km (93 million miles) away. Even so fast, light takes about 8 minutes and 20 seconds to reach us: you always see the Sun as it was about 8 minutes ago. Moonlight is only about 1.3 seconds old when it reaches your eyes.",
  "Even light takes time: sunlight is about 8 minutes old when it reaches you.",
  ["https://spaceplace.nasa.gov/all-about-the-sun", "https://science.nasa.gov/mission/webb/science-overview/science-explainers/how-does-webb-see-back-in-time"],
  ["average Sun-Earth distance"])

q("f-010", "earth", "venus_day_longer_than_year", 3,
  "Venus spins very slowly. How long does it take Venus to turn around once on its axis?",
  ["Less than one Earth day", "About one Earth week", "About one Earth month", "Longer than a whole Venus year"], 3,
  {0: "Earth spins once in about a day, so it feels like every planet should. Venus spins far more slowly.",
   1: "Much too short: one spin takes Venus about 243 Earth days.",
   2: "Still much too short: one spin takes about 243 Earth days, about 8 Earth months."},
  "Venus takes about 243 Earth days to spin around once, but only about 225 Earth days to go around the Sun. So one spin of Venus (its 'day') is longer than its year. Venus also spins backwards compared to Earth, so on Venus the Sun would rise in the west and set in the east. (Because of the backwards spin, sunrise to the next sunrise takes about 117 Earth days.)",
  "On Venus, one spin takes longer than one trip around the Sun.",
  ["https://science.nasa.gov/venus/facts/", "https://nssdc.gsfc.nasa.gov/planetary/factsheet/venusfact.html"],
  ["one spin = rotation period (about 243 days); sunrise to sunrise is about 117 days, so never call the spin 'a day'"])

q("f-011", "earth", "tallest_mountain_base_to_peak", 3,
  "Measured from its base to its peak, which mountain is the tallest on Earth?",
  ["Mount Everest", "K2", "Mauna Kea", "Kilimanjaro"], 2,
  {0: "Everest's peak is the highest point above sea level (8,848 m), but even measured all the way from sea level it's shorter than Mauna Kea measured from its base.",
   1: "K2 is famous and very high, but NOAA names Mauna Kea as the tallest mountain from base to peak.",
   3: "Kilimanjaro is a famous giant, but NOAA names Mauna Kea as the tallest mountain from base to peak."},
  "Everest's summit, 8,848 m (29,029 ft) above sea level, is the highest point above sea level. But Mauna Kea, a volcano in Hawaii, starts deep under the Pacific Ocean: from base to peak it rises more than 10,210 m (33,500 ft), even though only 4,207 m of it is above sea level. Even counted from sea level, Everest is shorter than that. (The peak of Chimborazo in Ecuador is more than 2,000 m farther from Earth's center than Everest's peak.)",
  "Most of the tallest mountain on Earth is hidden under the sea.",
  ["https://oceanservice.noaa.gov/facts/highestpoint.html", "https://www.usgs.gov/volcanoes/mauna-kea"],
  ["'tallest' = base to peak; 'highest' = above sea level"])

q("f-012", "physical", "sound_speed_media", 3,
  "Sound can travel through air, through water and through steel. In which one does it travel FASTEST?",
  ["Air", "Water", "Steel"], 2,
  {0: "Air feels light and empty, so it seems like sound should zip through it, but air is the slowest of the three: about 343 m/s at 20 °C.",
   1: "Water is about 4 times faster than air (about 1,480 m/s), but steel is faster still."},
  "Sound is a vibration passed from particle to particle. In air at 20 °C it goes about 343 m/s, in fresh water about 1,480 m/s, and in steel about 5,960 m/s: about 17 times faster than in air. How fast it goes depends on how stiff the material is and how dense it is, and stiff solids like steel pass the push along fastest. Sound is also a little faster in warm air than in cold air (331 m/s at 0 °C).",
  "Sound travels fastest through stiff solids: about 17 times faster in steel than in air.",
  ["https://openstax.org/books/university-physics-volume-1/pages/17-2-speed-of-sound",
   "https://hyperphysics.gsu.edu/hbase/Sound/souspe2.html"],
  ["air at 20 °C, fresh water at 20 °C, longitudinal waves in steel (table values)"])

q("f-013", "life", "baby_bones_fuse", 3,
  "Who has more bones: a newborn baby or a typical grown-up?",
  ["The newborn baby", "The grown-up", "Exactly the same number"], 0,
  {1: "Grown-ups are bigger, but bigger bones aren't more bones: many of a baby's bones fuse together as it grows.",
   2: "Bones grow, but they also join: most grown-ups end up with 206, fewer than a newborn."},
  "A newborn has about 275 to 300 bones; most grown-ups have 206. Many baby bones start as soft, rubbery cartilage, and as a child grows, many of them fuse together and harden. The skull is a good example: a baby's skull bones have soft spots (fontanelles) between them, which close in the first year or two. Some bones keep fusing until puberty, and the collarbone isn't fully formed until the early to mid twenties.",
  "You had more bones the day you were born than you'll ever have again: many of them fuse as you grow.",
  ["https://health.clevelandclinic.org/how-many-bones-does-a-baby-have", "https://healthline.com/health/how-many-bones-does-a-baby-have",
   "https://www.popsci.com/story/health/bones-human-skeleton/"],
  ["counts vary from person to person; 'most adults' have 206"])

q("f-014", "life", "wombat_cube_poop", 3,
  "One animal is famous for its cube-shaped poop. Which one?",
  ["Koala", "Kangaroo", "Wombat", "Platypus"], 2,
  {0: "Koalas are Australian like wombats, but only wombats' poop comes out shaped like cubes.",
   1: "Another Australian guess, but only wombats' poop comes out shaped like cubes.",
   3: "The platypus is another Australian animal, but only wombats' poop comes out shaped like cubes."},
  "Wombats, Australian burrowing marsupials, leave cube-shaped poop. The cubes form inside the last part of the intestine, not at the end: scientists found its wall has stiff and stretchy regions, and as the intestine squeezes, the stiff parts move faster and press corners into the poop. Scientists think cubes stack better and don't roll away, handy because wombats leave their droppings on rocks and logs to mark their territory. The team that studied it won the 2019 Ig Nobel Prize in Physics.",
  "Wombat cubes are shaped inside the gut by a wall with stiff and stretchy stripes.",
  ["https://www.snexplores.org/article/how-wombats-make-their-unique-cube-shaped-poop", "https://doi.org/10.1039/d0sm01230k",
   "https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=wombat%20feces%20stiffness&format=json&resultType=core",
   "https://en.wikipedia.org/wiki/Wombat", "https://improbable.com/ig/winners/", "https://australian.museum/learn/animals/mammals/common-wombat/"],
  ["why the cube shape helps is a suggestion, not proven"])

q("f-015", "earth", "venus_hottest_planet", 3,
  "Which planet has the hottest surface?",
  ["Mercury", "Venus", "Earth", "Mars"], 1,
  {0: "Mercury is closest to the Sun, so it seems like it must be hottest. Its days reach about 430 °C, but Venus is hotter, and Mercury's nights drop to about −180 °C.",
   2: "Earth is comfortable because its air holds just enough heat; Venus's thick air holds far more.",
   3: "Mars is farther from the Sun than Earth and much colder."},
  "Venus has the hottest surface of any planet in our solar system: about 467 °C (872 °F), hot enough to melt lead (lead melts at about 327 °C). Mercury is closer to the Sun (about 58 million km, versus about 108 million km for Venus), and its days reach about 430 °C (800 °F), but Venus's thick atmosphere, mostly carbon dioxide, traps heat in a runaway greenhouse effect. Mercury has almost no atmosphere to hold heat, so its nights drop to about −180 °C (−290 °F).",
  "Distance from the Sun isn't everything: Venus's thick blanket of air makes it the hottest planet.",
  ["https://science.nasa.gov/venus/facts/", "https://science.nasa.gov/mercury/facts/", "https://science.nasa.gov/venus/",
   "https://nssdc.gsfc.nasa.gov/planetary/factsheet/venusfact.html", "https://en.wikipedia.org/wiki/Lead"],
  ["NASA's surface figure 467 °C (NSSDC average 464 °C); Mercury's daytime high 430 °C"])

q("f-016", "physical", "hammer_feather_moon", 3,
  "On the Moon, an astronaut drops a heavy hammer and a light feather from the same height at the same moment. Which one hits the ground first?",
  ["The hammer", "The feather", "They land at the same time"], 2,
  {0: "On Earth the hammer wins, but only because air slows the feather down. The Moon has no air to push back.",
   1: "A feather can drift on air, but the Moon has no air for it to drift on."},
  "On Apollo 15 in 1971, astronaut David Scott held a 1.32 kg geological hammer and a falcon feather and dropped them together on live TV. They fell at the same rate and hit the ground at the same time. On Earth, air resistance slows the feather; on the Moon there is essentially no air, so only gravity acts, and gravity speeds up every object the same way, as Galileo had concluded hundreds of years before. Both fell slowly, too: the Moon's surface gravity is about 1/6 of Earth's.",
  "Without air, a hammer and a feather fall together.",
  ["https://nssdc.gsfc.nasa.gov/planetary/lunar/apollo_15_feather_drop.html", "https://science.nasa.gov/resource/the-apollo-15-hammer-feather-drop/",
   "https://en.wikipedia.org/wiki/Apollo_15", "https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html"],
  ["dropped from the same height at the same moment; the Moon has essentially no air"])

q("f-017", "life", "tardigrades_survive_space", 3,
  "In 2007, scientists put one kind of tiny animal outside a spacecraft, in the open vacuum of space, for 10 days, and some came back alive. Which animal?",
  ["Ants", "Tardigrades (water bears)", "Spiders", "Fleas"], 1,
  {0: "Ants are tough, but they weren't the animals in this experiment.",
   2: "Spiders weren't the animals in this experiment; the survivors were tardigrades.",
   3: "Fleas weren't the animals in this experiment; the survivors were tardigrades."},
  "Tardigrades, also called water bears, are eight-legged animals usually about 0.5 mm long. When their home dries out, they pull in their legs and dry into a 'tun', where their metabolism slows to almost nothing, too little to measure. On the 2007 FOTON-M3 mission, dried tardigrades spent 10 days outside the spacecraft and were given water back on Earth. Space vacuum alone had no significant effect on them. Full solar ultraviolet light was much more deadly, but even then a few (3 of the species Milnesium tardigradum) revived (Jönsson and colleagues, 2008).",
  "Dried out into a 'tun', tardigrades shrugged off the vacuum of space.",
  ["https://en.wikipedia.org/wiki/Tardigrade", "https://doi.org/10.1016/j.cub.2008.06.048",
   "https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=DOI:10.1016/j.cub.2008.06.048&format=json&resultType=core"],
  ["the experiment's animals were tardigrades; the wrong choices are simply not the animals tested"])

q("f-018", "life", "birds_dont_feel_chili", 3,
  "Which one of these animals can eat chili peppers without feeling the burn?",
  ["Mouse", "Dog", "Bird", "Monkey"], 2,
  {0: "A mouse's heat sensor (TRPV1) is very sensitive to capsaicin, the hot chemical in chilies.",
   1: "A dog is a mammal, so it feels the burn of capsaicin just like we do.",
   3: "Monkeys are mammals like us, with a capsaicin-sensitive heat sensor like ours."},
  "The burn of a chili comes from capsaicin, which switches on a heat and pain sensor called TRPV1. In most mammals, TRPV1 is very sensitive to capsaicin, but in birds it does not respond to it. Wild chili seeds are spread mainly by birds: seeds a bird eats pass through its gut and can still sprout, while rodents chew and digest them. A leading explanation (Tewksbury and Nabhan, 2001): capsaicin keeps away the seed-wreckers without deterring the seed spreaders. People even add dried chili to birdseed to keep rodents away.",
  "Chili heat is a message for mammals only: birds can't feel it, and they spread the seeds.",
  ["https://en.wikipedia.org/wiki/Capsaicin", "https://doi.org/10.1038/35086653",
   "https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=DOI:10.1038/35086653&format=json&resultType=core"],
  ["'feeling the burn' = capsaicin activating the TRPV1 sensor"])

q("f-019", "earth", "earths_inside_the_sun", 3,
  "The Sun is about 100 times wider than Earth. About how many Earths could fit inside it?",
  ["About 100", "About 1,000", "About 100,000", "About 1.3 million"], 3,
  {0: "That's how many times WIDER the Sun is. But it's also 100 times taller and 100 times deeper, so the count multiplies three times.",
   1: "Still far too few: 100 × 100 × 100 is already a million, and the Sun is a bit more than 100 times wider.",
   2: "Closer, but 100 × 100 × 100 is a million, not 100,000."},
  "The Sun is about 109 times wider than Earth (NASA: about 100 times wider). Width, height and depth all grow by that much, so the Sun's volume is about 109 × 109 × 109 ≈ 1.3 million times Earth's: NASA says it would take 1.3 million Earths to fill it. That's by volume, as if the Earths were squished to fill every gap; as round balls with gaps between them, about a million would fit. The Sun also has about 333,000 times Earth's mass.",
  "Grow every direction 100 times and the volume grows 100 × 100 × 100 = a million times.",
  ["https://science.nasa.gov/sun/facts/", "https://spaceplace.nasa.gov/all-about-the-sun", "https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html"],
  ["volume (the Earths melted together to fill it, no gaps)"])

q("f-020", "earth", "saturn_would_float", 3,
  "If you had a bathtub big enough, which planet would float in the water?",
  ["Earth", "Mars", "Jupiter", "Saturn"], 3,
  {0: "Earth is rock and metal: on average about 5.5 times as dense as water, so it would sink.",
   1: "Mars is rocky too, almost 4 times as dense as water. It would sink.",
   2: "Jupiter is a gas giant like Saturn, but its average density is about 1.3 times water's, so it would sink."},
  "Something floats if, on average, it is less dense than water (1,000 kg per cubic meter). Saturn's average density is only about 687 kg per cubic meter, so NASA says it is the only planet less dense than water and 'could float in a bathtub if such a colossal thing existed.' Earth (about 5,514), Mars (about 3,934) and even Jupiter (about 1,326) are, on average, denser than water. Saturn is huge, about 95 times Earth's mass, but it is mostly hydrogen and helium spread over a giant volume, so it is light for its size.",
  "Floating isn't about how heavy something is, but how heavy it is for its size.",
  ["https://science.nasa.gov/saturn/facts/", "https://nssdc.gsfc.nasa.gov/planetary/factsheet/saturnfact.html",
   "https://nssdc.gsfc.nasa.gov/planetary/factsheet/"],
  ["thought experiment: no bathtub that big exists; 'float' = average density below water's"])

q("f-021", "earth", "cloud_weight", 3,
  "Picture a puffy white cloud about 1 km wide, 1 km long and 1 km tall. About how much does the water in it weigh?",
  ["About 1 kg (2 pounds)", "About 100 kg (220 pounds)", "About 5,000 kg (11,000 pounds)", "About 500,000 kg (1.1 million pounds)"], 3,
  {0: "Clouds look weightless, but they are made of countless water droplets, and a cubic kilometer is a LOT of space.",
   1: "Still far too light: every cubic meter of the cloud holds about half a gram of water, and there are a billion cubic meters.",
   2: "Still a hundred times too light: a billion cubic meters times half a gram is 500 million grams."},
  "USGS works it out with one estimate of a cumulus cloud's density: about 0.5 gram of water droplets per cubic meter. A cloud 1 km on each side is 1 billion cubic meters, so 1,000,000,000 × 0.5 = 500,000,000 grams: about 500,000 kg, or 1.1 million pounds (about 500 metric tons). So why doesn't it fall? Cloud droplets are tiny, a few micrometers (thousandths of a millimeter) across, and they stay aloft as long as the rising air inside the cloud moves up at least as fast as they fall (Wikipedia, Cloud physics).",
  "A cloud can hold over a million pounds of water, in droplets so tiny that rising air holds them up.",
  ["https://www.usgs.gov/special-topics/water-science-school/science/how-much-does-a-cloud-weigh", "https://en.wikipedia.org/wiki/Cloud_physics"],
  ["one estimate of cumulus density (0.5 g of droplets per cubic meter, from USGS); real clouds vary", "weight of the water droplets only"])

q("f-022", "physical", "neutron_star_sugar_cube", 3,
  "A neutron star is what's left after some giant stars explode. On Earth, about how much would one sugar cube of neutron star weigh?",
  ["About 1 kilogram", "About 1 ton", "About 1 million tons", "About 1 billion tons"], 3,
  {0: "Far too light: a neutron star is far, far denser than anything on Earth.",
   1: "A ton is already heavy for a sugar cube, but a neutron star packs a whole star's worth of matter into a city-sized ball.",
   2: "Big, but still a thousand times too small."},
  "When a giant star runs out of fuel, its core can collapse into a neutron star: NASA describes about half a million times Earth's mass crushed into a ball about 20 km (12 miles) across, about the size of a city. Matter that packed is unbelievably dense: NASA says one sugar cube of neutron star material would weigh about 1 trillion kilograms, or 1 billion tons, on Earth.",
  "Squeeze a star into a city and a sugar cube of it weighs a billion tons.",
  ["https://imagine.gsfc.nasa.gov/science/objects/neutron_stars1.html"],
  ["'weigh on Earth' = the weight that mass would have at Earth's surface (thought experiment)"])

q("f-023", "earth", "everest_sea_fossils", 3,
  "What have geologists found in the rock at the very top of Mount Everest?",
  ["Volcanic lava rock", "Bits of fossil sea creatures", "Dinosaur bones", "Iron from a meteorite"], 1,
  {0: "Everest isn't a volcano. Its top is limestone, a rock that forms in the sea.",
   2: "The summit rock is far older than the dinosaurs: it formed more than 440 million years ago, and the first dinosaurs lived about 230 million years ago.",
   3: "No meteorite: the summit is layered limestone that formed from sea life."},
  "The top of Everest is the Qomolangma Formation: Ordovician limestone (more than 440 million years old). Under the microscope, some samples from near the summit are made of tiny broken remains of sea animals: trilobites, crinoids (sea lilies) and ostracods. These rocks formed in the sea, then were pushed up, faulted and squeezed when India collided with Asia. The 'highest rocks on the planet' are fossil-bearing marine limestone, one of the IUGS's 100 geological heritage sites (2022).",
  "The roof of the world was once the bottom of the sea.",
  ["https://en.wikipedia.org/wiki/Mount_Everest", "https://en.wikipedia.org/wiki/Ordovician"],
  ["the fossils are tiny fragments seen under a microscope, not whole skeletons", "Ordovician = about 487 to 443 million years ago"])

q("f-024", "physical", "diamond_graphite_carbon", 3,
  "A diamond and the graphite in a pencil (its 'lead') are made of the same element. Which one?",
  ["Lead", "Carbon", "Silicon", "Iron"], 1,
  {0: "The trap! Pencil 'lead' has never contained the element lead; the name stuck from long ago.",
   2: "Silicon is in sand and glass, which can look like diamond, but diamond is carbon.",
   3: "Neither one is made of iron."},
  "Diamond is made of carbon atoms. Graphite, the gray core of a pencil (mixed with clay), is carbon too. The difference is how the carbon atoms are arranged: in diamond each atom is locked to its neighbors in a 3D crystal, which makes it the hardest natural material (10 on the Mohs scale); graphite's atoms sit in flat sheets that slide apart, so it is one of the softest (1 to 2) and leaves a mark on paper. Most diamonds formed 150 to 250 km deep in Earth's mantle. And the pencil's black core is still called 'lead' even though it never contained the element lead.",
  "Same atoms, different arrangement: the hardest and one of the softest minerals are both carbon.",
  ["https://en.wikipedia.org/wiki/Diamond", "https://en.wikipedia.org/wiki/Graphite", "https://en.wikipedia.org/wiki/Pencil"],
  ["pencil cores are graphite mixed with clay; the element shared is carbon"])

q("f-025", "life", "bamboo_growth_per_day", 3,
  "The fastest-growing kinds of bamboo can grow how much in a single day?",
  ["About 1 cm", "About 10 cm", "About 90 cm", "About 10 m"], 2,
  {0: "Most garden plants grow that slowly, but the fastest bamboo is about 90 times quicker.",
   1: "Many common bamboos grow a few centimeters a day, but the record holders do far more.",
   3: "Too far: 10 m a day would be a 3-story building by bedtime."},
  "Guinness World Records says the fastest-growing plants are certain bamboos, found to grow up to 91 cm (35 in) per day, about 4 cm every hour. Wikipedia also cites a Japanese giant timber bamboo observed growing up to 120 cm in 24 hours. More typical bamboos grow a few centimeters a day in their growing season. And bamboo is a grass: bamboos make up a subfamily of the grass family, Poaceae.",
  "Bamboo, a giant grass, can grow almost a meter in a day.",
  ["https://www.guinnessworldrecords.com/world-records/fastest-growing-plant", "https://en.wikipedia.org/wiki/Bamboo"],
  ["the record rate of certain species, not a typical day for every bamboo"])

q("f-026", "life", "butterflies_taste_with_feet", 3,
  "A mother butterfly needs the right kind of plant to lay her eggs on. How does she taste a leaf to check?",
  ["With her antennae", "With her feet", "With her wings", "With her eyes"], 1,
  {0: "Close, but antennae are mostly for smelling the air (and sensing wind), not tasting a leaf.",
   2: "Wings are for flying and for showing colors, not for tasting.",
   3: "Butterflies see colors well, but eyes can't tell what's in a leaf."},
  "Butterflies have taste receptors on their feet (and mouthparts). A female drums on a leaf with her front legs, and taste sensors on those legs detect the plant's chemicals: she lays eggs only when she tastes the right host plant (Ozaki and colleagues, 2011, in swallowtail butterflies). Many caterpillars can eat only a few kinds of plants, so tasting with her feet keeps them fed. Her antennae, meanwhile, mostly smell scents in the air.",
  "Butterflies taste with their feet: one step on a leaf tells a mother if it's food for her babies.",
  ["https://en.wikipedia.org/wiki/Butterfly", "https://doi.org/10.1038/ncomms1548",
   "https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=butterfly%20tarsal%20taste%20oviposition%20drumming&format=json&resultType=core"],
  ["taste sensors are on the feet AND the mouthparts; the leaf check before egg-laying is done with the front feet"])

q("f-027", "earth", "inner_core_sun_hot", 3,
  "Earth's inner core is about as hot as which of these?",
  ["Boiling water", "Lava from a volcano", "The surface of the Sun", "A lightning bolt"], 2,
  {0: "Far hotter than that: thousands of degrees, not 100 °C.",
   1: "Lava is about 1,200 °C, but the inner core is several times hotter.",
   3: "Lightning (about 28,000 °C) is hotter still, about 5 times the Sun's surface."},
  "Scientists estimate the inner core at about 5,700 K, roughly 5,400 °C, 'comparable to that of the Sun's surface' (NASA: the Sun's surface is about 5,500 °C, 10,000 °F). Lava from Kilauea is about 1,170 °C and lightning about 28,000 °C. Yet the inner core, a ball of iron–nickel about 1,221 km in radius, is solid: the enormous pressure there raises iron's melting temperature so much that it stays solid.",
  "Deep under your feet is a ball of iron as hot as the Sun's surface, kept solid by crushing pressure.",
  ["https://en.wikipedia.org/wiki/Earth%27s_inner_core", "https://science.nasa.gov/sun/facts/",
   "https://www.weather.gov/safety/lightning-science-overview", "https://www.usgs.gov/faqs/how-hot-hawaiian-volcano"],
  ["the core temperature is an estimate (about 5,100 to 5,400 °C; some work suggests up to about 6,000 °C); 'about as hot' = same ballpark, not equal"])

q("f-028", "earth", "drive_to_the_sun", 3,
  "If you could drive a car to the Sun at a steady 60 miles per hour (about 100 km/h), never stopping, about how long would the trip take?",
  ["About 2 weeks", "About 2 years", "About 20 years", "About 180 years"], 3,
  {0: "Two weeks of driving is about 20,000 miles. The Sun is about 93 million miles away.",
   1: "Two years nonstop covers about a million miles, only about 1% of the way.",
   2: "Twenty years gets you about 10 million miles: barely a ninth of the way."},
  "The Sun is about 93 million miles (150 million km) from Earth (NASA). At 60 miles per hour: 93,000,000 ÷ 60 = 1,550,000 hours, and a year has about 8,766 hours, so about 177 years, nonstop. (At 100 km/h it's about 171 years.) Driving to the Moon, about 238,855 miles away, would take about 166 days at 60 mph: less than 6 months.",
  "Space is huge: a nonstop highway trip to the Sun would last longer than two lifetimes.",
  ["https://science.nasa.gov/sun/facts/", "https://science.nasa.gov/moon/facts/"],
  ["average Earth–Sun distance; thought experiment (no road, no stops)"])

q("f-029", "life", "ocean_makes_half_the_oxygen", 3,
  "About half of the oxygen made on Earth comes from one place. Where?",
  ["Rainforests", "The ocean", "Farm fields", "Grasslands"], 1,
  {0: "Rainforests make lots of oxygen, but scientists estimate about half of all oxygen production happens in the ocean.",
   2: "Crops make oxygen while they grow, but nowhere near half of Earth's.",
   3: "Grasslands make some oxygen too, but not half of it."},
  "NOAA: scientists estimate that roughly half of the oxygen production on Earth comes from the ocean, most of it from ocean plankton: tiny drifting algae and bacteria that use sunlight to make food and give off oxygen. One of them, Prochlorococcus, is the smallest photosynthetic organism on Earth (NOAA); a single milliliter of surface seawater can hold 100,000 cells or more.",
  "About half of Earth's oxygen is made by tiny life in the sea.",
  ["https://oceanservice.noaa.gov/facts/ocean-oxygen.html", "https://en.wikipedia.org/wiki/Prochlorococcus"],
  ["'made' = oxygen production; the ocean's life also uses much of what it makes"])

out = {"title":"Fun science facts (guess first)", "format": 1, "seed_key": "science_fun_facts", "questions": Q}
Path(__file__).with_name("science_fun_facts.json").write_text(json.dumps(out, indent=2, sort_keys=True, ensure_ascii=False) + "\n")
print(len(Q), "questions")
