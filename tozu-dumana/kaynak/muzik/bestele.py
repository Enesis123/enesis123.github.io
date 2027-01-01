"""Tozu Dumana muzikleri. Notalar burada, calgilar FluidR3_GM (MIT). Darbuka asagida sentezlenir.
Gerekli: fluidsynth, fluid-soundfont-gm, ffmpeg, pip: numpy scipy mido pedalboard.  python3 bestele.py"""
import mido, subprocess, numpy as np, os, random, tempfile, sys
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
from pedalboard import Pedalboard, Reverb, Compressor, Limiter, HighpassFilter, LowpassFilter, HighShelfFilter, LowShelfFilter, Chorus, Delay, PeakFilter
SR=44100; SF='/usr/share/sounds/sf2/FluidR3_GM.sf2'; CIK=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../muzik')
HIC=[0,1,4,5,7,8,10]; MAJ=[0,2,4,5,7,9,11]
def der(dizi,k,d): return k+dizi[d%7]+12*(d//7)
def oku(s):
    o=[]
    for t in s.split():
        a,b=t.split(':'); o.append((None if a=='-' else int(a),int(b)))
    return o
AK={'':(0,4,7),'m':(0,3,7),'7':(0,4,7,10)}
NO={'C':0,'Db':1,'D':2,'Eb':3,'E':4,'F':5,'F#':6,'G':7,'A':9,'Bb':10,'B':11}
def akor(a):
    k=a[:2] if a[:2] in NO else a[0]; return NO[k],AK[a[len(k):]]
# dongu suresi 3.2 sn'nin kati olmali (fluidsynth blogu ve MIDI tiki tam otursun), bpm = 15*vurus/sure
class Parca:
    def __init__(s,ad,bpm,olcu): s.ad,s.bpm,s.olcu=ad,bpm,olcu; s.on=60/bpm/4; s.iz={}; s.dar=[]; s.r=random.Random(ad); s.top=0
    def nota(s,iz,prog,t,u,n,v,kay=0,vib=False): s.iz.setdefault(iz,(prog,[]))[1].append((t*s.on+s.r.uniform(-.006,.006),max(.04,u*s.on),n,int(max(1,min(127,v+s.r.uniform(-6,6)))),kay,vib))
    def vur(s,t,ne,v): s.dar.append((t*s.on+s.r.uniform(-.004,.004),ne,v*s.r.uniform(.88,1.05)))
    def ezgi(s,iz,prog,bas,cum,dizi,kok,v=96,ust=None,sus=True,bag=.93):
        t=bas
        for d,u in cum:
            if d is not None:
                n=der(dizi,kok,d); vurgu=8 if (t-bas)%s.olcu==0 else 0
                if sus and u>=4 and s.r.random()<.55: s.nota(iz,prog,t-.45,.5,der(dizi,kok,d+1),v-14)
                s.nota(iz,prog,t,u*bag,n,v+vurgu,kay=1 if sus and u>=4 and s.r.random()<.4 else 0,vib=u>=4)
                if sus and u>=6 and s.r.random()<.5:
                    s.nota(iz,prog,t+u-2,.9,der(dizi,kok,d+1),v-16); s.nota(iz,prog,t+u-1,.9,n,v-12)
                if ust is not None: s.nota(iz+'2',prog,t,u*bag,der(dizi,kok,d+ust),v-16)
            t+=u
# ---- darbuka: dum, tek, ka, tef, alkis
def darbuka():
    S={}; r=np.random.default_rng(3)
    def z(s,h): return np.exp(-np.arange(int(s*SR))/SR/h)
    def t(s): return np.arange(int(s*SR))/SR
    def bp(x,a,b): return sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
    T=t(.55); f=78+70*np.exp(-T/.018); S['D']=np.sin(2*np.pi*np.cumsum(f)/SR)*z(.55,.13)*1.0+bp(r.normal(size=len(T)),200,1400)*z(.55,.012)*.5
    T=t(.28); S['T']=sum(np.sin(2*np.pi*q*T+i)*a*z(.28,h) for i,(q,a,h) in enumerate([(412,.55,.045),(873,.45,.035),(1390,.3,.022),(2210,.18,.014)]))+bp(r.normal(size=len(T)),1800,7500)*z(.28,.013)*.9
    S['k']=(sum(np.sin(2*np.pi*q*T+i)*a*z(.28,h) for i,(q,a,h) in enumerate([(520,.35,.028),(1120,.3,.02),(1870,.2,.012)]))+bp(r.normal(size=len(T)),2200,8000)*z(.28,.009)*.7)*.6
    T=t(.22); S['z']=(bp(r.normal(size=len(T)),6500,15000)*z(.22,.05)+sum(np.sin(2*np.pi*q*T)*.05 for q in (7100,8350,9800))*z(.22,.07))*.55
    T=t(.2); S['a']=sum(np.concatenate([np.zeros(int(d*SR)),(bp(r.normal(size=len(T)),900,3200)*z(.2,.03))])[:len(T)] for d in (0,.011,.021))*.9
    return S
DS=darbuka()
def midi_ses(izler,sure):
    """her iz ayri kanal, ayri dosya degil: grup halinde wav"""
    m=mido.MidiFile(ticks_per_beat=480); ev=[]; kn=[c for c in range(16) if c!=9]; 
    for i,(ad,(prog,nl)) in enumerate(izler.items()):
        c=9 if prog=='d' else kn[i%15]
        if prog!='d': ev.append((0,0,mido.Message('program_change',channel=c,program=prog)))
        for t,u,n,v,kay,vib in nl:
            t=max(0,t); ev.append((t,2,mido.Message('note_on',channel=c,note=n,velocity=v))); ev.append((t+u,1,mido.Message('note_off',channel=c,note=n)))
            if kay:
                for k in range(7): ev.append((t+k*.011,1.5 if k==0 else 3,mido.Message('pitchwheel',channel=c,pitch=int(-4096*(1-k/6)))))
            if vib and c!=9: ev.append((t,1,mido.Message('control_change',channel=c,control=1,value=0))); ev.append((t+min(.18,u*.45),3,mido.Message('control_change',channel=c,control=1,value=52)))
    ev.sort(key=lambda e:(e[0],e[1])); tr=mido.MidiTrack(); m.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo',tempo=500000)); son=0
    for t,_,g in ev: k=round(t*960); tr.append(g.copy(time=k-son)); son=k
    with tempfile.TemporaryDirectory() as d:
        m.save(d+'/a.mid'); subprocess.run(['fluidsynth','-ni','-g','.5','-R','0','-C','0','-r',str(SR),'-F',d+'/a.wav',SF,d+'/a.mid'],check=True,capture_output=True); x=wavfile.read(d+'/a.wav')[1].astype(np.float32)/32768
    N=int(sure*SR); o=np.zeros((N,2),np.float32); o[:min(N,len(x))]=x[:N]; return o
FX={'on':Pedalboard([HighpassFilter(170),PeakFilter(2900,-2.5,.7),Compressor(-20,2.5,8,120),Delay(.21,.18,.11),Reverb(room_size=.42,damping=.5,wet_level=.17,dry_level=.9,width=1)]),
 'arka':Pedalboard([HighpassFilter(190),HighShelfFilter(6000,-1.5),Reverb(room_size=.5,wet_level=.2,dry_level=.85,width=1)]),
 'bas':Pedalboard([LowpassFilter(4200),LowShelfFilter(90,2),Compressor(-18,4,6,90)]),
 'dav':Pedalboard([Compressor(-16,3,12,90),HighShelfFilter(7000,1.5),Reverb(room_size=.18,wet_level=.07,dry_level=.95)]),
 'darb':Pedalboard([HighpassFilter(55),Compressor(-16,3,5,80),Reverb(room_size=.28,wet_level=.12,dry_level=.92)])}
def isle(ad,x): return FX[ad](x.T.copy(),SR,reset=True).T
def rms(x): a=np.abs(x).max(1); m=a>.004; return np.sqrt((x[m]**2).mean()) if m.any() else 1
HED={'on':.15,'arka':.072,'bas':.125,'dav':.1,'darb':.105}
def pisir(P,denge={}):
    L=P.top*P.on; PAY=3.0
    grup={}
    for ad,v in P.iz.items(): grup.setdefault(ad.split('.')[0],{})[ad]=v
    mix=np.zeros((int((2*L+PAY)*SR),2),np.float32)
    pan={'on':0,'arka':0,'bas':0,'dav':0}
    for g,iz in grup.items():
        # uc tur arka arkaya: ortadaki alinir, basinda oncekinin yankisi, sonunda sonrakinin girisi var
        uc={a:(p,nl+[(t+L*z,*q) for z in (1,2) for t,*q in nl]) for a,(p,nl) in iz.items()}; x=isle(g,midi_ses(uc,2*L+PAY)); mix+=x*(HED[g]*denge.get(g,1)/rms(x))
    d=np.zeros_like(mix); PN={'D':0,'T':.25,'k':-.25,'z':.45,'a':-.1}
    for tur in (0,1,2):
        for t,ne,v in P.dar:
            i=int((t+tur*L)*SR); s=DS[ne]; 
            if i<0 or i>=len(d): continue
            j=min(len(d),i+len(s)); 
            for c,q in ((0,1-max(0,PN[ne])),(1,1+min(0,PN[ne]))): d[i:j,c]+=s[:j-i]*v*q
    if P.dar: x=isle('darb',d); mix+=x*(HED['darb']*denge.get('darb',1)/rms(x))
    mix=Pedalboard([HighpassFilter(32),LowShelfFilter(140,1.5),PeakFilter(3000,-3,.6),Compressor(-14,1.8,25,160),Limiter(-1.2,90)])(mix.T,SR).T
    # [L-0.5, 2L+0.5]: oyun 0.5 -> 0.5+L arasini dondurur
    a=int((L-.5)*SR); y=mix[a:a+int((L+1)*SR)]; y=y*(10**(-15/20)/np.sqrt((y**2).mean())); tepe=np.abs(y).max(); 
    if tepe>.97: y=Pedalboard([Limiter(-.5,80)])(y.T.astype(np.float32),SR).T
    b0=y[int(.5*SR):int(.9*SR)]; b1=y[int((.5+L)*SR):int((.9+L)*SR)]; fark=np.sqrt(((b0-b1[:len(b0)])**2).mean())/np.sqrt((b0**2).mean())
    os.makedirs(CIK,exist_ok=True)
    with tempfile.TemporaryDirectory() as q:
        wavfile.write(q+'/a.wav',SR,(np.clip(y,-1,1)*32767).astype(np.int16)); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',q+'/a.wav','-b:a','144k',f'{CIK}/{P.ad}.mp3'],check=True)
    print(P.ad,'dongu %.3f sn'%L,'tepe %.2f'%np.abs(y).max(),'dikis farki %.3f'%fark,'%d KB'%(os.path.getsize(f'{CIK}/{P.ad}.mp3')//1024)); return L
K,SN,HH,OH,CR,TM,CL=36,38,42,46,49,54,39
def dav(P,t,n,v): P.nota('dav','d',t,1,n,v)
def bolum(P,b,ak): return [(b+i*P.olcu,akor(a)) for i,a in enumerate(ak)]
def dolgu(P,t): # bolum sonu darbuka atagi (son 8 onaltilik)
    for i in range(8): P.vur(t+i,'Tk'[i%2],.45+.07*i); 
    for i,n in enumerate((50,48,47,45)): dav(P,t+i*2,n,70+i*9)
def baslik(P,t): dav(P,t,CR,96)

# ================= 1. SAHIL: neseli, re major, uflemeli ve akordeon
def sahil():
    P=Parca('sahil',150,16); k=74
    A=oku("0:2 2:2 4:2 4:2 5:2 4:2 2:4  4:2 2:2 1:2 2:2 0:6 -:2  3:2 5:2 7:2 5:2 7:4 5:4  6:2 5:2 4:2 3:2 4:6 -:2  0:2 2:2 4:2 4:2 5:2 4:2 2:4  7:2 6:2 5:2 4:2 5:6 -:2  5:2 4:2 3:2 5:2 4:2 3:2 1:4  0:4 0:2 1:2 0:6 -:2"); Aa=['D','D','G','A','D','Bm','G','D']
    B=oku("5:3 7:3 9:2 7:4 5:4  4:3 7:3 9:2 7:6 -:2  8:2 7:2 6:2 5:2 6:4 4:4  4:2 5:2 6:2 7:2 4:6 -:2  5:3 7:3 9:2 10:4 9:4  9:2 7:2 4:2 7:2 9:6 -:2  8:2 8:2 7:2 6:2 5:2 6:2 7:2 5:2  6:4 4:4 5:2 6:2 4:4"); Ba=['G','D','A','D','G','D','Em','A']
    C=oku("-:4 2:2 3:2 5:8  4:2 3:2 2:2 1:2 2:8  -:4 3:2 4:2 5:8  7:2 5:2 4:2 3:2 5:8  -:4 1:2 3:2 5:4 3:4  5:2 3:2 1:2 3:2 1:8  4:2 4:2 5:2 5:2 6:2 6:2 7:2 7:2  8:2 7:2 6:2 5:2 6:2 7:2 8:4"); Ca=['Bm','Bm','G','G','Em','Em','A','A']
    b=0
    for no,f in enumerate(['A','A2','B','A2','C','B2','A3']):
        M,H=(A,Aa) if f[0]=='A' else (B,Ba) if f[0]=='B' else (C,Ca); dolu=f not in('A','C')
        if f=='A': P.ezgi('on.ak',21,b,M,MAJ,k,98)
        elif f=='C': P.ezgi('on.kl',71,b,M,MAJ,k,98)
        elif f[0]=='B': P.ezgi('on.tr',56,b,M,MAJ,k-12 if f=='B' else k-12,96,ust=-2 if f=='B2' else None,sus=False,bag=.8); P.ezgi('on.kl',71,b,M,MAJ,k,84)
        else: P.ezgi('on.ak',21,b,M,MAJ,k,94,ust=2); P.ezgi('on.kl',71,b,M,MAJ,k,88)
        for i,(t,(r,a)) in enumerate(bolum(P,b,H)):
            kk=38+((r-2)%12); kk=kk if kk<46 else kk-12
            for o,u,q in ((0,3,0),(3,1,0),(4,3,7),(8,3,0),(11,1,0),(12,2,7),(14,2,4 if a[1]==4 else 3)): P.nota('bas.b',33,t+o,u*.85,kk+q,98 if o%8==0 else 84)
            ses=[60+((r+q-60)%12) for q in a]
            for o in (2,6,10,14):
                for n in ses: P.nota('arka.git',25,t+o,1.1,n,84); P.nota('arka.pi',0,t+o,.9,n+12,58)
            if dolu:
                for o in ((0,1.2),(3,1),(6,1.5)) if i%2==0 else ((8,1),(10,1),(12,2.5)):
                    for n in ses: P.nota('arka.br',61,t+o[0],o[1],n+(12 if n<64 else 0),88)
            if f=='C':
                for n in ses: P.nota('arka.ya',48,t,15.5,n,70)
            for o in range(0,16,2): dav(P,t+o,HH if o%4==0 else OH if (o==14 and i%2) else HH,58 if o%4==0 else 76)
            if f!='C' or i>3:
                for o in (0,8) if f!='C' else (0,4,8,12): dav(P,t+o,K,104)
                for o in (4,12): dav(P,t+o,SN,92); P.vur(t+o,'a',.5)
            for o,n,v in ((0,'D',.9),(3,'T',.55),(4,'k',.4),(6,'T',.7),(8,'D',.8),(10,'k',.4),(11,'k',.35),(12,'T',.75),(14,'k',.4),(15,'k',.35)): P.vur(t+o,n,v*.8)
            for o in range(0,16,2): P.vur(t+o,'z',.5 if o%4 else .3)
        baslik(P,b); b+=8*16; dolgu(P,b-8)
    P.top=b; return pisir(P,{'darb':.85})
# ================= 2. PERI: la hicaz, tel calgilar, yaylilar
def peri():
    P=Parca('peri',15*896/99.2,16); k=69
    A=oku("0:2 0:2 1:2 2:2 3:4 2:2 1:2  2:2 3:2 2:2 1:2 0:6 -:2  3:2 3:2 4:2 5:2 4:4 3:2 2:2  3:2 2:2 1:2 2:2 0:6 -:2  4:2 4:2 5:2 6:2 7:4 6:2 5:2  6:2 5:2 4:2 3:2 4:6 -:2  5:2 4:2 3:2 4:2 3:2 2:2 1:2 2:2  1:2 0:2 -1:2 1:2 0:6 -:2"); Aa=['A','A','Dm','A','A','Gm','Bb','A']
    B=oku("7:3 7:3 8:2 7:4 5:4  6:2 5:2 4:2 5:2 3:6 -:2  6:3 6:3 7:2 6:4 5:4  5:2 4:2 3:2 2:2 3:6 -:2  8:2 7:2 6:2 7:2 8:4 10:4  9:2 8:2 7:2 6:2 7:6 -:2  5:2 6:2 5:2 4:2 3:2 4:2 3:2 2:2  3:2 2:2 1:2 2:2 0:6 -:2"); Ba=['Dm','Dm','Gm','Dm','Gm','A','Bb','A']
    C=oku("7:10 6:2 7:2 8:2  7:4 5:4 4:8  5:8 6:2 5:2 4:2 3:2  4:14 -:2  3:6 4:2 5:4 6:4  7:4 8:2 7:2 6:4 5:4  4:2 5:2 4:2 3:2 2:2 3:2 4:4  1:4 2:4 1:2 0:6"); Ca=['A','A','Bb','A','Dm','Gm','A','A']
    b=0
    for f in ['A','A2','B','A2','C','B2','A3']:
        M,H=(A,Aa) if f[0]=='A' else (B,Ba) if f[0]=='B' else (C,Ca)
        if f=='C': P.ezgi('on.ob',68,b,M,HIC,k,98)
        else:
            for iz,pr,kk,v in (('on.sz',25,k,96),('on.bj',105,k,74),('on.sz3',25,k-12,82)): P.ezgi(iz,pr,b,M,HIC,kk,v,sus=iz=='on.sz',bag=.98)
            # mizrap tekrari: 2 onaltilikli notalarin arasina hafif ikinci vurus
            t=b
            for d,u in M:
                if d is not None:
                    for q in range(1,u if u<5 else 5): P.nota('on.sz',25,t+q,.9,der(HIC,k,d),58 if q%2 else 70)
                t+=u
            if f!='A': P.ezgi('arka.ya',48,b,M,HIC,k+(0 if f[0]=='A' else -12),88,sus=False,bag=1)
            if f in('B2','A3'): P.ezgi('on.kl',71,b,M,HIC,k,84)
        for i,(t,(r,a)) in enumerate(bolum(P,b,H)):
            kk=33+((r-9)%12); kk=kk if kk<42 else kk-12
            for o,u,q in ((0,2,0),(3,1,12),(4,2,0),(6,2,7),(8,2,0),(11,1,0),(12,2,12),(14,2,7)): P.nota('bas.b',33,t+o,u*.8,kk+q if kk+q<52 else kk+q-12,100 if o%8==0 else 82)
            ses=[57+((r+q-57)%12) for q in a]
            if f!='A':
                for n in ses: P.nota('arka.tr',48,t,15.4,n,66)
            for o in (0,3,6,8,11,14) if f!='C' else (0,8):
                for n in ses[:2]: P.nota('arka.gt',28,t+o,.8,n,80)
            if f[0]=='B' or f=='A3':
                for o,u in ((0,1.5),(6,1.2),(12,3)): 
                    for n in (ses[0]-12,ses[0]): P.nota('arka.br',57,t+o,u,n,90)
            if f!='C' or i>3:
                for o in (0,6,8): dav(P,t+o,K,102 if o!=6 else 82)
                for o in (4,12): dav(P,t+o,SN,86)
            for o in range(0,16,2): P.vur(t+o,'z',.55 if o%4==2 else .35); dav(P,t+o,HH,50 if o%4 else 64)
            for o,n,v in ((0,'D',1),(2,'T',.75),(3,'k',.35),(5,'k',.4),(6,'T',.75),(7,'k',.35),(8,'D',.95),(10,'k',.4),(11,'k',.45),(12,'T',.85),(13,'k',.3),(14,'k',.45),(15,'k',.35)): P.vur(t+o,n,v)
        baslik(P,b); b+=8*16; dolgu(P,b-8)
    P.top=b; return pisir(P,{'darb':1.1})
# ================= 3. CARSI: 9/8 roman havasi, mi hicaz, klarnet
def carsi():
    P=Parca('carsi',15*1008/99.2,18); k=76
    A=oku("0:2 2:2 3:2 4:2 5:2 4:2 3:2 2:2 3:2  4:4 3:2 2:2 3:2 2:2 1:2 2:2 0:2  4:2 4:2 5:2 6:2 7:4 6:2 5:2 4:2  5:2 4:2 3:2 2:2 1:4 0:4 -:2  0:2 2:2 3:2 4:2 5:2 4:2 3:2 2:2 3:2  4:4 5:2 6:2 7:2 6:2 5:2 4:2 5:2  7:2 6:2 5:2 4:2 5:2 4:2 3:2 2:2 3:2  2:2 1:2 2:2 1:2 0:4 0:4 -:2"); Aa=['E','E','Am','E','E','Dm','F','E']
    B=oku("7:4 7:4 8:2 7:2 6:2 5:2 6:2  7:6 5:2 4:2 5:2 3:6  6:4 6:4 7:2 6:2 5:2 4:2 5:2  6:6 4:2 3:2 4:2 2:6  5:4 5:4 6:2 5:2 4:2 3:2 4:2  5:6 3:2 2:2 3:2 1:6  4:2 3:2 2:2 3:2 2:2 1:2 0:2 1:2 2:2  1:4 2:2 1:2 0:8 -:2"); Ba=['Am','Am','Dm','E','Am','F','Dm','E']
    C=oku("7:8 8:1 7:1 8:1 7:1 6:2 5:2 4:2  5:4 4:2 3:2 4:10  4:1 5:1 4:1 5:1 6:4 5:2 4:2 3:4 2:2  3:6 2:2 1:4 2:6  7:4 9:4 8:2 7:2 8:2 7:2 6:2  7:2 6:2 5:2 4:2 5:4 3:6  4:2 2:2 3:2 1:2 2:2 0:2 1:2 2:2 3:2  4:2 5:2 6:2 7:2 8:2 7:2 6:2 5:2 4:2"); Ca=['E','E','F','Am','Am','Dm','F','E']
    b=0
    for f in ['A','A2','B','A2','C','B2','A3']:
        M,H=(A,Aa) if f[0]=='A' else (B,Ba) if f[0]=='B' else (C,Ca)
        P.ezgi('on.kl',71,b,M,HIC,k if f!='A' else k-12,102)
        if f not in('A','C'): P.ezgi('on.ak',21,b,M,HIC,k-12,82,sus=False)
        if f in('B2','A3'): P.ezgi('on.tr',56,b,M,HIC,k-12,84,sus=False,bag=.75)
        for i,(t,(r,a)) in enumerate(bolum(P,b,H)):
            kk=40+((r-4)%12); kk=kk if kk<47 else kk-12
            for o,u,q in ((0,3,0),(4,3,7),(8,3,0),(12,2,0),(14,2,4 if a[1]==4 else 3),(16,2,7)): P.nota('bas.b',36 if f[0]=='B' else 33,t+o,u*.8,kk+q,102 if o in(0,12) else 86)
            ses=[60+((r+q-60)%12) for q in a]
            for o in (2,6,10,14,16):
                for n in ses: P.nota('arka.gt',28,t+o,.9,n,86); P.nota('arka.ak',21,t+o,.8,n,62)
            if f[0] in 'BC' or f=='A3':
                for n in ses: P.nota('arka.ya',48,t,17.3,n,70)
            if f=='A3' or f=='B2':
                for o,u in ((0,1.3),(4,1.3),(8,1.3),(12,2)):
                    for n in ses: P.nota('arka.br',61,t+o,u,n,86)
            if f!='C' or i>3:
                for o in (0,8,12): dav(P,t+o,K,104)
                for o in (4,16): dav(P,t+o,SN,90); P.vur(t+o,'a',.45)
            for o in range(0,18,2): dav(P,t+o,HH,62 if o%4==0 else 50); P.vur(t+o,'z',.5)
            for o,n,v in ((0,'D',1),(2,'k',.4),(3,'k',.4),(4,'T',.85),(6,'k',.45),(7,'k',.35),(8,'D',.9),(10,'T',.6),(11,'k',.35),(12,'T',.9),(13,'k',.35),(14,'T',.7),(15,'k',.4),(16,'T',.95),(17,'k',.45)): P.vur(t+o,n,v)
        baslik(P,b); b+=8*18; dolgu(P,b-8)
    P.top=b; return pisir(P,{'darb':1.15})
# ================= 4. GARAJ: sakin, re hicaz, naylon gitar ve elektro piyano
def garaj():
    P=Parca('garaj',100,16); k=74
    A=oku("0:4 2:2 3:2 4:6 -:2  5:2 4:2 3:2 4:2 2:6 -:2  3:4 2:2 1:2 2:4 0:4  -1:2 0:2 1:2 2:2 1:6 -:2  0:4 2:2 3:2 4:6 -:2  7:4 6:2 5:2 4:6 -:2  5:2 4:2 3:2 2:2 3:4 1:4  0:12 -:4"); Aa=['D','D','Gm','Eb','D','Gm','Eb','D']
    B=oku("7:6 6:2 5:4 4:4  5:6 4:2 3:6 -:2  6:6 5:2 4:4 3:4  4:6 3:2 2:6 -:2  7:6 6:2 5:4 4:4  5:4 6:2 7:2 8:4 7:4  5:2 4:2 3:2 2:2 3:2 2:2 1:2 2:2  0:12 -:4"); Ba=['Gm','Cm','Cm','D','Gm','Cm','Eb','D']
    b=0
    for f in ['A','B','A2','B2']:
        M,H=(A,Aa) if f[0]=='A' else (B,Ba)
        if f in('A','B2'): P.ezgi('on.gt',24,b,M,HIC,k,98,ust=-2 if f=='B2' else None)
        if f!='A': P.ezgi('on.kl',71,b,M,HIC,k-12,88)
        for i,(t,(r,a)) in enumerate(bolum(P,b,H)):
            kk=38+((r-2)%12); kk=kk if kk<46 else kk-12
            for o,u,q in ((0,5,0),(6,1.5,7),(8,2,12),(10,3,0),(14,2,7)): P.nota('bas.b',33,t+o,u*.85,kk+q,96 if o==0 else 80)
            ses=[60+((r+q-60)%12) for q in a]+[72+((r+(10 if f!='A' else 0)-72)%12)]
            for o,u in ((0,2.5),(3,1),(6,3.5),(11,1),(12,3)):
                for n in ses: P.nota('arka.ep',4,t+o,u,n,72 if o else 82)
            for j,o in enumerate(range(0,16,2)): P.nota('arka.ng',24,t+o,2,[ses[0],ses[1],ses[2],ses[1]+12][j%4],66)
            if f!='A':
                for n in ses[:3]: P.nota('arka.ya',48,t,15.4,n,56)
            for o,v in ((0,98),(7,70),(10,90)): dav(P,t+o,K,v)
            for o in (4,12): dav(P,t+o,37 if f=='A' else SN,80)
            for o in range(0,16,2): dav(P,t+o,HH,46 if o%4 else 60)
            for o,n,v in ((0,'D',.8),(3,'k',.35),(4,'T',.6),(6,'D',.5),(7,'k',.3),(10,'D',.65),(12,'T',.65),(14,'k',.4),(15,'k',.35)): P.vur(t+o,n,v)
        baslik(P,b) if b else None; b+=8*16
        for i in range(4): P.vur(b-4+i,'Tk'[i%2],.4+.1*i)
    P.top=b; return pisir(P,{'dav':.8,'darb':.85})
if __name__=='__main__':
    import json
    for M in (sahil,peri,carsi,garaj): print('   ->',round(M(),4))
