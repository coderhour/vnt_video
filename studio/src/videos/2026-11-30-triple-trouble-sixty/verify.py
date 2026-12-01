"""Verify: fewest picks from 1..60 to be sure one chosen number is exactly 3 times another.
Answer 45 (choice D). Variant: 1..40, exactly 2 times another -> 27."""
from itertools import combinations


def max_safe(N, k):
    """Largest subset of 1..N with no pair (n, k*n). The clash graph splits into chains
    m, km, k^2 m, ... (m not a multiple of k); brute force each chain separately."""
    total = 0
    for m in range(1, N + 1):
        if m % k == 0:
            continue
        chain = []
        x = m
        while x <= N:
            chain.append(x)
            x *= k
        best = 0
        for r in range(len(chain), -1, -1):
            if any(all(b != k * a and a != k * b for a, b in combinations(s, 2))
                   for s in combinations(chain, r)):
                best = r
                break
        total += best
    return total


def max_safe_bruteforce(N, k):
    """Whole-set brute force for small N (independent of the chain idea)."""
    for r in range(N, -1, -1):
        for s in combinations(range(1, N + 1), r):
            ss = set(s)
            if not any(k * a in ss for a in ss):
                return r


# the chain method agrees with full brute force on small cases
for N in range(1, 19):
    for k in (2, 3):
        assert max_safe(N, k) == max_safe_bruteforce(N, k), (N, k)

# --- main question ---
assert max_safe(60, 3) == 44
answer = max_safe(60, 3) + 1
choices = [21, 40, 44, 45, 46]
correct_index = 3
assert choices[correct_index] == answer == 45

# Solution 1: chains by length (m not a multiple of 3)
chains = {}
for m in range(1, 61):
    if m % 3:
        c = [m]
        while c[-1] * 3 <= 60:
            c.append(c[-1] * 3)
        chains.setdefault(len(c), []).append(c)
assert len(sum(chains.values(), [])) == 40
assert [c for c in chains[4]] == [[1, 3, 9, 27], [2, 6, 18, 54]]
assert [c for c in chains[3]] == [[4, 12, 36], [5, 15, 45]]
assert [c[0] for c in chains[2]] == [7, 8, 10, 11, 13, 14, 16, 17, 19, 20]
assert len(chains[1]) == 26 and chains[1][0] == [22] and chains[1][-1] == [59]
assert 2 * 2 + 2 * 2 + 10 * 1 + 26 * 1 == 44

# an explicit safe set of 44 (shown on screen)
safe = {1, 9, 2, 18, 4, 36, 5, 45} | {c[0] for c in chains[2]} | {c[0] for c in chains[1]}
assert len(safe) == 44 and not any(3 * a in safe for a in safe)

# boxes: each chain cut into (n, 3n) pairs and singles -> 44 boxes covering 1..60
boxes = [(1, 3), (9, 27), (2, 6), (18, 54), (4, 12), (36,), (5, 15), (45,)]
boxes += [tuple(c) for c in chains[2]] + [tuple(c) for c in chains[1]]
assert len(boxes) == 44
assert sorted(x for b in boxes for x in b) == list(range(1, 61))
assert all(len(b) == 1 or b[1] == 3 * b[0] for b in boxes)

# Solution 2: work from the top
top = list(range(21, 61))           # triple is over 60 -> all safe
assert len(top) == 40 and all(3 * n > 60 for n in top)
mid = list(range(7, 21))            # each one's triple is in 21..60
assert len(mid) == 14 and all(21 <= 3 * n <= 60 for n in mid)
low_top = [3, 4, 5, 6]              # 1..6 shrunk puzzle: triples 9..18 sit in the skipped block
assert all(7 <= 3 * n <= 20 for n in low_top)
low = [1, 2]                        # triples 3, 6 already taken
greedy = set(top) | set(low_top)
assert len(greedy) == 44 and not any(3 * a in greedy for a in greedy)
boxes2 = [(n,) for n in range(21, 61) if not (n % 3 == 0 and n // 3 in mid)]
boxes2 += [(n, 3 * n) for n in mid] + [(3,), (4,), (5,), (6,)]
boxes2 = [b for b in boxes2 if b not in [(3,), (6,)]] + [(1, 3), (2, 6)]
assert len(boxes2) == 44
assert sorted(x for b in boxes2 for x in b) == list(range(1, 61))
assert len([b for b in boxes2 if len(b) == 2]) == 16

# traps
assert set(range(40, 61)).__len__() == 21 and not any(3 * a <= 60 for a in range(40, 61))  # 21 safe numbers
non3 = [n for n in range(1, 61) if n % 3]
assert len(non3) == 40 and not any(3 * a in set(non3) for a in non3)  # 40 safe numbers
assert len(range(1, 21)) == 20  # numbers that have a triple in range; 20 + 1 = 21

# --- variant: 1..40, one chosen number exactly TWICE another ---
assert max_safe(40, 2) == 26
assert len(range(21, 41)) + len(range(6, 11)) + len([2]) == 26   # top-down: 20 + 5 + 1
var_safe = set(range(21, 41)) | set(range(6, 11)) | {2}
assert len(var_safe) == 26 and not any(2 * a in var_safe for a in var_safe)
ko = list(range(11, 21)) + [3, 4, 5, 1]
vboxes = [(n, 2 * n) for n in ko] + [(n,) for n in range(1, 41) if n not in ko and not (n % 2 == 0 and n // 2 in ko)]
assert len(ko) == 14 and len(vboxes) == 26 and sorted(x for b in vboxes for x in b) == list(range(1, 41))
assert max_safe(40, 2) + 1 == 27
print("all checks pass: answer 45, variant 27")
