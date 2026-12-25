import json
def bank(f,i): return next(q for q in json.load(open(f'/home/brad/code/vnt/priv/quiz_banks/{f}.json'))['questions'] if q['id']==i)
def vals(q): return [int(c.strip('\\() ')) for c in q['choices']]

q=bank('amc_practice_amc8_number_theory_template','c1-726'); ch=vals(q)
S=lambda f:[n for n in range(100,1000) if f*(n%100)==n]
s=S(5); assert s==[125,250,375] and len(s)==3==ch[q['correct_index']] and q['correct_index']==2 and ch==[1,2,3,4,5]
assert all(int(str(n)[1:])==n%100 for n in range(100,1000))                       # erasing = remainder mod 100
assert 640%100==40 and 5*40==200!=640
assert [100*h//4 for h in range(1,6)]==[25*h for h in range(1,6)]==[25,50,75,100,125]
assert [100*h+25*h for h in range(1,10) if 25*h<100]==s and all(25*h>=100 for h in range(4,10))
assert 400+100==500 and str(500)[1:]=='00'                                        # trap 4
assert 5*25==125 and 5*50==250 and len([n for n in s if n%10])==2                 # traps 1 and 2
assert 500//4==125>99 and max(n%100 for n in range(100,1000))==99                 # choice 5
v=S(6); assert v==[120,240,360,480] and [n%100 for n in v]==[100*h//5 for h in range(1,5)]==[20,40,60,80] and 500//5==100
assert S(11)==[110*h for h in range(1,10)]                                        # sign-off challenge
print('OK 3, variant 4')
