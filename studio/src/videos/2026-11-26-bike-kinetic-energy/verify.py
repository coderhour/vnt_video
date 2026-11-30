#!/usr/bin/env python3
"""Checks every number spoken in narration.json for 2026-11-26-bike-kinetic-energy (bank science_ms_pilot:s-002)."""
ke = lambda m, v: 0.5 * m * v ** 2
m = 40
assert ke(m, 3) == 180                          # question / check scene
assert 0.5 * m == 20 and 3 ** 2 == 9 and 20 * 9 == 180
assert 6 ** 2 == 36 and 20 * 36 == ke(m, 6) == 720   # answer C
assert ke(m, 6) / ke(m, 3) == 4 == 2 * 2        # squares picture
choices = {"A": 180, "B": 360, "C": 720, "D": 1440}
assert choices["C"] == ke(m, 6)
assert choices["A"] == ke(m, 3)                 # trap A: "mass unchanged, nothing changed"
assert choices["B"] == 2 * ke(m, 3)             # trap B: doubled with speed
assert choices["D"] == m * 6 ** 2 == 40 * 36    # trap D: forgot the one half
# brakes: same braking force F, distance d = KE / F  ->  ratio 4
F = 100.0
assert (ke(m, 6) / F) / (ke(m, 3) / F) == 4
# variant: 3 -> 9 m/s
assert ke(m, 9) == 1620 == 9 * 180 and 3 * 3 == 9
# answer leak guard: the variant answer must not equal any shown pre-pause number
assert 1620 not in (180, 360, 720, 1440, 40, 3, 9)
print("ok: 720 J (C), variant 1620 J")
