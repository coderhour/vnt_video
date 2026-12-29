"""GCF 6, LCM 180: smallest sum."""
import json, math, re
_b, _q = "amc_practice_amc8_number_theory_template:c1-405".split(":")
Q = next(q for q in json.load(open(f"/home/brad/code/vnt/priv/quiz_banks/{_b}.json"))["questions"] if q["id"] == _q)
CH = [int(re.search(r"\d+", c)[0]) for c in Q["choices"]]
ANS = CH[Q["correct_index"]]
def pairs(g, l): return [(a, b) for a in range(1, l+1) if l % a == 0 for b in range(a, l+1) if l % b == 0 and math.gcd(a, b) == g and math.lcm(a, b) == l]
def splits(n): return [(x, n//x) for x in range(1, n+1) if n % x == 0 and x <= n//x]
P = pairs(6, 180)
assert P == [(6, 180), (12, 90), (18, 60), (30, 36)]
sums = [a+b for a, b in P]
assert min(sums) == 66 == ANS and Q["correct_index"] == 1 and CH == [36, 66, 78, 102, 186]
S = splits(180 // 6)
assert S == [(1, 30), (2, 15), (3, 10), (5, 6)] and [x+y for x, y in S] == [31, 17, 13, 11] and all(math.gcd(*s) == 1 for s in S)
assert [(6*x, 6*y) for x, y in S] == P and 2*3*5 == 30
# solution 2
assert 6*180 == 1080 == 30*36 and 36 - 30 == 6 and all(a*b == 1080 for a, b in P)
assert all((a+b > c+d) == (b-a > d-c) for a, b in P for c, d in P)            # closer = smaller sum
near = sorted((b-a, a+b) for a in range(1, 1081) if 1080 % a == 0 for b in [1080//a] if a <= b)
assert [s for _, s in near] == sorted(s for _, s in near)
assert not any(math.gcd(a, a) == 6 and math.lcm(a, a) == 180 for a in range(1, 181))
# traps
assert CH[0] == max(P[3]) and CH[2] == sum(P[2]) and CH[3] == sum(P[1]) and CH[4] == sum(P[0]) == 6 + 180 == max(sums)
# variant: GCF 10, LCM 360
V = splits(360 // 10)
assert V == [(1, 36), (2, 18), (3, 12), (4, 9), (6, 6)] and [math.gcd(*s) for s in V] == [1, 2, 3, 1, 6]
pv = pairs(10, 360)
assert pv == [(10, 360), (40, 90)] and min(map(sum, pv)) == 130 and 4 + 9 == 13
# solution 2: the pair found from the product really fits both clues; x and y both even gives 12 in both
assert math.gcd(30, 36) == 6 and math.lcm(30, 36) == 180
assert all((6*x) % 12 == 0 == (6*y) % 12 for x in range(2, 40, 2) for y in range(2, 40, 2))
# blank bars in the `asked` scene are off-scale: no bar (or part), read against a clue as a ruler or against another bar, points to the answer
src = open(__file__.replace("verify.py", "Composition.tsx")).read()
B = json.loads(re.search(r"const BLANK = (\[\[.*?\]\]);", src)[1])
assert len(B) == 3 and min(map(sum, B)) == sum(B[2])
def near_pair(p, q): return min(abs(p/q - a/b) for a, b in P) < 0.02
assert not any(near_pair(p, q) for p, q in B)
L = sorted(map(sum, B))
assert all(min(CH, key=lambda c: abs(c - 180 * L[0] / x)) != ANS for x in L[1:])
print("OK: 66 (index 1), variant 130")
