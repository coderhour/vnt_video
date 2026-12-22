"""Verify amc_practice_amc10_mock_test_template:c2-092 and its variant.

f: Z -> Z with f(f(n)) = n + 2 and |f(n) - n| <= 10. How many such f?  Bank answer: 9 (choice B, index 1).
Run: python3 verify.py   (well under a second)
"""

# ---------- 1. brute force on a window ----------
# f on [-L, L], |f(n) - n| <= bound, f(f(n)) = n + shift whenever f(n) lies in the window.
# DFS over the centre values f(-2..3) with propagation; every centre pattern must extend to the whole window.
# These are only NECESSARY conditions, so the window count is an upper bound on the true count of centre patterns.
def window_patterns(shift, bound, L, centre=(0, 1, -1, 2, -2, 3)):
    W = list(range(-L, L + 1))

    def propagate(f, n, m):
        st = [(n, m)]
        while st:
            n, m = st.pop()
            if not (-L <= n <= L):
                continue
            if abs(m - n) > bound:
                return False
            if n in f:
                if f[n] != m:
                    return False
                continue
            f[n] = m
            st.append((m, n + shift))  # f(f(n)) = n + shift  =>  f(m) = n + shift
        return True

    def exists(f):
        un = [n for n in W if n not in f]
        if not un:
            return True
        n = min(un, key=abs)
        for m in range(n - bound, n + bound + 1):
            g = dict(f)
            if propagate(g, n, m) and exists(g):
                return True
        return False

    pats = set()

    def dfs(f):
        un = [n for n in centre if n not in f]
        if not un:
            if exists(f):
                pats.add(tuple(f[n] for n in centre))
            return
        n = un[0]
        for m in range(n - bound, n + bound + 1):
            g = dict(f)
            if propagate(g, n, m):
                dfs(g)

    dfs({})
    return pats


# ---------- 2. the claimed family: evens hop c, odds hop shift - c, c odd ----------
def make_f(c, shift):
    return lambda n: n + c if n % 2 == 0 else n + (shift - c)


def is_good(f, shift, bound, R=200):
    return all(abs(f(n) - n) <= bound and f(f(n)) == n + shift for n in range(-R, R + 1))


def family(shift, bound):
    return [c for c in range(-bound, bound + 1) if c % 2 == 1 and abs(shift - c) <= bound]


# ---------- main question ----------
cs = family(2, 10)
assert cs == [-7, -5, -3, -1, 1, 3, 5, 7, 9], cs
for c in cs:
    assert is_good(make_f(c, 2), 2, 10), c
# every c from -10..10 (odd or even) other than these fails
for c in range(-12, 13):
    assert is_good(make_f(c, 2), 2, 10) == (c in cs), c

for L in (16, 30, 40):
    pats = window_patterns(2, 10, L)
    # f(0) = c and f(1) = 1 + (2 - c): exactly the 9 functions above
    assert sorted((p[0], p[1] - 1) for p in pats) == [(c, 2 - c) for c in cs], (L, pats)
assert len(cs) == 9
choices = [1, 9, 10, 19, 21]
assert choices.index(len(cs)) == 1  # correct_index 1 -> B

# chain from Solution 1 with c = 3: 0 -> 3 -> 2 -> 5 -> 4 -> 7
f3 = make_f(3, 2)
chain = [0]
for _ in range(5):
    chain.append(f3(chain[-1]))
assert chain == [0, 3, 2, 5, 4, 7]
# backwards: f(-2) = c - 2
for c in cs:
    assert make_f(c, 2)(-2) == c - 2
# the "why" for f(-2): x = f(-2), f(x) = 0, f(0) = x + 2 = c
for c in cs:
    f = make_f(c, 2)
    x = f(-2)
    assert f(x) == 0 and f(0) == x + 2 == c

# even c is impossible: f(c) would be 2c, but must be 2 -> c = 1, not even
for c in range(-10, 11, 2):
    assert 2 * c != 2
# c = 2 (trap D example): zero hops to 2, two hops to 4, so f(f(0)) = 4, not 2
f2 = make_f(2, 2)
assert f2(0) == 2 and f2(2) == 4 and f2(f2(0)) != 2

# ---------- traps ----------
assert [c for c in [1]] == [1]                                       # A: only f(n) = n + 1 (c = 1)
trapC = [c for c in range(-10, 11) if c % 2 == 1]                   # C: odd c, only |c| <= 10
assert trapC == list(range(-9, 10, 2)) and len(trapC) == 10
assert 2 - (-9) == 11                                                # c = -9: odd numbers hop 11, too far
assert not is_good(make_f(-9, 2), 2, 10)
trapD = [c for c in range(-10, 11) if abs(2 - c) <= 10]             # D: both bounds, forgets odd
assert trapD == list(range(-8, 11)) and len(trapD) == 19
trapE = list(range(-10, 11))                                         # E: neither
assert len(trapE) == 21
# bound arithmetic: |2 - c| <= 10  <=>  -8 <= c <= 12
assert [c for c in range(-30, 31) if abs(2 - c) <= 10] == list(range(-8, 13))

# ---------- variant: f(f(n)) = n - 2, |f(n) - n| <= 6 ----------
vs = family(-2, 6)
assert vs == [-5, -3, -1, 1, 3], vs
for c in range(-8, 9):
    assert is_good(make_f(c, -2), -2, 6) == (c in vs), c
assert [c for c in range(-30, 31) if abs(-2 - c) <= 6] == list(range(-8, 5))
assert 2 * (-1) == -2  # even c would need 2c = -2, c = -1: not even
for L in (14, 30):
    pats = window_patterns(-2, 6, L)
    assert sorted((p[0], p[1] - 1) for p in pats) == [(c, -2 - c) for c in vs], (L, pats)
assert len(vs) == 5

print("main: c in", cs, "->", len(cs), "functions (choice B)")
print("variant: c in", vs, "->", len(vs), "functions")
print("all checks passed")
