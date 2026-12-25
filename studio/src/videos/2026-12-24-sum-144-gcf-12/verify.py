"""amc_practice_amc8_mixed_template:c1-390: a<b, gcd 12, sum 144."""
import json
from math import gcd
r = json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mixed_template.json"))
q = next(q for q in (r.get("questions") or [x for d in r["rounds"] for x in d["questions"]]) if q["id"] == "c1-390")
C = [int(c.strip("\\()")) for c in q["choices"]]
assert C == [2, 4, 5, 6, 11]
pairs = lambda s, g: [(a, s - a) for a in range(1, s) if a < s - a and gcd(a, s - a) == g]
G = pairs(144, 12); ans = len(G)
assert G == [(12, 132), (60, 84)] and C.index(ans) == q["correct_index"] == 0
# solution 1
L = [(a, 144 - a) for a in range(12, 72, 12)]
assert L == [(12, 132), (24, 120), (36, 108), (48, 96), (60, 84)] and 144 // 2 == 72
assert [gcd(*p) for p in L] == [12, 24, 36, 48, 12]
assert 84 - 60 == 24 and 60 % 24 and [d for d in range(13, 25) if 24 % d == 0] == [24]
# solution 2
P = [(x, 12 - x) for x in range(1, 12)]
assert 144 // 12 == 12 and [x for x in range(1, 6) if gcd(x, 12) > 1] == [2, 3, 4]
assert [(x, y) for x, y in P if x < y and gcd(x, y) == 1] == [(1, 11), (5, 7)]
assert [(12 * x, 12 * y) for x, y in ((1, 11), (5, 7))] == G
# traps
assert len(L) == C[2] and len(P) == C[4]
assert len([p for p in P if gcd(*p) == 1]) == C[1] == 2 * ans
assert len(L + [(72, 72)]) == C[3] and gcd(72, 72) == 72
# variant
V = pairs(150, 10)
assert V == [(10, 140), (20, 130), (40, 110), (70, 80)] and 150 // 10 == 15 and 2 * 7 < 15 < 2 * 8
assert [x for x in range(1, 8) if gcd(x, 15) > 1] == [3, 5, 6]
assert [(x, 15 - x) for x in range(1, 8) if gcd(x, 15) == 1] == [(1, 14), (2, 13), (4, 11), (7, 8)]
assert all(gcd(x, y) == gcd(x, 12) for x, y in P)  # a factor shared by x and 12 is shared by x and y
assert max(d for d in range(1, 24) if 24 % d == 0) == 12 and 60 % 12 == 84 % 12 == 0
print("answer 2 (A), variant 4")
