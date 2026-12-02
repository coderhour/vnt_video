"""Checks for 2026-12-01-friends-enemies-linked (amc_practice_amc10_mock_test_template:c2-148).
Six people, each of the 15 pairs friends or enemies (prob 1/2 each). P(friends link everyone AND enemies link everyone)?"""
from fractions import Fraction as F
from itertools import combinations
from math import comb


def pairs(n):
    return list(combinations(range(n), 2))


def linked(n, edges):
    seen, stack = {0}, [0]
    while stack:
        v = stack.pop()
        for a, b in edges:
            for x, y in ((a, b), (b, a)):
                if x == v and y not in seen:
                    seen.add(y); stack.append(y)
    return len(seen) == n


def brute(n):
    P = pairs(n)
    tot = 2 ** len(P)
    friends_linked = both = neither = 0
    for mask in range(tot):
        fr = [p for i, p in enumerate(P) if mask >> i & 1]
        en = [p for i, p in enumerate(P) if not mask >> i & 1]
        f, e = linked(n, fr), linked(n, en)
        friends_linked += f
        both += f and e
        neither += (not f) and (not e)
    return tot, friends_linked, both, neither


# --- brute force, 6 people -------------------------------------------------
tot6, L6, both6, neither6 = brute(6)
assert tot6 == 32768 == 2 ** 15 and comb(6, 2) == 15
assert L6 == 26704
assert neither6 == 0                      # the big idea: both sides never split together
assert F(both6, tot6) == F(645, 1024)

# --- the key fact, proved per pattern for n = 3..6 ------------------------
for n in range(2, 7):
    assert brute(n)[3] == 0, n

# --- the table: split patterns by the size k of person A's friend group ----
L = {1: 1}
rows = {}
for n in range(2, 7):
    terms = [comb(n - 1, k - 1) * L[k] * 2 ** comb(n - k, 2) for k in range(1, n)]
    rows[n] = terms
    L[n] = 2 ** comb(n, 2) - sum(terms)
assert rows[3] == [2, 2] and L[3] == 4
assert rows[4] == [8, 6, 12] and sum(rows[4]) == 26 and L[4] == 38
assert rows[5] == [64, 32, 48, 152] and sum(rows[5]) == 296 and L[5] == 728
assert rows[6] == [1024, 320, 320, 760, 3640] and sum(rows[6]) == 6064 and L[6] == 26704
for n in range(2, 7):
    assert brute(n)[1] == L[n]
# factor check for each 6-person term: C(5,k-1) * L(k) * 2^C(6-k,2)
assert [comb(5, k - 1) for k in range(1, 6)] == [1, 5, 10, 10, 5]
assert [2 ** comb(6 - k, 2) for k in range(1, 6)] == [1024, 64, 8, 2, 1]

# --- finish: 2P - 1 (and the same as 1 - 2 * split) -------------------------
P = F(L[6], 32768)
assert P == F(1669, 2048)
assert 2 * P - 1 == F(645, 1024) == 1 - 2 * F(6064, 32768)
assert 2 * L[6] - 32768 == 20640 and F(20640, 32768) == F(645, 1024)

# --- bank check -------------------------------------------------------------
choices = [F(379, 2048), F(645, 2048), F(27, 64), F(645, 1024), F(1669, 2048)]
assert choices.index(F(both6, tot6)) == 3          # correct_index 3 (choice D)
# traps
assert choices[0] == F(6064, 32768)                # A: chance the friends split
assert choices[4] == P                             # E: chance the friends link (ignores enemies)
assert choices[1] == (2 * P - 1) / 2 == P - F(1, 2)  # B: half the answer (halving at the end)
assert choices[2] == 2 * F(L[5], 1024) - 1        # C: the 5-person answer (table stopped a row early)
assert F(2 * 728 - 1024, 1024) == F(432, 1024) == F(27, 64)

# --- small sanity: 3 people -> never both ------------------------------------
assert 2 * F(L[3], 8) - 1 == 0 and brute(3)[2] == 0

# --- variant: 4 people --------------------------------------------------------
tot4, L4, both4, _ = brute(4)
assert tot4 == 64 and L4 == 38
assert F(both4, tot4) == 2 * F(38, 64) - 1 == F(12, 64) == F(3, 16)
# direct check: both linked <=> friends form a chain of 4 (path), 4!/2 = 12 of them
P4 = pairs(4)
good = []
for mask in range(64):
    fr = [p for i, p in enumerate(P4) if mask >> i & 1]
    en = [p for i, p in enumerate(P4) if not mask >> i & 1]
    if linked(4, fr) and linked(4, en):
        good.append(fr)
assert len(good) == 12
for fr in good:
    deg = sorted(sum(v in p for p in fr) for v in range(4))
    assert len(fr) == 3 and deg == [1, 1, 2, 2]      # a chain A-B-C-D
# 3 friend pairs needed each side: 3 + 3 = 6 pairs total
assert comb(4, 2) == 6

print("all checks pass: answer 645/1024 (D); variant 3/16")

# --- extra checks for spoken claims -------------------------------------------
# 3 people: linked = all three green lines (1) or any two of them (3)
P3 = pairs(3)
lk3 = [m for m in range(8) if linked(3, [p for i, p in enumerate(P3) if m >> i & 1])]
assert sorted(bin(m).count("1") for m in lk3) == [2, 2, 2, 3]
# 4 people: fewer than 3 green lines can never link 4 people
assert all(not linked(4, [p for i, p in enumerate(P4) if m >> i & 1]) for m in range(64) if bin(m).count("1") < 3)
# a star (center friends with all 3) leaves purple not linked; a chain's purple lines are a chain
star = [(0, 1), (0, 2), (0, 3)]
assert linked(4, star) and not linked(4, [p for p in P4 if p not in star])
chain = [(0, 1), (1, 2), (2, 3)]
comp = [p for p in P4 if p not in chain]
assert linked(4, comp) and sorted(sum(v in p for p in comp) for v in range(4)) == [1, 1, 2, 2]
from math import factorial
assert factorial(4) // 2 == 12
# 2P - 1 for 4 people: 76/64 - 1
assert F(2 * 38, 64) - 1 == F(12, 64)
print("extra checks pass")

# --- figure patterns used in the brief (people 0..5 = Ava, Ben, Cal, Dot, Eli, Fay) ---
P6 = pairs(6)
split_green = [(0, 1), (0, 5), (1, 5), (2, 3), (3, 4)]          # groups {Ava,Ben,Fay} + {Cal,Dot,Eli}
assert not linked(6, split_green) and linked(6, [p for p in P6 if p not in split_green])
path_green = [(0, 1), (1, 2), (2, 3), (3, 4), (4, 5)]            # both linked example
assert linked(6, path_green) and linked(6, [p for p in P6 if p not in path_green])
print("figure checks pass")
