"""Verify 2026-12-24-seven-among-twelve-divisors (amc_practice_amc8_mock_test_template:c2-793)."""
import json, re, sys
from itertools import *
from math import prod
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[3] / ".claude/skills/math-explainer/scripts")); import tts
N = json.loads((HERE / "narration.json").read_text())
CAP = {s["id"]: [N["captions"].get(l) or tts.caption(l, True) for l in s["lines"]] for s in N["scenes"]}
def said(scene, i, *parts):
    """every derived string is in that line's caption"""
    for p in parts: assert re.search(r"(?<!\w)" + re.escape(str(p)) + r"(?!\w)", CAP[scene][i]), (scene, i, p, CAP[scene][i])
def hidden(x, upto):
    """x is spoken nowhere before line 0 of `upto` (the choice row excepted)"""
    for s in CAP:
        if s == upto: return
        if s != "question": assert not any(re.search(rf"\b{x}\b", c) for c in CAP[s]), (x, s)
bank, qid = "amc_practice_amc8_mock_test_template:c2-793".split(":")
q = next(x for x in json.loads(Path(f"/home/brad/code/vnt/priv/quiz_banks/{bank}.json").read_text())["questions"] if x["id"] == qid)
CH = [int(c.strip("\\()")) for c in q["choices"]]; ANS = CH[q["correct_index"]]
L = "ABCDE"
def trap(line, value, letter):
    """that trap line names this choice's letter and value"""
    assert CH[L.index(letter)] == value != ANS; said("traps", line, value, letter)
D = lambda n: [k for k in range(1, n + 1) if n % k == 0]
d = lambda n: len(D(n))
first = lambda m, k: next(n for n in count(m, m) if d(n) == k)
assert first(7, 12) == 84 == ANS and q["correct_index"] == 2
def shapes(n, top=None):
    return [[]] if n == 1 else [[f, *r] for f in range(min(n, top or n), 1, -1) if n % f == 0 for r in shapes(n // f, f)]
def best(shape, must):
    """smallest number of this shape that uses the prime `must`"""
    return min(prod(p ** (e - 1) for p, e in zip(ps, shape)) for ps in permutations([2, 3, 5, 7, 11, 13], len(shape)) if must in ps)
assert shapes(12) == [[12], [6, 2], [4, 3], [3, 2, 2]]
B = [best(s, 7) for s in shapes(12)]; assert B == [7 ** 11, 2 ** 5 * 7, 2 ** 3 * 7 ** 2, 2 ** 2 * 3 * 7] == [7 ** 11, 224, 392, 84]
said("sol1-shapes", 1, "12 alone, 6 times 2, and 4 times 3"); said("sol1-shapes", 2, "3 times 2 times 2", len(B))
said("sol1-build", 2, 32, 224); said("sol1-build", 3, 49, 392); said("sol1-compare", 0, "12 times 7"); said("sol1-compare", 1, 84, "C"); hidden(84, "sol1-compare")
j = lambda n: ", ".join(map(str, D(n)[:-1])) + f" and {n}"
said("sol1-recipe", 1, j(24), d(24)); said("asked", 0, j(6), 4); assert d(24) == 8 == 4 * 2
# solution 2: 7 x k
assert all(d(7 * k) == 2 * d(k) for k in range(1, 200) if k % 7)
assert max(d(k) for k in range(1, 12)) == 4 and d(12) == 6; said("sol2", 3, "up to 11", 4, j(12)); assert d(49) == 3 and [7 * k for k in range(1, 15) if k % 7 == 0] == [49, 98] and 98 > 84; said("sol2", 4, 49, 3, 98); said("sol2", 5, "7 times 12", 84)
# traps
assert all(d(c) == 12 for c in CH) and CH == [60, 72, 84, 90, 126]; said("traps", 0, "all 5 choices", 12)
assert first(1, 12) == 60 and 60 % 7; trap(1, 60, "A"); assert 72 % 7 == 2 and 90 % 7 == 6; said("traps", 2, "72 leaves 2", "90 leaves 6", "B", "D")
assert (CH.index(72), CH.index(90)) == (1, 3) and 126 % 7 == 0 and 126 == 2 * 3 ** 2 * 7; trap(3, 126, "E")
# variant
assert first(5, 9) == 100 and shapes(9) == [[9], [3, 3]] and [best(s, 5) for s in shapes(9)] == [5 ** 8, 100] and 4 * 25 == 100
said("variant-answer", 0, "9 alone, and 3 times 3"); said("variant-answer", 3, "4 times 25"); said("variant-answer", 5, 100); hidden(100, "variant-answer")
assert first(3, 9) == 36                                    # the recap's take-home number exists (not spoken)
print("answer 84 (C); variant 100: all checks pass")
