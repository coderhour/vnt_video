"""2026-12-24-thirty-squares-over-cube (amc_practice_amc8_arithmetic_template:c1-725): (1^2+...+30^2)/30^3, closest choice."""
from fractions import Fraction as F
choices = [F(3, 100), F(1, 10), F(35, 100), F(1, 2), F(1)]; correct_index = 2
sq = [k * k for k in range(1, 31)]; top = sum(sq); bot = 30 ** 3; ans = F(top, bot)
near = lambda v: min(range(5), key=lambda i: abs(v - choices[i]))
assert top == 9455 and bot == 27000 and near(ans) == correct_index and sq[-1] == 900 and sq[:3] == [1, 4, 9]
def stacks(n):
    """triangle: row r holds r copies of r; three turns with the 1 at each corner. barycentric (a,b,c), a+b+c = n-1."""
    return {(a, b, n - 1 - a - b): (n - a, n - b, n - (n - 1 - a - b)) for a in range(n) for b in range(n - a)}
for n in (3, 10, 30):
    S = stacks(n); assert len(S) == n * (n + 1) // 2
    assert sorted(v[0] for v in S.values()) == sorted(r for r in range(1, n + 1) for _ in range(r))
    assert all(sum(v[i] for v in S.values()) == sum(k * k for k in range(1, n + 1)) for i in range(3))
    assert {sum(v) for v in S.values()} == {2 * n + 1} and sorted(S[(n - 1, 0, 0)]) == sorted([1, n, n])
    for (a, b, c), v in S.items():               # a step to any neighbour: same, +1, -1
        for d in ((1, -1, 0), (0, 1, -1), (1, 0, -1)):
            w = S.get((a + d[0], b + d[1], c + d[2]))
            if w: assert sorted(x - y for x, y in zip(w, v)) == [-1, 0, 1]
assert sum(range(1, 31)) == 15 * 31 == 465 and 465 * 61 == 28365 == 3 * top
assert divmod(top, 270) == (35, 5) and bot // 100 == 270
for n in range(1, 60): assert n * (n + 1) * (2 * n + 1) % 6 == 0 and n * (n + 1) * (2 * n + 1) // 6 == sum(k * k for k in range(1, n + 1))
# solution 2: groups of five
up = [(5 * ((k + 4) // 5)) ** 2 for k in range(1, 31)]; dn = [(5 * ((k - 1) // 5)) ** 2 for k in range(1, 31)]
assert sorted(set(up)) == [25, 100, 225, 400, 625, 900] and sorted(set(dn)) == [0, 25, 100, 225, 400, 625]
assert all(d < s <= u for d, s, u in zip(dn, sq, up)) and sum(up) == 11375 and sum(dn) == 6875
lo, hi = F(6875, bot), F(11375, bot)
assert round(lo * 100) == 25 and round(hi * 100) == 42 and (choices[1] + choices[2]) / 2 < lo and hi < (choices[2] + choices[3]) / 2
assert near(lo) == near(hi) == 2                 # the whole true range is nearest to C
# traps
assert F(30 * 900, bot) == 1
no_sq = F(sum(range(1, 31)), 900); assert near(no_sq) == 3 and abs(no_sq - F(1, 2)) < F(2, 100)
assert near(F(900, bot)) == 0 and round(F(900, bot) * 100) == 3
assert F(1, 10) * bot == 2700 and sum(sq[-4:]) > 2700 > sum(sq[-3:])
# variant
v = F(sum(k * k for k in range(1, 11)), 1000)
assert v == F(385, 1000) and sum(range(1, 11)) == 55 and 55 * 21 == 1155 and F(1155, 3 * 1000) == v
print('ok', float(ans), float(v))
