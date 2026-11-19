"""Verify 2026-11-16-knights-liars-line (amc_practice_amc8_mock_test_template:c2-788).

11 people; person k says "At most k of us eleven are knights." How many liars?
Choices: 4, 5, 6, 7, 11; correct_index = 1 (5).
"""
from itertools import product

CHOICES = [4, 5, 6, 7, 11]
CORRECT_INDEX = 1


def consistent(n, says_true):
    """Brute force all 2^n knight/liar assignments. says_true(k, K) = is person k's sentence true with K knights.
    Returns the list of consistent assignments (tuples of booleans, True = knight)."""
    out = []
    for a in product([False, True], repeat=n):
        K = sum(a)
        if all(says_true(k, K) == a[k - 1] for k in range(1, n + 1)):
            out.append(a)
    return out


# --- main question: brute force over all 2048 assignments ---
at_most = lambda k, K: K <= k
sols = consistent(11, at_most)
assert len(sols) == 1, sols
a = sols[0]
knights = [k for k in range(1, 12) if a[k - 1]]
liars = [k for k in range(1, 12) if not a[k - 1]]
assert knights == list(range(6, 12)) and liars == list(range(1, 6))
assert len(liars) == CHOICES[CORRECT_INDEX] == 5
print("answer: knights", knights, "liars", liars, "-> 5 liars, choice B")


def true_count(n, K, says_true):
    return sum(says_true(k, K) for k in range(1, n + 1))


# --- hook / asked: person 11's sentence is true for every possible K, so person 11 is a knight ---
assert all(at_most(11, K) for K in range(0, 12))

# --- solution 1: guess and check ---
assert true_count(11, 5, at_most) == 7          # guess 5 -> persons 5..11 -> 7 true (too many)
assert [k for k in range(1, 12) if at_most(k, 5)] == list(range(5, 12))
assert true_count(11, 7, at_most) == 5          # guess 7 -> persons 7..11 -> 5 true (too few)
assert true_count(11, 6, at_most) == 6          # guess 6 -> persons 6..11 -> 6 true: match
assert not at_most(5, 6)                        # person 5 ("at most 5") lies when there are 6 knights
for K in range(0, 12):                          # below 6: too many true; above 6: too few
    t = true_count(11, K, at_most)
    if K < 6:
        assert t > K
    if K > 6:
        assert t < K
# shortcut: true sentences run K..11 -> (11 - K) + 1 = 12 - K of them (K >= 1); 12 - K = K -> K = 6
for K in range(1, 12):
    assert true_count(11, K, at_most) == 12 - K
assert [K for K in range(1, 12) if 12 - K == K] == [6]
assert 11 - 6 == 5

# --- solution 2: split the line ---
# truth is monotone: if person k is true, every person after k is true
for K in range(0, 12):
    for k in range(1, 11):
        if at_most(k, K):
            assert at_most(k + 1, K)
# person 1 a knight -> all 11 knights, but person 1 allows at most 1 -> contradiction
assert not at_most(1, 11)
# liars = persons 1..L. last liar L lies: 11 - L > L  <=>  11 > 2L  <=>  L <= 5
assert [L for L in range(1, 11) if 11 - L > L] == [1, 2, 3, 4, 5]
# first knight L+1 tells truth: 11 - L <= L + 1  <=>  10 <= 2L  <=>  L >= 5
assert [L for L in range(1, 11) if 11 - L <= L + 1] == list(range(5, 11))
assert [L for L in range(1, 11) if 11 - L > L and 11 - L <= L + 1] == [5]

# --- traps ---
assert CHOICES[2] == 6 == len(knights)          # C: knights instead of liars
assert CHOICES[3] == 7 == true_count(11, 5, at_most)   # D: stop after guess 5 (7 true sentences)
assert CHOICES[0] == 4 == 11 - true_count(11, 5, at_most)  # A: same first guess, 11 - 7
# E: all 11 liars -> 0 knights -> every sentence true -> liars telling the truth: impossible
assert CHOICES[4] == 11 and true_count(11, 0, at_most) == 11
assert not any(sum(s) == 0 for s in sols)
# none of the wrong choices is consistent
for c in CHOICES:
    if c != 5:
        assert not any(11 - sum(s) == c for s in sols)

# --- variant: 14 people, person k says "Fewer than k of us fourteen are knights." ---
fewer = lambda k, K: K < k
vs = consistent(14, fewer)
assert len(vs) == 1, vs
vk = [k for k in range(1, 15) if vs[0][k - 1]]
assert vk == list(range(8, 15))
assert 14 - len(vk) == 7
assert [k for k in range(1, 15) if fewer(k, 7)] == list(range(8, 15))
assert true_count(14, 7, fewer) == 7
assert true_count(14, 6, fewer) == 8            # 6 knights -> 8 true, too many
assert true_count(14, 8, fewer) == 6            # 8 knights -> 6 true, too few
assert not fewer(7, 7)                          # person 7 lies with exactly 7 knights
print("variant: knights", vk, "-> 7 liars")

print("all checks passed")
