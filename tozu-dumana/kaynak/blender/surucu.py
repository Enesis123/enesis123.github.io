import sys; sys.path.insert(0,__import__('os').path.dirname(__file__))
from ortak import *
sil()
B=mat('BOYA','#e5332a'); GOZ=mat('goz','#1b1a24','p'); ISK=mat('isk','#ffffff','i'); BEY=mat('beyaz','#fbf7f0'); PEM=mat('pembe','#f29aa3'); SIY=mat('siyah','#2a2730'); TUR=mat('turuncu','#ff9a1f')
def goz(x,y,z,r=.07,g=GOZ,ak=None,yan=.25):
    """x simetrik; yuzeyde parlak goz"""
    o=[]
    for s in (1,-1):
        gg=g if not isinstance(g,tuple) else g[0 if s>0 else 1]
        if ak: o.append(kure(ak,(s*x,y+.012,z),(r*1.32,r*.5,r*1.45),rot=(0,0,s*yan),seg=14,ring=10))
        o.append(kure(gg,(s*x*.98,y-.012,z),(r,r*.5,r*1.18),rot=(0,0,s*yan),seg=14,ring=10))
        if isinstance(g,tuple): o.append(kure(GOZ,(s*x*.97,y-.034,z),(r*.5,r*.32,r*.75),rot=(0,0,s*yan),seg=10,ring=8))
        o.append(kure(ISK,(s*x*.98+r*.3,y-r*.5-.008,z+r*.45),r*.26,seg=8,ring=6))
    return o
def kulak(m,ic,x,y,z,g,h,rot=(0,0,0),kal=.09):
    o=[]
    for s in (1,-1):
        v=[(-g,0,0),(g,0,0),(0,0,h),(0,-kal,h*.25),(0,kal,h*.25)]
        o.append(ham(m,[(-g,-kal*.3,0),(g,-kal*.3,0),(g,kal,0),(-g,kal,0),(0,kal*.2,h)],[(0,1,2,3),(0,4,1),(1,4,2),(2,4,3),(3,4,0)],(s*x,y,z),(rot[0],s*rot[1],s*rot[2]),bevel=.03,seg=3))
        if ic: o.append(ham(ic,[(-g*.55,-kal*.52,h*.06),(g*.55,-kal*.52,h*.06),(0,-kal*.1,h*.74),(0,0,h*.2)],[(0,1,2),(1,0,3),(2,1,3),(0,2,3)],(s*x,y,z),(rot[0],s*rot[1],s*rot[2]),bevel=.008,seg=1))
    return o
def beden(ad,m,gobek,el,sis=1,kol=None):
    p=[torna(m,[(0,0),(.2*sis,0),(.27*sis,.07),(.29*sis,.2),(.24*sis,.4),(.17*sis,.54),(0,.58)],seg=22,olc=(1,.86,1))]
    if gobek: p.append(kure(gobek,(0,-.09,.24),(.2*sis,.17*sis,.2)))
    for s in (1,-1):
        p.append(boru(kol or m,[(s*.19*sis,0,.44),(s*.36*sis,-.14,.3),(s*.17,-.42,.27)],.075,ring=8,kalin=[1.05,1,.85]))
        p.append(kure(el,(s*.16,-.45,.28),.088,seg=12,ring=8))
        p.append(boru(m,[(s*.13,-.1,.08),(s*.2,-.42,.16),(s*.15,-.66,.05)],.09,ring=8,kalin=[1.1,1,.8]))
    # atki: takim rengi
    p.append(halka(B,(0,.0,.55),.155,.068,a=22,b=10,olc=(1,1,.85)))
    p.append(boru(B,[(.08,.14,.55),(.16,.34,.6),(.1,.55,.52),(.2,.78,.58)],.06,ring=8,kalin=[1,1.1,1.15,1.2]))
    for o in p[-1:]:
        for v in o.data.vertices: v.co.z=.56+(v.co.z-.56)*.75
    return birlestir(f'beden_{ad}',p)
def kafa(ad,p): 
    return birlestir(f'kafa_{ad}',p,loc=(0,0,0))
H=[];N=[]
Z=.34 # kafa merkezi, boyun orijin
# 1 Pamuk: Van kedisi, bir gozu mavi bir gozu kehribar
k=BEY
p=[kure(k,(0,0,Z),(.36,.32,.31),seg=26,ring=16)]+ayna(lambda s:kure(k,(s*.1,-.27,Z-.09),(.115,.085,.085)))
p+=kulak(k,PEM,.22,.02,Z+.19,.13,.24,(0,.35,0))+[kure(PEM,(0,-.345,Z-.045),(.032,.022,.024),seg=10,ring=6)]
p+=goz(.155,-.285,Z+.05,.072,(mat('mavi','#39a8ff','p'),mat('kehri','#f0a51e','p')))
p+=ayna(lambda s:[boru(mat('biyik','#cfc8c0'),[(s*.14,-.31,Z-.08+d),(s*.3,-.3,Z-.07+d*2.4),(s*.43,-.24,Z-.08+d*3)],.007,ring=4) for d in (-.02,.02)])
p+=[kure(mat('van','#e79a4b'),(.1,.02,Z+.265),(.16,.17,.06))]
H.append(kafa('pamuk',p)); N.append(beden('pamuk',k,None,k))
# 2 Karabas: kangal
k=mat('kangal','#dfb679'); kr=mat('krem','#f4e0bd')
p=[kure(k,(0,0,Z),(.35,.33,.31),seg=26,ring=16),kure(SIY,(0,-.27,Z-.1),(.17,.17,.125)),kure(SIY,(0,-.2,Z-.02),(.25,.16,.16)),kure(GOZ,(0,-.44,Z-.045),(.055,.035,.04),seg=12,ring=8)]
p+=ayna(lambda s:kure(SIY,(s*.33,.02,Z+.06),(.06,.13,.19),rot=(.1,s*.35,0)))
p+=goz(.145,-.31,Z+.085,.06,GOZ,BEY)
p+=ayna(lambda s:kure(k,(s*.15,-.285,Z+.185),(.07,.04,.025),rot=(0,s*.25,0)))+[kure(PEM,(0,-.38,Z-.2),(.05,.06,.022))]
H.append(kafa('karabas',p)); N.append(beden('karabas',k,kr,kr,1.08))
# 3 Kurnaz: tilki
k=mat('tilki','#ee6b1f')
p=[kure(k,(0,0,Z),(.35,.31,.3),seg=26,ring=16)]
p+=ayna(lambda s:kure(BEY,(s*.17,-.16,Z-.1),(.17,.16,.14)))+[torna(k,[(0,0),(.05,.005),(.1,.08),(.17,.24),(.2,.3)],(0,-.5,Z-.06),(-pi/2-.0,0,0),seg=18,olc=(1,.72,1)),kure(BEY,(0,-.33,Z-.115),(.1,.15,.05)),kure(GOZ,(0,-.5,Z-.05),(.045,.04,.038),seg=12,ring=8)]
p+=kulak(k,SIY,.21,.02,Z+.18,.14,.32,(0,.28,0))+goz(.15,-.275,Z+.065,.062,GOZ,BEY)
H.append(kafa('kurnaz',p))
q=beden('kurnaz',k,BEY,SIY)
t=[boru(k,[(0,.22,.1),(-.18,.5,.2),(-.3,.62,.55),(-.24,.6,.85)],.13,ring=12,kalin=[.5,1,1.25,.7]),kure(BEY,(-.23,.595,.9),(.1,.1,.16))]
q=birlestir('beden_kurnaz',[q]+t); N.append(q)
# 4 Boncuk: Ankara kecisi
k=mat('tiftik','#f3ece0'); BY=mat('boynuz','#9c8266')
rs=random.Random(2)
p=[kure(k,(0,0,Z),(.3,.3,.3),seg=22,ring=14),kure(mat('burun','#e8cdbb'),(0,-.27,Z-.09),(.14,.14,.12)),kure(PEM,(0,-.395,Z-.05),(.06,.022,.03),seg=10,ring=6)]
for i in range(34):
    a=rs.uniform(0,2*pi);e=rs.uniform(-.2,1.45)
    x,y,z=math.cos(a)*math.cos(e),math.sin(a)*math.cos(e),math.sin(e)
    if y<-.35 and z<.62: continue
    p.append(kure(k,(x*.29,y*.29,Z+z*.29),rs.uniform(.085,.13),seg=10,ring=7))
p+=ayna(lambda s:boru(BY,[(s*.12,0,Z+.3),(s*.2,.06,Z+.52),(s*.4,.14,Z+.52),(s*.45,.1,Z+.33)],.062,ring=8,kalin=[1.2,1,.7,.25]))
p+=ayna(lambda s:kure(mat('burun','#e8cdbb'),(s*.36,-.04,Z+.02),(.14,.05,.07),rot=(0,s*.5,0)))+goz(.13,-.275,Z+.07,.06)+[boru(k,[(0,-.3,Z-.18),(0,-.33,Z-.3),(0,-.3,Z-.4)],.05,ring=6,kalin=[1,1,.3])]
H.append(kafa('boncuk',p)); N.append(beden('boncuk',k,None,SIY,1.08))
# 5 Hamsi
k=mat('hamsi','#3f7fb8','p'); ks=mat('gumus','#d6e6ef','p'); yz=mat('yuzgec','#ffb52e')
p=[kure(k,(0,.02,Z+.03),(.27,.4,.33),seg=26,ring=16),kure(ks,(0,-.02,Z-.05),(.255,.385,.27),seg=24,ring=14)]
p+=[ham(yz,[(0,-.1,0),(0,.28,0),(0,.3,.26),(0,.12,.3),(.03,.1,.05),(-.03,.1,.05)],[(0,4,3),(4,2,3),(4,1,2),(0,3,5),(5,3,2),(5,2,1),(0,1,4),(0,5,1)],(0,0,Z+.33),bevel=.015,seg=2)]
p+=ayna(lambda s:kure(yz,(s*.3,.08,Z-.02),(.03,.16,.1),rot=(.3,0,s*.6)))
p+=ayna(lambda s:[kure(BEY,(s*.19,-.24,Z+.12),.125,seg=18,ring=12),kure(GOZ,(s*.215,-.325,Z+.125),.07,seg=14,ring=10),kure(ISK,(s*.225,-.385,Z+.155),.02,seg=8,ring=6)])
p+=[halka(mat('dudak','#ff8f77','p'),(0,-.36,Z-.08),.07,.03,rot=(pi/2,0,0),a=16,b=8)]
H.append(kafa('hamsi',p)); N.append(beden('hamsi',k,ks,yz,.92))
# 6 Bal: ayi
k=mat('ayi','#7c4a2a'); ka=mat('ayia','#d9a870')
p=[kure(k,(0,0,Z),(.37,.33,.32),seg=26,ring=16),kure(ka,(0,-.27,Z-.09),(.17,.13,.125)),kure(GOZ,(0,-.39,Z-.04),(.06,.04,.042),seg=12,ring=8)]
p+=ayna(lambda s:[kure(k,(s*.27,.02,Z+.25),(.13,.08,.13)),kure(ka,(s*.27,-.04,Z+.25),(.08,.05,.08))])+goz(.15,-.295,Z+.07,.055)
H.append(kafa('bal',p)); N.append(beden('bal',k,ka,k,1.2))
# 7 Laklak: leylek
k=BEY; g=mat('gaga','#f2542d','p')
p=[kure(k,(0,0,Z+.04),(.27,.29,.29),seg=24,ring=14),sil_(g,(0,-.56,Z-.01),.085,.62,rot=(pi/2,0,0),r2=.018,seg=14)]
p+=ayna(lambda s:kure(SIY,(s*.155,-.19,Z+.08),(.095,.07,.09),rot=(0,0,s*.5)))+ayna(lambda s:[kure(BEY,(s*.175,-.235,Z+.085),(.062,.04,.07),rot=(0,0,s*.5),seg=12,ring=8),kure(GOZ,(s*.18,-.262,Z+.085),(.04,.028,.048),rot=(0,0,s*.5),seg=10,ring=8),kure(ISK,(s*.185,-.287,Z+.105),.012,seg=6,ring=5)])
p+=[boru(k,[(0,.05,Z+.3),(0,.16,Z+.44),(0,.34,Z+.44)],.045,ring=6,kalin=[1.2,1,.2]),boru(k,[(0,.12,Z+.27),(0,.27,Z+.34),(0,.42,Z+.28)],.045,ring=6,kalin=[1.2,1,.2])]
H.append(kafa('laklak',p)); N.append(beden('laklak',k,None,SIY,.95,SIY))
# 8 Cil: horoz
k=mat('horoz','#c8401f'); kb=mat('horozb','#f1b13b'); ib=mat('ibik','#ff2b3d','p')
p=[kure(kb,(0,.02,Z),(.3,.3,.31),seg=24,ring=14)]+[kure(ib,(0,-.14+i*.13,Z+.33+[0,.06,.05,0][i]),(.045,.085,.12),seg=12,ring=8) for i in range(4)]
p+=[sil_(mat('gagas','#ffd23e','p'),(0,-.36,Z+.0),.1,.22,rot=(pi/2+.12,0,0),r2=.015,seg=10)]+ayna(lambda s:kure(ib,(s*.05,-.3,Z-.15),(.045,.035,.09)))+goz(.15,-.235,Z+.1,.06,GOZ,BEY,.5)
H.append(kafa('cil',p))
q=beden('cil',k,kb,kb,1.05,k)
t=[boru(mat('kuy%d'%i,c),[(x,.2,.2),(x*1.5,.45,.62),(x*2.2,.72,.72),(x*2.6,.9,.45)],.07,ring=6,kalin=[.7,1.1,1,.3]) for i,(x,c) in enumerate(((0,'#1c6b52'),(.07,'#1d4f7a'),(-.07,'#154a3b'),(.13,'#2b2d4a'),(-.13,'#1d4f7a')))]
N.append(birlestir('beden_cil',[q]+t))
ao_pisir(H+N,ornek=32,mesafe=.35)
cikar('surucu.glb')
if 'cek' in sys.argv:
    for i,(h,n) in enumerate(zip(H,N)):
        n.location=((i%4)*1.25-1.9,(i//4)*-1.5,0); h.location=(n.location[0],n.location[1],.56)
    cek('/home/claude/td/model/suru.png',(0,-.6,.5),(-1.5,-7.5,3.2),70)
