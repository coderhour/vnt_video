"""c1-432: whole numbers 1..1000 that are multiples of 6 or 10 but not of 15"""
import json, os, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H + '/../../../../.claude/skills/math-explainer/scripts')
import tts
_n = json.load(open(H + '/narration.json'))
SPOKEN = ' | '.join(_n.get('captions', {}).get(l) or tts.caption(l, True) for s in _n['scenes'] for l in s['lines'])
def say(t):  # a DERIVED sentence part must be in the script (captions = the spoken text with digits)
    assert t in SPOKEN, t
N = range(1, 1001); mult = lambda k, R=N: [n for n in R if n % k == 0]
lst = [n for n in N if n % 6 == 0 or n % 10 == 0]; keep = [n for n in lst if n % 15]
choices = [167, 200, 233, 266, 300]; assert len(keep) == 200 == choices[1]
say("Is it 167, 200, 233, 266, or 300?"); say("200 numbers!"); say("200 again!"); say("That's choice B")
a, b, c, f = (len(mult(k)) for k in (6, 10, 30, 15)); assert (a, b, c, f) == (166, 100, 33, 66)
say(f"6 times {a} is {6*a}"); say(f"10 times {b} is {10*b}, so there are {b} multiples of 10"); say(f"30 times {c} is {30*c}. So {c} numbers")
assert 6*167 > 1000 and 30*34 > 1000 and set(mult(6)) & set(mult(10)) == set(mult(30))
say(f"{a} plus {b} is {a+b}. That counts the middle twice"); say(f"Take {c} away once: {len(lst)} numbers"); assert a + b - c == len(lst) == 233
assert [n for n in lst if n % 15 == 0] == mult(30); say(f"{len(lst)} minus {c} leaves")
assert 15 not in lst and 45 not in lst and 45 % 15 == 0
p1 = [n for n in mult(6) if n % 30]; p2 = [n for n in mult(10) if n % 30]
assert not set(p1) & set(p2) and sorted(p1 + p2) == keep and all(n % 15 for n in p1 + p2)
say(f"{a} minus {c} is {len(p1)}"); say(f"{b} minus {c} is {len(p2)}"); say(f"{len(p1)} plus {len(p2)} gives")
# traps
assert a + b == 266 == 233 + 33                    # 266: never removed the middle (same as the bank's "added 33 back")
assert len(lst) - f == 167; say(f"all {f} multiples of 15 away from {len(lst)}")
assert 300 > a + b
assert [n for n in N if n % 6 == 0 or n % 10 == 0] != keep and 30 in lst and 30 not in keep  # hook: on the list, still kicked out
# variant: 1..500, 10 or 14, not 35
R = range(1, 501); vl = [n for n in R if n % 10 == 0 or n % 14 == 0]; vk = [n for n in vl if n % 35]
x, y, z = (len(mult(k, R)) for k in (10, 14, 70)); say(f"there are {x} multiples of 10 and {y} multiples of 14"); say(f"There are {z}, so {x} plus {y} minus {z} makes {len(vl)}")
assert x + y - z == len(vl) and [n for n in vl if n % 35 == 0] == mult(70, R); say(f"{len(vl)} minus {z} gives"); say(f"{len(vk)} numbers! Great"); assert len(vk) == 71
print("ok: 200 (choice B), variant 71")
