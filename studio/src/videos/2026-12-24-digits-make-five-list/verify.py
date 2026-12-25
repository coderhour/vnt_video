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

CH, k = bank("amc_practice_amc8_mixed_template:c2-009")
ds = lambda n: sum(map(int, str(n)))
L = [n for n in range(1, 10000) if ds(n) == 5]; place = {n: i + 1 for i, n in enumerate(L)}
ans = L[29]; assert ans == CH[k] == 1130
b = {d: [n for n in L if len(str(n)) == d] for d in (1, 2, 3, 4)}
said("question", ", ".join(map(str, L[:8])) + ", and so on"); assert place[14] == 2 and place[50] == 6
said("sol1-short", lst(b[2])); assert b[1] == [5] and len(b[2]) == 5
h = [[n for n in b[3] if n // 100 == a] for a in range(1, 6)]; said("sol1-three", ", ".join(map(str, h[0])) + ". Five"); assert h[4] == [500] and len(h[1]) == 4
said("sol1-three", " + ".join(str(len(x)) for x in h) + f" is {len(b[3])}."); pre = 1 + 5 + len(b[3]); said("sol1-three", f"1 + 5 + {len(b[3])} is {pre}. So the four-digit numbers start in place {pre+1}")
said("sol1-list", f"30 minus {pre} is {30-pre}"); assert 30 - pre == 9 and b[4][8] == ans
said("sol1-list", ", ".join(map(str, b[4][:5])) + "."); said("sol1-list", f"places {place[b[4][0]]} to {place[b[4][4]]}")
said("sol1-list", ", ".join(map(str, b[4][5:8])) + f". Places {place[b[4][5]]} to {place[b[4][7]]}")
B0, B1 = [n for n in b[4] if n // 100 == 10], [n for n in b[4] if n // 100 == 11]; assert (len(B0), len(B1)) == (5, 4) and pre + 5 == 26 and pre + 9 == 30 and B1[-1] == ans
said("sol2", f"{pre} plus {len(B0)} is place {pre+len(B0)}"); said("sol2", f"We reach place {pre+len(B0)+len(B1)}")
# traps
assert place[CH[1]] == 29 and place[CH[3]] == 31 and place[CH[4]] == 35
lead0 = len(b[3]) + len(b[1] + b[2]); assert lead0 == 21 == len([n for n in range(1000) if ds(n) == 5])
assert b[4][30 - (1 + 5 + lead0) - 1] == CH[0] == 1022
assert b[4][30 - (1 + len(b[3])) - 1] == CH[4] == 1310
# variant
M = [n for n in range(1, 10000) if ds(n) == 4]; v = M[19]; assert v == 1102 and v not in CH
said("variant", ", ".join(map(str, M[:3])) + "."); m2 = [n for n in M if 9 < n < 100]; said("variant-answer", lst(m2)); assert 1 + len(m2) == 5
r3 = [len([n for n in M if n // 100 == a and n < 1000]) for a in range(1, 5)]; said("variant-answer", " + ".join(map(str, r3)) + "."); assert sum(r3) == 10
said("variant-answer", ", ".join(map(str, M[15:19])) + ". Places 16 to 19"); said("variant-answer", f"{v}.")
print("OK", ans, v)
