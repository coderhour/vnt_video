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

CH, k = bank("amc_practice_amc8_number_theory_template:c1-712")
S3 = range(100, 1000); nz = [n for n in S3 if "0" not in str(n)]
W = [n for n in nz if n + rev(n) == 888]; assert len(W) == CH[k] == 7
said("asked", f"Try 123. Add 321, and you get {123+321}")
for n in S3: a, b, c = map(int, str(n)); assert n + rev(n) == 101 * (a + c) + 20 * b
ends = sorted({s for s in range(2, 19) if s % 10 == 8}); assert ends == [8, 18]; assert 900 + 900 > 888
mids = [b for b in range(10) if 2 * b % 10 == 8]; said("sol1-middle", lst(mids, "or")); said("sol1-middle", f"the sum would be {101*8+20*9}")
P = [(n // 100, n % 10) for n in W]; assert all(n // 10 % 10 == 4 for n in W)
f = lambda p: f"{p[0]} and {p[1]}"
said("sol1-count", ", ".join(map(f, P[:4])) + "."); said("sol1-count", f"{f(P[4])}, {f(P[5])}, and {f(P[6])}.")
said("sol2", f"A total of 8 gives {101*8}. 18 would give {101*18}"); said("sol2", f"{888-808} is left over, and that's 20 times {80//20}")
said("sol2", f"{100+1} times the total of the end digits, plus {10+10} times the middle digit"); assert all(20*b % 10 == 0 for b in range(10)) and [t for t in range(2, 19) if 101*t % 10 == 8] == ends
# traps
C = [n for n in S3 if n + rev(n) == 888]; assert len(C) == CH[2] == 8 and set(C) - set(W) == {840}; said("traps", "840 plus 48 does make 888")
D = [n for n in range(1000) if n + int(f"{n:03d}"[::-1]) == 888]; assert len(D) == CH[3] == 9 and min(D) == 48; said("traps", "like 048")
A = [n for n in W if n != rev(n)]; assert len(A) == CH[0] == 6 and set(W) - set(A) == {444}
assert CH[4] == 10 and 9 > 8
# variant
V = [n for n in nz if n + rev(n) == 645]; assert len(V) == 4 and all(n // 10 % 10 == 7 for n in V) and [n // 100 for n in V] == [1, 2, 3, 4]
assert 101 * 15 > 1000 and [b for b in range(10) if 2 * b % 10 == 4] == [2, 7]; said("variant-answer", f"{V[0]} plus {rev(V[0])} is 645"); assert len(V) not in CH; assert "Four numbers!" in CAP["variant-answer"]
print("OK", len(W), len(V))
