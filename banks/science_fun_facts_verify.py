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
# f-010: Venus spin 243 d (NSSDC 5832.6 h) > Venus year 225 d (224.701); solar day 2802 h ~ 117 d; month/week << 243
assert round(5832.6 / 24) == 243 and round(224.701) == 225 and 243 > 225 and round(2802.0 / 24) == 117
assert 30 < 243 and round(243 / 30.4) == 8  # "about 8 Earth months"
# f-011: Mauna Kea base-to-peak > 10,210 m > Everest 8,848 m above sea level; feet conversions as NOAA/USGS print them
assert 10_210 > 8_848 and round(8_848 / 0.3048, -1) == 29_030 and round(10_210 / 0.3048, -2) == 33_500 and round(4_207 / 0.3048) == 13_802
assert 10_210 - 4_207 == 6_003  # m of Mauna Kea below sea level (at least)
# f-012: air 343 (20 C), fresh water 1480, steel 5960 m/s (OpenStax Table 17.1)
air, water, steel = 343, 1480, 5960
assert air < water < steel and round(water / air) == 4 and round(steel / air) == 17
assert round(331 * (1 + 20 / 273) ** 0.5) == 343
# f-013: 275-300 at birth vs 206 adults
assert 206 < 275 <= 300
# f-014: no numbers (the cube count/size is Wikipedia-only and not used)
# f-015: Venus 467 C > Mercury day 430 C; lead melts 327.46 C; distances 108 vs 58 million km
assert 467 > 430 > 327.46 and round(467 * 9 / 5 + 32) == 873 and round(430 * 9 / 5 + 32) == 806  # NASA prints 872 F / 800 F
assert round(-180 * 9 / 5 + 32) == -292 and 58 < 108 and B["f-015"]["choices"][B["f-015"]["correct_index"]] == "Venus"
# f-016: Moon surface gravity 1.62 / Earth 9.80 = 0.165 ~ 1/6
assert round(1.62 / 9.80, 3) == 0.165 and abs(1.62 / 9.80 - 1 / 6) < 0.005
# f-017: 10 days, 3 survivors of full UV (Jonsson 2008 via Wikipedia); length ~0.5 mm
assert B["f-017"]["choices"][B["f-017"]["correct_index"]].startswith("Tardigrades")
# f-018: no numbers
assert B["f-018"]["choices"][B["f-018"]["correct_index"]] == "Bird"
# f-019: radius ratio 109.2 (695,700 / 6,371); volume ratio 1,304,000 (NSSDC) ~ 1.3 million; 100^3 = 1e6
assert round(695_700 / 6_371, 1) == 109.2 and round(109.2 ** 3, -5) == 1_300_000 and round(1_412_000 / 1.083, -5) == 1_300_000
assert round(1_988_400 / 5.9722, -3) == 333_000 and 0.70 < 1.3 * 0.74 < 1.0  # mass ratio; random/hex packing ~0.64-0.74 -> about a million
assert 100 ** 3 == 1_000_000 and 100 * 100 == 10_000
print("all checks pass")
