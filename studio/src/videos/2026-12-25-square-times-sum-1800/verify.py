"""Checks for 2026-12-25-square-times-sum-1800 (amc_practice_amc10_number_theory_template:c2-062). Run from anywhere."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent


def brute(n, r):
    return {(x, y) for x in range(-r, r + 1) for y in range(-r, r + 1) if x**3 + y**3 == x * x * y + x * y * y + n}


def table(n):
    """[(size of gap, sum)] for every square divisor of n."""
    return [(d, n // d**2) for d in range(1, n + 1) if n % d**2 == 0]


def pairs(n):
    """Complete: d = x - y is nonzero and d^2 divides n, and then x + y is forced."""
    return {((s + g) // 2, (s - g) // 2) for d, s in table(n) for g in (d, -d) if (s + g) % 2 == 0}


# --- the factoring ---
for x in range(-12, 13):
    for y in range(-12, 13):
        assert x**3 + y**3 - x * x * y - x * y * y == x * x * (x - y) - y * y * (x - y) == (x - y) ** 2 * (x + y)
        assert x + y == (x - y) + 2 * y

# --- the question ---
sol = pairs(1800)
# |x| <= (|sum| + |gap|)/2 <= (1800 + 42)/2 = 921, so this range is complete
assert brute(1800, 921) == sol and len(sol) == 8
assert sol == {p for a, b in ((226, 224), (28, 22), (14, 4), (16, -14)) for p in ((a, b), (b, a))}
choices, correct = [4, 6, 8, 10, 16], 2
assert choices[correct] == len(sol)
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c2-062" and "prompt" in o:
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((r for r in map(find, o) if r), None)
    q = find(json.loads(bank.read_text()))
    assert q["correct_index"] == correct and [int(c.strip("\\()")) for c in q["choices"]] == choices

# --- solution 1 ---
assert 1800 == 2**3 * 3**2 * 5**2
assert table(1800) == [(1, 1800), (2, 450), (3, 200), (5, 72), (6, 50), (10, 18), (15, 8), (30, 2)]
assert [d for d, s in table(1800) if (d - s) % 2 == 0] == [2, 6, 10, 30]
assert (1800 + 1) / 2 == 900.5 and (1800 - 1) / 2 == 899.5

# --- solution 2 ---
ks = [k for k in range(-225, 226) if k and 225 % k**2 == 0]
assert 1800 // 8 == 225 == 15**2 and ks == [-15, -5, -3, -1, 1, 3, 5, 15]
assert {(225 // k**2 + k, 225 // k**2 - k) for k in ks} == sol
assert [225 // k**2 for k in (1, 3, 5, 15)] == [225, 25, 9, 1]

# --- wrong choices ---
assert 2 * len(table(1800)) == 16
assert sum(x > y for x, y in sol) == 4
assert sum(x > 0 and y > 0 for x, y in sol) == 6
assert len(sol) + 2 == 10

# --- variant ---
v = pairs(432)
assert v == brute(432, 230) == {(55, 53), (53, 55), (9, 3), (3, 9)}
assert 432 == 2**4 * 3**3
assert table(432) == [(1, 432), (2, 108), (3, 48), (4, 27), (6, 12), (12, 3)]
assert 432 // 8 == 54 and [k for k in range(1, 55) if 54 % k**2 == 0] == [1, 3]
assert 9**3 + 3**3 == 756 == 81 * 3 + 9 * 9 + 432

# --- script and packaging limits ---
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
assert all(s.get("hold") == 5 for s in n["scenes"] if s.get("kind") == "pause")
m = json.loads((HERE.parents[3] / "videos" / HERE.name / "meta.json").read_text())
assert len(m["title"]) <= 60 and m["title"] == n["title"] and "\n0:00 The question\n" in m["description"]
print("all checks pass;", len(lines), "lines")
