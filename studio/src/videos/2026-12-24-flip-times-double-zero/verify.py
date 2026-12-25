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

CH, k = bank("amc_practice_amc8_number_theory_template:c1-740")
S = [n for n in range(11, 100) if n % 10]
W = [n for n in S if n * rev(n) % 100 == 0]; assert W == [25, 52] and len(W) == CH[k] == 2
said("asked", f"34 times 43 is {34*43}.")
z = sorted({a * b for a in range(1, 10) for b in range(1, 10) if a * b % 10 == 0}); said("sol1-last", lst(z, "or"))
for a in range(1, 10):
    for b in range(1, 10): assert (a * b % 10 == 0) == ((a == 5 and b % 2 == 0) or (b == 5 and a % 2 == 0))
for e in (2, 4, 6, 8):
    n = 10 * e + 5 if e != 2 else 25; m = rev(n); said("sol1-test", f"{n} times {m} is {n*m}"); assert (n * m % 100 == 0) == (e == 2) and n * m % 10 == 0
# solution 2: both multiples of 5 -> only 55; else a multiple of 25 with no zero digit
assert [n for n in S if n % 5 == 0 and rev(n) % 5 == 0] == [55] and 55 * 55 % 2 == 1
m25 = [n for n in S if n % 25 == 0]; said("sol2", lst(m25, "or")); assert 75 * 57 % 2 == 1 and 52 == 4 * 13
# traps
Efour = [n for n in S if n * rev(n) % 25 == 0 and n != 55]; assert Efour == [25, 52, 57, 75] and len(Efour) == CH[4]
said("traps", f"75 times 57 is {75*57}.")
assert CH == [0, 1, 2, 3, 4]
own = [n for n in S if n == rev(n)]; assert own[:2] == [11, 22] and own[-1] == 99 and not any(n in W for n in own)
# variant
v = [n for n in S if n * rev(n) % 10 == 5]; assert len(v) == 9
odd = [d for d in (1, 3, 7, 9) if 5 * d % 10 == 5]; said("variant-answer", lst(odd, "or")); assert 2 * len(odd) == 8 and set(v) == {50 + d for d in odd} | {10 * d + 5 for d in odd} | {55}
assert len(v) not in CH and 1300 == 25 * 52
print("OK", len(W), len(v))
