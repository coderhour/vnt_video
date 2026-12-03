#!/usr/bin/env python3
"""Recomputes the numbers in science_fun_facts.json (the dated facts are checked by sources, not code)."""
import json
from pathlib import Path

B = {q["id"]: q for q in json.loads(Path(__file__).with_name("science_fun_facts.json").read_text())["questions"]}
# f-003: smallest n with 0.1 mm * 2^n >= 384,000 km
moon_mm, t = 384_000 * 1e6, 0.1
n = next(n for n in range(100) if t * 2 ** n >= moon_mm)
assert n == 42 and B["f-003"]["choices"][B["f-003"]["correct_index"]] == "42"
assert round(t * 2 ** 41 / 1e6, -4) == 220_000 and round(t * 2 ** 42 / 1e6, -4) == 440_000
assert 3.5e12 < moon_mm / t < 4.5e12  # "about 4 trillion" if each fold only added a sheet
assert t * 2 ** 420 / 1e6 > 8.8e23  # km; observable universe ~ 8.8e23 km across
# f-001 ordering (millions of years ago, conservative ends of each range)
sharks, trees, dinos, flowers = 409, 390, 233, 130  # whole shark fossil, Somerset forest, first dinosaurs, flower fossils
assert sharks > trees > dinos > flowers
assert sharks - trees >= 19  # 'about 20 million years' is the safe gap
# f-004: Tyrrell 1985 mean loss 19.3 mm = 1.1% of stature ("about 2 cm", "about 1%")
assert round(19.3 / 10) == 2 and abs(19.3 / 0.011 - 1755) < 10  # implies ~1.75 m adults
# f-007: NWS 50,000 F, "about 5 times" the Sun's 10,000 F surface; about 28,000 C; Kilauea 1,170 C = 2,140 F
assert 50_000 / 10_000 == 5 and round((50_000 - 32) * 5 / 9, -3) == 28_000 and round(1170 * 9 / 5 + 32, -1) == 2140
assert 2140 < 10_000 < 50_000 and B["f-007"]["choices"][B["f-007"]["correct_index"]] == "A lightning bolt"
# f-009: 1 AU / c ~ 8 min 20 s; Moon ~1.3 s; wrong-choice notes
c, au, moon = 299_792.458, 149.6e6, 384_400  # km/s, km, km
assert round(au / c) == 499 and divmod(round(au / c), 60) == (8, 19)  # NASA rounds to "about 8 min 20 s"
assert round(moon / c, 1) == 1.3 and round(8 * c / 1e6, 1) == 2.4 and round(8 * 3600 * c / au) == 58
# f-006: three hearts = two gill hearts + one body heart
assert 2 + 1 == 3 and B["f-006"]["choices"][B["f-006"]["correct_index"]] == "3"
print("all checks pass")
