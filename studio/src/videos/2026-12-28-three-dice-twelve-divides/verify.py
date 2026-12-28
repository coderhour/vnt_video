"""Brute-force checks for every number in narration.json. Run from anywhere."""
import json
from fractions import Fraction as F
from itertools import product
from math import prod
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json")

R = list(product(range(1, 7), repeat=3))
odd = lambda r: sum(x % 2 for x in r)
n = lambda f: sum(1 for r in R if f(r))
no3 = lambda r: prod(r) % 3 != 0
no4 = lambda r: prod(r) % 4 != 0
good = lambda r: prod(r) % 12 == 0

assert len(R) == 216
# asked
assert prod((3, 4, 5)) == 60 == 5 * 12 and prod((6, 1, 1)) == 6 and not good((6, 1, 1))
# solution 1
assert n(no3) == 4**3 == 64 and all(no3(r) == (not {3, 6} & set(r)) for r in R)
assert n(lambda r: odd(r) == 3) == 27
assert n(lambda r: odd(r) == 2 and (2 in r or 6 in r)) == 3 * 2 * 9 == 54
assert n(no4) == 27 + 54 == 81
both = [r for r in R if no3(r) and no4(r)]
assert len(both) == 20 and (1, 2, 5) in both
assert sum(odd(r) == 3 for r in both) == 8 and sum(sorted(r).count(2) == 1 and odd(r) == 2 for r in both) == 12
assert n(lambda r: no3(r) or no4(r)) == 64 + 81 - 20 == 125
assert n(good) == 216 - 125 == 91
ANSWER = F(91, 216)
# solution 2
assert n(lambda r: 6 not in r) == 125 and n(lambda r: 6 in r) == 91
leave = [r for r in R if 6 in r and not good(r)]
assert len(leave) == 27 and all(r.count(6) == 1 and odd(r) == 2 for r in leave)
join = [r for r in R if 6 not in r and good(r)]
trios = {}
for r in join:
    trios[tuple(sorted(r))] = trios.get(tuple(sorted(r)), 0) + 1
assert trios == {(1, 3, 4): 6, (2, 3, 4): 6, (3, 4, 5): 6, (3, 3, 4): 3, (3, 4, 4): 3, (2, 2, 3): 3}
assert len(join) == 27
# traps
p3, p4 = 1 - F(n(no3), 216), 1 - F(n(no4), 216)
assert (p3, p4) == (F(19, 27), F(5, 8)) and p3 * p4 == F(95, 216)
# choice C: multiple of 6 only (6, 1, 1 counts there, not for 12)
assert F(n(lambda r: prod(r) % 6 == 0), 216) == F(133, 216) and prod((6, 1, 1)) % 6 == 0
assert all((prod(r) % 6 == 0) == (not no3(r) and odd(r) < 3) for r in R)
# variant: product is a multiple of 15
is15 = lambda r: prod(r) % 15 == 0
no5 = lambda r: 5 not in r
assert all(is15(r) == (5 in r and bool({3, 6} & set(r))) for r in R)
assert (n(no5), n(no3), n(lambda r: no5(r) and no3(r))) == (125, 64, 27) and 125 + 64 - 27 == 162
assert n(is15) == 216 - 162 == 54 and F(n(is15), 216) == F(1, 4)

# bank key
if BANK.exists():
    def walk(o):
        if isinstance(o, dict):
            if o.get("id") == "c3-026" and "prompt" in o:
                yield o
            o = list(o.values())
        if isinstance(o, list):
            for v in o:
                yield from walk(v)
    q = next(walk(json.loads(BANK.read_text())))
    assert q["correct_index"] == 0
    assert [c.strip("\\()") for c in q["choices"]] == [rf"frac{{{a}}}{{{b}}}" for a, b in ((91, 216), (95, 216), (133, 216), (5, 8), (19, 27))]

lines = [l for s in json.loads((HERE / "narration.json").read_text())["scenes"] for l in s["lines"]]
assert len(lines) <= 58
caps = json.loads((HERE / "narration.json").read_text())["captions"]
assert set(caps) <= set(lines), set(caps) - set(lines)
print("ok", ANSWER, "variant 1/4,", len(lines), "lines")
