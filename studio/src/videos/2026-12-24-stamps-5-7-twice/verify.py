"""verify.py for 2026-12-24-stamps-5-7-twice (amc_practice_amc8_counting_template:c1-663).
Brute force of every number the narration states."""
def combos(n, s=5, t=7):
    return [((n - t*b)//s, b) for b in range(n//t + 1) if (n - t*b) % s == 0] if n >= 0 else []
def ways(n, s=5, t=7): return len(combos(n, s, t))

W = {n: ways(n) for n in range(1, 51)}
two = [n for n in W if W[n] == 2]
assert two == [35, 40, 42, 45, 47, 49, 50]
choices = [6, 7, 8, 12, 15]
assert choices[1] == len(two) == 7            # correct_index 1
assert max(W.values()) == 2                   # nothing has three
# asked
assert combos(12) == [(1, 1)]
# sol1: layers by number of sevens
layer = lambda b: [n for n in range(7*b, 51, 5) if n >= 1]
assert layer(0) == list(range(5, 51, 5))
assert layer(1)[:3] == [7, 12, 17] and layer(1)[-1] == 47
assert layer(2)[:2] == [14, 19] and layer(2)[-1] == 49
assert layer(3) == [21, 26, 31, 36, 41, 46] and layer(4) == [28, 33, 38, 43, 48]
dots = dict.fromkeys(range(1, 51), 0)
for b in range(5):
    for n in layer(b): dots[n] += 1
assert max(dots.values()) == 1                # no amount has two dots yet
assert layer(5) == [35, 40, 45, 50] and layer(6) == [42, 47] and layer(7) == [49] and 8*7 > 50
for b in (5, 6, 7):
    for n in layer(b):
        assert dots[n] == 1                   # each is a second dot
        dots[n] += 1
assert dots == W and 4 + 2 + 1 == 7
# sol2
assert 7*5 == 5*7 == 35
assert [7*k for k in (1, 2, 3, 4)] == [7, 14, 21, 28] and all(7*k % 5 for k in (1, 2, 3, 4))   # no smaller swap
for n in range(1, 500):
    bs = [b for _, b in combos(n)]
    assert all((x - y) % 5 == 0 for x in bs for y in bs)
    assert (ways(n) >= 2) == (ways(n - 35) >= 1)
    assert (ways(n) >= 3) == (ways(n - 70) >= 1)
left = [k for k in range(0, 16) if ways(k)]
assert left == [0, 5, 7, 10, 12, 14, 15] and [k + 35 for k in left] == two and 50 - 35 == 15
# traps as spoken
assert len([k for k in left if k]) == 6                       # 6: forgot zero
assert combos(35) == [(7, 0), (0, 5)]
m5 = [n for n in range(35, 51) if n % 5 == 0]; m7 = [n for n in range(35, 51) if n % 7 == 0]
assert set(m5) | set(m7) | {47} == set(two) and len(two) + 1 == 8   # 8: 35 counted twice
assert len(m5) + len(m7) + 1 == 8
empty = [n for n in W if W[n] == 0]
assert empty == [1, 2, 3, 4, 6, 8, 9, 11, 13, 16, 18, 23] and len(empty) == 12  # 12
assert len(range(36, 51)) == 15                               # 15: every amount after 35
assert combos(36) == [(3, 3)] and ways(1) == 0
# variant: 4 and 9 cents, 1..60
V = [n for n in range(1, 61) if ways(n, 4, 9) == 2]
assert 9*4 == 4*9 == 36 and 72 > 60 and 60 - 36 == 24
assert max(ways(n, 4, 9) for n in range(1, 61)) == 2
r = [[k for k in range(9*b, 25, 4)] for b in range(3)]
assert r == [[0, 4, 8, 12, 16, 20, 24], [9, 13, 17, 21], [18, 22]] and 27 > 24
assert sorted(k + 36 for x in r for k in x) == V and len(V) == 7 + 4 + 2 == 13
print("OK: answer 7 (B), variant 13", V)
