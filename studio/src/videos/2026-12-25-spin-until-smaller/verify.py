"""Checks every number in 2026-12-25-spin-until-smaller (bank amc_practice_amc10_counting_template:c2-013)."""
import json
from fractions import Fraction as F
from itertools import product
from pathlib import Path

HERE = Path(__file__).resolve().parent


def alive(m, n, stops):
    """Brute force: number of length-n strings on 1..m with no stopping step."""
    return sum(all(not stops(a, b) for a, b in zip(s, s[1:])) for s in product(range(1, m + 1), repeat=n))


def expected(m, stops, terms=400):
    """E = sum of P(more than n spins), by a count of live strings per last number (no equations used)."""
    live, e, counts = {k: 1 for k in range(1, m + 1)}, F(1), [1]
    for n in range(1, terms):
        counts.append(sum(live.values()))
        e += F(counts[-1], m ** n)
        live = {b: sum(c for a, c in live.items() if not stops(a, b)) for b in live}
    return e, counts


smaller, bigger = (lambda a, b: b < a), (lambda a, b: b > a)
e, c = expected(3, smaller)
assert all(c[n] == alive(3, n, smaller) for n in range(1, 9))
assert abs(e - F(27, 8)) < F(1, 10**100)

# Solution 1: each average = 1 + 1/3 of itself + 1/3 of the later ones
E3 = F(3, 2); E2 = F(9, 4); E1 = F(27, 8)
assert E3 == 1 + E3 / 3 and F(2, 3) * E3 == 1
assert E2 == 1 + E2 / 3 + E3 / 3 and E3 / 3 == F(1, 2) and F(2, 3) * E2 == F(3, 2)
assert E1 == 1 + E1 / 3 + E2 / 3 + E3 / 3 and E2 / 3 == F(3, 4) and 1 + F(3, 4) + F(1, 2) == F(9, 4) == F(2, 3) * E1
assert (E1, E2, E3) == (F(27, 8), F(18, 8), F(12, 8)) and E1 + E2 + E3 == F(57, 8)
assert F(57, 8) / 3 == F(19, 8) and 1 + F(19, 8) == F(27, 8)
# Solution 2
assert F(2, 3) * E1 == E2 and F(2, 3) * E2 == E3 and F(3, 2) ** 3 == E1

# Traps
assert 1 + E1 / 3 + E2 / 3 + E3 / 3 - 1 == F(19, 8)                        # B: no first spin
bad = F(3, 2) * (1 + E2 / 3)                                               # C: after-1 row without the jump to 3
assert bad == F(21, 8) and 1 + (bad + E2 + E3) / 3 == F(25, 8)
assert 2 + E3 == F(7, 2)                                                   # E

# Example game: 1, 3, 3, 2 stops exactly at spin 4
g = (1, 3, 3, 2)
assert [i + 2 for i, (a, b) in enumerate(zip(g, g[1:])) if b < a] == [4]

# Variant: 1..4, stop at the first BIGGER spin
v, cv = expected(4, bigger)
assert all(cv[n] == alive(4, n, bigger) for n in range(1, 7))
A = [F(4, 3) ** k for k in range(1, 5)]                                    # after a 1, 2, 3, 4
for k in range(4):
    assert A[k] == 1 + sum(A[:k + 1]) / 4
assert 1 + sum(A) / 4 == A[3] == F(256, 81) and abs(v - A[3]) < F(1, 10**40) and 3 < A[3] < F(33, 10)

# Bank answer (skipped when the vnt repo is not on this machine) and line count
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c2-013" and "choices" in o:
                return o
            o = list(o.values())
        return next((r for r in map(find, o) if r), None) if isinstance(o, list) else None
    q = find(json.loads(bank.read_text()))
    assert q["correct_index"] == 3 and "27}{8" in q["choices"][3]
n = json.loads((HERE / "narration.json").read_text())
assert sum(len(s["lines"]) for s in n["scenes"]) <= 61
print("all checks passed: 27/8 (D), variant 256/81")
