"""verify.py for 2026-12-14-card-pairs-odd-sums (amc_practice_amc8_number_theory_template:c1-861)."""
import random
from functools import lru_cache

CHOICES = [5, 6, 10, 11, 20]
CORRECT_INDEX = 1


def pairings(cards):
    """All perfect matchings of a list (brute force)."""
    if not cards:
        yield []
        return
    a, rest = cards[0], cards[1:]
    for i, b in enumerate(rest):
        for p in pairings(rest[:i] + rest[i + 1:]):
            yield [(a, b)] + p


def odd_count(p):
    return sum((a + b) % 2 for a, b in p)


def brute_values(n):
    return sorted({odd_count(p) for p in pairings(list(range(1, n + 1)))})


def exact_values(n):
    """Exact search over all pairings by card parity (only parity decides odd/even sums)."""
    @lru_cache(None)
    def go(o, e):
        if o == 0 and e == 0:
            return frozenset([0])
        out = set()
        if o >= 2:
            out |= go(o - 2, e)
        if e >= 2:
            out |= go(o, e - 2)
        if o >= 1 and e >= 1:
            out |= {k + 1 for k in go(o - 1, e - 1)}
        return frozenset(out)
    odds = sum(1 for c in range(1, n + 1) if c % 2)
    return sorted(go(odds, n - odds))


# brute force agrees with the exact parity search on small decks
for n in (2, 4, 6, 8, 10, 12, 14):
    assert brute_values(n) == exact_values(n), n

# main question: cards 1..20
vals = exact_values(20)
assert vals == [0, 2, 4, 6, 8, 10], vals
assert len(vals) == CHOICES[CORRECT_INDEX] == 6

# random pairings never give an odd count
cards = list(range(1, 21))
for _ in range(200000):
    random.shuffle(cards)
    p = list(zip(cards[::2], cards[1::2]))
    k = odd_count(p)
    assert k in vals

# formula: x odd-odd pairs -> x even-even pairs, 10 - 2x mixed pairs
for x in range(6):
    assert 10 - 2 * x == [10, 8, 6, 4, 2, 0][x]
assert 2 * 6 == 12 > 10  # six odd pairs would need twelve odd cards

# narration constructions
zero = [(1, 3), (5, 7), (9, 11), (13, 15), (17, 19), (2, 4), (6, 8), (10, 12), (14, 16), (18, 20)]
ten = [(k, k + 1) for k in range(1, 20, 2)]
example = [(1, 3), (5, 7), (9, 11), (13, 15), (17, 20), (19, 18), (2, 4), (6, 8), (10, 12), (14, 16)]
for p, want in ((zero, 0), (ten, 10), (example, 2)):
    assert sorted(c for pr in p for c in pr) == list(range(1, 21))
    assert odd_count(p) == want
# example story: four odd pairs use eight odd cards, two odd left -> two mixed pairs use two evens, eight evens -> four even pairs
assert 4 * 2 == 8 and 10 - 8 == 2 and 10 - 2 == 8 and 8 // 2 == 4
assert odd_count([(1, 3), (2, 4)]) == 0  # odd+odd, even+even are even

# solution 2: grand total
assert sum(range(1, 21)) == 210 == 10 * 21 and 210 % 2 == 0
for p in (zero, ten, example):
    assert sum(a + b for a, b in p) == 210

# traps
assert 20 == len(range(1, 21))          # one value per card
assert 10 == 20 // 2                     # every pair odd -> just the count ten
assert len(range(0, 11)) == 11           # every count 0..10
assert 7 not in vals and 7 % 2 == 1      # seven odd sums impossible
assert len([v for v in vals if v != 0]) == 5  # leaving out zero
assert 0 in vals

# variant: cards 1..14, seven pairs
v = brute_values(14)  # full brute force: 135135 pairings
assert v == [1, 3, 5, 7], v
assert len(v) == 4
assert [7 - 2 * x for x in range(4)] == [7, 5, 3, 1]
assert 0 not in v
assert sum(range(1, 15)) == 105 and 105 % 2 == 1


def build(n, x):
    """Pairing of 1..n with x odd-odd pairs, x even-even pairs, rest mixed."""
    odds = [c for c in range(1, n + 1) if c % 2]
    evens = [c for c in range(1, n + 1) if c % 2 == 0]
    p = [(odds[2 * i], odds[2 * i + 1]) for i in range(x)]
    p += [(evens[2 * i], evens[2 * i + 1]) for i in range(x)]
    p += list(zip(odds[2 * x:], evens[2 * x:]))
    assert sorted(c for pr in p for c in pr) == list(range(1, n + 1))
    return p

# spoken card counts
assert sum(c % 2 for c in range(1, 21)) == 10 and sum(1 - c % 2 for c in range(1, 21)) == 10
assert sum(c % 2 for c in range(1, 15)) == 7 and sum(1 - c % 2 for c in range(1, 15)) == 7
# "the table built every one": a real pairing for each row
for x in range(6):
    assert odd_count(build(20, x)) == 10 - 2 * x
for x in range(4):
    assert odd_count(build(14, x)) == 7 - 2 * x
assert 7 // 2 == 3 and 7 % 2 == 1  # at most three odd pairs, one odd card left over

print("all checks pass: answer 6 (choice B), variant 4")
