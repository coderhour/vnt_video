"""Checks for 2026-11-30-odd-even-dominoes (amc_practice_amc10_counting_template:c3-012).

Subsets of {1..12}: no two consecutive, #odd == #even. Answer 63 (choice D, index 3).
Variant: same rule for {1..10}: answer 26.
"""
from itertools import combinations, product
from math import comb, factorial


def ok(s):
    return all(b - a > 1 for a, b in zip(s, s[1:]))


def brute(N):
    by_k = {}
    for r in range(N + 1):
        for s in combinations(range(1, N + 1), r):
            odd = sum(x % 2 for x in s)
            if ok(s) and 2 * odd == r:
                by_k[odd] = by_k.get(odd, 0) + 1
    return by_k


# --- main question: brute force ---
bk = brute(12)
assert bk == {0: 1, 1: 25, 2: 36, 3: 1}, bk
assert sum(bk.values()) == 63
choices = [58, 61, 62, 63, 68]
assert choices.index(63) == 3  # correct_index 3

# --- domino strings: 6 dominoes (1,2)..(11,12), letter O / E / '-' ---
def to_set(w):
    return tuple(sorted(2 * i + 1 if c == "O" else 2 * i + 2 for i, c in enumerate(w) if c != "-"))

strings = {}
for w in product("OE-", repeat=6):
    w = "".join(w)
    if w.count("O") == w.count("E"):
        good = "EO" not in w
        assert good == ok(to_set(w))  # the only clash is E then O in the next domino
        if good:
            k = w.count("O")
            strings[k] = strings.get(k, 0) + 1
assert strings == bk
# why EO is the only clash: domino i is (2i-1, 2i); 2i and 2i+1 are neighbours
for i in range(1, 6):
    assert (2 * i + 1) - (2 * i) == 1          # E of domino i, O of domino i+1
    assert (2 * i + 1) - (2 * i - 1) == 2      # O then O: fine
    assert (2 * i + 2) - (2 * i) == 2          # E then E: fine
    assert (2 * i + 1) - (2 * i) == 1 and (2 * i + 2) - (2 * i - 1) == 3  # O then E: gap 3, fine

# k=3 forced string, and its set
assert [w for w in map("".join, product("OE", repeat=6)) if w.count("O") == 3 and "EO" not in w] == ["OOOEEE"]
assert to_set("OOOEEE") == (1, 3, 5, 8, 10, 12)

# --- Solution 1: k=1 = 6*5 - 5 ; k=2 = letter orders + blanks into gaps ---
assert 6 * 5 - 5 == 25
orders = sorted(set("".join(p) for p in __import__("itertools").permutations("OOEE")))
assert len(orders) == 6
need = {o: o.count("EO") for o in orders}
assert need == {"EEOO": 1, "EOEO": 2, "EOOE": 1, "OEEO": 1, "OEOE": 1, "OOEE": 0}


def blanks(free, gaps):  # ways to drop `free` identical blanks into `gaps` gaps
    return comb(free + gaps - 1, gaps - 1)


per = {o: blanks(2 - need[o], 5) for o in orders}
assert per == {"OOEE": 15, "EEOO": 5, "EOOE": 5, "OEEO": 5, "OEOE": 5, "EOEO": 1}
assert blanks(2, 5) == 5 + comb(5, 2) == 15  # same gap 5 ways, different gaps 10
assert sum(per.values()) == 36
# cross-check by direct string count per order
for o in orders:
    cnt = sum(1 for w in product("OE-", repeat=6)
              if "".join(c for c in w if c != "-") == o and "EO" not in "".join(w))
    assert cnt == per[o], (o, cnt)

# --- Solution 2: count all, subtract glued EO tile (k=2) ---
total = factorial(6) // (2 * 2 * 2)
one_tile = factorial(5) // 2            # [EO], O, E, -, -
two_tiles = factorial(4) // (2 * 2)     # [EO],[EO], -, -
assert (total, one_tile, two_tiles) == (90, 60, 6)
assert total - one_tile + two_tiles == 36
# strings containing EO (k=2) really number 54 = 60 - 6
bad = sum(1 for w in product("OE-", repeat=6) if w.count("O") == 2 and w.count("E") == 2 and "EO" in "".join(w))
assert bad == 54
two_eo = sum(1 for w in product("OE-", repeat=6) if w.count("O") == 2 and w.count("E") == 2 and "".join(w).count("EO") == 2)
assert two_eo == 6
# k=1 by glue: 30 - 5
assert 30 - 5 == 25

# squares pattern (said only as a remark)
assert [comb(6 - k, k) ** 2 for k in range(4)] == [1, 25, 36, 1]

# --- traps ---
assert 25 + 36 == 61          # B: forgot empty set and the 6-number set
assert 25 + 36 + 1 == 62      # C: forgot the empty set
assert 1 + 30 + 36 + 1 == 68  # E: forgot to subtract the 5 EO strings in k=1
assert 63 - 5 == 58           # A: the 5 bad strings subtracted one time too many
# 58 also = banning O-then-E neighbours too in k=1 (30-10): 1+20+36+1
assert 1 + (30 - 10) + 36 + 1 == 58
# 11 neighbour pairs in 1..12 (k=1 direct check: 36 - 11 = 25)
assert sum(1 for a in range(1, 12)) == 11 and 36 - 11 == 25

# --- variant: {1..10}, 5 dominoes ---
bv = brute(10)
assert bv == {0: 1, 1: 16, 2: 9}, bv
assert sum(bv.values()) == 26
assert 5 * 4 - 4 == 16
# k=2 in 5 dominoes: 4 letters + 1 blank; OOEE: 5 gaps; 4 one-EO orders: blank forced: 1 each; EOEO impossible
assert 5 + 4 * 1 + 0 == 9
# k=3 impossible: 6 letters need 6 dominoes
assert 1 + 16 + 9 == 26

print("all checks pass: answer 63, variant 26")
