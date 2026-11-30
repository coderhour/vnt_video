from PIL import Image
T='/home/brad/code/vnt_video/studio/public/2026-11-06-vantee-intro/tex/'
O='/home/brad/code/vnt_video/studio/public/2026-11-23-screen-one-math-mistake-fixed/img/'
W,H=2360,1640
def hfit(name,out,cx=1920):
    im=Image.open(T+name).convert('RGB'); s=H/im.height
    im=im.resize((round(im.width*s),H),Image.LANCZOS); x=round(cx*s-W/2)
    x=max(0,min(im.width-W,x)); im.crop((x,0,x+W,H)).save(O+out)
def box(name,out,x0,y0,w):
    im=Image.open(T+name).convert('RGB'); h=round(w*H/W)
    im.crop((x0,y0,x0+w,y0+h)).resize((W,H),Image.LANCZOS).save(O+out)

hfit('leo-practice-test-done.jpg','test-done.png')
hfit('leo-kid-goal.jpg','kid-goal.png',1960)
# explain: full-width review; crop out the bottom-right patch (y>2080) and the side margins
box('leo-explain.jpg','explain.png',60,0,3000)  # 3000 wide x 2085 tall
box('sarah-leo-goal-full.jpg','how-it-works.png',700,2240,2300)
