"""Checks every number in narration.json. Runs from any directory."""
import json
from pathlib import Path
from math import gcd

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def gaps(a, b, hi=1000):
    can = {a * x + b * y for x in range(hi // a + 1) for y in range(hi // b + 1)}
    return [n for n in range(1, hi + 1) if n not in can]


def columns(a, b):
    """starter (k twelves) -> gaps above it in rows of a"""
    return {b * k: list(range(b * k % a, b * k, a)) for k in range(a)}


G = gaps(7, 12)
assert len([n for n in G if n <= 100]) == len(G) == 33 and max(G) == 65 == 84 - 7 - 12
assert 31 == 2 * 12 + 7 and 31 not in G and 41 in G

# Solution 1: table
C = columns(7, 12)
assert list(C) == [0, 12, 24, 36, 48, 60, 72] and len({s % 7 for s in C}) == 7
assert [len(v) for v in C.values()] == [0, 1, 3, 5, 6, 8, 10]
assert sorted(sum(C.values(), [])) == G
assert 41 in C[48] and max(C[72]) == 65
assert 1 + 3 + 5 == 9 and 9 + 6 == 15 and 15 + 8 == 23 and 23 + 10 == 33

# Solution 2: pairs, and gap = k twelves - j sevens -> partner = (6-k) twelves + (j-1) sevens
pairs = [(n, 65 - n) for n in range(33)]
assert pairs[-1] == (32, 33) and len(pairs) == 33
assert all((p in G) + (q in G) == 1 for p, q in pairs)
for s, col in C.items():
    for g in col:
        k, j = s // 12, (s - g) // 7
        assert k <= 6 and j >= 1 and g == 12 * k - 7 * j
        assert 65 - g == 12 * (6 - k) + 7 * (j - 1)
assert 41 == 4 * 12 - 7 and 65 == 6 * 12 - 7 and 65 - 41 == 24 == 2 * 12
assert gcd(7, 12) == 1 and 6 * 11 == 66 and 66 // 2 == 33 and 7 * 12 == 84
for a in range(2, 13):  # the shortcut, for sizes with no common factor
    for b in range(a + 1, 16):
        if gcd(a, b) == 1:
            assert len(gaps(a, b)) == (a - 1) * (b - 1) // 2

# Variant: 5 and 8, range 1..20
V = gaps(5, 8)
assert len(V) == 14 == 4 * 7 // 2 and [n for n in V if n > 20] == [22, 27]
assert len([n for n in V if n <= 20]) == 12 and max(n for n in V if n <= 20) == 19
W = columns(5, 8)
assert list(W) == [0, 8, 16, 24, 32] and sorted(sum(W.values(), [])) == V
assert [n for n in W[32] if n > 20] == [22, 27]

# Bank + script shape
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c1-572":
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((r for r in map(find, o) if r), None)
    q = find(json.loads(bank.read_text()))
    assert "33" in q["choices"][q["correct_index"]] and "ABCDE"[q["correct_index"]] == "B"
scenes = json.loads((HERE / "narration.json").read_text())["scenes"]
lines = [l for s in scenes for l in s["lines"]]
assert len(lines) <= 60, len(lines)
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and "0:00 The question" in meta["description"]
print("ok:", len(lines), "lines; title", len(meta["title"]), "; longest line", max(map(len, lines)))
print("gap columns:", C, "\nvariant:", W)
