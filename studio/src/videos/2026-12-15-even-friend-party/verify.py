"""verify.py for 2026-12-15-even-friend-party (amc_practice_amc10_mock_test_template:c4-057)."""
from itertools import combinations, product
from math import comb

CHOICES = [32, 512, 1024, 2048, 4096]
CORRECT_INDEX = 2


def good_patterns(n):
    """All friendship patterns on n people where everyone has an even number of friends."""
    pairs = list(combinations(range(n), 2))
    out = []
    for bits in product([0, 1], repeat=len(pairs)):
        deg = [0] * n
        edges = [p for p, b in zip(pairs, bits) if b]
        for a, b in edges:
            deg[a] += 1
            deg[b] += 1
        if all(d % 2 == 0 for d in deg):
            out.append(frozenset(edges))
    return pairs, out


# --- question: 6 people ---
pairs6, good6 = good_patterns(6)
assert len(pairs6) == 15 == 6 * 5 // 2           # "six times five, over two" = fifteen pairs
assert 2 ** 15 == 2 ** len(pairs6)                # two to the fifteenth patterns
ans = len(good6)
assert ans == 1024 == 2 ** 10
assert CHOICES[CORRECT_INDEX] == ans
# nobody can have more than five friends -> even means 0, 2 or 4
assert [d for d in range(6) if d % 2 == 0] == [0, 2, 4]

# Solution 1: leave Celine (person 5) out; ten pairs among the other five, every free choice -> exactly one good pattern
CELINE = 5
inner = [p for p in pairs6 if CELINE not in p]
assert len(inner) == 10 == 5 * 4 // 2
restr = {}
for g in good6:
    key = frozenset(e for e in g if CELINE not in e)
    assert key not in restr                       # different good patterns -> different free choices
    restr[key] = g
assert len(restr) == 2 ** 10                      # every free choice gives a good pattern (bijection)

# Worked example on screen: guests 1..5 (index 0..4), friendships 1-2, 1-3, 1-4, 2-3, 4-5
ex = [(0, 1), (0, 2), (0, 3), (1, 2), (3, 4)]
deg = [0] * 5
for a, b in ex:
    deg[a] += 1; deg[b] += 1
assert deg == [3, 2, 2, 2, 1]                     # guest one has three, guest five has one, others two each
forced = [i for i in range(5) if deg[i] % 2 == 1]
assert forced == [0, 4]                            # guests one and five must be friends with Celine
assert deg[0] + 1 == 4                             # "that makes four"
celine_deg = len(forced)
assert celine_deg == 2                             # "Celine has two friends here"
# handshake: total of all counts = 2 * friendships, always even
for g in good6[:50] + [frozenset(ex)]:
    d = [0] * 6
    for a, b in g:
        d[a] += 1; d[b] += 1
    assert sum(d) == 2 * len(g)

# Solution 2: smaller parties
_, g3 = good_patterns(3)
assert len(g3) == 2 == 2 ** comb(2, 2)            # nobody, or all three: two patterns; 2 people -> 1 pair
assert {len(g) for g in g3} == {0, 3}
_, g4 = good_patterns(4)
by_size = {}
for g in g4:
    by_size[len(g)] = by_size.get(len(g), 0) + 1
assert by_size == {0: 1, 3: 4, 4: 3}              # nobody: 1, triangle: 4, loop of four: 3
assert 1 + 4 + 3 == len(g4) == 8 == 2 ** comb(3, 2)  # 3 people -> 3 pairs, two to the third is eight
# all four friends: everyone has three (odd)
assert all(3 % 2 == 1 for _ in range(4))
assert comb(5, 2) == 10

# Traps
assert 512 == 2 ** 9 == 2 ** (15 - 6)             # cut in half six times
assert 15 - 5 == 10                               # only five rules really cut
assert 32 == 2 ** 5                               # five "pairs" among five people
assert 2048 > 1024 and 4096 > 1024                # more than ten yes/no choices can make
assert 2 ** 10 == 1024

# Variant: five people
pairs5, good5 = good_patterns(5)
assert comb(4, 2) == 6 == 4 * 3 // 2
assert len(good5) == 64 == 2 ** 6
print("question:", ans, "variant:", len(good5), "small parties:", len(g3), len(g4), "- all checks pass")
