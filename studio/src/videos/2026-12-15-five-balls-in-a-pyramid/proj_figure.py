import math
r6=math.sqrt(6)
G0=(6,2*math.sqrt(3))
P={'A':(0,0,0),'B':(12,0,0),'C':(6,6*math.sqrt(3),0),'D':(6,2*math.sqrt(3),4*r6)}
# center at base centroid
def c(p): return (p[0]-G0[0],p[1]-G0[1],p[2])
yaw=math.radians(-15); pitch=math.radians(12); s=55; ox=520; oy=770
def proj(p):
    x,y,z=c(p)
    xr=x*math.cos(yaw)-y*math.sin(yaw); yr=x*math.sin(yaw)+y*math.cos(yaw)
    # camera looks along +y (depth), tilted down by pitch
    X=ox+s*xr
    Y=oy-s*(z*math.cos(pitch)+yr*math.sin(pitch))
    depth=yr*math.cos(pitch)-z*math.sin(pitch)
    return round(X,1),round(Y,1),round(depth,2)
for k,v in P.items(): print(k,proj(v))
Gc=(6,2*math.sqrt(3),r6); print('bigcenter',proj(Gc),'R px',round(r6*s,1))
cent=lambda p,t:tuple(p[i]+t*(Gc[i]-p[i]) for i in range(3))
for k,v in P.items():
    # corner center at distance 3*(r/2) from vertex along line to G (vertex->G is 3r)
    q=cent(v,0.5); print('corner',k,proj(q),'rpx',round(r6/2*s,1))

for k in 'ABC':
    m=tuple((P[k][i]+P['D'][i])/2 for i in range(3)); print('mid',k+'D',proj(m))
