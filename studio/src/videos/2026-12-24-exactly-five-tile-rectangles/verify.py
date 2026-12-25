"""Recomputes every number the narration states; says(...) checks that the spoken words match the computed ones."""
import json, pathlib
from fractions import Fraction as F
from itertools import product
D = pathlib.Path(__file__).parent
TXT = " ".join(l for s in json.loads((D / "narration.json").read_text())["scenes"] for l in s["lines"])
SC = {s["id"]: " ".join(s["lines"]) for s in json.loads((D / "narration.json").read_text())["scenes"]}
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "- - twenty thirty forty fifty sixty seventy eighty ninety".split()
def w(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ("-" + ONES[n % 10] if n % 10 else "")
    return ONES[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")
def says(scene, *phrases):
    for p in phrases: assert p.lower() in SC[scene].lower(), (scene, p)
def bank(q):
    b, i = q.split(":")
    d = json.loads(pathlib.Path(f"/home/brad/code/vnt/priv/quiz_banks/{b}.json").read_text())
    def find(x):
        if isinstance(x, dict):
            if x.get("id") == i and "prompt" in x: return x
            x = list(x.values())
        if isinstance(x, list):
            for y in x:
                r = find(y)
                if r: return r
    q = find(d); return [c.strip("\\()") for c in q["choices"]], q["correct_index"]
CH, CI = bank("amc_practice_amc8_number_theory_template:c1-998")
from math import lcm
def rects(n): return [(a, n // a) for a in range(1, n + 1) if n % a == 0 and a <= n // a]
def first(k): return next(n for n in range(1, 10000) if len(rects(n)) == k)
def nf(n): return sum(n % d == 0 for d in range(1, n + 1))
ANSWER = first(5)
assert ANSWER == 36 == int(CH[CI]) and CH == ["24", "30", "36", "48", "60"]
assert [len(rects(int(c))) for c in CH] == [4, 4, 5, 5, 6]
assert len(rects(6)) == 2
for n in (24, 30): says("sol1-pairs", ", ".join(f"{w(a)} by {w(b)}" for a, b in rects(n)))
assert 24 % 5 and rects(24)[-1] == (4, 6)
assert [a for a, _ in rects(36)] == [1, 2, 3, 4, 6] and rects(36)[-1] == (6, 6)
# why nothing smaller
assert all(max(a for a, _ in rects(n)) < 6 for n in range(1, 36)) and lcm(2, 3, 4, 5) == 60
# factor counts
assert all((len(rects(n)) == 5) == (nf(n) in (9, 10)) for n in range(1, 600))
assert min(n for n in range(1, 600) if nf(n) == 9) == 36 == 4 * 9 and min(n for n in range(1, 600) if nf(n) == 10) == 48 == 2**4 * 3
assert 2**8 == 256 and nf(256) == 9
# traps
assert nf(24) == 8 and 30 % 4
nosq = lambda n: [r for r in rects(n) if r[0] != r[1]]
assert next(n for n in range(1, 999) if len(nosq(n)) == 5) == 48
assert [a for a, _ in rects(60)] == [1, 2, 3, 4, 5, 6]
VARIANT = first(3)
assert VARIANT == 12 and [a for a, _ in rects(12)] == [1, 2, 3]
assert max(len(rects(n)) for n in range(1, 9)) == 2 and [len(rects(n)) for n in (9, 10, 11)] == [2, 2, 1] and rects(9) == [(1, 9), (3, 3)]
assert 36 % 5 and 30 % 4 and 12 % 5 and all(36 / k < 6 for k in range(7, 37))   # 5 rows fail; past 6 rows the pairs flip
assert 4 * 2 == nf(24) and [nf(int(c)) for c in CH] == [8, 8, 9, 10, 12]
print("OK", ANSWER, VARIANT)
