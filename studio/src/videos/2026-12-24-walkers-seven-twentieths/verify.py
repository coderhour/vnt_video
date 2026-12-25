"""c2-042: 3/8 of girls + 1/3 of boys = 7/20 of the class, 20 < class < 50. Walkers? Choices 6 7 8 14 16."""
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


from fractions import Fraction as F
from math import gcd


def solve(fg, fb, fc, lo, hi):
    return [(g, b, int(g * fg), int(b * fb)) for g in range(1, hi) for b in range(1, hi) if lo < g + b < hi
            and (g * fg).denominator == 1 and (b * fb).denominator == 1 and g * fg + b * fb == (g + b) * fc]


CH, IDX = [6, 7, 8, 14, 16], 3
FG, FB, FC = F(3, 8), F(1, 3), F(7, 20)
sol = solve(FG, FB, FC, 20, 50)
assert len(sol) == 1
g, b, gw, bw = sol[0]
assert gw + bw == CH[IDX]
says("question", 4, 20, 50); says("question", 5, *CH)
sizes = [n for n in range(1, 100) if (n * FC).denominator == 1]
assert gcd(7, 20) == 1 and [n for n in sizes if 20 < n < 50] == [g + b]
says("sol1", 2, 7, 20, 20); says("sol1", 3, 20, *sizes[:3]); says("sol1", 4, 20, 50, g + b)
says("sol1", 5, g + b, 20, (g + b) // 20, 7, 7, 2); says("sol1", 7, 7 * 2); assert 7 * 2 == gw + bw
says("sol1-check", 1, 8, 3); says("sol1-check", 2, g, b, g + b, gw, bw)
tops = [int(x * 120) for x in (FG, FB, FC)]
assert [F(t, 120) for t in tops] == [FG, FB, FC]
says("sol2-balance", 1, 3, 120); says("sol2-balance", 2, *tops); says("sol2-balance", 3, tops[0] - tops[2], tops[2] - tops[1])
assert 3 * g == 2 * b; says("sol2-balance", 5, 3, 2, 2, 3)
fam = [(x, x * 3 // 2) for x in range(8, 33, 8)]
assert all((x * FG + y * FB) == (x + y) * FC for x, y in fam)
says("sol2-size", 1, 8, fam[0][0], fam[0][1], sum(fam[0])); assert sum(fam[0]) == 20      # not MORE than 20
says("sol2-size", 2, *fam[1], sum(fam[1]), sum(fam[2])); assert fam[1] == (g, b) and sum(fam[2]) >= 50
says("sol2-size", 3, g, gw, b, bw, gw, bw, gw + bw)
# traps
assert (CH[0], CH[1], CH[2], CH[4]) == (gw, FC.numerator, bw, g)
says("traps", 1, gw, bw); says("traps", 2, 7, 7, (g + b) // 20, 7); says("traps", 3, g, g - gw)
# variant
VG, VB, VC = F(1, 2), F(2, 5), F(4, 9)
vs = solve(VG, VB, VC, 20, 35)
assert len(vs) == 1
vg, vb, vgw, vbw = vs[0]
vsz = [n for n in range(1, 60) if (n * VC).denominator == 1]
assert [n for n in vsz if 20 < n < 35] == [vg + vb]
says("variant", 3, 20, 35); says("variant-answer", 1, 9); i = vsz.index(vg + vb)
says("variant-answer", 2, vsz[i - 1], vsz[i + 1], vsz[i]); says("variant-answer", 3, vg + vb, 9, (vg + vb) // 9, 4, 4, 3)
says("variant-answer", 5, vgw + vbw); assert vgw + vbw == 12 == 4 * 3
says("variant-answer", 6, vg, vb, vgw, vbw)
print("all checks passed")
