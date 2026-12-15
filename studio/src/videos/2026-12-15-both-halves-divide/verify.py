"""Checks for 2026-12-15-both-halves-divide (amc_practice_amc10_number_theory_template:c4-082)."""
from fractions import Fraction

# --- main question: brute force over every four-digit N ---
hits = []
for N in range(1000, 10000):
    front, back = divmod(N, 100)
    if back != 0 and N % front == 0 and N % back == 0:
        hits.append(N)
assert len(hits) == 155
CHOICES = [90, 130, 145, 155, 179]
assert CHOICES.index(len(hits)) == 3  # choice D, bank correct_index 3

# every hit: back = k * front with k | 100
by_k = {}
for N in hits:
    f, b = divmod(N, 100)
    assert b % f == 0
    k = b // f
    assert 100 % k == 0
    by_k[k] = by_k.get(k, 0) + 1
assert by_k == {1: 90, 2: 40, 4: 15, 5: 10}
# fronts per k: 10..floor(99/k)
for k, c in by_k.items():
    assert c == 99 // k - 9
# k = 10 or more: back >= 100, impossible
assert all(10 * k >= 100 for k in [10, 20, 25, 50, 100])

# the logic, checked for all fronts/backs: front | N <=> front | back ; then back | N <=> k | 100
for f in range(10, 100):
    for b in range(1, 100):
        N = 100 * f + b
        assert (N % f == 0) == (b % f == 0)
        if b % f == 0:
            k = b // f
            assert (N % b == 0) == (100 % k == 0)
            # solution 2: N = front * (100 + k), N / back = 100/k + 1
            assert N == f * (100 + k)
            assert Fraction(N, b) == Fraction(100, k) + 1

# the two hook numbers
assert 1248 // 12 == 104 and 1248 % 12 == 0 and 1248 // 48 == 26 and 1248 % 48 == 0
assert 1248 in hits and 1236 not in hits
assert 1236 // 12 == 103 and 1236 % 12 == 0 and divmod(1236, 36) == (34, 12)
assert 12 * 104 == 1248 and 12 * 103 == 1236 and 12 * 102 == 1224 and 37 * 101 == 3737
assert 1224 in hits and 3737 in hits
assert 1995 in hits and 1995 // 19 == 105 and 1995 // 95 == 21
assert 2496 in hits and 2496 // 96 == 26
assert 1205 not in hits and divmod(1205, 100) == (12, 5)  # example from the prompt (cd = 5)

# solution 2: count by front (staircase)
per_front = {f: sum(1 for N in hits if N // 100 == f) for f in range(10, 100)}
assert all(per_front[f] == 4 for f in range(10, 20))   # k = 1, 2, 4, 5
assert all(per_front[f] == 3 for f in range(20, 25))   # k = 1, 2, 4
assert all(per_front[f] == 2 for f in range(25, 50))   # k = 1, 2
assert all(per_front[f] == 1 for f in range(50, 100))  # k = 1
assert 10 * 4 + 5 * 3 + 25 * 2 + 50 * 1 == 155 == 40 + 15 + 50 + 50

# traps
assert 90 == by_k[1]                                   # A: only copies
assert 130 == by_k[1] + by_k[2]                        # B: stop after doubles
assert 145 == 155 - by_k[5]                            # C: forget k = 5
k3 = 99 // 3 - 9
assert k3 == 24 and 155 + k3 == 179                    # E: also allow k = 3
assert 100 % 3 != 0

# --- variant: three-digit N, first digit a, last two digits bc (bc != 0) ---
vhits = []
for N in range(100, 1000):
    a, bc = divmod(N, 100)
    if bc != 0 and N % a == 0 and N % bc == 0:
        vhits.append(N)
assert len(vhits) == 53
vk = {}
for N in vhits:
    a, bc = divmod(N, 100)
    k = bc // a
    assert bc == k * a and 100 % k == 0
    vk[k] = vk.get(k, 0) + 1
assert vk == {1: 9, 2: 9, 4: 9, 5: 9, 10: 9, 20: 4, 25: 3, 50: 1}
assert 5 * 9 + 4 + 3 + 1 == 53
assert 990 in vhits and 480 in vhits and 375 in vhits and 150 in vhits  # largest fronts for k = 10, 20, 25, 50
print("all checks passed: 155 (D); variant 53")
