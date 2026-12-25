"""Checks every number in narration.json / brief.md. Run from anywhere: python3 verify.py"""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent


def is_prime(m):
    """Miller-Rabin. A composite verdict is a proof; the only prime found here (5) is a tiny exact case."""
    if m < 2:
        return False
    small = (2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37)
    for p in small:
        if m % p == 0:
            return m == p
    d, s = m - 1, 0
    while d % 2 == 0:
        d, s = d // 2, s + 1
    for a in small:
        x = pow(a, d, m)
        if x in (1, m - 1):
            continue
        for _ in range(s - 1):
            x = x * x % m
            if x == m - 1:
                break
        else:
            return False
    return True


f = lambda n: n**4 + 4**n
g = lambda n: n**4 + 4 ** (n + 2)
N = range(1, 101)

# Answer: brute force. Choices 0, 1, 2, 3, 50 -> index 1 (B)
assert [n for n in N if is_prime(f(n))] == [1] and f(1) == 5
assert [0, 1, 2, 3, 50].index(1) == 1
assert (f(2), f(3), f(5)) == (32, 145, 1649)
assert all(f(n) % 2 == 0 and f(n) > 2 for n in N if n % 2 == 0)

# Solution 1: 2^n = 2k^2, square minus square, smaller factor (n-k)^2 + k^2
for n in range(1, 101, 2):
    k = 2 ** ((n - 1) // 2)
    assert 2**n == 2 * k * k and 4**n == (2 * k * k) ** 2
    big, cut = n * n + 2 * k * k, 2 * n * k
    assert big**2 == n**4 + 4**n + cut**2
    assert f(n) == big**2 - cut**2 == (big - cut) * (big + cut)
    assert big - cut == (n - k) ** 2 + k * k
    assert (big - cut == 1) == (n == 1)
    if n >= 3:
        assert k >= 2 and big - cut >= 4
assert (25 + 2 * 16, 2 * 5 * 4) == (57, 40) and 57**2 - 40**2 == 3249 - 1600 == 1649 == 17 * 97

# Solution 2: last digits
assert [4**e % 10 for e in range(1, 5)] == [4, 6, 4, 6]
assert [d**4 for d in (1, 3, 7, 9)] == [1, 81, 2401, 6561]
ends5 = [n for n in N if n % 2 and n % 5]
assert len(ends5) == 40 and all(f(n) % 10 == 5 for n in ends5)
left = [n for n in N if n % 2 and n % 5 == 0]
assert left == list(range(5, 100, 10)) and len(left) == 10 and all(f(n) % 10 == 9 for n in left)

# Hook number (n = 95) and trap cards
assert len(str(f(95))) == 58
k95 = 2**47
assert f(95) == ((95 - k95) ** 2 + k95**2) * ((95 + k95) ** 2 + k95**2)
assert str(f(95)) in (HERE / "brief.md").read_text().replace(" ", "").replace("\n", "")
assert f(15) == 1073792449 == 29153 * 36833 == 32993**2 - 3840**2
assert f(3) == 5 * 29

# Variant: n^4 + 4^(n+2) -> 0
assert not any(is_prime(g(n)) for n in N)
assert g(1) == 65 == 5 * 13 and (1 - 2) ** 2 + 2**2 == 5
for n in range(1, 101, 2):
    k = 2 ** ((n + 1) // 2)
    assert 2 ** (n + 2) == 2 * k * k and k >= 2
    small = (n - k) ** 2 + k * k
    assert small >= 4 and g(n) == small * ((n + k) ** 2 + k * k)

# Script contract
nar = json.loads((HERE / "narration.json").read_text())
lines = [t for s in nar["scenes"] for t in s["lines"]]
assert len(lines) <= 60 and set(nar["captions"]) <= set(lines)
assert all(len(nar["captions"].get(t, t)) <= 105 for t in lines)
print("all checks pass;", len(lines), "lines; n=95:", f(95))
