"""Checks for 2026-12-24-even-chance-both-red (amc_practice_amc8_mock_test_template:c2-361).
r red + 6 blue, two drawn without replacement, P(both red) = 1/2."""
import json
from fractions import Fraction as F
from itertools import permutations
q = None
def walk(o):
    global q
    if isinstance(o, dict):
        if o.get("id") == "c2-361": q = o
        for v in o.values(): walk(v)
    elif isinstance(o, list):
        for v in o: walk(v)
walk(json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mock_test_template.json")))
CH = [9, 10, 12, 15, 18]
assert [f"\\({c}\\)" for c in CH] == q["choices"]
def P(r, b):                                      # by listing every ordered draw
    draws = list(permutations("R" * r + "B" * b, 2))
    return F(sum(a == c == "R" for a, c in draws), len(draws))
def f(r, b): return F(r, r + b) * F(r - 1, r + b - 1)
assert all(P(r, b) == f(r, b) for r in range(2, 20) for b in (4, 6))
sol = [r for r in range(2, 2000) if f(r, 6) == F(1, 2)]
assert sol == [15] and CH.index(15) == 3 == q["correct_index"]
assert all(f(r + 1, 6) > f(r, 6) for r in range(1, 500))         # each extra red pushes the chance up

# solution 1: identity 2r(r-1) - (r+6)(r+5) == r^2 - 13r - 30 for all r (degree 2: three points are enough)
assert all(2 * r * (r - 1) - (r + 6) * (r + 5) == r * (r - 13) - 30 for r in range(-5, 6))
assert all((r + 6) * (r + 5) == r * r + 11 * r + 30 for r in range(-5, 6))
pairs = [(a, 30 // a) for a in range(1, 6) if 30 % a == 0]
assert pairs == [(1, 30), (2, 15), (3, 10), (5, 6)]
assert [b - a for a, b in pairs] == [29, 13, 7, 1]
# solution 2
assert F(12, 18) == F(2, 3) and F(11, 17) < F(2, 3) and F(2, 3) ** 2 == F(4, 9) < F(1, 2)
assert F(15, 21) == F(5, 7) and F(14, 20) == F(7, 10) and F(5, 7) * F(7, 10) == F(5, 10) == F(1, 2)
# other choices
assert F(6, 12) == F(1, 2)
assert F(9, 15) * F(8, 14) == F(12, 35) and F(10, 16) * F(9, 15) == F(3, 8) and F(12, 18) * F(11, 17) == F(22, 51) and F(18, 24) * F(17, 23) == F(51, 92)
assert f(9, 6) == F(12, 35) and abs(f(9, 6) - F(1, 3)) < F(1, 100)
assert f(10, 6) == F(3, 8) and f(12, 6) == F(22, 51) and f(18, 6) == F(51, 92)
assert f(9, 6) < f(10, 6) < f(12, 6) < F(1, 2) < f(18, 6) and 92 // 2 == 46 < 51
# variant: 4 blue, 1/3
assert [r for r in range(2, 2000) if f(r, 4) == F(1, 3)] == [6] and P(6, 4) == F(1, 3)
assert all(3 * r * (r - 1) - (r + 4) * (r + 3) == 2 * r * r - 10 * r - 12 for r in range(-5, 6))
assert 6 * (6 - 5) == 6 and [(a, 6 // a, 6 // a - a) for a in (1, 2)] == [(1, 6, 5), (2, 3, 1)]

lines = [l for s in json.load(open(__file__.replace("verify.py", "narration.json")))["scenes"] for l in s["lines"]]
r = lines.index("Fifteen red marbles, choice D!")
assert [l for l in lines[:r] if "fifteen" in l.lower()] == ["Is it nine, ten, twelve, fifteen, or eighteen?"]
v = lines.index("Six red marbles!")
assert not any('six red' in l.lower() for l in lines[lines.index(next(l for l in lines if l.startswith('Your turn!'))):v])
# figure before the pause: the bag shows 6 blue and a covered red heap, 0 countable reds
print("OK: 15 (choice D); variant 6")
