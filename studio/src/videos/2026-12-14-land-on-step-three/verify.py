"""Verify amc_practice_amc8_counting_template:c1-809 (Lily, 6 steps, moves of 1 or 2, P(stands on step 3))."""
from fractions import Fraction as F
from itertools import product


def climbs(n):
    """All move lists (1s and 2s) summing to n."""
    out = []
    def go(left, path):
        if left == 0:
            out.append(tuple(path)); return
        for m in (1, 2):
            if m <= left:
                go(left - m, path + [m])
    go(n, [])
    return out


def stands(c):
    s, pos = 0, set()
    for m in c:
        s += m; pos.add(s)
    return pos


def ways(n):
    return len(climbs(n))


def p_step(n, k):
    cs = climbs(n)
    return F(sum(k in stands(c) for c in cs), len(cs))


# --- main question ---
CH = [F(3, 13), F(1, 2), F(8, 13), F(9, 13), F(10, 13)]
CORRECT = 3
all6 = climbs(6)
assert len(all6) == 13
hit = [c for c in all6 if 3 in stands(c)]
miss = [c for c in all6 if 3 not in stands(c)]
ans = F(len(hit), len(all6))
assert ans == F(9, 13) == CH[CORRECT], ans
print("answer", ans, "choice D", [c for c in hit])

# ladder 1, 2, 3, 5, 8, 13 (ways to step 1..6), as spoken
assert [ways(k) for k in range(1, 7)] == [1, 2, 3, 5, 8, 13]
assert ways(1) + ways(2) == ways(3)          # 1 + 2 = 3 (not spoken as a sum, but the rule)
assert ways(3) + ways(2) == 5 and ways(4) + ways(3) == 8 and ways(5) + ways(4) == 13
# ways to step 3 listed: 1+1+1, 1+2, 2+1 ; ways to step 2: 1+1, 2
assert set(climbs(3)) == {(1, 1, 1), (1, 2), (2, 1)}
assert set(climbs(2)) == {(1, 1), (2,)}
# split: up to 3 (3 ways) x from 3 to 6 (3 ways) = 9, and the split is a bijection
assert ways(3) * ways(6 - 3) == 9 == len(hit)
assert {a + b for a, b in product(climbs(3), climbs(3))} == set(hit)
# solution 2: misses = stand on 2, jump 2->4, finish 4->6: 2 x 2 = 4 ; 13 - 4 = 9
assert all(2 in stands(c) and 4 in stands(c) for c in miss)
assert ways(2) * ways(2) == 4 == len(miss) and 13 - 4 == 9
# example way in 'asked': two, one, two, one adds to 6 and stands on 3
assert sum((2, 1, 2, 1)) == 6 and 3 in stands((2, 1, 2, 1))

# --- traps ---
assert F(ways(3), 13) == CH[0]                          # 3/13: only ways to reach step 3
assert F(1, 2) == CH[1] and (len(hit), len(miss)) == (9, 4)   # "lands or jumps" as 2 equal cases; really 9 vs 4
# 10/13: floor counted as step one -> really step two: 2 ways up x 5 ways from 2 to 6
assert ways(2) * ways(4) == 10 and p_step(6, 2) == CH[4] == p_step(6, 4)
assert ways(4) == 5                                     # "five ways from two to six" (4 steps)
# 8/13: step five: 8 ways up x 1 way on
assert ways(5) * ways(1) == 8 and p_step(6, 5) == CH[2] == p_step(6, 1)
# no choice equals the coin-flip model (each move 1/2): P = 5/8
pc = {0: F(1)}
for k in range(1, 4):
    pc[k] = F(1, 2) * pc.get(k - 1, 0) + (F(1, 2) * pc[k - 2] if k >= 2 else 0)
assert pc[3] == F(5, 8) and pc[3] not in CH
print("step chances", [p_step(6, k) for k in range(1, 6)])

# --- variant: 7 steps, stand on step 4 ---
assert ways(7) == 21 and ways(6) + ways(5) == 21          # eight plus thirteen
assert ways(4) == 5 and ways(3) == 3 and 5 * 3 == 15
assert ways(3) * ways(2) == 6 and 21 - 6 == 15           # misses check: 3 ways to step 3 x 2 ways from 5 to 7
v = p_step(7, 4)
assert v == F(15, 21) == F(5, 7), v
print("variant", v)

# off-scale check: no lengths/areas in the figure (a plain staircase of equal steps), nothing to land near 9/13.
print("all checks pass")
