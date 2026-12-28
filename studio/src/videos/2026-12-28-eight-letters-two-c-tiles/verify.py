"""Verify 2026-12-28-eight-letters-two-c-tiles (amc_practice_amc10_counting_template:c5-051).

Arrangements of A,A,A,B,B,B,C,C with no two equal letters adjacent.
"""
import json
from itertools import combinations, permutations, product
from pathlib import Path

HERE = Path(__file__).resolve().parent
CHOICES = [42, 66, 70, 74, 148]
CORRECT_INDEX = 3


def rows(letters):
    return sorted(set("".join(p) for p in permutations(letters)))


def pairs(s):
    return sum(a == b for a, b in zip(s, s[1:]))


def group(rs, k):
    return [s for s in rs if pairs(s) == k]


def put_back(s):
    """Every row made by dropping two C's into two different spots of s."""
    return ["".join(("C" if i in spots else "") + ch for i, ch in enumerate(s + " ")).strip()
            for spots in combinations(range(len(s) + 1), 2)]


def ways(s):
    return sum(pairs(t) == 0 for t in put_back(s))


full = group(rows("AAABBBCC"), 0)
assert len(full) == 74 == CHOICES[CORRECT_INDEX]
assert "ACBABCAB" in full

# Solution 1
six = rows("AAABBB")
zero, one, two = (group(six, k) for k in range(3))
more = [s for s in six if pairs(s) >= 3]
assert len(six) == 20 and (len(zero), len(one), len(two), len(more)) == (2, 4, 8, 6)
assert zero == ["ABABAB", "BABABA"]
assert one == ["ABABBA", "ABBABA", "BAABAB", "BABAAB"]
assert two == ["AABABB", "AABBAB", "ABAABB", "ABBAAB", "BAABBA", "BABBAA", "BBAABA", "BBABAA"]
assert [s[0] for s in two].count("A") == 4
assert len(put_back("ABABAB")) == 6 + 5 + 4 + 3 + 2 + 1 == 21
assert [sum(c[0] == i for c in combinations(range(7), 2)) for i in range(6)] == [6, 5, 4, 3, 2, 1]
assert all(ways(s) == 21 for s in zero) and all(ways(s) == 6 for s in one)
assert all(ways(s) == 1 for s in two) and all(ways(s) == 0 for s in more)
assert 2 * 21 == 42 and 4 * 6 == 24 and 42 + 24 == 66 and 66 + 8 == 74
assert [t for t in put_back("AABBAB") if pairs(t) == 0] == ["ACABCBAB"]
assert sorted(t for s in six for t in put_back(s) if pairs(t) == 0) == full  # nothing missed or counted twice

# Solution 2: piece lengths (left, middle, right) between the walls
by = {}
for s in full:
    by.setdefault(tuple(map(len, s.split("C"))), []).append(s)
assert all(sum(n % 2 for n in k) in (0, 2) for k in by)  # odd pieces come in pairs
for k, rs in by.items():
    evens = sum(n > 0 and n % 2 == 0 for n in k)
    assert len(rs) == 2 ** evens * (2 if any(n % 2 for n in k) else 1), k
    for s in rs:
        assert len({p[0] for p in s.split("C") if len(p) % 2}) in (0, 2)  # odd pair starts differently
assert len(by[0, 6, 0]) == 2
left = {k: len(v) for k, v in by.items() if k[0] == 0 and k[2]}
right = {k: len(v) for k, v in by.items() if k[2] == 0 and k[0]}
assert left == {(0, 1, 5): 2, (0, 3, 3): 2, (0, 5, 1): 2, (0, 2, 4): 4, (0, 4, 2): 4}
assert sum(left.values()) == sum(right.values()) == 6 + 8 == 14
three = {k: len(v) for k, v in by.items() if all(k)}
split = lambda parts: [n for k, n in three.items() if sorted(k) == parts]
assert split([2, 2, 2]) == [8] and split([1, 1, 4]) == [4] * 3 and split([1, 2, 3]) == [4] * 6
assert len(three) == 10
assert 2 + 28 + 8 + 12 + 24 == 74

# Traps
assert CHOICES[0] == len(zero) * 21
assert CHOICES[1] == 66
assert CHOICES[2] == 66 + sum(s[0] == "A" for s in two)
assert CHOICES[4] == 2 * 74 == sum(1 for p in permutations("AAABBBCc") if pairs("".join(p).upper()) == 0) // 36

# Variant: A,A,A,B,B,C,C
five = rows("AAABB")
v = [group(five, k) for k in range(4)]
assert [len(g) for g in v] == [1, 4, 3, 2] and len(five) == 10
assert v[0] == ["ABABA"] and v[1] == ["AABAB", "ABAAB", "BAABA", "BABAA"]
assert v[2] == ["AABBA", "ABBAA", "BAAAB"] and v[3] == ["AAABB", "BBAAA"]
assert [ways(g[0]) for g in v] == [15, 5, 1, 0] and all(len({ways(s) for s in g}) == 1 for g in v)
assert len(group(rows("AAABBCC"), 0)) == 15 + 20 + 3 == 38 and 38 not in CHOICES + [10, 18]
assert [t for t in put_back("BAAAB") if pairs(t) == 0] == ["BACACAB"]

# Script limits
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58
long = [(len(l), l) for l in lines if len(l.replace("<short pause> ", "")) > 95]
assert not long, long

print("answer", len(full), "variant 38, lines", len(lines))
