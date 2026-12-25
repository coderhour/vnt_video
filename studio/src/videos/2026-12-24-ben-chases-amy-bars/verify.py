"""Checks amc_practice_amc8_mixed_template:c1-256: answer, variant and every number the narration states."""
import json, math, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
norm = lambda t: " ".join(re.sub(r"[^a-z0-9' ]", " ", re.sub(r"<[^>]+>", " ", t).replace("-", " ").lower()).split())
TEXT = " | ".join(norm(t) for s in json.load(open(HERE + "/narration.json"))["scenes"] for t in s["lines"])
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "- - twenty thirty forty fifty sixty seventy eighty ninety".split()
def W(n):
    if isinstance(n, str): return n
    if isinstance(n, (list, tuple)): return " ".join(map(W, n))
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ("" if n % 10 == 0 else " " + ONES[n % 10])
    if n < 1000: return ONES[n // 100] + " hundred" + ("" if n % 100 == 0 else " " + W(n % 100))
    return W(n // 1000) + " thousand" + ("" if n % 1000 == 0 else " " + W(n % 1000))
def said(t, *nums):
    """The phrase, each {} filled by a COMPUTED number (or list) in words, is really in one narration line."""
    p = norm(t.format(*map(W, nums))); assert p in TEXT, p
def AND(l): return [*l[:-1], "and", l[-1]]
def OR(l): return [*l[:-1], "or", l[-1]]
def bank(o):
    if isinstance(o, dict):
        if o.get("id") == "c1-256" and "prompt" in o: return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            r = bank(v)
            if r: return r
q = bank(json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mixed_template.json")))
CI = q["correct_index"]
CH = [int(c.strip("\\()")) for c in q["choices"]]

bars = [int(h) // 10 for h in re.findall(r'<rect [^>]*width="24" height="(\d+)"', q["figure"])]  # 10 px = 1 km
A, B = bars[0::2], bars[1::2]
assert f"Amy: {', '.join(map(str, A))}. Ben: {', '.join(map(str, B))}." in q["figure"]
said("Amy's bars: {}. Together, {}", A, sum(A)); said("Ben's bars: {}. Together, {}", B, sum(B))
gap0 = sum(A) - sum(B); said("{} minus {} is {}. So after week five, Ben is {} kilometers behind", sum(A), sum(B), gap0, gap0)
def race(b6):
    """Week by week from week 6; Ben runs b6 then +2. Returns first week ahead and rows (week, ben, amy, gain, amy lead)."""
    gap, rows = gap0, []
    for w in range(6, 30):
        b = b6 + 2 * (w - 6); gap -= b - 13; rows.append((w, b, 13, b - 13, gap))
    return next(r[0] for r in rows if r[4] < 0), rows
ans, rows = race(B[-1] + 2); assert ans == CH[CI] == 9 and CI == 2
lead = [sum(A[:k]) - sum(B[:k]) for k in range(1, 6)]; assert min(lead) > 0      # never ahead in weeks 1-5 either
(w6, b, a, g, d) = rows[0]; said("Ben ran {} in week five, so he runs {} in week six. Amy runs {}", B[-1], b, a); assert g == 1; said("just one kilometer. Now he's {} behind", d)
(w, b, a, g, d) = rows[1]; said("Week {}: Ben runs {}, Amy {}. He gains {}, so he's {} behind", w, b, a, g, d); said("Choice A, week {}, is too early. Ben is still {} behind", w, d); assert w == CH[0]
(w, b, a, g, d) = rows[2]; said("Week {}: {} against {}. He gains {}, so he's {} behind", w, b, a, g, d); assert w == CH[1]
(w, b, a, g, d2) = rows[3]; said("{} against {}. He gains {}, and that's more than {}", b, a, g, d); said("from {} behind to {} ahead", d, -d2)
gains = [r[3] for r in rows[:4]]; said("weekly gains: {}", gains); said("as you go: {}", [sum(gains[:k]) for k in (1, 2, 3, 4)])
assert all(sum(r[3] for r in rows[:k]) == k * k for k in range(1, 20)) and 3 * 3 < gap0 < 4 * 4
said("more than {}. Nine isn't enough. Four times four is {}", gap0, 16); said("week {}. Week nine again", [6, 7, 8, 9])
said("Amy: {}, plus four thirteens, is {}", sum(A), sum(A) + 52); said("Ben: {}, plus {}, is {}. Two ahead", sum(B), AND([r[1] for r in rows[:4]]), sum(B) + sum(r[1] for r in rows[:4]))
said("Is it week {}", OR(CH)); said("so far, {}, add to {}, not {}", AND(gains[:3]), sum(gains[:3]), gap0)
assert race(12)[0] == CH[3] == 10; said("Choice D, week {}, is what you'd get if you let Ben run twelve again", 10)
assert CH[4] == 11 and rows[5][4] < 0
# variant
m, l, k, s = 50, 19, 0, 12; said("Mia has saved {} dollars, and Leo has saved {}", m, l); said("Mia saves ten dollars every week. Leo saves {}", s)
said("{} minus {} is {}", m, l, m - l); G = []
while l <= m: m += 10; l += s; G.append(s - 10); s += 3; k += 1
assert k == 5 and (m, l) == (100, 109); said("he gains {}", G[:3]); said("That's {} after three weeks. The next gain is {}: {}", sum(G[:3]), G[3], sum(G[:4])); said("gains {}. That makes {}, more than {}", G[4], sum(G), 31); said("{} weeks", k)
print("ok", ans, k)
