"""Verify amc_practice_amc8_geometry_template:c1-580 (exactly one triangle for perimeter n, 1..20) and every spoken number."""
from itertools import combinations_with_replacement as cwr

def tris(n, flat=False, scalene=False):
    out = []
    for a in range(1, n + 1):
        for b in range(a, n + 1):
            c = n - a - b
            if c < b:
                continue
            if (a + b > c) or (flat and a + b == c):
                if scalene and not (a < b < c):
                    continue
                out.append((a, b, c))
    return out

T = {n: tris(n) for n in range(1, 21)}
counts = {n: len(T[n]) for n in T}
print(counts)
ones = [n for n in T if counts[n] == 1]
assert ones == [3, 5, 6, 8], ones
choices = [2, 3, 4, 5, 6]
correct_index = 2
assert choices[correct_index] == len(ones) == 4

# rule: valid <=> longest < n/2
for n in range(1, 21):
    for a in range(1, n):
        for b in range(a, n):
            c = n - a - b
            if c >= b:
                assert (a + b > c) == (2 * c < n)

# solution 1 list lines
assert counts[1] == counts[2] == 0
assert T[3] == [(1, 1, 1)]
assert T[4] == [] and tris(4, flat=True) == [(1, 1, 2)]
assert T[5] == [(1, 2, 2)] and 1 + 1 < 3
assert T[6] == [(2, 2, 2)]
assert sorted(T[7]) == [(1, 3, 3), (2, 2, 3)] and max(c for *_, c in T[7]) == 3
assert T[8] == [(2, 3, 3)]
for n, two in [(9, [(1, 4, 4), (2, 3, 4)]), (10, [(2, 4, 4), (3, 3, 4)]), (11, [(1, 5, 5), (3, 4, 4)])]:
    assert all(t in T[n] for t in two) and counts[n] >= 2

# ladder: add one to every side maps perimeter n -> n+3, valid and injective
for n in range(1, 18):
    img = {tuple(x + 1 for x in t) for t in T[n]}
    assert len(img) == len(T[n]) and img <= set(T[n + 3])
    assert counts[n + 3] >= counts[n]
assert tuple(x + 1 for x in (1, 3, 3)) == (2, 4, 4)
chains = {7: [10, 13, 16, 19], 9: [12, 15, 18], 11: [14, 17, 20]}
covered = {9, 10, 11}
for s, ch in chains.items():
    assert all(m - s == 3 * (i + 1) for i, m in enumerate(ch))
    covered |= set(ch)
assert covered == set(range(9, 21))

# solution 2: two recipes
def recipes(n):
    if n % 2:
        k = (n - 1) // 2
        return (1, k, k), (2, k - 1, k)
    k = n // 2
    return (2, k - 1, k - 1), (3, k - 2, k - 1)
def ok(t):
    t = sorted(t)
    return t[0] >= 1 and t[0] + t[1] > t[2]
assert recipes(15) == ((1, 7, 7), (2, 6, 7)) and recipes(16) == ((2, 7, 7), (3, 6, 7))
for n in [7] + list(range(9, 21)):
    r1, r2 = recipes(n)
    assert ok(r1) and ok(r2) and sorted(r1) != sorted(r2), n
assert sorted(recipes(8)[0]) == sorted(recipes(8)[1]) == [2, 3, 3]
assert sorted(recipes(5)[0]) == sorted(recipes(5)[1]) == [1, 2, 2]
assert recipes(6)[1] == (3, 1, 2) and not ok((3, 1, 2))

# traps
five = sorted(set(ones) | {4}); assert len(five) == 5            # count 1,1,2 at perimeter 4
flat_ones = [n for n in range(1, 21) if len(tris(n, flat=True)) == 1]
assert flat_ones == [3, 4, 5], flat_ones; assert len(flat_ones) == 3   # flat triangles count everywhere
assert (1, 2, 3) in tris(6, flat=True) and (2, 2, 4) in tris(8, flat=True)
noeq = [n for n in range(1, 21) if len([t for t in T[n] if not t[0] == t[2]]) == 1]
assert noeq == [5, 8], noeq; assert len(noeq) == 2                # skip equal-sided ones
assert all(counts[n] >= 2 for n in range(9, 21))                   # six is too many

# variant: all sides different, n from 1 to 12
sc = {n: tris(n, scalene=True) for n in range(1, 13)}
assert all(sc[n] == [] for n in range(1, 9))
assert all(max(t) <= 3 for n in range(1, 9) for t in T[n])
assert sc[9] == [(2, 3, 4)] and sc[10] == [] and 2 + 3 + 4 == 9
assert sc[11] == [(2, 4, 5)] and sc[12] == [(3, 4, 5)]
v = [n for n in sc if len(sc[n]) == 1]
assert v == [9, 11, 12] and len(v) == 3
print("ALL OK: answer 4 (C), variant 3")

# intro hook (spoken): 7 makes two triangles, 8 makes fewer; pre-pause figures contain no 4
assert counts[7] == 2 and counts[8] < counts[7]
assert all(4 not in t for t in T[7] + T[8])
# trap B story: perimeter 4 gets in, 6 and 8 drop out
assert len(tris(4, flat=True)) == 1 and len(tris(6, flat=True)) == 2 and len(tris(8, flat=True)) == 3  # 8 also gains 1,3,4 (line names 2,2,4 only)
# sol1: longest side at perimeter 6 under 3; at 7 and 8 the longest is 3
assert all(max(t) == 2 for t in T[6]) and all(max(t) == 3 for t in T[7] + T[8])
# variant: 3,4,5 is right
assert 3**2 + 4**2 == 5**2
print("hook/trap/extra asserts OK")
