"""Checks for 2026-12-24-clock-tips-from-noon (amc_practice_amc8_geometry_template:c1-714).
Clock from noon, minute hand 9 cm, hour hand 6 cm. Minute tip moved 45 pi cm: how far did the hour tip move?
All lengths are kept as multiples of pi (Fractions)."""
import glob, json, math
from fractions import Fraction as F

q = None
def walk(o):
    global q
    if isinstance(o, dict):
        if o.get("id") == "c1-714": q = o
        for v in o.values(): walk(v)
    elif isinstance(o, list):
        for v in o: walk(v)
walk(json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json")))
CH = [F(5, 4), F(5, 2), F(15, 4), F(5), F(30)]
def show(f): return f"\\({f.numerator}\\pi\\)" if f.denominator == 1 else f"\\(\\tfrac{{{f.numerator}\\pi}}{{{f.denominator}}}\\)"
assert [show(c) for c in CH] == q["choices"]

def turns(hours, hand): return F(hours) if hand == "min" else F(hours) / 12
def trip(hours, hand, r): return turns(hours, hand) * 2 * r        # in pi cm
def hours_from(dist, hand, r): return F(dist) / (2 * r) * (1 if hand == "min" else 12)

h = hours_from(45, "min", 9)
ans = trip(h, "hour", 6)
assert h == F(5, 2) and ans == F(5, 2) and CH.index(ans) == 1 == q["correct_index"]

# independent check: walk along both tip paths in tiny steps until the minute tip has gone 45 pi
def polyline(r, turn, n=20000):
    p = [(r * math.sin(2 * math.pi * turn * i / n), r * math.cos(2 * math.pi * turn * i / n)) for i in range(n + 1)]
    return sum(math.dist(a, b) for a, b in zip(p, p[1:]))
lo, hi = 0.0, 12.0
for _ in range(30):
    m = (lo + hi) / 2
    if polyline(9, m, 2000) < 45 * math.pi: lo = m
    else: hi = m
assert abs(lo - 2.5) < 1e-3 and abs(polyline(6, lo / 12) - 2.5 * math.pi) < 1e-3

# spoken steps, solution 1
assert 2 * 9 == 18 and F(45, 18) == F(5, 2) and 2 * 6 == 12 and trip(1, "hour", 6) == 1
# solution 2
ratio = F(1, 12) * F(6, 9)
assert F(6, 9) == F(2, 3) and ratio == F(1, 18) and 45 * ratio == ans
assert all(trip(t, "hour", 6) == ratio * trip(t, "min", 9) for t in (F(1, 3), 1, 7, 30))
# traps
assert F(5, 2) / 12 * 6 == CH[0]                 # A: hour circle 6 pi (pi r), half of 12 pi
assert F(5, 2) / 12 * 18 == CH[2]                # C: minute tip's circle
assert F(45, 9) == 5 and F(5) / 12 * 12 == CH[3] and 5 == 2 * h  # D: minute circle 9 pi -> five turns, five hours
assert F(5, 2) * 12 == CH[4] and F(5, 2) * 12 == hours_from(30, "hour", 6)  # E: 2.5 full hour-hand turns = 30 hours
# variant: hands 10 and 8, hour tip moved 4 pi
vh = hours_from(4, "hour", 8)
assert 2 * 8 == 16 and F(4, 16) == F(1, 4) and vh == 3 and 2 * 10 == 20 and trip(vh, "min", 10) == 60

lines = [l for s in json.load(open(__file__.replace("verify.py", "narration.json")))["scenes"] for l in s["lines"]]
rev = next(i for i, l in enumerate(lines) if l.startswith("Five pi over two centimeters"))
assert not any("five pi over two" in l.lower() for i, l in enumerate(lines[:rev]) if not l.startswith("Is it"))
vr = lines.index("Sixty pi centimeters!")
assert not any("sixty" in l.lower() for l in lines[:vr])
print("OK: 5pi/2 (choice B); variant 60pi")
