"""Checks every number in narration.json / brief.md for this video."""
import json
from itertools import product
from pathlib import Path

HERE = Path(__file__).resolve().parent


def totals(n):
    return [sum(s * 2**k for k, s in enumerate(signs)) for signs in product((1, -1), repeat=n)]


# question (ten coefficients, divisor 3), by brute force
T = totals(10)
assert len(T) == 1024
assert sum(t % 3 == 0 for t in T) == 342
bank = Path("/home/brad/code/vnt/priv/quiz_banks")
hits = []
def walk(o):
    if isinstance(o, dict):
        if o.get("id") == "c2-065" and "prompt" in o:
            hits.append(o)
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            walk(v)
for f in bank.rglob("amc_practice_amc10_mock_test_template.json"):
    walk(json.loads(f.read_text()))
assert hits and all("342" in q["choices"][q["correct_index"]] for q in hits)

# solution 1: total = -1023 + 2N, N hits 0..1023 once, totals = odd numbers once each
assert sorted(totals(2)) == [-3, -1, 1, 3]
assert sum(2**k for k in range(10)) == 1023 == 3 * 341
assert sorted(T) == list(range(-1023, 1024, 2))
ns = []
for signs in product((1, -1), repeat=10):
    n = sum(2**k for k, s in enumerate(signs) if s == 1)
    t = sum(s * 2**k for k, s in enumerate(signs))
    assert t == -1023 + 2 * n and (t % 3 == 0) == (n % 3 == 0)
    ns.append(n)
assert sorted(ns) == list(range(1024))
assert -1023 + 2 * 4 == -1015 and -1023 + 2 * 6 == -1011
assert len(range(0, 1024, 3)) == 342

# solution 2: winners(n+1) = 2^n - winners(n); each power has remainders {1, 2} for its two signs
w = [sum(t % 3 == 0 for t in totals(n)) for n in range(1, 11)]
assert w == [0, 2, 2, 6, 10, 22, 42, 86, 170, 342]
assert all(w[n] == 2**n - w[n - 1] for n in range(1, 10))
assert all({2**k % 3, -(2**k) % 3} == {1, 2} for k in range(10))
assert sorted(t for t in totals(3) if t % 3 == 0) == [-3, 3]

# traps
assert len(range(3, 1024, 6)) == 171 and 171 + 171 + 1 == 343 and 0 not in T  # D
assert 1024 // 3 == 341 and len(range(3, 1024, 3)) == 341  # B
finishes = {r: sum((r + f) % 3 == 0 for f in totals(2)) for r in range(3)}
assert finishes == {0: 2, 1: 1, 2: 1} and 2**8 == 256  # A
assert 86 * 2 + 170 == 342  # A, the real count for eight free signs
assert 1024 // 2 == 512  # E

# variant: six coefficients, divisor 5
U = totals(6)
assert sorted(U) == list(range(-63, 64, 2))
good = sorted(t for t in U if t % 5 == 0)
assert good == [-55, -45, -35, -25, -15, -5, 5, 15, 25, 35, 45, 55] and len(good) == 12

# script limits
nar = json.loads((HERE / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and len(set(lines)) == len(lines)
assert set(nar["captions"]) <= set(lines)
assert all(s.get("hold") == 5 for s in nar["scenes"] if s.get("kind") == "pause")
print("all checks pass:", len(lines), "lines")
