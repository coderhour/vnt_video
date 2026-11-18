"""Verify every number in the Recursion formula video and its short (run: python3 verify.py)."""
from itertools import product
import json, os


def tilings(n, sizes):
    """All tilings of a 1 x n strip with pieces of the given lengths, as tuples of lengths."""
    if n == 0:
        return [()]
    out = []
    for s in sizes:
        if s <= n:
            out += [t + (s,) for t in tilings(n - s, sizes)]
    return out


def run(start, n, rule):
    a = list(start)
    while len(a) < n:
        a.append(rule(a))
    return a


# --- Intro / says / proof: 1 x n strip, squares (1) and dominoes (2). Source: own. ---
a = {n: len(tilings(n, [1, 2])) for n in range(1, 11)}
assert a[1] == 1 and a[2] == 2
assert sorted(tilings(3, [1, 2])) == sorted([(1, 1, 1), (1, 2), (2, 1)]) and a[3] == 3 == a[2] + a[1]
for n in range(3, 11):
    assert a[n] == a[n - 1] + a[n - 2]
# proof: the 5 tilings of 4, sorted by the last tile
t4 = tilings(4, [1, 2])
assert len(t4) == 5
ends_sq = [t for t in t4 if t[-1] == 1]
ends_dom = [t for t in t4 if t[-1] == 2]
assert sorted(t[:-1] for t in ends_sq) == sorted(tilings(3, [1, 2]))    # cover the last square -> any tiling of 3
assert sorted(t[:-1] for t in ends_dom) == sorted(tilings(2, [1, 2]))   # cover the last domino -> any tiling of 2
assert (len(ends_sq), len(ends_dom)) == (3, 2) and 3 + 2 == 5
assert [a[n] for n in range(1, 11)] == [1, 2, 3, 5, 8, 13, 21, 34, 55, 89]   # proof L7-L8 table, a_10 = 89

# --- Example 1 (own): squares, dominoes and long tiles (length 3), strip of 7 -> 44 ---
b = {n: len(tilings(n, [1, 2, 3])) for n in range(1, 8)}
assert (b[1], b[2], b[3]) == (1, 2, 4)
assert sorted(tilings(3, [1, 2, 3])) == sorted([(1, 1, 1), (1, 2), (2, 1), (3,)])
for n in range(4, 8):
    assert b[n] == b[n - 1] + b[n - 2] + b[n - 3]
assert 1 + 2 + 4 == 7 and 2 + 4 + 7 == 13 and 4 + 7 + 13 == 24 and 7 + 13 + 24 == 44
assert [b[n] for n in range(1, 8)] == [1, 2, 4, 7, 13, 24, 44]
# Trap 2: doubling 1, 2, 4 would say 8, the rule says 7
assert 4 * 2 == 8 != b[4] == 7

# --- Example 2 (bank amc_practice_amc10_counting_template:c5-095, d3, 1 x 10 -> 5741; we use 1 x 6 and our own choices) ---
def valid(s):
    return all(s[i] != 'R' or (i + 1 < len(s) and s[i + 1] == 'G') for i in range(len(s)))

c = {n: sum(valid(s) for s in product('RGB', repeat=n)) for n in range(1, 11)}
assert c[10] == 5741                       # bank key (choice index 2) agrees
assert c[1] == 2 and c[2] == 5
assert sorted(''.join(s) for s in product('RGB', repeat=2) if valid(s)) == ['BB', 'BG', 'GB', 'GG', 'RG']
for n in range(3, 11):
    assert c[n] == 2 * c[n - 1] + c[n - 2]
assert 2 * 5 + 2 == 12 and 2 * 12 + 5 == 29 and 2 * 29 + 12 == 70 and 2 * 70 + 29 == 169
assert [c[n] for n in range(1, 7)] == [2, 5, 12, 29, 70, 169]
# glue: valid colorings <-> tilings with G, B squares and RG dominoes (2 kinds of square)
assert all(c[n] == sum(2 ** t.count(1) for t in tilings(n, [1, 2])) for n in range(1, 11))
# wrong choices
assert 3 ** 6 == 729                                         # ignore the rule
assert 2 ** 6 == 64                                          # forget the red-green domino (only G, B)
assert run([2, 5], 6, lambda x: x[-1] + x[-2]) == [2, 5, 7, 12, 19, 31]   # drop the "two times"
red_last_ok = sum(all(s[i] != 'R' or s[i + 1] == 'G' for i in range(5)) for s in product('RGB', repeat=6))
assert red_last_ok == 239 == 169 + 70                       # let the last square be red
ex2_choices = [31, 64, 169, 239, 729]
assert len(set(ex2_choices)) == 5 and ex2_choices.index(169) == 2   # answer C

# --- Example 3 (adapted from bank amc_practice_amc10_mixed_template:c4-108, d3: 14 -> 377; we use 10) ---
def comps(n, parts):
    return [t for t in tilings(n, parts)]

odd = lambda n: [k for k in range(1, n + 1) if k % 2]
g = {n: len(comps(n, odd(n))) for n in range(1, 15)}
assert g[14] == 377                        # bank key agrees
assert g[1] == 1 and g[2] == 1 and comps(2, odd(2)) == [(1, 1)]
assert sorted(comps(4, odd(4))).count((1, 3)) == 1 and (3, 1) in comps(4, odd(4))   # 1+3 and 3+1 are different
for n in range(3, 15):
    assert g[n] == g[n - 1] + g[n - 2]
# the matching: last part 1 -> drop it (n-1); last part >= 3 -> minus 2 (n-2), and back again
for n in range(3, 12):
    C = comps(n, odd(n))
    ones = sorted(t[:-1] for t in C if t[-1] == 1)
    big = sorted(t[:-1] + (t[-1] - 2,) for t in C if t[-1] >= 3)
    assert ones == sorted(comps(n - 1, odd(n - 1)))
    assert big == sorted(comps(n - 2, odd(n - 2)))
    assert all(t[-1] - 2 >= 1 and (t[-1] - 2) % 2 for t in C if t[-1] >= 3)
assert [g[n] for n in range(1, 11)] == [1, 1, 2, 3, 5, 8, 13, 21, 34, 55]
# wrong choices
assert run([1, 2], 10, lambda x: x[-1] + x[-2])[-1] == 89    # start 1, 2 like the tiles
assert g[9] == 34                                             # stop at nine
assert len(tilings(10, range(1, 11))) == 512 == 2 ** 9        # any parts, odd or even
def partitions_odd(n, maxp):
    if n == 0:
        return 1
    return sum(partitions_odd(n - p, p) for p in range(1, min(n, maxp) + 1) if p % 2)
assert partitions_odd(10, 10) == 10                           # order ignored
ex3_choices = [10, 34, 55, 89, 512]
assert ex3_choices.index(55) == 2                             # answer C

# --- Trap 1 (own): 2 x 3 board with dominoes: the two lying dominoes come as a pair ---
def domino2(n):
    # 2 x n: last column = one standing domino (n-1) or a stacked pair of lying dominoes (n-2)
    return 1 if n <= 1 else domino2(n - 1) + domino2(n - 2)
# brute force: perfect matchings of the 2 x n grid
def brute2(n):
    cells = [(r, col) for col in range(n) for r in range(2)]
    def go(free):
        if not free:
            return 1
        r, col = min(free, key=lambda x: (x[1], x[0]))
        tot = 0
        for nb in [(r + 1, col), (r, col + 1)]:
            if nb in free:
                tot += go(free - {(r, col), nb})
        return tot
    return go(frozenset(cells))
assert [brute2(n) for n in (1, 2, 3)] == [1, 2, 3] == [domino2(n) for n in (1, 2, 3)]
assert 2 + 1 + 1 == 4 != brute2(3)            # counting each lying domino as its own case

# --- brief.md figure data ---
L = {'S': 1, 'D': 2}
for t in ['S D D S S D S', 'D D S D S D', 'S S D S D D S', 'D S S S D D S']:   # intro sample tilings
    assert sum(L[x] for x in t.split()) == 10
assert valid('GRGBRG')                                                         # Ex2 sample colouring
for t in [(3, 1, 5, 1), (1, 3, 1, 5)]:                                          # Ex3 sample strips
    assert sum(t) == 10 and all(p % 2 for p in t)
assert (3, 1, 5) in comps(9, odd(9)) and (1, 3, 1, 3) in comps(8, odd(8))       # Ex3 L2/L3 results
assert brute2(2) == 2 and brute2(1) == 1                                        # trap 1 leftovers

# --- narration sanity: line count and words ---
here = os.path.dirname(os.path.abspath(__file__))
np_ = os.path.join(here, 'narration.json')
if not os.path.exists(np_):
    raise SystemExit('maths checks pass (no narration.json yet)')
nar = json.load(open(np_))
lines = [l for s in nar['scenes'] for l in s['lines']]
words = sum(len(l.split()) for l in lines)
assert len(lines) <= 70, len(lines)
print(f"all checks pass: {len(lines)} lines, {words} words")
