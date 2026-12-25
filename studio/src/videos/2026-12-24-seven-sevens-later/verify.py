"""Clock at 5, 7^7 hours later -> 12 (E). Variant: clock at 10, 5^7 hours later -> 3."""
QID = "c1-542"
import json, os, re
from itertools import combinations
H = os.path.dirname(os.path.abspath(__file__))
N = json.load(open(os.path.join(H, "narration.json")))
say = {s["id"]: s["lines"] for s in N["scenes"]}
Q = next(q for q in json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_number_theory_template.json"))["questions"] if q["id"] == QID)
choices = [int(c.strip("\\()")) for c in Q["choices"]]
def cap(l): return N["captions"].get(l)
W = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TN = {t: 20 + 10 * i for i, t in enumerate("twenty thirty forty fifty sixty seventy eighty ninety".split())}
def nums(line):
    """every number spoken in a line, in order"""
    out = []; cur = None
    for w in re.findall(r"[a-z]+(?:-[a-z]+)?|[,.:;?!]", line.lower().replace("<short pause>", "")):
        a = w.split("-")
        v = W.index(w) if w in W else TN[w] if w in TN else TN[a[0]] + W.index(a[1]) if len(a) == 2 and a[0] in TN and a[1] in W else None
        if w == "hundred" and cur is not None: cur *= 100
        elif v is not None:
            if cur is not None and cur >= 100 and cur % 100 == 0: cur += v
            else:
                if cur is not None: out.append(cur)
                cur = v
        else:
            if cur is not None: out.append(cur)
            cur = None
    return out + ([cur] if cur is not None else [])
def line(scene, start):
    m = [l for l in say[scene] if l.startswith(start)]; assert len(m) == 1, (scene, start); return nums(m[0])

def walk(p, h):
    for _ in range(h): p = p % 12 + 1
    return p
assert choices == [1, 5, 7, 11, 12] == line("question", "Is it")
assert walk(5, 7**7) == 12 == choices[Q["correct_index"]] and Q["correct_index"] == 4
left = [7**k % 12 for k in range(1, 8)]
assert left == [7, 1, 7, 1, 7, 1, 7]
assert line("sol1-pattern", "So the leftovers")[:4] == left[:4]
assert divmod(49, 12) == (4, 1) and 4 * 12 == 48
steps = [walk(5, i) for i in range(1, 8)]
assert line("sol1-answer", "Start at five") == [5, 7] + steps[:6] + [1] and steps[6] == 12
assert divmod(7, 2) == (3, 1) and (49**3) * 7 == 7**7 and 1 * 1 * 1 * 7 == 7
assert 7**7 == 823543 and divmod(7**7, 12) == (68628, 7)
assert cap([l for l in say["sol2"] if l.startswith("Let's check")][0]).endswith("823,543.")
# traps: A leftover of 49; B leftover taken as 0; C leftover alone; D counts the 5 itself as hour one
assert 49 % 12 == choices[0] and walk(5, 0) == choices[1] and 7**7 % 12 == choices[2]
assert ([5] + steps)[7 - 1] == choices[3] and walk(5, 1) == 6
# variant
assert divmod(25, 12) == (2, 1) and 5**7 % 12 == 5 and walk(10, 5**7) == 3
vs = [walk(10, i) for i in range(1, 6)]
assert line("variant-answer", "Start at ten") == [10, 5] + vs[:4] + [1] and vs[4] == 3
assert say["variant-answer"][-1] == "The hand points at three."
print("ok: 12 (E), variant 3")
