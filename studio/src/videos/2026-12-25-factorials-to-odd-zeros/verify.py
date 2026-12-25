"""Checks every number in narration.json / brief.md for amc_practice_amc10_number_theory_template:c1-665."""
import json
from math import factorial
from pathlib import Path

here = Path(__file__).resolve().parent


def z(n):
    """Zeros at the end of n!, read off the real digits."""
    t = str(factorial(n))
    return len(t) - len(t.rstrip("0"))


Z = {n: z(n) for n in range(1, 126)}
count = lambda N: sum(Z[n] % 2 for n in range(1, N + 1))

# answer, bank
assert count(125) == 51
CHOICES = [50, 51, 55, 60, 63]
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c1-665" and "prompt" in o:
                return o
            o = list(o.values())
        return next((r for v in o if (r := find(v))), None) if isinstance(o, list) else None
    q = find(json.loads(bank.read_text()))
    assert [int(c.strip("\\()")) for c in q["choices"]] == CHOICES and q["correct_index"] == 1

# asked
assert factorial(5) == 120 and Z[5] == 1 and factorial(10) == 3628800 and Z[10] == 2
# solution 1: steps, jumps, list
fives = lambda k: 0 if k % 5 else 1 + fives(k // 5)
twos = lambda k: 0 if k % 2 else 1 + twos(k // 2)
assert all(sum(map(twos, range(1, n + 1))) >= sum(map(fives, range(1, n + 1))) == Z[n] for n in Z)
rows = [[0, 1, 2, 3, 4], [6, 7, 8, 9, 10], [12, 13, 14, 15, 16], [18, 19, 20, 21, 22], [24, 25, 26, 27, 28]]
steps = [c for r in rows for c in r]
assert all(Z[n] == steps[n // 5] for n in range(1, 125))
assert [c for c in steps if c % 2] == [1, 3, 7, 9, 13, 15, 19, 21, 25, 27]
assert [n for n in range(2, 125) if Z[n] - Z[n - 1] == 2] == [25, 50, 75, 100]
assert count(124) == 50 and Z[124] == 28 and Z[125] == 31 == 25 + 5 + 1
# solution 2: +25 adds six, pattern repeats
assert all(Z[n + 25] - Z[n] == 6 for n in range(1, 100))
assert [n for n in range(1, 25) if Z[n] % 2] == [*range(5, 10), *range(15, 20)]
assert [sum(Z[n] % 2 for n in range(max(1, a), a + 25)) for a in range(0, 125, 25)] == [10] * 5
# wrong choices
assert count(124) == 50                                              # A: forgot 125
assert count(124) + 5 == 55                                          # C: last step given five numbers
assert sum((n // 5) % 2 for n in range(1, 125)) == 60                # D: steps climb by one, 125 forgotten
assert len([k for k in range(25) if k % 2]) == 12
assert sum(n % 2 for n in range(1, 126)) == 63                       # E: odd n
# variant
assert count(57) == 23 and count(49) == 20
assert Z[49] == 10 and Z[50] == Z[54] == 12 and Z[55] == Z[57] == 13

# script and packaging limits
nar = json.loads((here / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(nar["captions"]) <= set(lines)
meta = json.loads((here.parents[3] / "videos" / here.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and "\n0:00 The question\n" in meta["description"]
print("all checks pass;", len(lines), "lines; answer 51 (B); variant 23")
