"""Verify amc_practice_amc10_mock_test_template:c2-111 (five couples, 10 chairs, next to or across)."""
from itertools import permutations
from math import factorial


def seatings(n):
    """Brute force: n couples, 2n chairs in a circle, alternate M/W, each next to or across from partner.
    Returns (labelled seatings, seatings up to rotation)."""
    N = 2 * n
    good = []
    for start in (0, 1):  # men on even or odd chairs
        mchairs = list(range(start, N, 2))
        wchairs = list(range(1 - start, N, 2))
        for mp in permutations(range(n)):
            for wp in permutations(range(n)):
                seat = [None] * N
                for c, m in zip(mchairs, mp):
                    seat[c] = ('M', m)
                for c, w in zip(wchairs, wp):
                    seat[c] = ('W', w)
                ok = True
                for c in mchairs:
                    m = seat[c][1]
                    wc = wchairs[wp.index(m)]
                    d = (wc - c) % N
                    if d not in (1, N - 1, n):
                        ok = False
                        break
                if ok:
                    good.append(tuple(seat))
    canon = {min(s[r:] + s[:r] for r in range(N)) for s in good}
    return len(good), len(canon)


def matchings(n):
    """All splits of 2n chairs into pairs of neighbours or opposite chairs."""
    N = 2 * n
    out = []

    def rec(free, cur):
        if not free:
            out.append(tuple(cur))
            return
        a = min(free)
        for b in ((a + 1) % N, (a - 1) % N, (a + n) % N):
            if b in free and b != a:
                p = tuple(sorted((a, b)))
                rec(free - {a, b}, cur + [p])

    rec(frozenset(range(N)), [])
    return sorted(set(tuple(sorted(m)) for m in out))


def across(m, n):
    return sum(1 for a, b in m if (b - a) == n)


# ---- main question ----
lab, rot = seatings(5)
print('labelled', lab, 'up to rotation', rot)
assert lab == 3120 and rot == 312
M = matchings(5)
assert len(M) == 13
by_k = {k: sum(1 for m in M if across(m, 5) == k) for k in range(6)}
print('splits by number of across pairs', by_k)
assert by_k == {0: 2, 1: 5, 2: 0, 3: 5, 4: 0, 5: 1}
assert 13 * 2 * factorial(5) // 10 == 312
choices = [156, 192, 288, 312, 4992]
assert choices.index(312) == 3  # correct_index 3 (D)

# Solution 2: pin Mr. A on chair 0; where can Mrs. A be?
part = {b: sum(1 for m in M if (0, b) in m) for b in (1, 9, 5)}
print("Mrs. A at chair 1 / 9 / 5 (across):", part)
assert part == {1: 4, 9: 4, 5: 5}
# across case = domino tilings of a 2x4 ladder: 1,2,3,5
t = [1, 1]
for _ in range(3):
    t.append(t[-1] + t[-2])
assert t[4] == 5
assert 13 * factorial(4) == 312

# the 4 splits with Mrs. A next to Mr. A at chair 1
print('Mrs A at 1:', [m for m in M if (0, 1) in m])
# k=3 splits: the two unused diameters are neighbours (cyclically, with the twist)
print('k=3 splits:', [m for m in M if across(m, 5) == 3])

# ---- traps ----
assert 13 * factorial(5) // 10 == 156        # A: forgot men odd OR even
assert 8 * 2 * factorial(5) // 10 == 192     # B: missed the 5 three-across splits (2+5+1)
assert 12 * 2 * factorial(5) // 10 == 288    # C: missed the all-across split (2+5+5)
assert 13 * 2 ** 5 * factorial(5) // 10 == 4992  # E: x2 per couple breaks alternation
assert lab == 3120                            # forgetting rotations (not a choice)

# ---- variant: 3 couples, 6 chairs ----
lab3, rot3 = seatings(3)
M3 = matchings(3)
by3 = {k: sum(1 for m in M3 if across(m, 3) == k) for k in range(4)}
print('variant: splits', len(M3), by3, 'seatings', rot3)
assert len(M3) == 6 and by3 == {0: 2, 1: 3, 2: 0, 3: 1}
assert rot3 == 12 and 6 * 2 * factorial(3) // 6 == 12
part3 = {b: sum(1 for m in M3 if (0, b) in m) for b in (1, 5, 3)}
assert part3 == {1: 2, 5: 2, 3: 2} and 6 * factorial(2) == 12

# hook: two across pairs -> 0 splits, three -> 5
assert by_k[2] == 0 and by_k[3] == 5
print('all checks pass')
