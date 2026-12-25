"""Re-checks every number said or shown in the video. Runs from any directory."""
import json
from collections import Counter
from itertools import combinations, permutations, product
from math import isqrt, prod
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json")


def is_sq(n):
    return isqrt(n) ** 2 == n


def left(n):  # what is left after pulling out square factors
    for k in range(isqrt(n), 0, -1):
        if n % (k * k) == 0:
            return n // (k * k)


def good(digits, length):
    return [t for t in product(digits, repeat=length) if is_sq(prod(t))]


D = range(1, 10)

# the literal question
brute = [n for n in range(1, 1000) if "0" not in str(n) and is_sq(prod(map(int, str(n))))]
by_len = Counter(len(str(n)) for n in brute)
assert len(brute) == 131 and (by_len[1], by_len[2], by_len[3]) == (3, 17, 111)
choices = [111, 120, 131, 140, 147]


def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c4-089":
            return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            r = find(v)
            if r:
                return r


if BANK.exists():
    q = find(json.loads(BANK.read_text()))
    assert [int(c.strip("\\()")) for c in q["choices"]] == choices and choices[q["correct_index"]] == 131

# examples on screen
assert is_sq(2 * 8) and not is_sq(2 * 3)

# families
fam = {}
for d in D:
    fam.setdefault(left(d), []).append(d)
assert fam == {1: [1, 4, 9], 2: [2, 8], 3: [3], 5: [5], 6: [6], 7: [7]}

# solution 1
assert 3 * 3 + 2 * 2 + 4 == 17
three = good(D, 3)
kinds = Counter()
for t in three:
    c = Counter(map(left, t))
    if c == {1: 3}:
        kinds["squares"] += 1
    elif sorted(c.values()) == [1, 2]:
        pair = max(c, key=c.get)
        assert c[1] == 1
        kinds["pair 2/8" if pair == 2 else "pair loner"] += 1
    else:
        assert set(c) == {2, 3, 6}
        kinds["2-3-6"] += 1
assert kinds == {"squares": 27, "pair 2/8": 36, "pair loner": 36, "2-3-6": 12}
assert 2 * 2 * 3 * 3 == 36 and 4 * (3 * 3) == 36 and 2 * 6 == 12
assert [t for t in combinations(fam, 3) if is_sq(prod(t))] == [(2, 3, 6)]
assert [prod(t) for t in combinations((1, 2, 3, 6), 3)] == [6, 12, 18, 36]

# solution 2: sort the 81 first-two-digit pairs, count last digits that fit
pairs, last = Counter(), Counter()
for a, b in product(D, repeat=2):
    fa, fb = left(a), left(b)
    fits = sum(is_sq(a * b * c) for c in D)
    if fa == fb:
        k, want = "match", 3
    elif 1 in (fa, fb):
        k, want = ("sq+2/8", 2) if 2 in (fa, fb) else ("sq+loner", 1)
    elif {fa, fb} <= {2, 3, 6}:
        k, want = "".join(map(str, sorted((fa, fb)))), 2 if {fa, fb} == {3, 6} else 1
    else:
        k, want = "dead", 0
        assert left(a * b) >= 10
    assert fits == want
    pairs[k] += 1
    last[k] += fits
assert sum(pairs.values()) == 81 and pairs["dead"] == 18
assert (pairs["match"], pairs["sq+2/8"], pairs["sq+loner"]) == (17, 12, 24)
assert (pairs["23"], pairs["26"], pairs["36"]) == (4, 4, 2)
assert (last["match"], last["sq+2/8"], last["sq+loner"]) == (51, 24, 24)
assert (last["23"], last["26"], last["36"], last["dead"]) == (4, 4, 4, 0)
assert 51 + 24 + 24 + 12 == 111

# traps
with_zero_two_digit = [n for n in range(10, 100) if n % 10 == 0]
assert len(with_zero_two_digit) == 9 and 131 + 9 == 140
S = set(three)
assert all((b, c, a) in S for a, b, c in S)
assert sorted(t for t in S if len(set(t)) == 1) == [(1, 1, 1), (4, 4, 4), (9, 9, 9)]
assert {(1, 2, 8), (2, 8, 1), (8, 1, 2)} <= S
assert 120 - 20 == 100 and 147 - 20 == 127 and 100 % 3 and 127 % 3 and 111 % 3 == 0

# variant: digits 1 to 6 only
V = range(1, 7)
v = [len(good(V, k)) for k in (1, 2, 3)]
assert v == [2, 8, 38] and sum(v) == 48
assert 2 * 2 + 4 == 8 and 2 ** 3 == 8 and 4 * 2 * 3 == 24 and len(list(permutations((2, 3, 6)))) == 6
assert 8 + 24 + 6 == 38

# script limits
N = json.loads((HERE / "narration.json").read_text())
lines = [l for s in N["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and all(len(l) <= 108 for l in lines), [l for l in lines if len(l) > 108]
print("ok: 3 + 17 + 111 = 131, variant 2 + 8 + 38 = 48;", len(lines), "lines,", sum(map(len, lines)), "chars")
