"""Six slices, red or blue, turns count as the same. Slices 1..6 clockwise from the top; a look = set of red slices."""
import json, os, itertools
HERE = os.path.dirname(os.path.abspath(__file__))


def looks(n):
    return [frozenset(i + 1 for i in range(n) if b[i]) for b in itertools.product((0, 1), repeat=n)]


def turn(s, k, n):
    return frozenset((i - 1 + k) % n + 1 for i in s)


def flip(s, n):
    return frozenset((1 - i) % n + 1 for i in s)  # mirror through the middle of slice 1


def design(s, n, flips=False):
    out = {turn(s, k, n) for k in range(n)}
    if flips:
        out |= {turn(flip(s, n), k, n) for k in range(n)}
    return frozenset(out)


def by_reds(n):
    ds = {design(s, n) for s in looks(n)}
    return [sum(len(next(iter(d))) == r for d in ds) for r in range(n + 1)]


F = lambda *a: frozenset(a)
L = looks(6)
D = {design(s, 6) for s in L}

# Bank answer: choices 10, 11, 13, 14, 64, correct_index 3
assert len(L) == 64 and len(D) == [10, 11, 13, 14, 64][3] == 14
assert 64 - len(D) > 32  # "most of them are repeats"

# Solution 1
assert by_reds(6) == [1, 1, 3, 4, 3, 1, 1]
REPS = {0: [F()], 1: [F(1)], 2: [F(1, 2), F(1, 3), F(1, 4)],
        3: [F(1, 2, 3), F(1, 3, 5), F(1, 2, 4), F(1, 2, 5)],
        4: [F(3, 4, 5, 6), F(2, 4, 5, 6), F(2, 3, 5, 6)], 5: [F(2, 3, 4, 5, 6)], 6: [F(1, 2, 3, 4, 5, 6)]}
assert {design(s, 6) for v in REPS.values() for s in v} == D and sum(map(len, REPS.values())) == 14
assert all(len(s) == r for r, v in REPS.items() for s in v)
assert all(F(*range(1, 7)) - a == b for a, b in zip(REPS[2], REPS[4]))  # color swap
assert [x for x in (3, 4, 5, 6) if x not in (3, 6)] == [4, 5]  # third red may not be next to the pair 1, 2
assert design(F(1, 2, 4), 6) != design(F(1, 2, 5), 6)
assert flip(F(1, 2, 4), 6) in design(F(1, 2, 5), 6)
assert F(1, 2, 5) == frozenset(3 - i if i < 3 else 9 - i for i in F(1, 2, 4))  # mirror line between slices 1 and 2

# Solution 2
kept = [sum(turn(s, k, 6) == s for s in L) for k in range(6)]
assert kept == [64, 2, 4, 8, 4, 2] and sum(kept) == 84 and 84 / 6 == 14
assert 64 % 6 and 10 < 64 / 6 < 11
ticks = lambda s, n: sum(turn(s, k, n) == s for k in range(n))
assert all(sum(ticks(s, 6) for s in d) == 6 for d in D)
assert {len(d) for d in D} == {1, 2, 3, 6}
for s, size, t in ((F(1, 2), 6, 1), (F(1, 4), 3, 2), (F(1, 3, 5), 2, 3), (F(1, 2, 3, 4, 5, 6), 1, 6)):
    assert len(design(s, 6)) == size and ticks(s, 6) == t
assert [sum(len(d) == k for d in D) for k in (6, 3, 2, 1)] == [9, 2, 1, 2]

# Trap C: flips allowed; the twins are the only merge
assert len({design(s, 6, True) for s in L}) == 13
assert [d for d in D if design(flip(next(iter(d)), 6), 6) != d].__len__() == 2

# Variant: pentagon
P = looks(5)
assert len(P) == 32 and len({design(s, 5) for s in P}) == 8 and by_reds(5) == [1, 1, 2, 2, 1, 1]
assert [sum(turn(s, k, 5) == s for s in P) for k in range(5)] == [32, 2, 2, 2, 2] and 40 / 5 == 8
assert {(len(design(s, 5)), ticks(s, 5)) for s in P} == {(5, 1), (1, 5)}
assert len({design(s, 5) for s in (F(), F(1), F(1, 2), F(1, 3), F(3, 4, 5), F(2, 4, 5), F(2, 3, 4, 5), F(1, 2, 3, 4, 5))}) == 8

# Script limits
ls = [l for s in json.load(open(os.path.join(HERE, 'narration.json')))['scenes'] for l in s['lines']]
assert len(ls) <= 60 and max(map(len, ls)) <= 100, (len(ls), max(ls, key=len))
print('all checks pass:', len(D), 'designs, variant 8,', len(ls), 'lines')
