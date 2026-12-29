"""c1-433: 100 people, news 60, TV 50, radio 40, pairs 25/20/15 (including 10 in all three). Exactly one? Choices 30 40 50 60 90."""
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


def solve(total, sizes, pairs, t):
    """Every Venn filling (7 regions, tested against the wording) -> regions; must be unique."""
    (A, B, C), (ab, ac, bc), found = sizes, pairs, []
    for x in range(min(ab, ac, bc) + 1):          # x = in all three
        if x != t: continue
        for abo in range(ab + 1):
            for aco in range(ac + 1):
                for bco in range(bc + 1):
                    if (abo + x, aco + x, bco + x) != (ab, ac, bc): continue
                    a, b, c = A - abo - aco - x, B - abo - bco - x, C - aco - bco - x
                    if min(a, b, c) >= 0 and a + b + c + abo + aco + bco + x <= total:
                        found.append((a, b, c, abo, aco, bco, x))
    assert len(found) == 1, found
    return found[0]


CH, IDX = [30, 40, 50, 60, 90], 3
S, P, T = (60, 50, 40), (25, 20, 15), 10
r = solve(100, S, P, T)
one, two = sum(r[:3]), sum(r[3:6])
assert one == CH[IDX]
assert sum(r) == 100 and r == (25, 20, 15, 15, 10, 5, 10)  # the seven regions on screen fill the survey
says("question", 2, 100, *S); says("question", 3, *P, T); says("question", 4, T); says("question", 5, *CH)
says("asked", 2, P[0], T)
says("sol1-news", 1, S[0]); says("sol1-news", 2, P[0], P[1]); says("sol1-news", 3, T); says("sol1-news", 4, T)
says("sol1-news", 5, S[0], P[0], P[1], T, S[0] - P[0] - P[1] + T); assert r[0] == S[0] - P[0] - P[1] + T
says("sol1-rest", 1, S[1], P[0], P[2], T, r[1]); assert r[1] == S[1] - P[0] - P[2] + T
says("sol1-rest", 2, S[2], P[1], P[2], T, r[2]); assert r[2] == S[2] - P[1] - P[2] + T
says("sol1-rest", 3, *r[:3]); says("sol1-rest", 5, one)
names = sum(S)
says("sol2", 2, *S, names); says("sol2", 3, T, *r[3:6], two); says("sol2", 4, two, 2 * two)
says("sol2", 5, T, 3 * T); says("sol2", 6, names, 2 * two, 3 * T, names - 2 * two - 3 * T, 1)
assert names - 2 * two - 3 * T == one; says("sol2", 7, one)
# traps
assert CH[0] == two; says("traps", 1, two)
assert CH[1] == S[2]; says("traps", 2, S[2], S[2] - r[2])
assert CH[2] == S[1]; says("traps", 3, S[1], S[1] - r[1])
assert CH[4] == names - sum(P) == one + two
says("traps", 4, CH[4], names, *P); says("traps", 5, two, CH[4], two, one)
# variant
VS, VP, VT = (40, 35, 30), (15, 12, 10), 5
v = solve(80, VS, VP, VT)
says("variant", 1, 80, *VS); says("variant", 2, *VP, VT); says("variant", 3, VT)
says("variant-answer", 1, VS[0], VP[0], VP[1], VT, v[0])
says("variant-answer", 2, VS[1], VP[0], VP[2], VT, v[1])
says("variant-answer", 3, VS[2], VP[1], VP[2], VT, v[2])
says("variant-answer", 4, *v[:3]); says("variant-answer", 5, sum(v[:3])); assert sum(v[:3]) == 46
print("all checks passed")
