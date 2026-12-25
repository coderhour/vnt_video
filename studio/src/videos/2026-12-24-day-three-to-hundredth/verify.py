import calendar, datetime, json, os
W = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"]
D = os.path.dirname(os.path.abspath(__file__)); N = json.load(open(D+"/narration.json"))
# captions = the narration with numbers as digits; said() checks a sentence built from the data is really in the script
import sys; sys.path.insert(0, D+"/../../../../.claude/skills/math-explainer/scripts"); import tts
CAP = [N.get("captions", {}).get(l) or tts.caption(l, True) for s in N["scenes"] for l in s["lines"]]
def said(*parts):
    for p in parts: assert any(p in c for c in CAP), p
def wd(y, m=1, d=1): return W[datetime.date(y, m, d).weekday()]
leap = calendar.isleap

C = ["Sunday", "Tuesday", "Wednesday", "Thursday", "Saturday"]
def day(n, one): return W[(W.index(one)+n-1) % 7]        # day 1 = `one`
assert [day(n, "Sunday") for n in (1, 2, 8)] == ["Sunday", "Monday", "Sunday"]
n = 3**100; assert len(str(n)) == 48 and day(n, "Sunday") == "Wednesday" == C[2] and n % 7 == 4
said("48 digits")
R = [3**k % 7 for k in range(1, 7)]; assert R == [3, 2, 6, 4, 5, 1] and 3**7 % 7 == 3
assert all(3**k % 7 == R[(k-1) % 6] for k in range(1, 200))
for r in R:                                              # every tripling as spoken
    x = 3*r
    if r != 1: said(f"3 times {r} is {x}")
    assert x % 7 == R[(R.index(r)+1) % 6]
assert 100 == 96+4 and 96 == 16*6 and [day(k, "Sunday") for k in range(1, 5)] == ["Sunday", "Monday", "Tuesday", "Wednesday"]
# solution 2
assert 3**6 == 729 == 7*104+1 and 7*104 == 728 and (3**6)**16 == 3**96 and 3**96 % 7 == 1 and 3**4 == 81 == 77+4 and 77 % 7 == 0
said("3 to the sixth power is 729", "7 times 104 is 728", "That's 77 plus 4", "100 is 96 plus 4, and 96 is 16 sixes")
# traps
assert W[(W.index("Sunday")+4) % 7] == C[3] and day(3, "Sunday") == C[1] and day(3**96, "Sunday") == C[0] and day(7, "Sunday") == C[4]
assert 0 not in R
# variant
assert [2**k % 7 for k in range(1, 5)] == [2, 4, 1, 2] and 40 == 39+1 and 39 % 3 == 0 and 2**40 % 7 == 2 and day(2**40, "Friday") == "Saturday"
print("ok: Wednesday (C); variant Saturday")
