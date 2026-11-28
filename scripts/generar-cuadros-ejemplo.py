import math, random, sys
from PIL import Image, ImageDraw, ImageFilter
out = sys.argv[1]
random.seed(7)
def grad(w,h,c1,c2):
    im=Image.new('RGB',(w,h)); d=ImageDraw.Draw(im)
    for y in range(h):
        t=y/(h-1); d.line([(0,y),(w,y)],fill=tuple(int(c1[i]+(c2[i]-c1[i])*t) for i in range(3)))
    return im
def brush(d,cx,cy,r,col,n=40,spread=1.0):
    for _ in range(n):
        a=random.random()*6.28; rr=random.random()*r*spread
        x=cx+math.cos(a)*rr; y=cy+math.sin(a)*rr; s=random.uniform(r*0.15,r*0.4)
        d.ellipse([x-s,y-s*0.6,x+s,y+s*0.6],fill=col)
def save(im,name): im.filter(ImageFilter.GaussianBlur(1.2)).save(f"{out}/{name}.jpg",quality=88)

# 1 atardecer (landscape)
w,h=1200,800; im=grad(w,h,(255,170,120),(120,80,160)); d=ImageDraw.Draw(im)
d.ellipse([w*0.6,h*0.25,w*0.6+220,h*0.25+220],fill=(255,225,150))
for i,(col,base) in enumerate([((90,60,120),0.62),((60,40,90),0.72),((35,25,60),0.84)]):
    pts=[(0,h)]+[(x,h*base+math.sin(x/140+i*2)*40+math.sin(x/53)*12) for x in range(0,w+20,20)]+[(w,h)]
    d.polygon(pts,fill=col)
save(im,"atardecer")
# 2 girasoles (portrait)
w,h=800,1100; im=grad(w,h,(60,110,170),(30,60,110)); d=ImageDraw.Draw(im)
d.polygon([(w*0.3,h*0.7),(w*0.7,h*0.7),(w*0.62,h),(w*0.38,h)],fill=(190,110,60))
for cx,cy,r in [(400,380,120),(230,520,95),(580,540,100),(400,640,80)]:
    d.line([(cx,cy),(w/2,h*0.72)],fill=(70,120,60),width=10)
    for k in range(16):
        a=k/16*6.28; d.ellipse([cx+math.cos(a)*r*0.8-r*0.35,cy+math.sin(a)*r*0.8-r*0.35,cx+math.cos(a)*r*0.8+r*0.35,cy+math.sin(a)*r*0.8+r*0.35],fill=(245,195,60))
    d.ellipse([cx-r*0.5,cy-r*0.5,cx+r*0.5,cy+r*0.5],fill=(110,70,40))
save(im,"girasoles")
# 3 mar (landscape wide)
w,h=1400,700; im=grad(w,h,(170,215,235),(255,240,220)); d=ImageDraw.Draw(im)
for i in range(14):
    y=h*0.5+i*26; col=(30+i*8,90+i*6,150-i*3)
    d.polygon([(0,y)]+[(x,y+math.sin(x/70+i)*10) for x in range(0,w+20,20)]+[(w,h),(0,h)],fill=col)
d.ellipse([200,120,320,240],fill=(255,250,235))
save(im,"mar-en-calma")
# 4 abstracto circulos (square)
w=h=1000; im=Image.new('RGB',(w,h),(245,236,220)); d=ImageDraw.Draw(im)
for col in [(230,90,90),(60,130,190),(240,190,70),(90,170,130),(150,90,170)]:
    for _ in range(4):
        r=random.randint(60,220); x=random.randint(0,w); y=random.randint(0,h)
        d.ellipse([x-r,y-r,x+r,y+r],outline=col,width=random.randint(10,30))
save(im,"ritmo")
# 5 bosque (portrait)
w,h=900,1200; im=grad(w,h,(200,230,210),(40,80,60)); d=ImageDraw.Draw(im)
for i in range(40):
    x=random.randint(-50,w+50); s=random.uniform(0.5,1.3); col=(int(30+60*s),int(90+50*s),int(60+30*s))
    top=h*random.uniform(0.15,0.5)
    d.polygon([(x,top),(x-90*s,h*0.9),(x+90*s,h*0.9)],fill=col)
save(im,"bosque")
# 6 sonrisa (square) - diente estilizado
w=h=900; im=grad(w,h,(255,214,224),(200,170,240)); d=ImageDraw.Draw(im)
d.rounded_rectangle([250,200,650,560],radius=150,fill=(255,253,248))
d.polygon([(260,450),(640,450),(600,760),(500,760),(450,560),(400,760),(300,760)],fill=(255,253,248))
d.ellipse([350,330,390,380],fill=(60,40,60)); d.ellipse([510,330,550,380],fill=(60,40,60))
d.arc([390,380,510,460],0,180,fill=(60,40,60),width=10)
for sx,sy in [(180,180),(720,250),(160,650),(740,700)]:
    d.polygon([(sx,sy-30),(sx+8,sy-8),(sx+30,sy),(sx+8,sy+8),(sx,sy+30),(sx-8,sy+8),(sx-30,sy),(sx-8,sy-8)],fill=(255,255,255))
save(im,"sonrisa")
# 7 noche estrellada estilo (landscape)
w,h=1200,900; im=grad(w,h,(20,30,80),(60,40,110)); d=ImageDraw.Draw(im)
for _ in range(300):
    x=random.randint(0,w);y=random.randint(0,int(h*0.7));r=random.random()*3
    d.ellipse([x-r,y-r,x+r,y+r],fill=(255,250,200))
for k in range(0,w,6):
    for j in range(5):
        yy=h*0.3+j*40+math.sin(k/90+j)*30
        d.ellipse([k-6,yy-4,k+6,yy+4],fill=(80+j*20,110+j*15,200))
d.polygon([(0,h)]+[(x,h*0.8+math.sin(x/100)*30) for x in range(0,w+20,20)]+[(w,h)],fill=(20,20,40))
save(im,"nocturno")
# 8 flores (portrait small)
w,h=700,900; im=Image.new('RGB',(w,h),(250,245,235)); d=ImageDraw.Draw(im)
for _ in range(18):
    cx=random.randint(60,w-60); cy=random.randint(60,h-60); col=random.choice([(235,120,140),(250,170,90),(160,120,210),(240,210,90)])
    brush(d,cx,cy,50,col,30)
    d.ellipse([cx-12,cy-12,cx+12,cy+12],fill=(120,80,50))
save(im,"jardin")
# 9 retrato abstracto (portrait)
w,h=800,1000; im=grad(w,h,(240,200,150),(200,120,100)); d=ImageDraw.Draw(im)
d.ellipse([220,180,580,620],fill=(250,225,200)); d.rectangle([330,600,470,760],fill=(250,225,200))
d.polygon([(150,1000),(250,760),(550,760),(650,1000)],fill=(90,70,150))
d.chord([200,140,600,520],180,360,fill=(80,50,40))
d.ellipse([300,360,350,400],fill=(60,40,40)); d.ellipse([450,360,500,400],fill=(60,40,40))
d.arc([340,440,460,520],10,170,fill=(180,80,90),width=8)
save(im,"autorretrato")
# 10 montañas (landscape)
w,h=1300,800; im=grad(w,h,(230,240,250),(180,200,230)); d=ImageDraw.Draw(im)
for i,(col,bh) in enumerate([((150,160,190),0.35),((110,120,160),0.5),((70,80,120),0.65)]):
    pts=[(0,h)]; x=0
    while x<=w:
        pts.append((x,h*bh+random.randint(-90,90))); x+=random.randint(80,200)
    pts.append((w,h)); d.polygon(pts,fill=col)
save(im,"cumbres")
print("ok")
