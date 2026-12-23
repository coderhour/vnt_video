"""verify.py for 2026-12-21-standing-dominoes-apart
Bank amc_practice_amc8_counting_template:c1-828: 2x10 board, 1x2 dominoes, no two standing (vertical)
dominoes side by side. Answer 12 = choice C (index 2). Variant: 2x11 board, answer 16.
Brute force on the real grid (cells), then every number the narration states.
"""
from math import comb

CHOICES = [10, 11, 12, 13, 89]
CORRECT_INDEX = 2


def tilings(n):
    """All domino tilings of a 2 x n board, as sets of dominoes ((r,c),(r,c))."""
    out = []

    def go(covered, dominoes):
        free = [(r, c) for c in range(n) for r in range(2) if (r, c) not in covered]
        if not free:
            out.append(list(dominoes))
            return
        r, c = free[0]  # first free cell, column-major
        # standing: (0,c)-(1,c)
        if r == 0 and (1, c) not in covered:
            go(covered | {(0, c), (1, c)}, dominoes + [("S", c)])
        # lying: (r,c)-(r,c+1)
        if c + 1 < n and (r, c + 1) not in covered:
            go(covered | {(r, c), (r, c + 1)}, dominoes + [("L", r, c)])

    go(frozenset(), [])
    return out


def good(t):
    cols = sorted(d[1] for d in t if d[0] == "S")
    return all(b - a > 1 for a, b in zip(cols, cols[1:]))


def count_good(n):
    return sum(good(t) for t in tilings(n))


# --- main answer
all10 = tilings(10)
assert len(all10) == 89  # trap E: rule ignored (hook: "Shirley counted eighty-nine")
ans = count_good(10)
assert ans == 12 == CHOICES[CORRECT_INDEX]

# lying dominoes always in stacked pairs (2x2 blocks): every lying domino at (0,c) has a partner at (1,c)
for t in all10:
    lying = {(d[1], d[2]) for d in t if d[0] == "L"}
    assert all(((1 - r), c) in lying for r, c in lying)


# --- block/stand string model (sol1): S width 1, B width 2
def seqs(n):
    if n == 0:
        yield ()
        return
    for p, w in (("S", 1), ("B", 2)):
        if w <= n:
            for rest in seqs(n - w):
                yield (p,) + rest


def ok(s):
    return "SS" not in "".join(s)


for n in range(1, 13):
    assert sum(ok(s) for s in seqs(n)) == count_good(n)

# cases by number of blocks k: (10-2k) standing into k+1 gaps
cases10 = {k: comb(k + 1, 10 - 2 * k) if 10 - 2 * k <= k + 1 else 0 for k in range(0, 6)}
by_k = {}
for s in seqs(10):
    if ok(s):
        k = s.count("B")
        by_k[k] = by_k.get(k, 0) + 1
assert by_k == {5: 1, 4: 10, 3: 1}
assert cases10[5] == 1 and cases10[4] == 10 and cases10[3] == 1
assert cases10[2] == 0 and cases10[1] == 0 and cases10[0] == 0
# spoken: "Five blocks fill all ten columns", "Four blocks fill eight columns, two standing fill the other two"
assert 5 * 2 == 10 and 4 * 2 == 8 and 10 - 8 == 2
# "Four blocks make five gaps", "Five times four is twenty. Over two ... ten ways."
assert 4 + 1 == 5 and 5 * 4 == 20 and 20 // 2 == 10 == comb(5, 2)
# "Three blocks leave four standing dominoes, and exactly four gaps"
assert 10 - 3 * 2 == 4 and 3 + 1 == 4
# "Two blocks leave six standing dominoes for three gaps"
assert 10 - 2 * 2 == 6 and 2 + 1 == 3 and 6 > 3
# "one plus ten plus one" -> twelve
assert 1 + 10 + 1 == 12

# --- sol2: table, a(n) = a(n-2) + a(n-3) with hand values a1=1, a2=1, a3=2
a = {n: count_good(n) for n in range(1, 13)}
assert (a[1], a[2], a[3]) == (1, 1, 2)
assert a[4] == a[2] + a[1] == 2      # "one plus one, two"
assert a[5] == a[3] + a[2] == 3      # "two plus one, three"
assert a[6] == a[4] + a[3] == 4      # "two plus two, four"
assert a[7] == a[5] + a[4] == 5      # "three plus two, five"
assert a[8] == a[6] + a[5] == 7      # "four plus three, seven"
assert a[9] == a[7] + a[6] == 9      # "five plus four, nine"
assert a[10] == a[8] + a[7] == 12    # "seven plus five. Twelve again!"
# width three by hand: stand-block, block-stand
assert sorted("".join(s) for s in seqs(3) if ok(s)) == ["BS", "SB"]
# width two: one block (two standing would touch)
assert ["".join(s) for s in seqs(2) if ok(s)] == ["B"]

# --- traps
# 89: no rule; each width adds the two before it: 1, 2, 3, 5, ..., 89
f = {1: len(tilings(1)), 2: len(tilings(2))}
for n in range(3, 11):
    f[n] = len(tilings(n))
    assert f[n] == f[n - 1] + f[n - 2]
assert [f[n] for n in range(1, 5)] == [1, 2, 3, 5] and f[10] == 89
# 10: only the two-standing case
assert by_k[4] == 10
# 11: forgot the board with no standing dominoes (all blocks)
assert ans - by_k[5] == 11
# 13: zig-zag covering counted twice, once from each end (it reads the same both ways)
zig = ("S", "B", "S", "B", "S", "B", "S")
assert ok(zig) and zig == zig[::-1] and sum(1 for s in seqs(10) if ok(s) and s == zig) == 1
assert ans + 1 == 13

# --- variant: 2 x 11
v = count_good(11)
assert v == 16
vk = {}
for s in seqs(11):
    if ok(s):
        k = s.count("B")
        vk[k] = vk.get(k, 0) + 1
assert vk == {5: 6, 4: 10}
assert 11 - 5 * 2 == 1 and 5 + 1 == 6                    # "Five blocks leave one standing ... six gaps: six ways"
assert 11 - 4 * 2 == 3 and 4 + 1 == 5 and comb(5, 3) == comb(5, 2) == 10  # "three for five gaps", "two to leave empty: ten"
assert 11 - 3 * 2 == 5 and 3 + 1 == 4                    # "five standing for four gaps. No room."
assert 6 + 10 == 16 == a[11] == a[9] + a[8]              # table agrees: nine plus seven
assert not any(ok(s) and "S" not in s for s in seqs(11))  # odd: some domino must stand

print("all checks pass: answer", ans, "(choice C), variant", v)
