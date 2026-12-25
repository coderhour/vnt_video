"""Checks every number in narration.json / brief.md for 2026-12-25-ladder-of-wins."""
import json
from fractions import Fraction as F
from itertools import combinations, product
from math import factorial
from pathlib import Path

HERE = Path(__file__).resolve().parent
QID = "amc_practice_amc10_counting_template:c1-712"


def outcomes(n):
    """(win counts, set of (winner, loser)) for every tournament on n teams."""
    games = list(combinations(range(n), 2))
    for res in product((0, 1), repeat=len(games)):
        beats = {(a, b) if r else (b, a) for (a, b), r in zip(games, res)}
        wins = [0] * n
        for w, _ in beats:
            wins[w] += 1
        yield wins, beats


def distinct(n):
    good = total = 0
    orders = set()
    for wins, beats in outcomes(n):
        total += 1
        if len(set(wins)) == n:
            good += 1
            order = tuple(sorted(range(n), key=lambda t: -wins[t]))
            assert [wins[t] for t in order] == list(range(n - 1, -1, -1))
            # forced: each team beats exactly the teams below it
            assert beats == {(order[i], order[j]) for i in range(n) for j in range(i + 1, n)}
            orders.add(order)
    assert len(orders) == good == factorial(n)  # one outcome per finishing order
    return good, total


# Main question, brute force over all 2^15 outcomes
good, total = distinct(6)
assert (good, total) == (720, 2**15) == (16 * 45, 32768)
ans = F(good, total)
assert ans == F(45, 2048) and 2**11 == 2048 and 6 * 5 // 2 == 15

# Solution 2: P(some team wins all its games) = n / 2^(n-1), then multiply
def champ(n):
    hits = tot = 0
    for wins, _ in outcomes(n):
        assert wins.count(n - 1) <= 1
        hits += (n - 1) in wins
        tot += 1
    return F(hits, tot)

assert [champ(n) for n in (6, 5, 4, 3, 2)] == [F(6, 32), F(5, 16), F(4, 8), F(3, 4), 1]
assert (F(6, 32), F(4, 8)) == (F(3, 16), F(1, 2))
assert F(6, 32) * F(5, 16) * F(4, 8) * F(3, 4) == ans
assert (3 * 5 * 1 * 3, 16 * 16 * 2 * 4) == (45, 2048)

# Wrong choices
A, B, D, E = F(3, 2048), F(45, 4096), F(15, 512), F(45, 1024)
assert B == F(720, 2**16) and E == F(720, 2**14)
assert D == F(6, 32) * F(5, 16) * F(4, 8) == F(120, 4096)
assert A == ans / 15 and 720 // 15 == 48 and A == F(48, 2**15)

# Variant: 5 teams
vg, vt = distinct(5)
assert (vg, vt) == (120, 1024) and F(vg, vt) == F(15, 128) and (120 // 8, 1024 // 8) == (15, 128)

# Bank answer (skipped if the vnt repo is not on this machine)
bank = Path("/home/brad/code/vnt/priv/quiz_banks") / (QID.split(":")[0] + ".json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c1-712" and "prompt" in o:
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((r for r in map(find, o) if r), None)
    q = find(json.loads(bank.read_text()))
    assert q["correct_index"] == 2 and q["choices"][2] == r"\(\frac{45}{2048}\)"

lines = [l for s in json.loads((HERE / "narration.json").read_text())["scenes"] for l in s["lines"]]
assert len(lines) <= 60, len(lines)
print("ok: 45/2048 (C), variant 15/128,", len(lines), "lines")
