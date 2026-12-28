"""Checks for 2026-12-28-three-sheets-197-extras (amc_practice_amc10_number_theory_template:c3-006). Run from anywhere."""
import itertools, json
from pathlib import Path

HERE = Path(__file__).resolve().parent


def solutions(k, n):
    """All positive (x, y) with x^3 - y^3 = k*x*y + n. Complete: (3d - k)*xy = n - d^3, and past
    d = max(k, n) the left side is positive while the right side is negative."""
    out = []
    for d in range(1, max(k, n) + 2):
        a, b = 3 * d - k, n - d**3
        if a == 0:
            assert b != 0
        elif b % a == 0 and b // a > 0:
            p = b // a
            out += [(y + d, y) for y in range(1, p + 1) if y * (y + d) == p]
    return out


# --- the question ---
brute = [(x, y) for x in range(1, 400) for y in range(1, x + 1) if x**3 - y**3 == 3 * x * y + 197]
assert brute == [(6, 1), (9, 7)] == sorted(solutions(3, 197))
choices, correct = [7, 16, 23, 30, 69], 2
assert choices[correct] == sum(map(sum, brute)) == 23
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c3-006" and "prompt" in o:
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((r for r in map(find, o) if r), None)
    q = find(json.loads(bank.read_text()))
    assert "x^3 - y^3 = 3xy + 197" in q["prompt"]
    assert q["correct_index"] == correct and [int(c.strip("\\()")) for c in q["choices"]] == choices

# --- solution 1: test cubes ---
assert 5**3 == 125 < 197 < 6**3 == 216 and 216 - 197 == 19 == 1 + 18
used = lambda x, y: y**3 + 3 * x * y
assert (7**3, 7**3 - 197, used(7, 3), used(7, 4)) == (343, 146, 90, 148)
assert (8**3, 8**3 - 197, used(8, 5), used(8, 6)) == (512, 315, 245, 360)
assert (9**3, 9**3 - 197, used(9, 7)) == (729, 532, 343 + 189) and 343 + 189 == 532
assert 6 + 1 == 7 and 9 + 7 == 16 and 7 + 16 == 23

# --- solution 2: the gap ---
for x, y in itertools.product(range(1, 40), repeat=2):
    d = x - y
    assert x**3 - y**3 == d**3 + 3 * d * x * y
    assert (x**3 - y**3 == 3 * x * y + 197) == ((3 * d - 3) * x * y == 197 - d**3)
    assert x**3 - y**3 - 3 * x * y - 1 == (d - 1) * (d * d + d + 1 + 3 * x * y)
# the cut-up cube: small cube, d-cube and three x*y*d boxes, no gaps or overlaps
for x, y in ((6, 1), (9, 7), (5, 3)):
    d = x - y
    lo, hi, al = (0, d), (d, x), (0, x)
    parts = {"small": (hi, hi, hi), "gap": (lo, lo, lo), "A": (lo, al, hi), "B": (hi, lo, al), "C": (al, hi, lo)}
    for cell in itertools.product(range(x), repeat=3):
        assert sum(all(l <= c < h for c, (l, h) in zip(cell, p)) for p in parts.values()) == 1
    for n in "ABC":
        assert sorted(h - l for l, h in parts[n]) == sorted((x, y, d))
# drawn figure (brief.md): final pieces stay on stage and don't overlap on screen (separating axes of the isometric hexagons)
D, U, CX, CY = 0.55, 225, 400, 490
lo, hi, al = (0, D), (D, 1), (0, 1)
drawn = {"small": ((hi, hi, hi), (0, -.8, .8)), "gap": ((lo, lo, lo), (0, 0, 0)), "A": ((lo, al, hi), (-.3, 0, .3)),
         "B": ((hi, lo, al), (.3, -.3, 0)), "C": ((al, hi, lo), (0, .3, -.3))}
span = {}
for n, (box, off) in drawn.items():
    pts = [tuple(c + o for c, o in zip(p, off)) for p in itertools.product(*box)]
    assert all(140 < CX + .866 * U * (a - b) < 720 and 110 < CY + U * ((a + b) / 2 - c) < 820 for a, b, c in pts)
    span[n] = [(min(v), max(v)) for v in ([a - b for a, b, c in pts], [b - c for a, b, c in pts], [a - c for a, b, c in pts])]
for m, n in itertools.combinations(span, 2):
    assert any(p[1] <= q[0] + 1e-9 or q[1] <= p[0] + 1e-9 for p, q in zip(span[m], span[n])), (m, n)
assert [(3 * d - 3, 197 - d**3) for d in range(1, 7)] == [(0, 196), (3, 189), (6, 170), (9, 133), (12, 72), (15, -19)]
assert 189 // 3 == 63 == 9 * 7 and 170 % 6 == 2 and 133 % 9 == 7 and 72 // 12 == 6 == 6 * 1 and 9 - 7 == 2 and 6 - 1 == 5

# --- solution 3: 196 ---
assert 197 - 1 == 196 == 2**2 * 7**2
divs = [f for f in range(1, 197) if 196 % f == 0]
assert divs == [1, 2, 4, 7, 14, 28, 49, 98, 196]
rows = [(f, f + 1, 196 // f, (f + 1) ** 2 + (f + 1) + 1) for f in divs]
assert rows[:4] == [(1, 2, 196, 7), (2, 3, 98, 13), (4, 5, 49, 31), (7, 8, 28, 73)]
assert (196 - 7) // 3 == 63 and (98 - 13) == 85 and 85 % 3 == 1 and (49 - 31) // 3 == 6
assert all(b > t for f, d, t, b in rows if f >= 7)

# --- wrong choices ---
assert choices[0] == 6 + 1 and choices[1] == 9 + 7 and choices[3] == 23 + 2 + 5 and choices[4] == 63 + 6

# --- variant ---
assert sorted(solutions(5, 43)) == [(4, 1), (7, 5)] == [(x, y) for x in range(1, 400) for y in range(1, x + 1) if x**3 - y**3 == 5 * x * y + 43]
assert [(3 * d - 5, 43 - d**3) for d in range(1, 5)] == [(-2, 42), (1, 35), (4, 16), (7, -21)]
assert 35 == 7 * 5 and 16 // 4 == 4 == 4 * 1 and 7 + 5 == 12 and 4 + 1 == 5 and 12 + 5 == 17

# --- script and packaging limits ---
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
assert max(len(n["captions"].get(l, l)) for l in lines) <= 95
assert all(s.get("hold") == 5 for s in n["scenes"] if s.get("kind") == "pause")
m = json.loads((HERE.parents[3] / "videos" / HERE.name / "meta.json").read_text())
assert len(m["title"]) <= 60 and m["title"] == n["title"] and ("CHAPTERS" in m["description"] or "0:00 The question" in m["description"])
print("all checks pass;", len(lines), "lines")
