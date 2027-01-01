import sys; sys.path.insert(0,__import__('os').path.dirname(__file__))
from ortak import *
sil()
T=[];rs=random.Random(11)
def ek(ad,p): T.append(birlestir(ad,p)); return T[-1]
B=mat('BOYA','#e9a23b'); B2=mat('BOYA2','#fff1dc'); BI=mat('BOYA_I','#ffc94d','i')
BEY=mat('beyaz','#fbf6ec'); KIRE=mat('kiremit','#c9542f'); CAM=mat('camp','#3c5f7d','p'); AHS=mat('ahsap','#8a5632'); AHK=mat('ahsapk','#5c3a26'); TAS=mat('tas','#c7b69c'); TASK=mat('task','#a08d76'); YES=mat('yesil','#3f8f3c'); YEK=mat('yesilk','#2c6e3c'); SIY=mat('siyah','#2a2833'); KIR=mat('kirmizi','#dc2f34'); ALT=mat('altin','#ffc23d'); MAV=mat('mavi','#2f7fd1')
def cati(m,x,y,z,g,d,h,sac=.35):
    g+=sac;d+=sac
    return ham(m,[(-g/2,-d/2,0),(g/2,-d/2,0),(g/2,d/2,0),(-g/2,d/2,0),(-g*.22,0,h),(g*.22,0,h),(-g/2,-d/2,-.16),(g/2,-d/2,-.16),(g/2,d/2,-.16),(-g/2,d/2,-.16)],[(0,1,5,4),(2,3,4,5),(1,2,5),(3,0,4),(0,6,7,1),(1,7,8,2),(2,8,9,3),(3,9,6,0),(6,9,8,7)],(x,y,z),bevel=.05,seg=1)
def pencere(x,y,z,g=.9,h=1.3,m=CAM,cer=BEY,yon=0):
    R=(0,0,yon); c,s=math.cos(yon),math.sin(yon)
    def k(mm,dx,dy,dz,b,bv=.03): return kutu(mm,(x+dx*c-dy*s,y+dx*s+dy*c,z+dz),b,rot=R,bevel=bv,seg=1)
    return [k(cer,0,0,0,(g+.22,.14,h+.22)),k(m,0,-.05,0,(g,.1,h),.01),k(cer,0,-.1,0,(.07,.06,h),.01),k(cer,0,-.1,h*.12,(g,.06,.07),.01),k(cer,0,-.1,-h/2-.14,(g+.4,.28,.1))]
def saksi(x,y,z,c): return [kutu(mat('saksi','#b5522b'),(x,y,z),(.8,.24,.2),bevel=.03,seg=1)]+[kure(mat(f'cic{c}',c),(x-.28+i*.19,y-.03,z+.18),(.12,.12,.12),seg=7,ring=5) for i in range(4)]
# EV 1: cumbali, 2 kat
p=[kutu(B,(0,0,3.2),(6.4,6,6.4),bevel=.08,seg=1),kutu(BEY,(0,-.02,.3),(6.55,6.1,.6),bevel=.05,seg=1),kutu(B,(0,-3.5,4.7),(3.2,1.4,2.7),bevel=.07,seg=1),kutu(BEY,(0,-3.5,3.3),(3.4,1.55,.18),bevel=.04,seg=1),cati(KIRE,0,-3.35,6.12,3.2,1.8,.7),cati(KIRE,0,0,6.5,6.4,6,1.9)]
p+=ayna(lambda s:kutu(AHS,(s*1.3,-3.3,2.9),(.16,.9,.16),rot=(.7,0,0),bevel=.03,seg=1))
p+=pencere(-.75,-4.2,4.75)+pencere(.75,-4.2,4.75)+pencere(-2.4,-3.02,4.7,.8)+pencere(2.4,-3.02,4.7,.8)+pencere(-2.1,-3.02,1.9,1.1)+pencere(2.1,-3.02,1.9,1.1)
p+=[kutu(AHK,(0,-3.02,1.15),(1.3,.16,2.2),bevel=.04,seg=1),kure(ALT,(.42,-3.14,1.15),.07,seg=8,ring=6),kutu(TAS,(0,-3.4,.1),(1.9,.8,.22),bevel=.04,seg=1)]
p+=saksi(-2.1,-3.25,1.1,'#ff5d8f')+saksi(2.1,-3.25,1.1,'#ffffff')
p+=pencere(3.22,0,4.7,.9,1.3,yon=pi/2)+pencere(-3.22,0,4.7,.9,1.3,yon=-pi/2)+[kutu(TAS,(1.9,1.2,8.1),(.7,.7,1.5),bevel=.05,seg=1)]
ek('ev1',p)
# EV 2: dar, uc kat, kepenkli
p=[kutu(B,(0,0,4.4),(4.6,5,8.8),bevel=.08,seg=1),kutu(BEY,(0,0,8.85),(5,5.4,.3),bevel=.06,seg=1),cati(KIRE,0,0,9.1,4.6,5,1.3)]
for z in (4.4,7.1):
    for x in (-1.15,1.15):
        p+=pencere(x,-2.52,z,.8,1.3)+ayna(lambda s:kutu(MAV,(x+s*.72,-2.6,z),(.42,.09,1.4),bevel=.02,seg=1))
p+=[kutu(AHS,(0,-2.95,3.3),(4.2,.9,.12),bevel=.03,seg=1)]+[kutu(BEY,(x,-3.35,3.72),(.07,.07,.8),bevel=0) for x in [-2+i*.5 for i in range(9)]]+[kutu(BEY,(0,-3.35,4.1),(4.2,.12,.1),bevel=.02,seg=1)]
p+=[kutu(MAV,(-1,-2.52,1.2),(1.3,.14,2.3),bevel=.04,seg=1)]+pencere(1.1,-2.52,1.6,1.2,1.3)+saksi(-.9,-3.3,3.45,'#ffb21f')+saksi(1.1,-3.3,3.45,'#ff4f5e')
ek('ev2',p)
# Fistik cami
def cali(m,x,y,z,r,n,ez=.5):
    o=[]
    for i in range(n):
        a=2*pi*i/n+rs.uniform(-.2,.2); o.append(kure(m,(x+math.cos(a)*r*.6,y+math.sin(a)*r*.6,z+rs.uniform(-.1,.15)*r),(r*.62,r*.62,r*.62*ez),seg=9,ring=6))
    return o+[kure(m,(x,y,z+r*.18),(r*.75,r*.75,r*.75*ez),seg=10,ring=7)]
ek('cam',[boru(AHK,[(0,0,-.3),(.15,0,2.5),(-.1,.1,5)],.24,ring=6,kalin=[1.4,1,.8]),boru(AHK,[(0,0,3.6),(.9,.2,4.9)],.13,ring=4)]+cali(YEK,-.1,.1,5.6,2.3,7,.55)+cali(YES,-.1,.1,6.15,1.5,5,.5))
ek('servi',[sil_(AHK,(0,0,.4),.18,1,seg=7),torna(YEK,[(0,.5),(.5,.7),(.85,1.7),(.9,2.8),(.68,4.6),(.3,6.3),(0,7.1)],seg=9)])
ek('kavak',[sil_(AHS,(0,0,.8),.16,1.9,seg=7)]+[kure(mat('kavy',"#b9b23a"),(rs.uniform(-.2,.2),rs.uniform(-.2,.2),1.9+i*.85),(.85-.09*i,.85-.09*i,.8),seg=8,ring=6) for i in range(6)])
# semsiye + sezlong
v=[(0,0,2.75)];f=[];
def semsiye(x,y,z,r,h):
    o=[]
    for i in range(8):
        a=2*pi*i/8;b=2*pi*(i+1)/8
        o.append(ham(B if i%2 else B2,[(0,0,h),(math.cos(a)*r,math.sin(a)*r,0),(math.cos(b)*r,math.sin(b)*r,0),(0,0,h-.08),(math.cos(a)*r,math.sin(a)*r,-.14),(math.cos(b)*r,math.sin(b)*r,-.14)],[(0,1,2),(3,5,4),(1,4,5,2)],(x,y,z)))
    return o
ek('semsiye',semsiye(0,0,2.1,1.7,.7)+[sil_(BEY,(0,0,1.3),.06,2.9,seg=8),kure(BEY,(0,0,2.84),.1,seg=8,ring=6)]+[kutu(AHS,(s*1.25,-.1,.42),(.85,2.1,.1),bevel=.03,seg=1) for s in (1,-1)]+[kutu(B2,(s*1.25,-.25,.52),(.72,1.5,.12),bevel=.05,seg=1) for s in (1,-1)]+[kutu(B2,(s*1.25,.85,.8),(.72,.14,.8),rot=(-.6,0,0),bevel=.05,seg=1) for s in (1,-1)]+[kutu(AHS,(s*1.25+q*.34,y,.2),(.08,.08,.4),bevel=0) for s in (1,-1) for q in (1,-1) for y in (-.9,.6)])
# tekne
def tekne():
    K=[(-3.4,1.5,1.55,.06),(-2.4,.5,1.25,.75),(-.8,.1,1.05,1.15),(1,.08,1.0,1.2),(2.5,.2,1.1,1.0),(3,.35,1.2,.85)]
    v=[];f=[];P=[(0,0),(.55,.05),(.85,.45),(1,1)]
    for y,a,b,w in K:
        for s in (-1,1):
            for u,h in (P[::-1] if s<0 else P[1:]): v.append((s*u*w,y,a+(b-a)*h))
    N=7
    for k in range(len(K)-1):
        for i in range(N-1): a=k*N+i; f.append((a,a+1,a+N+1,a+N))
    f.append(tuple(range((len(K)-1)*N,len(K)*N))); f.append(tuple(range(N)))
    for k in range(len(K)-1): f.append((k*N,k*N+N,k*N+2*N-1,k*N+N-1))
    return ham(B,v,f)
q=tekne()
p=[q,kutu(BEY,(0,1.1,1.7),(1.2,1.5,1.3),bevel=.08,seg=2),kutu(MAV,(0,1.1,2.4),(1.5,1.9,.12),bevel=.04,seg=1),kutu(CAM,(0,.34,1.95),(.9,.06,.45),bevel=.01,seg=1),boru(AHS,[(0,-.6,1),(0,-.6,4)],.06,ring=4),boru(BEY,[(0,-.6,4),(0,-3.3,1.6)],.015,ring=4),boru(BEY,[(0,-.6,4),(0,1.1,2.5)],.015,ring=4)]
p+=ayna(lambda s:boru(BEY,[(s*.06,-3.42,1.57),(s*.76,-2.4,1.27),(s*1.16,-.8,1.07),(s*1.21,1,1.02),(s*1.01,2.5,1.12),(s*.86,3,1.22)],.07,ring=6))
p+=[halka(KIR,(.63,1.3,1.7),.25,.08,rot=(0,pi/2,0),a=14,b=6)]
ek('tekne',p)
# deniz feneri
p=[torna(BEY,[(0,0),(2.2,0),(2.1,.5)],seg=20)]
zs=[0,2.4,4.8,7.2,9.6]; 
for i in range(4):
    r=lambda z:1.7-.07*z
    p.append(torna(KIR if i%2 else BEY,[(r(zs[i]),zs[i]),(r(zs[i+1]),zs[i+1])],seg=20))
p+=[torna(SIY,[(1.0,9.5),(1.6,9.7),(1.6,9.9),(0,9.9)],seg=20),sil_(mat('isik','#ffe89a','i'),(0,0,10.6),.72,1.4,seg=14),torna(KIR,[(1.15,11.3),(1.1,11.45),(.5,12.1),(0,12.4)],seg=18),halka(SIY,(0,0,10.35),1.5,.05,a=20,b=5),kutu(AHK,(0,-1.66,1.1),(.9,.2,1.9),bevel=.05,seg=1)]
ek('fener',p)
ek('kaya',[uygula(kure(TASK,(0,0,.5),(1.6,1.3,1.1),seg=8,ring=6)),kure(TASK,(1.2,.5,.2),(.8,.7,.6),seg=7,ring=5)])
# peribacalari
PB=mat('peri','#f0c9a0'); PK=mat('perik','#9a6a55'); PO=mat('oyuk','#5b3326')
def peri(ad,h,r,kafa,pen,ikiz=False):
    def kule(x,y,h,r):
        v=[];f=[];n=14;K=[(1.25,-1),(1.05,.05),(.95,.18),(.78,.42),(.6,.68),(.44,.86),(.4,.93)]
        for i,(q,z) in enumerate(K):
            for j in range(n):
                a=2*pi*j/n; w=1+.09*math.sin(a*3+i*.9+x)+rs.uniform(-.035,.035); v.append((x+math.cos(a)*r*q*w,y+math.sin(a)*r*q*w,z*h if z>0 else -1))
        for i in range(len(K)-1):
            for j in range(n): k=(j+1)%n; f.append((i*n+j,i*n+k,i*n+n+k,i*n+n+j))
        f.append(tuple(range((len(K)-1)*n,len(K)*n)))
        o=[ham(PB,v,f)]
        q=torna(PK,[(0,h*.9),(r*.62,h*.91),(r*.7,h*.95),(r*.45,h*1.06),(r*.14,h*1.2),(0,h*1.23)],seg=11)
        for w in q.data.vertices: w.co.x=w.co.x*(1+rs.uniform(-.07,.07))+x+.06*r; w.co.y+=y
        return o+[q]
    p=kule(0,0,h,r)+(kule(r*1.25,r*.3,h*.68,r*.72) if ikiz else [])
    for z,g,a in pen:
        t=min(1,z/h); q=[(0,1.05),(.18,.95),(.42,.78),(.68,.6),(.86,.44)]
        for (z0,a0),(z1,b0) in zip(q,q[1:]):
            if z0<=t<=z1: R=r*(a0+(b0-a0)*(t-z0)/(z1-z0))
        x,y=math.sin(a)*R*.97,-math.cos(a)*R*.97
        p+=[kure(PO,(x,y,z),(g*.5,.22,g*.75),rot=(0,0,a),seg=10,ring=8)]
    ek(ad,p)
peri('peri1',11,2.9,1,[(1.3,1.5,0),(4,1,.25),(4.1,.9,-.5),(6.4,.7,0)])
peri('peri2',8,2.4,1,[(1.1,1.3,.2),(3.6,.8,-.3)],True)
peri('peri3',15,3.4,1,[(1.3,1.6,-.2),(4.6,1,.4),(5,1,-.45),(8,.8,0)])
# balon
p=[]
for i in range(16):
    K=[(.35,1.9),(.8,2.5),(1.9,3.9),(2.75,5.5),(2.95,6.9),(2.55,8.4),(1.5,9.5),(0,9.95)]
    a=2*pi*i/16;b=2*pi*(i+1)/16;v=[];f=[]
    for r,z in K: v+=[(math.cos(a)*r,math.sin(a)*r,z),(math.cos(b)*r,math.sin(b)*r,z)]
    for k in range(len(K)-1): f.append((2*k,2*k+1,2*k+3,2*k+2))
    o=ham(B if i%2 else B2,v,f); p.append(o)
p+=[kutu(AHS,(0,0,.35),(1,1,.75),bevel=.08,seg=1),kutu(AHK,(0,0,.74),(1.1,1.1,.1),bevel=.04,seg=1)]+[boru(SIY,[(sx*.48,sy*.48,.7),(sx*.3,sy*.3,2)],.02,ring=4) for sx in (1,-1) for sy in (1,-1)]
ek('balon',p)
# testiler
def testi(x,y,s,m): return torna(m,[(0,0),(.2*s,0),(.42*s,.35*s),(.45*s,.6*s),(.25*s,.95*s),(.14*s,1.05*s),(.2*s,1.2*s),(.12*s,1.2*s),(.1*s,1.0*s)],(x,y,0),seg=14)
ek('testi',[testi(0,0,1.2,mat('kil','#b9552f')),testi(.95,.2,.85,mat('kil2','#d98b55')),testi(.35,-.75,.7,BEY)])
# tezgah
def tente(x0,x1,y0,y1,z0,z1,n=6):
    o=[]
    for i in range(n):
        a=x0+(x1-x0)*i/n;b=x0+(x1-x0)*(i+1)/n
        o.append(ham(B if i%2 else B2,[(a,y0,z0),(b,y0,z0),(b,y1,z1),(a,y1,z1),(a,y0,z0-.35),(b,y0,z0-.35),(a,y0,z0-.06),(b,y0,z0-.06),(b,y1,z1-.06),(a,y1,z1-.06)],[(0,1,2,3),(0,4,5,1),(6,9,8,7)]))
    return o
p=tente(-2.1,2.1,-1.7,.9,2.5,3.3)+[kutu(AHS,(0,-.3,.95),(3.8,1.3,.12),bevel=.03,seg=1),kutu(AHK,(0,-.3,.45),(3.6,1.1,.9),bevel=.03,seg=1)]+[kutu(AHS,(x,y,1.5),(.1,.1,3 if y<0 else 3.3),bevel=0) for x in (-1.9,1.9) for y in (-1.2,.8)]
mv=['#e8322e','#ff9a1f','#7bbf35','#ffd23e','#8e3aa8']
for i in range(5):
    x=-1.5+i*.75; p.append(kutu(AHS,(x,-.35,1.08),(.66,.95,.2),bevel=.02,seg=1))
    m=mat(f'mv{i}',mv[i])
    for a in (-.18,.18):
        for b in (-.28,0,.28): p.append(kure(m,(x+a,-.35+b,1.24),.17,seg=8,ring=6))
p+=[sil_(BI,(x,-1.3,2.2),.13,.3,seg=8) for x in (-1,1)]
ek('tezgah',p)
p=[]
for i,c in enumerate(['#d8452a','#f2b01e','#8c2f1b','#6d8f2a','#e07b1f']):
    x=(i%3)*.95-.95+(.47 if i>2 else 0);y=-(i//3)*-.8
    p+=[torna(mat('cuval','#b99b6b'),[(0,0),(.36,0),(.44,.3),(.4,.62),(.46,.68),(.38,.7)],(x,y,0),seg=12),sil_(mat(f'bah{i}',c),(x,y,.9),.39,.55,r2=.02,seg=14)]
ek('baharat',p)
# asma fener (isikli, BOYA_I)
ek('asma',[torna(BI,[(.1,-.95),(.3,-.8),(.4,-.5),(.3,-.2),(.1,-.1)],seg=10),sil_(ALT,(0,0,-.06),.13,.12,seg=8),sil_(ALT,(0,0,-1),.12,.1,r2=.04,rot=(pi,0,0),seg=8)]+[boru(ALT,[(math.cos(a)*.1,math.sin(a)*.1,-.95),(math.cos(a)*.41,math.sin(a)*.41,-.5),(math.cos(a)*.1,math.sin(a)*.1,-.1)],.018,ring=4,res=4) for a in [i*pi/3 for i in range(6)]])
# gece dukkani
PN=mat('pencI','#ffd27a','i'); PS=mat('pencS','#2c3566','p')
def dukkan(ad,g,d,kat,kub):
    h=3.6+kat*2.8
    p=[kutu(B,(0,0,h/2),(g,d,h),bevel=.08,seg=1),kutu(TASK,(0,0,h+.12),(g+.4,d+.4,.28),bevel=.06,seg=1)]
    v=[];n=8
    p+=[kutu(mat('vitrinI','#ffe2a0','i'),(0,-d/2-.02,1.5),(g*.62,.1,2.2),bevel=.02,seg=1),kutu(AHK,(0,-d/2-.05,.3),(g*.72,.3,.6),bevel=.04,seg=1)]+[kutu(AHK,(x,-d/2-.1,1.5),(.1,.12,2.4),bevel=.01,seg=1) for x in (-g*.31,-g*.1,g*.1,g*.31)]
    q=tente(-g*.42,g*.42,-d/2-1.3,-d/2+.02,2.7,3.25,7); p+=q
    for k in range(kat):
        for i,x in enumerate([-g*.3,0,g*.3]):
            z=5+k*2.8; yan=rs.random()<.65
            p+=[kutu(BEY,(x,-d/2-.02,z),(1.15,.16,1.7),bevel=.03,seg=1),kutu(PN if yan else PS,(x,-d/2-.08,z-.05),(.85,.1,1.3),bevel=.01,seg=1),kutu(BEY,(x,-d/2-.14,z-.05),(.06,.04,1.3),bevel=0)]
    if kub:
        p+=[torna(mat('kursun','#5f7a8c'),[(g*.4,0),(g*.39,.4),(g*.34,1.1),(g*.22,1.75),(g*.08,2.05),(0,2.1)],(0,0,h+.5),seg=18),sil_(BEY,(0,0,h+.35),g*.42,.5,seg=18),sil_(ALT,(0,0,h+2.9),.07,.7,r2=.01,seg=6)]
    else:
        p+=[kutu(TAS,(-g*.25,d*.2,h+.9),(1.1,1.1,1.4),bevel=.05,seg=1),sil_(mat('depo','#d7dfe5'),(g*.22,d*.1,h+1.1),.6,1.5,seg=12)]
    ek(ad,p)
dukkan('dukkan1',6.4,5.5,1,True); dukkan('dukkan2',5.6,5.2,2,False)
# tas kule
p=[torna(TAS,[(3.2,0),(3.1,.6),(2.8,.7),(2.6,11)],seg=18),torna(TASK,[(2.6,10.9),(3.0,11.3),(3.0,11.7),(2.5,11.7)],seg=18),torna(TAS,[(2.4,11.6),(2.35,14)],seg=18),torna(TASK,[(2.35,13.9),(2.8,14.2),(2.8,14.4),(0,14.4)],seg=18),torna(mat('kulah','#4c5f86'),[(2.7,14.35),(2.6,14.5),(0,19.5)],seg=18),sil_(ALT,(0,0,19.7),.09,1,r2=.02,seg=6)]
for a in [i*pi/5 for i in range(10)]:
    p.append(kutu(PN,(math.sin(a)*2.36,-math.cos(a)*2.36,12.7),(.6,.2,1.3),rot=(0,0,a),bevel=.05,seg=1))
    if int(a*10)%3==0: p.append(kutu(PN,(math.sin(a)*2.72,-math.cos(a)*2.72,4+a*1.1),(.5,.25,1.1),rot=(0,0,a),bevel=.05,seg=1))
ek('kule',p)
# simitci arabasi
SI=mat('simit','#c9792b')
p=[kutu(KIR,(0,0,.95),(1.9,1,.7),bevel=.06,seg=2),kutu(mat('camk','#cfe9f5','p'),(0,0,1.65),(1.8,.9,.7),bevel=.04,seg=1),kutu(KIR,(0,0,2.06),(2.1,1.2,.14),bevel=.05,seg=2),kutu(ALT,(0,-.51,.95),(1.5,.03,.3),bevel=.01,seg=1)]+[torna(SIY,[(.3,-.05),(.38,-.05),(.38,.05),(.3,.05)],(x,s*.52,.38),(pi/2,0,0),seg=18) for x in (-.6,.6) for s in (1,-1)]+[halka(SI,(-.55+i*.37,-.3+j*.3,1.4+k*.18),.15,.055,a=14,b=6) for i in range(4) for j in range(2) for k in range(2)]+[halka(SI,(-.5+i*.34,0,2.2),.17,.06,rot=(.3,0,0),a=14,b=6) for i in range(4)]
ek('simitci',p)
# duvar kedileri
for ad,c in (('kedi1','#e08a3c'),('kedi2','#3a3742'),('kedi3','#f3efe8')):
    m=mat(ad,c)
    p=[torna(m,[(0,0),(.3,0),(.34,.2),(.24,.6),(.14,.8)],seg=12,olc=(1,1.15,1)),kure(m,(0,-.08,.95),(.26,.24,.23),seg=12,ring=8),boru(m,[(.1,.3,.06),(.4,.35,.08),(.5,.05,.1)],.06,ring=6)]+ayna(lambda s:[ham(m,[(-.08,-.03,0),(.08,-.03,0),(0,.05,0),(0,0,.17)],[(0,1,3),(1,2,3),(2,0,3),(2,1,0)],(s*.15,-.06,1.1)),kure(mat('kgoz','#d9f26b','i') if c=='#3a3742' else SIY,(s*.1,-.3,.98),(.035,.02,.045),seg=8,ring=6)])
    ek(ad,p)
# bitis taki
p=ayna(lambda s:[kutu(B,(s*10.3,0,3.6),(1.1,1.1,7.2),bevel=.12,seg=2),kutu(BEY,(s*10.3,0,.4),(1.6,1.6,.8),bevel=.1,seg=2),kure(ALT,(s*10.3,0,7.9),.55,seg=14,ring=10)])
p+=[kutu(B,(0,0,6.6),(20,.9,1.9),bevel=.12,seg=2)]
for i in range(24):
    for j in range(2):
        for s in (1,-1): p.append(kutu(SIY if (i+j)%2 else BEY,(-9.2+i*.8,s*.47,5.95+j*.5-.05),(.8,.04,.5),bevel=0))
ek('tak',p)
# flama diregi, lale
ek('direk',[sil_(BEY,(0,0,2.6),.07,5.4,seg=8),kure(ALT,(0,0,5.35),.14,seg=8,ring=6),ham(B,[(0,0,5.1),(0,0,3.9),(1.7,.25,4.5),(.8,.2,4.95),(.8,.2,4.08)],[(0,1,4,3),(3,4,2),(3,4,1,0),(2,4,3)])])
LY=mat('laley','#4b9b3a')
ek('lale',[q for x,y,h in ((0,0,.75),(.35,.15,.6),(-.3,.2,.65),(.1,-.3,.55),(-.2,-.25,.7)) for q in (sil_(LY,(x,y,h/2),.03,h,seg=5),kure(B,(x,y,h+.1),(.11,.11,.17),seg=8,ring=6),kure(LY,(x+.08,y,h*.4),(.04,.09,.22),rot=(0,.4,x*9),seg=6,ring=5))])
ek('cali',cali(YES,0,0,.45,.9,5,.8))
ek('cit',[kutu(AHS,(0,0,z),(4,.09,.16),bevel=.02,seg=1) for z in (.45,.95)]+[kutu(AHK,(x,0,.6),(.16,.16,1.3),bevel=.03,seg=1) for x in (-1.9,0,1.9)])
ao_pisir(T,ornek=20,mesafe=1.6)
cikar('dekor.glb')
if 'cek' in sys.argv:
    x=0;y=0
    for o in T:
        w=max(o.dimensions.x,2.5) if o.name!='tak' else 22
        if x+w>62: x=0;y-=15
        o.location=(x+w/2,y,-7 if o.name=='x' else 0); x+=w+.9
    bpy.data.objects['asma'].location.z=1.2
    cek('/home/claude/td/model/dekor.png',(30,-12,2),(30,-75,38),52,1900,1100,24)
