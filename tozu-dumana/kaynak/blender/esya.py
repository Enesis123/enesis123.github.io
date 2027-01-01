import sys; sys.path.insert(0,__import__('os').path.dirname(__file__))
from ortak import *
sil()
T=[];rs=random.Random(7)
def ek(ad,p): T.append(birlestir(ad,p)); return T[-1]
BEY=mat('beyaz','#ffffff','p'); ALT=mat('altin','#ffc43a','p'); KIR=mat('kirmizi','#e0263a','p'); SIY=mat('siyah','#26242c')
# cay
CAY=mat('cay','#b5340f','p')
prof=[(0,.1),(.2,.1),(.24,.16),(.25,.28),(.2,.48),(.185,.58),(.24,.78)]
p=[torna(CAY,prof+[(0,.78)],seg=24),torna(mat('cam','#f7d9c2','p'),[(.24,.78),(.262,.9),(.275,.9),(.25,.77)],seg=24),torna(BEY,[(0,.02),(.2,.02),(.44,.1),(.46,.13),(.42,.13),(.2,.07),(0,.07)],seg=28),halka(KIR,(0,0,.115),.37,.018,a=28,b=6),halka(ALT,(0,0,.895),.268,.014,a=24,b=6)]
p+=[kutu(mat('seker','#fffdf6'),(.3,-.1,.17),(.11,.11,.11),rot=(.1,.2,.5),bevel=.015),boru(mat('gumus','#d9dfe8','p'),[(-.15,-.33,.14),(.1,-.38,.16),(.38,-.25,.2)],.018,ring=4)]
ek('e_cay',p)
# karpuz kabugu
KY=mat('karpuzy','#1f8a3d','p'); KYA=mat('karpuza','#8fd16a','p'); KI=mat('karpuzk','#ff4a55'); KB=mat('karpuzb','#eaf7cf')
def dilim(r0,r1,g,m,aci=1.25,n=14):
    v=[];f=[]
    for i in range(n+1):
        a=-pi/2-aci+2*aci*i/n
        for r in (r0,r1):
            for s in (-1,1): v.append((math.cos(a)*r,s*g*(1 if r==r1 else .9),math.sin(a)*r+.62))
    for i in range(n):
        a,b=i*4,i*4+4; f+=[(a,b,b+1,a+1),(a+2,a+3,b+3,b+2),(a,a+2,b+2,b),(a+1,b+1,b+3,a+3)]
    f+=[(0,1,3,2),(n*4,n*4+2,n*4+3,n*4+1)]
    return ham(m,v,f,bevel=.015,seg=2)
p=[dilim(.55,.62,.24,KY),dilim(.48,.55,.235,KB),dilim(.4,.48,.23,KI,1.2)]
for i in range(6):
    a=-pi/2-1.0+2*i/5; p.append(kure(KYA,(math.cos(a)*.615,0,math.sin(a)*.615+.62),(.035,.235,.035),rot=(0,0,0),seg=8,ring=6))
ek('e_karpuz',p)
# terlik: on -Y
TM=mat('terlik','#2f6fe0','p'); TB=mat('terlikb','#f6f2e8')
def taban(g,z0,z1,m,o=1):
    k=[(-.62,.0),(-.58,.15),(-.42,.24),(-.18,.25),(.1,.19),(.35,.185),(.52,.17),(.6,.08),(.62,.0)]
    c=[(w*o,y*o) for y,w in k]+[(-w*o,y*o) for y,w in k[1:-1][::-1]]
    n=len(c); v=[(x,y,z0+(.06 if y>.2 else 0)) for x,y in c]+[(x,y,z1+(.06 if y>.2 else 0)) for x,y in c]
    f=[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    return ham(m,v,f,bevel=.025,seg=2)
v=[];f=[];n=12
for j,(y,h,g) in enumerate(((-.5,.17,.22),(-.36,.24,.262),(-.12,.3,.27),(-.06,.3,.265))):
    for i in range(n+1):
        a=pi*i/n; v.append((math.cos(a)*g,y,.08+math.sin(a)**.8*h))
for j in range(3):
    for i in range(n): a=j*(n+1)+i; f.append((a,a+1,a+n+2,a+n+1))
k=ham(TM,v,f); m=k.modifiers.new('k','SOLIDIFY'); m.thickness=.045; k=uygula(k)
p=[taban(1,0,.07,TM),taban(1,.07,.12,TB,.94),k]+[kure(KIR,(0,-.3,.37),(.07,.07,.04)),*[kure(BEY,(math.cos(a)*.1,-.3+math.sin(a)*.1,.345),(.05,.05,.03),seg=10,ring=6) for a in [i*2*pi/6 for i in range(6)]]]
ek('e_terlik',p)
# nazar
L=mat('lacivert','#1230b8','p'); AM=mat('acikmavi','#4fc3ff','p')
p=[torna(L,[(0,-.1),(.3,-.1),(.43,-.06),(.46,0),(.43,.06),(.3,.1),(0,.1)],(0,0,.5),(pi/2,0,0),seg=32)]
for s in (1,-1):
    for r,m,d in ((.3,BEY,.1),(.2,AM,.12),(.1,SIY,.135)): p.append(kure(m,(0,-s*d*.7,.5),(r,.05,r),seg=24,ring=10))
p.append(halka(ALT,(0,0,1.0),.055,.018,rot=(pi/2,0,0),a=14,b=6))
ek('e_nazar',p)
# yogurt
KP=mat('kase','#3f7f9d','p'); Y=mat('yogurt','#ffffff')
p=[torna(mat('canak','#c8643a'),[(0,0),(.2,0),(.24,.05),(.4,.3),(.47,.52),(.43,.52),(.36,.34),(0,.3)],seg=28),halka(BEY,(0,0,.33),.415,.02,a=28,b=6),torna(Y,[(0,.72),(.1,.68),(.2,.58),(.33,.53),(.44,.5),(.42,.44),(0,.4)],seg=24),boru(Y,[(0,0,.66),(.06,.02,.8),(.0,-.05,.9)],.07,ring=6,kalin=[1.2,.9,.2])]
p+=[kure(mat('nane','#3fae4a'),(x,y,.6),(.07,.035,.02),rot=(0,.3,a),seg=8,ring=6) for x,y,a in ((.18,-.1,.4),(.22,.02,1.4))]
ek('e_yogurt',p)
# hali
HK=mat('halik','#b3122d'); HL=mat('halil','#123a73'); HA=mat('halia','#f5c451')
def dalga(x,y): return .05*math.sin(y*3.2)+.3+.04*math.cos(x*3)
def parca(m,x0,x1,y0,y1,z,k=.03,nx=8,ny=14):
    v=[];f=[]
    for q in (0,1):
        for j in range(ny+1):
            for i in range(nx+1):
                x=x0+(x1-x0)*i/nx;y=y0+(y1-y0)*j/ny; v.append((x,y,dalga(x,y)+z+q*k))
    W=nx+1;M=W*(ny+1)
    for j in range(ny):
        for i in range(nx): a=j*W+i; f+=[(a,a+W,a+W+1,a+1),(M+a,M+a+1,M+a+W+1,M+a+W)]
    for i in range(nx): f+=[(i,i+1,M+i+1,M+i),(ny*W+i,M+ny*W+i,M+ny*W+i+1,ny*W+i+1)]
    for j in range(ny): f+=[(j*W,M+j*W,M+j*W+W,j*W+W),(j*W+nx,j*W+nx+W,M+j*W+nx+W,M+j*W+nx)]
    return ham(m,v,f)
p=[parca(HK,-1.15,1.15,-1.7,1.7,0),parca(HA,-1.02,1.02,-1.56,1.56,.012),parca(HL,-.94,.94,-1.48,1.48,.022),parca(HK,-.7,.7,-1.2,1.2,.032)]
for y in (-.75,0,.75):
    p+=[ham(HA,[(0,-.3,0),(.42,0,0),(0,.3,0),(-.42,0,0),(0,-.3,.04),(.42,0,.04),(0,.3,.04),(-.42,0,.04)],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],(0,y,dalga(0,y)+.045)),
        ham(HL,[(0,-.18,0),(.25,0,0),(0,.18,0),(-.25,0,0),(0,-.18,.05),(.25,0,.05),(0,.18,.05),(-.25,0,.05)],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],(0,y,dalga(0,y)+.05))]
for s in (1,-1):
    for i in range(15): x=-1.08+i*.154; p.append(boru(mat('sacak','#fff0cf'),[(x,s*1.69,dalga(x,s*1.69)+.015),(x,s*1.86,dalga(x,s*1.86)-.03)],.018,ring=4,res=2))
ek('e_hali',p)
# davul
DA=mat('davul','#d1361f','p'); DE=mat('deri','#fbeed2')
p=[sil_(DA,(0,0,.46),.42,.44,rot=(0,pi/2,0),seg=28)]+ayna(lambda s:[sil_(DE,(s*.225,0,.46),.4,.03,rot=(0,pi/2,0),seg=28),halka(ALT,(s*.215,0,.46),.42,.035,rot=(0,pi/2,0),a=28,b=8)])
for i in range(8):
    a=2*pi*i/8;b=a+pi/8
    p+=[boru(BEY,[(.2,math.cos(a)*.435,.46+math.sin(a)*.435),(-.2,math.cos(b)*.435,.46+math.sin(b)*.435)],.014,ring=4,res=2),boru(BEY,[(-.2,math.cos(b)*.435,.46+math.sin(b)*.435),(.2,math.cos(a+pi/4)*.435,.46+math.sin(a+pi/4)*.435)],.014,ring=4,res=2)]
p+=[boru(mat('tokmak','#8a5a2f'),[(.34,-.35,.2),(.36,0,.55),(.34,.22,.92)],.03,ring=6),kure(mat('tokmak','#8a5a2f'),(.34,.25,.97),.085,seg=12,ring=8)]
ek('e_davul',p)
ao_pisir(T,ornek=32,mesafe=.4)
cikar('esya.glb')
if 'cek' in sys.argv:
    for i,o in enumerate(T): o.location=((i%4)*1.3-2+(.6 if o.name=='e_hali' else 0),(i//4)*-1.5,0); 
    bpy.data.objects['e_hali'].scale=(.4,.4,.4)
    cek('/home/claude/td/model/esya.png',(0,-.7,.4),(-1,-7,4),65)
