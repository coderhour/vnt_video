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
print("all checks pass")
