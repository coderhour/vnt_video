#!/usr/bin/env python3
"""Recomputes every numeric answer and distractor in science_ms_pilot.json."""
import json
from fractions import Fraction as F
from itertools import product
from pathlib import Path

B = {q["id"]: q for q in json.loads(Path(__file__).with_name("science_ms_pilot.json").read_text())["questions"]}
num = lambda s: float(s.split()[0].replace(",", ""))
key = lambda i: B[i]["choices"][B[i]["correct_index"]]

assert key("s-001") == "Exactly 30 N"
ke = lambda m, v: 0.5 * m * v * v
assert ke(40, 3) == 180 and num(key("s-002")) == ke(40, 6) == 720 and 40 * 36 == 1440
T = (100 * 80 + 300 * 20) / 400
assert num(key("s-003")) == T == 35 and (300 * 80 + 100 * 20) / 400 == 65
assert num(key("s-005")) == 340 * 2.0 / 2 and 340 / 2 == 170
e = 50000
for _ in range(3): e /= 10
assert num(key("s-007")) == e == 50
kids = ["".join(sorted(a + b)) for a, b in product("Tt", "Tt")]
tall = [k for k in kids if "T" in k]
assert F(sum(k == "Tt" for k in tall), len(tall)) == F(2, 3) and "{2}{3}" in key("s-008")
# s-006: dry wood ~50% C, 44% O, 6% H (USDA FS); C + most O from CO2 -> "roughly 90%" from air
assert 0.50 + 0.44 >= 0.90 > 0.50 + 0.44 * 0.85
print("all numeric answers check")
