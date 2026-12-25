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

CH, k = bank("amc_practice_amc8_mixed_template:c2-006"); T = 2026
def holder(seq, t):
    """(number holding digit t, which digit of it)"""
    for n in seq:
        L = len(str(n))
        if t <= L: return n, t
        t -= L
ev = lambda: range(2, 10**6, 2)
ans, pos = holder(ev(), T)
assert ans == CH[k] == 1290 and pos == 2
said("four-digit", f"{ans}."); said("asked", "spots 5 and 6"); assert holder(ev(), 5) == (10, 1) and holder(ev(), 6) == (10, 2)
E1, E2, E3 = ([n for n in range(2, 1000, 2) if len(str(n)) == d] for d in (1, 2, 3))
assert E1 == [2, 4, 6, 8]; said("blocks", lst(E1))
said("blocks", f"{len(range(10, 100))} numbers"); said("blocks", f"so {len(E2)} are even"); said("blocks", f"makes {2*len(E2)} digits. {2*len(E2)} plus {len(E1)} is {len(E1)+2*len(E2)}")
said("blocks", f"{len(range(100, 1000))} numbers, so {len(E3)} are even"); said("blocks", f"makes {3*len(E3)} digits")
used = len(E1) + 2 * len(E2) + 3 * len(E3); said("blocks", f"we've used {used} digits")
left = T - used; q, r = divmod(left, 4)
said("four-digit", f"{T} minus {used} leaves {left}"); said("four-digit", f"{left} divided by 4 is {q}, remainder {r}")
said("four-digit", f"So {q} numbers are full. We need the second digit of the {q+1}th"); said("four-digit", f"The first one is 1000. The {q+1}th is {q} steps later"); said("sol2", f"we've used {used}"); said("four-digit", f"1000, plus 2 times {q}, is"); assert 1000 + 2 * q == ans and r == pos
assert 4 * len(range(1000, 10000, 2)) > left  # the block is long enough
# solution 2
per = 4 * len(range(1000, 1100, 2)); assert per == 200; j = left // per
said("sol2", "Two jumps make %d digits" % (used + j * per)); assert j == 2 and used + 3 * per > T
rest = T - used - j * per; said("sol2", f"{T} minus {used+j*per} is {rest}. That's {rest//4} fours, plus {rest%4}")
run = list(range(1200, 1300, 2))[:rest // 4]; said("sol2", f"{len(run)} evens run from {run[0]} to {run[-1]}. Next is {run[-1]+2}"); assert run[-1] + 2 == ans
# traps, as spoken
nth4 = lambda m: 1000 + 2 * (m - 1)
ceil4 = lambda d: -(-d // 4)
A = nth4(ceil4(T - (4 + 2 * 90 + 1350))); B = nth4(q); D = nth4(ceil4(T - (used - 4))); E = 100 + 2 * (-(-(T - 94) // 3) - 1)
assert [A, B, ans, D, E] == CH, (A, B, D, E)
assert 2 * 90 - 2 * 45 == 90 and D == ans + 2 and E2[-1] == 98
# variant
v, p = holder(ev(), 700); assert (v, p) == (502, 3)
d = 700 - 94; said("variant-answer", f"700 minus 94 is {d}"); said("variant-answer", f"{d} divided by 3 is {d//3}"); assert d % 3 == 0 and d < 3 * len(E3)
said("variant-answer", f"{d//3-1} steps later: 100, plus 2 times {d//3-1}, is"); said("variant-answer", f"{v}.")
assert "1290" not in str([CAP[s] for s in ("intro", "asked", "blocks")]) and v not in CH
print("OK", ans, v)
