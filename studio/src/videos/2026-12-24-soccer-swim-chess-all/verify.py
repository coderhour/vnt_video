"""c1-435: 35 kids, each on >= 1 team, soccer 20, swim 15, chess 12, exactly two teams 8. All three? Choices 2 4 6 8 12."""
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


def solve(total, sizes, two):
    """All Venn fillings with nobody outside; returns {(all three, exactly one)}."""
    A, B, C = sizes
    out = set()
    for t in range(min(sizes) + 1):
        for ab in range(two + 1):
            for ac in range(two - ab + 1):
                bc = two - ab - ac
                a, b, c = A - ab - ac - t, B - ab - bc - t, C - ac - bc - t
                if min(a, b, c) >= 0 and a + b + c + two + t == total: out.add((t, a + b + c))
    return out


CH, IDX = [2, 4, 6, 8, 12], 0
TOT, S, W = 35, (20, 15, 12), 8
res = solve(TOT, S, W)
assert len(res) == 1
t, one = res.pop()
assert t == CH[IDX]
names = sum(S); ex = names - TOT
says("question", 2, TOT); says("question", 3, *S); says("question", 4, W); says("question", 5, *CH)
says("sol1-extras", 1, *S, names); says("sol1-extras", 2, TOT, names, TOT, ex)
says("sol1-split", 1, W, W); says("sol1-split", 2, ex, W, ex - W); says("sol1-split", 3, 2, ex - W, 2); says("sol1-split", 4, (ex - W) // 2)
assert (ex - W) // 2 == t and (ex - W) % 2 == 0
says("sol1-split", 6, W, t, W + t, TOT - W - t); assert one == TOT - W - t
says("sol1-split", 7, one, W, t, names); assert one + W * 2 + t * 3 == names
k, m = TOT - W, names - 2 * W
says("sol2", 1, W, 2 * W); says("sol2", 2, k, m); says("sol2", 3, k, k, m - k); says("sol2", 4, 3 - 1); says("sol2", 5, m - k, (m - k) // 2)
assert (m - k) // 2 == t
# traps
assert CH[1] == ex - W and CH[2] == ex // 2 and CH[3] == W and CH[4] == S[2] == ex
says("traps", 1, ex - W, ex, W, 3, 2); says("traps", 2, ex // 2, ex, 2, W); says("traps", 3, W); says("traps", 4, S[2])
# variant
VT_, VS, VW = 45, (26, 21, 15), 11
vr = solve(VT_, VS, VW)
assert len(vr) == 1
v, vone = vr.pop()
vn = sum(VS); ve = vn - VT_
says("variant", 1, VT_); says("variant", 2, *VS); says("variant", 3, VW)
says("variant-answer", 1, *VS, vn, VT_, ve); says("variant-answer", 2, VW, VW, ve, VW, ve - VW); says("variant-answer", 3, ve - VW, 2)
says("variant-answer", 5, v); assert v == (ve - VW) // 2 == 3
says("variant-answer", 6, vone, vone, 2 * VW, 3 * v, vn); assert vone + 2 * VW + 3 * v == vn
print("all checks passed")
