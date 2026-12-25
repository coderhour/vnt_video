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

C = ["Sunday", "Monday", "Tuesday", "Wednesday", "Saturday"]
def month(L, s):                                         # length, weekday index of day 1
    d = [W[(s+i) % 7] for i in range(L)]; return d, {w: d.count(w) for w in W}
ALL = [(L, s) for L in (28, 29, 30, 31) for s in range(7)]
def solve(*pairs): return [(L, W[s], month(L, s)[0][-1]) for L, s in ALL if all(month(L, s)[1][a] > month(L, s)[1][b] for a, b in pairs)]
c1, c2 = ("Monday", "Tuesday"), ("Sunday", "Saturday")
assert solve(c1, c2) == [(30, "Sunday", "Monday")] and C[1] == "Monday"
d, n = month(30, 6); assert d[28] == "Sunday" and d[29] == "Monday" and (n["Sunday"], n["Monday"], n["Tuesday"], n["Saturday"]) == (5, 5, 4, 4)
assert set(month(28, 0)[1].values()) == {4}              # 28 days: all tie
# solution 2: the first clue alone forces a Monday ending, whatever the length
assert {e for *_, e in solve(c1)} == {"Monday"} and len(solve(c1)) == 3
said("the month has 30 days", "Day 29 is a Sunday. Day 30 is the last day", "Sundays and Mondays come 5 times. Tuesdays and Saturdays come 4 times")
# traps
assert d[1+28-1] == C[0]                                 # 28 days after day 1 = day 29
for L, s in ALL:
    if L == 28: continue
    m, k = month(L, s); extra = m[28:]; assert m[-1] in extra and all(k[w] == 4+(w in extra) for w in W)
    if m[-1] == "Tuesday": assert not k["Monday"] > k["Tuesday"]
    if m[-1] == "Wednesday": assert "Monday" not in extra or "Tuesday" in extra
    if m[-1] == "Saturday": assert not k["Sunday"] > k["Saturday"]
# variant
assert solve(("Wednesday", "Tuesday"), ("Friday", "Saturday")) == [(31, "Wednesday", "Friday")] and 28+3 == 31
assert month(31, 2)[0][28:] == ["Wednesday", "Thursday", "Friday"]; said("Wednesday, Thursday, Friday: that's 3 extra days")
print("ok: Monday (B); variant 31 days")
