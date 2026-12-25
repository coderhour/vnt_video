"""c1-283: divisors d of 10^6 with 10^6/d a square or a cube. Answer 21 (index 2, C). Variant 10^4 -> 12."""
import json, os
from math import isqrt

CHOICES, IDX = [16, 20, 21, 25, 49], 2
sq = lambda n: isqrt(n) ** 2 == n
cu = lambda n: any((round(n ** (1 / 3)) + k) ** 3 == n for k in (-1, 0, 1))
def divs(n): return sorted({x for d in range(1, isqrt(n) + 1) if n % d == 0 for x in (d, n // d)})
def e(n, p):
    k = 0
    while n % p == 0: n //= p; k += 1
    return k
N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))
S = {s["id"]: s["lines"] for s in N["scenes"]}

M = 10 ** 6; F = divs(M)
ds = [d for d in F if sq(M // d) or cu(M // d)]
assert len(ds) == CHOICES[IDX] == 21
# flip: d -> M/d is one-to-one onto the factors; d = 8 gives 50^3
assert sorted(M // d for d in F) == F and M // 8 == 125000 == 50 ** 3 and 8 in ds
assert M == 2 ** 6 * 5 ** 6 and len(F) == 49 == 7 * 7
SQ = [f for f in F if sq(f)]; CU = [f for f in F if cu(f)]; BO = [f for f in SQ if cu(f)]
assert SQ == [f for f in F if e(f, 2) in (0, 2, 4, 6) and e(f, 5) in (0, 2, 4, 6)] and len(SQ) == 16
assert CU == [f for f in F if e(f, 2) in (0, 3, 6) and e(f, 5) in (0, 3, 6)] and len(CU) == 9
assert [k for k in range(7) if k % 2 == 0 and k % 3 == 0] == [0, 6]
assert BO == [1, 64, 15625, M] and 2 ** 6 == 64 and 5 ** 6 == 15625 and 16 + 9 - 4 == 21
ONES = "zero one two three four five six seven".split()
def says(scene, i, nums):   # the spoken list, in order
    t = S[scene][i].lower().replace(" or", "").replace(",", "")
    assert " ".join(ONES[k] for k in nums) in t, (scene, i, nums, t)
says("sol1-squares", 1, sorted({e(f, 2) for f in SQ})); says("sol1-cubes", 1, sorted({e(f, 2) for f in CU}))
assert sorted({e(f, 2) for f in BO}) == [0, 6] and "only zero or six" in S["sol1-both"][1]
assert len({(e(f, 2), e(f, 5)) for f in F}) == 49 and all(d * (M // d) == M for d in F)
# solution 2: roots
R2 = [r for r in range(1, 1001) if M % r ** 2 == 0]; R3 = [r for r in range(1, 101) if M % r ** 3 == 0]
R6 = [r for r in range(1, 11) if M % r ** 6 == 0]
assert len(R2) == 16 and all(e(r, 2) <= 3 and e(r, 5) <= 3 for r in R2)
assert R3 == [1, 2, 4, 5, 10, 20, 25, 50, 100] == divs(2 ** 2 * 5 ** 2) and R6 == [1, 2, 5, 10]
assert [r ** 2 for r in R2] == SQ and [r ** 3 for r in R3] == CU and [r ** 6 for r in R6] == BO
assert "one, two, four, five, ten, twenty, twenty-five, fifty, one hundred. Nine!" in S["sol2"][4]
assert "one, two, five, or ten. Four!" in S["sol2"][6]
# traps
assert len(SQ) == CHOICES[0]                                              # A squares only
assert len([d for d in ds if d != M]) == CHOICES[1] and M // M == 1 and sq(1) and cu(1)   # B forgot d = 10^6
assert len(SQ) + len(CU) == CHOICES[3]                                    # D overlap left in
assert len(F) == CHOICES[4] and M // 2 == 500000 and not sq(500000) and not cu(500000)    # E every d
# variant
W = 10 ** 4; G = divs(W); vs = [d for d in G if sq(W // d) or cu(W // d)]
gs = [f for f in G if sq(f)]; gc = [f for f in G if cu(f)]
assert W == 2 ** 4 * 5 ** 4 and len(vs) == 12
assert gs == [1, 4, 16, 25, 100, 400, 625, 2500, 10000] and gc == [1, 8, 125, 1000]
assert all(e(f, p) in (0, 2, 4) for f in gs for p in (2, 5)) and all(e(f, p) in (0, 3) for f in gc for p in (2, 5))
says("variant-answer", 1, sorted({e(f, 2) for f in gs})); assert sorted({e(f, 2) for f in gc}) == [0, 3]
assert [f for f in gs if cu(f)] == [1] and 9 + 4 - 1 == 12
assert S["sol1-both"][-1].endswith("twenty-one! Choice C.") and S["variant-answer"][-1] == "Twelve choices of d!"
print("ok: 21 (C) | variant 12")
