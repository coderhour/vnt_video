"""c1-657: combinations of $10, $15, $25 cards worth exactly $100. Choices 11 12 13 14 15."""
import json, os
N = {s["id"]: s["lines"] for s in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))["scenes"]}
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "- - twenty thirty forty fifty sixty seventy eighty ninety".split()


def word(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ("-" + ONES[n % 10] if n % 10 else "")
    return ONES[n // 100] + " hundred" + (" " + word(n % 100) if n % 100 else "")


def says(scene, line, *nums):
    """The derived numbers must be spoken, in this order, in that narration line (1-based)."""
    t = N[scene][line - 1].lower().replace(",", " ").replace(".", " ").replace("!", " ").replace(":", " ").replace("?", " ").split()
    i = 0
    for n in nums:
        w = word(n).split()
        while i < len(t) and t[i:i + len(w)] != w: i += 1
        assert i < len(t), (scene, line, n, N[scene][line - 1])
        i += len(w)


def combos(vals, target):
    a, b, c = vals
    return [(x, y, z) for x in range(target // a + 1) for y in range(target // b + 1) for z in range(target // c + 1)
            if x * a + y * b + z * c == target]


CH, IDX = [11, 12, 13, 14, 15], 0
big, small = combos((10, 15, 25), 100), combos((2, 3, 5), 20)
assert sorted(big) == sorted(small) and len(big) == CH[IDX]     # shrinking by 5 changes nothing
says("question", 2, 10, 15, 25); says("question", 3, 100); says("question", 4, *CH)
assert (0, 0, 4) in big; says("asked", 2, 4, 25, 100)
says("sol1-shrink", 1, 5); says("sol1-shrink", 2, 2, 3, 5, 20); says("sol1-shrink", 3, 20 // 5, 5 - 1, 20)


def threes(c): return sorted(y for x, y, z in small if z == c)
def fives(b): return sorted(z for x, y, z in small if y == b)


says("sol1-list", 1, 20); says("sol1-list", 2, *threes(0), 8, 24, len(threes(0))); assert 8 * 3 > 20
says("sol1-list", 3, 1, 15); says("sol1-list", 4, *threes(1), 7, len(threes(1))); assert 7 * 3 > 15
says("sol1-list", 5, 2, 10, *threes(2), 4, 12, len(threes(2))); assert 4 * 3 > 10
assert [t for t in small if t[2] == 3] == [(1, 1, 3)] and [t for t in small if t[2] == 4] == [(0, 0, 4)]
says("sol1-list", 6, 3, 5, 1, 3, 1, 2, 4, 1)
cnt = [len(threes(c)) for c in range(5)]
says("sol1-list", 7, *cnt); says("sol1-list", 8, sum(cnt)); assert sum(cnt) == 11
assert all(b % 2 == (20 - 5 * c) % 2 for a, b, c in small) and all(c % 2 == (20 - 3 * b) % 2 for a, b, c in small)
says("sol2", 3, 20, *fives(0), len(fives(0)))
says("sol2", 4, 1, 17, *fives(1), len(fives(1)))
says("sol2", 5, 2, 14, *fives(2), len(fives(2)))
assert [len(fives(b)) for b in (3, 4, 5, 6)] == [1] * 4 and 7 * 3 > 20
says("sol2", 6, 3, 4, 5, 6, *[20 - 3 * b for b in (3, 4, 5, 6)])
assert all(fives(b) == [(20 - 3 * b) % 2] for b in (3, 4, 5, 6))      # odd amount: one five, even: none
says("sol2", 7, 1, 1, 4)
says("sol2", 8, 7, len(fives(0)), len(fives(1)), len(fives(2)), 4, 11)
assert sum(len(fives(b)) for b in range(7)) == 11
# traps
assert CH[4] == sum(range(1, 6)); says("traps", 1, 15, 5, 4, 3, 2, 1); says("traps", 2, *cnt); says("traps", 3, 12, 13, 14, 11)
# variant
v, vs = combos((20, 30, 40), 160), combos((2, 3, 4), 16)
assert sorted(v) == sorted(vs) and all(b % 2 == 0 for a, b, c in vs)
vt = [sorted(b for a, b, c in vs if c == k) for k in range(5)]
says("variant", 1, 20, 30, 40); says("variant", 2, 160); says("variant-answer", 1, 2, 3, 4, 16)
says("variant-answer", 3, 16, *vt[0], 6, 18, len(vt[0])); says("variant-answer", 4, 1, 12, *vt[1], len(vt[1]))
says("variant-answer", 5, 2, 8, *vt[2], len(vt[2])); assert 6 * 3 > 16 and 4 * 3 > 8
assert [t for t in vs if t[2] == 3] == [(2, 0, 3)] and [t for t in vs if t[2] == 4] == [(0, 0, 4)]
says("variant-answer", 6, 3, 4, 2, 4, 1)
says("variant-answer", 7, *map(len, vt)); says("variant-answer", 8, sum(map(len, vt))); assert len(v) == 10
print("all checks passed")
