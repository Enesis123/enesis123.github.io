import sys; sys.path.insert(0,__import__('os').path.dirname(__file__))
from ortak import *
sil()
# on taraf -Y (glTF'de +Z). BOYA ve BOYA2 oyunda degisir
B=mat('BOYA','#e5332a','p'); B2=mat('BOYA2','#fff3dc','p')
LAS=mat('lastik','#22232b'); LAS2=mat('lastik2','#34353f'); KR=mat('krom','#cfd6e0','p'); KO=mat('koyu','#2b2d3a'); DOS=mat('doseme','#7a3b2a'); SARI=mat('sari','#ffc21a','p'); FAR=mat('far','#fff6c8','i'); STOP=mat('stop','#ff3030','i'); BEY=mat('beyaz','#ffffff','p'); TUR=mat('turuncu','#ff8a1f','p'); AHS=mat('ahsap','#a86a38')
TEK=[]
def tekerlek(ad,r,w,jant,sekil=5,disli=False):
    p=[torna(LAS,[(r*.58,-w/2),(r*.86,-w/2),(r*.97,-w*.36),(r,-w*.15),(r,w*.15),(r*.97,w*.36),(r*.86,w/2),(r*.58,w/2)],rot=(0,pi/2,0),seg=28)]
    p.append(torna(jant,[(0,w*.34),(r*.16,w*.36),(r*.2,w*.26),(r*.5,w*.3),(r*.6,w*.5),(r*.64,w*.5),(r*.62,w*.1),(r*.62,-w*.5),(0,-w*.4)],rot=(0,pi/2,0),seg=24))
    for i in range(sekil):
        a=2*pi*i/sekil
        p.append(kutu(KR,(w*.36,math.cos(a)*r*.33,math.sin(a)*r*.33),(w*.14,r*.44,r*.15),rot=(a,0,0),bevel=.01,seg=1))
    p.append(kure(KR,(w*.4,0,0),(w*.14,r*.14,r*.14),seg=10,ring=6))
    if disli:
        for i in range(14):
            a=2*pi*i/14
            for s in (-1,1): p.append(kutu(LAS2,(s*w*.24,math.cos(a+s*.11)*r,math.sin(a+s*.11)*r),(w*.42,r*.2,r*.13),rot=(a+s*.11+pi/2,0,0),bevel=.012,seg=1))
    return birlestir(ad,p)
def direksiyon(loc,r=.17,m=KO):
    return [halka(m,loc,r,.032,rot=(-.95,0,0),a=18,b=6),boru(KR,[loc,(loc[0],loc[1]-.3,loc[2]-.2)],.028,ring=4)]
def koltuk(y,z,g=.3,m=DOS):
    return [kutu(m,(0,y,z),(g*2,.5,.14),bevel=.06,seg=3),kutu(m,(0,y+.27,z+.28),(g*2,.16,.6),rot=(-.2,0,0),bevel=.07,seg=3)]
def egzoz(x,y,z,r=.07,ac=.25):
    return [boru(KR,[(x,y-.35,z-.06),(x,y-.1,z),(x,y+.1,z+ac*.35)],r,ring=8),sil_(KO,(x,y+.112,z+ac*.35+.006),r*.75,.02,rot=(-pi/2+.5,0,0),seg=12)]
def yaz(k,ad,on,arka,x_on,x_ar,r_on,r_ar,otur,egz,wo,wa):
    """tekerlek yerleri ve suruc, egzoz noktalari"""
    for s,n in ((1,'sol'),(-1,'sag')):
        bos(f'{ad}_on_{n}',(s*x_on,on,r_on),k); bos(f'{ad}_ar_{n}',(s*x_ar,arka,r_ar),k)
    bos(f'{ad}_otur',otur,k)
    for i,e in enumerate(egz): bos(f'{ad}_egz{i}',e,k)

# 1 SIMSEK: klasik spor kart
p=[]
p.append(govde(B,[(-1.32,.2,.3,.2),(-1.28,.16,.38,.42),(-1.05,.14,.5,.5),(-.7,.14,.6,.47),(-.42,.14,.62,.46),(-.3,.14,.4,.46),(.55,.14,.4,.48),(.66,.14,.66,.5),(.95,.16,.72,.5),(1.15,.24,.62,.42),(1.2,.3,.5,.3)],n=14,us=3.2))
p.append(govde(B2,[(-1.33,.27,.36,.06),(-1.2,.28,.475,.1),(-1.03,.3,.535,.13),(-.7,.3,.635,.13),(-.4,.3,.645,.12),(-.34,.3,.5,.1)],n=8,us=3))
p+=ayna(lambda s:govde(B,[(-.42,.14,.34,.05),(-.3,.12,.46,.15),(.1,.12,.5,.19),(.38,.14,.46,.15),(.46,.2,.36,.05)],n=10,us=3))
for o in p[-2:]: pass
def kay(o,x):
    o.data.transform(Matrix.Translation((x,0,0))); return o
kay(p[-2],.62); kay(p[-1],-.62)
p+=ayna(lambda s:kutu(B2,(s*.62,.05,.5),(.1,.6,.04),bevel=.015))
p+=[kutu(KO,(0,-1.18,.13),(1.35,.34,.07),bevel=.03,seg=2)]+ayna(lambda s:kutu(B2,(s*.67,-1.2,.2),(.06,.38,.2),bevel=.025))
p+=ayna(lambda s:kure(FAR,(s*.27,-1.17,.42),(.1,.09,.085),seg=14,ring=8))
p+=koltuk(.25,.44)+direksiyon((0,-.28,.76))
p+=ayna(lambda s:egzoz(s*.24,1.2,.5,.085))
p+=ayna(lambda s:kutu(KO,(s*.34,1.02,.84),(.06,.16,.4),rot=(-.2,0,0),bevel=.015))+[kutu(B,(0,1.1,1.06),(1.3,.36,.07),rot=(.16,0,0),bevel=.03,seg=3)]+ayna(lambda s:kutu(B2,(s*.66,1.1,1.05),(.06,.44,.24),bevel=.025))
p+=[boru(KR,[(-.66,-.82,.28),(.66,-.82,.28)],.045,ring=4),boru(KR,[(-.7,.82,.33),(.7,.82,.33)],.05,ring=4)]
p+=[kutu(STOP,(0,1.2,.43),(.5,.04,.07),bevel=.015)]
simsek=birlestir('kart_simsek',p)
yaz(simsek,'simsek',-.82,.82,.74,.76,.28,.34,(0,.18,.5),[(.24,1.34,.6),(-.24,1.34,.6)],.26,.34)
TEK+= [tekerlek('tek_simsek_on',.28,.26,B2),tekerlek('tek_simsek_ar',.34,.34,B2)]

# 2 OK: uzun burunlu, acik tekerlekli
p=[govde(B,[(-1.62,.2,.27,.06),(-1.55,.17,.31,.13),(-1.2,.15,.38,.19),(-.75,.14,.5,.28),(-.4,.13,.6,.37),(-.28,.13,.42,.39),(.5,.13,.42,.4),(.62,.13,.9,.28),(.8,.15,.88,.25),(1.15,.2,.62,.18),(1.4,.28,.48,.1)],n=14,us=2.5)]
p.append(govde(B2,[(-1.5,.25,.335,.05),(-1.2,.28,.4,.07),(-.75,.3,.52,.09),(-.42,.3,.615,.1),(-.34,.3,.5,.08)],n=8))
p+=[govde(KO,[(.57,.68,.86,.16),(.6,.66,.88,.17),(.64,.68,.86,.15)],n=10)]
for s in (1,-1):
    q=govde(B,[(-.35,.2,.42,.06),(-.25,.14,.47,.16),(.2,.13,.44,.2),(.65,.15,.34,.14),(.75,.18,.3,.05)],n=10,us=3.4); p.append(kay(q,s*.48)); q=govde(KO,[(-.355,.22,.4,.1),(-.33,.2,.42,.12)],n=8); p.append(kay(q,s*.48))
p+=[kutu(B2,(0,-1.52,.15),(1.5,.34,.045),bevel=.018),kutu(B,(0,-1.4,.24),(1.4,.16,.035),rot=(.25,0,0),bevel=.015)]+ayna(lambda s:kutu(B,(s*.75,-1.47,.24),(.045,.46,.26),bevel=.02))
p+=[kutu(B2,(0,1.38,1.0),(1.16,.34,.05),rot=(.2,0,0),bevel=.02),kutu(B,(0,1.5,1.12),(1.16,.16,.04),rot=(.5,0,0),bevel=.015)]+ayna(lambda s:kutu(B,(s*.58,1.4,.94),(.045,.5,.42),bevel=.02))+[kutu(KO,(0,1.3,.74),(.06,.24,.5),bevel=.015)]
for s in (1,-1):
    for y,h in ((-1.05,.3),(.95,.36)):
        p+=[boru(KO,[(s*.15,y-.14,h-.08),(s*.72,y,h-.05)],.026,ring=4),boru(KO,[(s*.15,y+.14,h-.08),(s*.72,y,h-.05)],.026,ring=4),boru(KO,[(s*.13,y,h+.1),(s*.72,y,h+.06)],.026,ring=4)]
p+=koltuk(.2,.42,.26)+direksiyon((0,-.26,.72),.15)+egzoz(0,1.38,.48,.1,.1)
p+=[kutu(STOP,(0,1.5,.34),(.12,.04,.16),bevel=.015)]
ok=birlestir('kart_ok',p)
yaz(ok,'ok',-1.05,.95,.84,.84,.3,.37,(0,.13,.48),[(0,1.52,.53)],.28,.4)
TEK+=[tekerlek('tek_ok_on',.3,.28,SARI,6),tekerlek('tek_ok_ar',.37,.42,SARI,6)]

# 3 TOSUN: arazi
p=[govde(B,[(-1.1,.4,.72,.3),(-1.06,.36,.82,.48),(-.8,.34,.88,.54),(-.38,.32,.92,.55),(-.3,.32,.56,.55),(.5,.32,.56,.55),(.56,.32,.84,.55),(1.05,.36,.84,.54),(1.12,.42,.76,.48)],n=14,us=5)]
p+=[kutu(B2,(0,-.74,.9),(.5,.56,.06),bevel=.025),kutu(KO,(0,-1.1,.62),(.62,.05,.2),bevel=.02)]+[kutu(KR,(x,-1.13,.62),(.035,.03,.17),bevel=.008,seg=1) for x in (-.18,-.06,.06,.18)]
p+=ayna(lambda s:[sil_(KR,(s*.38,-1.1,.66),.125,.1,rot=(pi/2,0,0),bevel=.02),kure(FAR,(s*.38,-1.15,.66),(.1,.04,.1),seg=14,ring=8)])
p+=[boru(KR,[(-.5,-1.1,.42),(-.45,-1.3,.5),(.45,-1.3,.5),(.5,-1.1,.42)],.05,ring=8),boru(KR,[(-.22,-1.27,.5),(-.2,-1.22,.84),(.2,-1.22,.84),(.22,-1.27,.5)],.04,ring=8)]
p+=ayna(lambda s:[boru(KO,[(s*.48,.62,.8),(s*.47,.66,1.5),(s*.36,.68,1.72),(0,.68,1.76)],.055,ring=8),boru(KO,[(s*.46,.66,1.45),(s*.46,1.0,.84)],.045,ring=4)])
p+=[sil_(SARI,(x,.64,1.84),.085,.07,rot=(pi/2,0,0),seg=14,bevel=.015) for x in (-.26,0,.26)]+[kure(FAR,(x,.6,1.84),(.065,.025,.065),seg=10,ring=6) for x in (-.26,0,.26)]
for s in (1,-1):
    for y,r in ((-.78,.5),(.8,.53)):
        v=[];f=[];n=9
        for i in range(n):
            a=pi*(.08+.84*i/(n-1))
            for x in (.5,.92):
                for d in (0,.06): v.append((s*x,y-math.cos(a)*(r+d),.4+math.sin(a)*(r+d)))
        for i in range(n-1):
            a,b=i*4,i*4+4; f+=[(a+1,a+3,b+3,b+1),(a,b,b+2,a+2),(a+2,b+2,b+3,a+3),(a,a+1,b+1,b)]
        f+=[(0,2,3,1),(n*4-4,n*4-3,n*4-1,n*4-2)]
        p.append(ham(B2,v,f,bevel=.015,seg=2))
p+=koltuk(.2,.58,.32)+direksiyon((0,-.3,.98),.18)
p+=[torna(LAS,[(.16,-.1),(.3,-.1),(.34,0),(.3,.1),(.16,.1)],(0,1.24,.72),(pi/2,0,0)),sil_(B2,(0,1.25,.72),.17,.14,rot=(pi/2,0,0),bevel=.02)]
p+=ayna(lambda s:kutu(STOP,(s*.42,1.13,.68),(.12,.04,.12),bevel=.015))+ayna(lambda s:egzoz(s*.3,1.2,.42,.06,0))
tosun=birlestir('kart_tosun',p)
yaz(tosun,'tosun',-.78,.8,.74,.74,.42,.44,(0,.12,.66),[(.3,1.32,.42),(-.3,1.32,.42)],.36,.38)
TEK+=[tekerlek('tek_tosun_on',.42,.36,B2,6,True),tekerlek('tek_tosun_ar',.44,.4,B2,6,True)]

# 4 KUVET: ayakli banyo kuveti
def kuvet(z,g,m,ters=False):
    v=[];f=[];n=28;K=[(.0,.62),(.06,.8),(.25,.93),(.5,1.0),(.62,1.03)] if not ters else [(.1,.6),(.16,.74),(.3,.86),(.5,.93),(.62,.97)]
    for h,o in K:
        for i in range(n):
            a=2*pi*i/n;c,s=math.cos(a),math.sin(a)
            x=math.copysign(abs(c)**.75,c)*.58*o*g; y=math.copysign(abs(s)**.75,s)*1.16*o*g
            v.append((x,y,z+h+(.1*max(0,s)**2 if h>.4 else 0)))
    for k in range(len(K)-1):
        for i in range(n): j=(i+1)%n; f.append((k*n+i,k*n+j,(k+1)*n+j,(k+1)*n+i))
    f.append(tuple(range(n))); return ham(m,v,f),v[-n:]
q,kenar=kuvet(.26,1,B); p=[q]; q,_=kuvet(.265,1,BEY,True)
q.data.flip_normals(); p.append(q)
v=[];n=len(kenar)
c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=.06; c.bevel_resolution=3; s=c.splines.new('POLY'); s.points.add(n-1); s.use_cyclic_u=True
for a,b in zip(s.points,kenar): a.co=(b[0]*.985,b[1]*.99,b[2],1)
o=bpy.data.objects.new('c',c); bpy.context.scene.collection.objects.link(o); c.materials.append(BEY); p.append(uygula(o))
p+=[boru(KR,[(0,-1.12,.9),(0,-1.1,1.18),(0,-.92,1.26),(0,-.76,1.18),(0,-.74,1.08)],.055,ring=8)]+ayna(lambda s:[sil_(KR,(s*.2,-1.1,.96),.04,.14,seg=10),boru(KR,[(s*.2-.08,-1.1,1.04),(s*.2+.08,-1.1,1.04)],.03,ring=4),boru(KR,[(s*.2,-1.18,1.04),(s*.2,-1.02,1.04)],.03,ring=4),kure(mat('sicak','#ff4d4d','p') if s>0 else mat('soguk','#3d8bff','p'),(s*.2,-1.1,1.07),.035,seg=8,ring=6)])
rs=random.Random(4)
KOP=mat('kopuk','#f4fbff')
for i in range(26):
    a=rs.uniform(0,2*pi); d=rs.uniform(.72,1)
    x=math.cos(a)*.4*d;y=math.sin(a)*.92*d
    if y>.55 and abs(x)<.3: continue
    p.append(kure(KOP,(x,y,.82+rs.uniform(-.02,.06)),rs.uniform(.09,.17),seg=10,ring=7))
# ordek
def ordek(x,y,z,s):
    return [kure(SARI,(x,y,z),(.13*s,.17*s,.11*s),seg=14,ring=8),kure(SARI,(x,y-.1*s,z+.15*s),.095*s,seg=12,ring=8),sil_(TUR,(x,y-.2*s,z+.14*s),.045*s,.07*s,rot=(pi/2,0,0),r2=.02*s,seg=8)]+ayna(lambda q:kure(KO,(x+q*.045*s,y-.175*s,z+.18*s),.015*s,seg=6,ring=4))
p+=ordek(0,.98,1.2,1.25)
p+=ayna(lambda s:kure(FAR,(s*.3,-1.03,.62),(.1,.08,.1),seg=14,ring=8))
p+=ayna(lambda s:[halka(KR,(s*.3,-1.04,.62),.1,.022,rot=(pi/2,0,s*.25),a=16,b=6)])
p+=[kutu(KO,(0,0,.26),(.7,1.7,.1),bevel=.03)]+[boru(KR,[(-.72,-.78,.3),(.72,-.78,.3)],.045,ring=4),boru(KR,[(-.74,.8,.34),(.74,.8,.34)],.05,ring=4)]
p+=direksiyon((0,-.34,1.06),.17)+koltuk(.28,.62,.26,BEY)+ayna(lambda s:egzoz(s*.22,1.18,.42,.08))
p+=ayna(lambda s:kutu(STOP,(s*.3,1.06,.62),(.12,.05,.08),rot=(0,0,-s*.3),bevel=.015))
k4=birlestir('kart_kuvet',p)
yaz(k4,'kuvet',-.78,.8,.76,.78,.3,.35,(0,.16,.72),[(.22,1.32,.5),(-.22,1.32,.5)],.26,.34)
TEK+=[tekerlek('tek_kuvet_on',.3,.24,BEY,4),tekerlek('tek_kuvet_ar',.35,.32,BEY,4)]
K=[simsek,ok,tosun,k4]
# AO yalniz govdede, suruc bosluklari koyulasir
ao_pisir(K+TEK,ornek=32,mesafe=.5)
cikar('arac.glb')
if 'cek' in sys.argv:
    for i,k in enumerate(K):
        k.location=(-3.6+i*2.5,0,0); ad=k.name[5:]
        for s in k.children:
            for y in ('on','ar'):
                if s.name.startswith(f'{ad}_{y}_'):
                    t=bpy.data.objects[f'tek_{ad}_{y}'].copy(); bpy.context.scene.collection.objects.link(t); t.parent=s
                    if s.name.endswith('sag'): t.rotation_euler=(0,0,pi)
    for t in TEK: t.location=(0,0,-50)
    cek('/home/claude/td/model/arac1.png',(0.2,0,.5),(-6,-8,4),60); cek('/home/claude/td/model/arac2.png',(.2,0,.5),(6,8,4),60)
