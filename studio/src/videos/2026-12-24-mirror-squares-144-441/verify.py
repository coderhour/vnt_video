import json, os, sys
H = os.path.dirname(os.path.abspath(__file__)); R = H.split("/studio/")[0]
sys.path.insert(0, R + "/.claude/skills/math-explainer/scripts"); import tts
N = json.load(open(H + "/narration.json"))
CAP = {s["id"]: [N.get("captions", {}).get(t) or tts.caption(t, True) for t in s["lines"]] for s in N["scenes"]}
def said(scene, text):
    """a phrase built from DERIVED numbers must be in that scene captions"""
    assert text in " ".join(CAP[scene]), (scene, text)
def lst(xs, w="and"): xs = list(map(str, xs)); return ", ".join(xs[:-1]) + f" {w} " + xs[-1]
def bank(qid):
    f, i = qid.split(":"); d = json.load(open(f"/home/brad/code/vnt/priv/quiz_banks/{f}.json"))
    q = next(q for q in d["questions"] if q["id"] == i)
    return [int(c.strip("()\\")) for c in q["choices"]], q["correct_index"]
rev = lambda n: int(str(n)[::-1])

CH, k = bank("amc_practice_amc8_number_theory_template:c1-736")
S = [n for n in range(11, 100) if n % 10]
W = [n for n in S if str(n * n)[::-1] == str(rev(n) ** 2)]; assert len(W) == CH[k] == 6
said("sol1-check", lst(W)); said("asked", f"{15**2}. Flipped, that's {rev(15**2)}"); said("asked", f"{51**2}."); assert 15 not in W
# solution 1: the flip (first digit d) must have a square starting with the last digit of d*d
ok = {d: [m for m in range(10 * d + 1, 10 * d + 10) if str(m * m)[0] == str(d * d % 10)] for d in range(1, 10)}
assert ok == {1: [11, 12, 13, 14], 2: [21, 22], 3: [31], **{d: [] for d in range(4, 10)}}
said("sol1-small", lst(ok[1]) + " pass"); said("sol1-small", f"15 squared is already {15**2}"); said("sol1-small", f"21 and 22 pass, with {21**2} and {22**2}")
said("sol1-small", f"23 squared is {23**2}"); assert all(int(str(m * m)[0]) >= 5 for m in range(23, 30)); said("sol1-small", f"31 squared is {31**2}"); assert {str(m * m)[0] for m in range(32, 40)} == {"1"}
names = {4: "forties", 5: "Fifties", 6: "Sixties", 7: "Seventies", 8: "Eighties", 9: "Nineties"}
for d in range(4, 10):
    st = sorted({int(str(m * m)[0]) for m in range(10 * d + 1, 10 * d + 10)}); need = d * d % 10; assert need not in st and len(st) == 2
    if d > 4: assert f"{names[d]} need a {need}, but start with {st[0]} or {st[1]}" in " ".join(CAP["sol1-big"]).replace("\u00a0", " ")
    else: said("sol1-big", f"4 squared ends in {need}, so we need a {need}. But their squares start with {st[0]} or {st[1]}")
said("sol1-check", f"14 squared is {14**2}, but 41 squared is {41**2}"); said("sol1-check", f"13 squared is {13**2}, and 31 squared is {31**2}")
assert all(str(x * x) == str(x * x)[::-1] for x in (11, 22))
assert {str(m * m)[0] for m in range(15, 20)} == {'2', '3'}; assert 33**2 == 1089 != 9801  # on-screen notes (table row 1, trap E)
# solution 2: columns
nc = [n for n in S if (n // 10) ** 2 <= 9 and (n % 10) ** 2 <= 9 and 2 * (n // 10) * (n % 10) <= 9]; assert nc == W; said("sol2", f"2 and 3 make {2*2*3} in the middle, 3 and 3 make {2*3*3}")
pr = [(a, b) for a in range(1, 4) for b in range(a, 4) if 2 * a * b <= 9]; assert pr == [(1, 1), (1, 2), (1, 3), (2, 2)] and sorted({10*a+b for a, b in pr} | {10*b+a for a, b in pr}) == W
# traps
cand = sum(ok.values(), []); assert len(cand) == CH[3] == 7 and set(cand) - set(W) == {14}
E = [n for n in S if n // 10 <= 3 and n % 10 <= 3]; assert len(E) == CH[4] == 9; said("traps", f"23² is {23**2}, and 32² is {32**2}")
assert rev(529) != 1024
assert len({min(n, rev(n)) for n in W}) == CH[1] == 4 and len([n for n in W if n < 20]) == CH[0] == 3
# variant
assert all(2 * n % 10 != 1 for n in S)
V = [n for n in S if str(2 * n)[::-1] == str(2 * rev(n))]; assert len(V) == 16 and V == [n for n in S if n // 10 <= 4 and n % 10 <= 4] and 16 not in CH
assert all(str(2 * n)[0] == "1" and 100 <= 2 * n < 200 for n in range(50, 100)); said("variant", "Twice 12 is 24, and twice 21 is 42")
assert rev(112**2) == 211**2  # recap teaser
print("OK", len(W), len(V))
