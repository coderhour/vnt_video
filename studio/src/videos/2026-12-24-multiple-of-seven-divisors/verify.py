"""Verify 2026-12-24-multiple-of-seven-divisors (amc_practice_amc8_number_theory_template:c1-182)."""
import json, sys
from fractions import Fraction as F
from itertools import *
from math import gcd, lcm, prod
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[3] / ".claude/skills/math-explainer/scripts")); import tts
N = json.loads((HERE / "narration.json").read_text())
CAP = {s["id"]: [N.get("captions", {}).get(l) or tts.caption(l, True) for l in s["lines"]] for s in N["scenes"]}
def said(scene, i, *parts):
    """every derived string is in that line's caption"""
    for p in parts: assert str(p) in CAP[scene][i], (scene, i, p, CAP[scene][i])
def hidden(x, upto):
    """x is spoken nowhere before scene `upto`, line 0 (choice row excepted)"""
    for s in CAP:
        if s == upto: return
        if s != "question": assert not any(str(x) in c for c in CAP[s]), (x, s)
bank, qid = "amc_practice_amc8_number_theory_template:c1-182".split(":")
q = next(x for x in json.loads(Path(f"/home/brad/code/vnt/priv/quiz_banks/{bank}.json").read_text())["questions"] if x["id"] == qid)
CH = [F(c.strip("\\()")) for c in q["choices"]]
half = lambda v: f"{int(v)} and a half" if v % 1 else str(int(v))
d = lambda n: sum(n % k == 0 for k in range(1, n + 1))
first = lambda m, k: next(n for n in count(m, m) if d(n) == k)
assert first(7, 12) == 84 == CH[q["correct_index"]] and q["correct_index"] == 2 and all(c % 7 == 0 for c in CH) and d(7) == 2
def shapes(n, top=None):
    top = top or n
    return [[]] if n == 1 else [[f, *r] for f in range(min(n, top), 1, -1) if n % f == 0 for r in shapes(n // f, f)]
def best(shape, must):
    """smallest number of this shape that uses the prime `must`"""
    return min(prod(p ** (e - 1) for p, e in zip(ps, shape)) for ps in permutations([2, 3, 5, 7, 11, 13], len(shape)) if must in ps)
assert shapes(12) == [[12], [6, 2], [4, 3], [3, 2, 2]]
B = [best(s, 7) for s in shapes(12)]; assert B == [7 ** 11, 224, 392, 84]
assert 2 ** 5 * 7 == 32 * 7 == 224 and 2 ** 3 * 7 ** 2 == 8 * 49 == 392 and 2 ** 2 * 3 * 7 == 84 == 12 * 7
said("sol1-shapes", 1, "12 alone, 6 times 2, and 4 times 3"); said("sol1-shapes", 2, "3 times 2 times 2", len(B))
said("sol1-build", 2, 32, 224); said("sol1-build", 3, 49, 392); said("sol1-compare", 1, 84)
divs = [k for k in range(1, 25) if 24 % k == 0]; assert len(divs) == 8 == 4 * 2
said("sol1-recipe", 1, "1, 2, 3, 4, 6, 8, 12 and 24"); assert [k for k in range(1, 7) if 6 % k == 0] == [1, 2, 3, 6]
hidden(84, "sol1-compare")
# solution 2: divisor pairs as spoken
pairs = lambda n: [f"{a} and {n // a}" for a in range(1, n) if n % a == 0 and a * a <= n]
said("sol2", 1, ", ".join(pairs(56))); said("sol2", 2, ", ".join(pairs(70)))
assert ", ".join(pairs(84)) == "1 and 84, 2 and 42, 3 and 28, 4 and 21, 6 and 14, 7 and 12"
said("sol2", 3, ", ".join(pairs(84)[:3])); said("sol2", 4, ", ".join(pairs(84)[3:]))
assert [d(int(c)) for c in CH] == [8, 8, 12, 10, 12] and CH == sorted(CH) == [56, 70, 84, 112, 140]
assert not any(84 % k == 0 for k in range(8, 12)) and 12 * 7 < min(B[:3])
# traps
assert 2 ** 4 * 7 == 112 and 5 * 2 == 10 and 2 ** 2 * 5 * 7 == 140 and d(60) == 12 and 60 % 7 and 60 < 84
# variant
assert first(11, 8) == 66 and shapes(8) == [[8], [4, 2], [2, 2, 2]] and [best(s, 11) for s in shapes(8)] == [11 ** 7, 88, 66] and 2 * 3 * 11 == 66
said("variant-answer", 2, 88); said("variant-answer", 5, 66); hidden(66, "variant-answer")
assert first(13, 8) == 78                                   # the recap's take-home number exists (not spoken)
print("answer 84 (C); variant 66: all checks pass")
