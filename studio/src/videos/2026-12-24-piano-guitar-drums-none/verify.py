"""c1-446: 50 people, piano 28, guitar 22, drums 16, exactly two 12, all three 4. None? Choices 4 8 12 16 20."""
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


def solve(total, sizes, two, t):
    """All Venn fillings; returns the set of (exactly one, none)."""
    A, B, C = sizes
    out = set()
    for ab in range(two + 1):
        for ac in range(two - ab + 1):
            bc = two - ab - ac
            a, b, c = A - ab - ac - t, B - ab - bc - t, C - ac - bc - t
            none = total - (a + b + c + two + t)
            if min(a, b, c, none) >= 0: out.add((a + b + c, none))
    return out


CH, IDX = [4, 8, 12, 16, 20], 0
TOT, S, W, T = 50, (28, 22, 16), 12, 4
res = solve(TOT, S, W, T)
assert len(res) == 1
one, none = res.pop()
assert none == CH[IDX]
names, extras = sum(S), W + 2 * T
people = names - extras
says("question", 2, TOT, *S); says("question", 3, W, T); says("question", 5, *CH)
says("sol1-names", 2, *S, names); says("sol1-names", 3, TOT); says("sol1-names", 4, W, 2 * W); says("sol1-names", 5, T, 3 * T)
assert one == names - 2 * W - 3 * T
says("sol1-answer", 1, names, 2 * W, 3 * T, one, one); says("sol1-answer", 2, one, W, T, one + W + T)
says("sol1-answer", 3, TOT, people); says("sol1-answer", 4, TOT - people); says("sol1-answer", 5, T)
assert people == one + W + T and TOT - people == none == T
says("sol2", 2, W, W); says("sol2", 3, T, 2 * T); says("sol2", 4, W, 2 * T, extras, names, extras, people); says("sol2", 5, TOT, people, none)
# traps
left = names - W - 3 * T
assert TOT - left == CH[1]; says("traps", 1, CH[1]); says("traps", 2, names, W, 3 * T, left, TOT, left, CH[1]); says("traps", 3, T)
assert CH[2] == W; says("traps", 4, W)
assert CH[3] == TOT - one - T; says("traps", 5, CH[3], TOT, one, T, W)
assert CH[4] == TOT - one; says("traps", 6, CH[4], TOT, one)
# variant
VT_, VS, VW, V3 = 60, (30, 26, 14), 11, 3
vr = solve(VT_, VS, VW, V3)
assert len(vr) == 1
vone, vnone = vr.pop()
vn, ve = sum(VS), VW + 2 * V3
says("variant", 1, VT_, *VS); says("variant", 2, VW, V3)
says("variant-answer", 1, *VS, vn); says("variant-answer", 2, VW, VW, V3, 2 * V3)
says("variant-answer", 3, VW, 2 * V3, ve, vn, ve, vn - ve); says("variant-answer", 4, VT_, vn - ve); says("variant-answer", 5, vnone)
assert vnone == VT_ - (vn - ve) == 7 and vone + VW + V3 == vn - ve
print("all checks passed")
