# Makes the 1080x1080 festival posters of the home page popup: assets/festivals/<id>.jpg
# python3 scripts/make-festival.py [id ...]      The dates are in assets/js/festival.js
# New poster: add one line to FEST (id, small line, big line, wish, sky colours, drawing).
import base64,html,math,os,random,sys
from playwright.sync_api import sync_playwright
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
FONT=''.join(f"@font-face{{font-family:Hind;font-weight:{w};src:url(data:font/woff2;base64,{base64.b64encode(open(ROOT+f'/assets/fonts/hind-latin-{w}.woff2','rb').read()).decode()})}}" for w in (400,600,700))
R=random.random; C=math.cos; S=math.sin; PI=math.pi
def burst(x,y,r,a,b,n=26):
    s=glow(x,y,int(r*1.5),a,.4)
    for i in range(n):
        t=2*PI*i/n; L=r*(.8+.2*R()); g=L*L/r*.14; ex,ey=x+L*C(t),y+L*S(t)+g; c=a if i%2 else b
        s+=f'<path d="M{x+L*.2*C(t):.0f} {y+L*.2*S(t):.0f}Q{x+L*.6*C(t):.0f} {y+L*.6*S(t)-g*.1:.0f} {ex:.0f} {ey:.0f}" stroke="{c}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".85"/><circle cx="{ex:.0f}" cy="{ey:.0f}" r="6" fill="#fff"/>'
    return s
def stars(n=60,h=430): return ''.join(f'<circle cx="{R()*1080:.0f}" cy="{R()*h:.0f}" r="{1+2*R():.1f}" fill="#fff" opacity="{.3+.6*R():.2f}"/>' for _ in range(n))
def flower(x,y,r,a,b,n=10):
    return ''.join(f'<ellipse cx="{x}" cy="{y-r*.62}" rx="{r*.26}" ry="{r*.4}" fill="{a if i%2 else b}" transform="rotate({360*i/n} {x} {y})"/>' for i in range(n))+f'<circle cx="{x}" cy="{y}" r="{r*.3}" fill="#b2341c"/>'
def marigold(x,y,r,c='#f39a1e'): return ''.join(f'<circle cx="{x+r*.62*k*C(t*PI/5+k):.0f}" cy="{y+r*.62*k*S(t*PI/5+k):.0f}" r="{r*.34:.0f}" fill="{c if k>.6 else "#ffc145"}"/>' for k in (1,.5) for t in range(10))+f'<circle cx="{x}" cy="{y}" r="{r*.25}" fill="#d97812"/>'
def toran():
    s=''
    for i in range(6):
        x=i*180+90
        for j in range(9):
            u=j/8; s+=marigold(x-90+180*u,26+70*math.sin(PI*u),17,'#f39a1e' if j%2 else '#e8654a')
    return s
def glow(x,y,r,c,o=.5): return f'<radialGradient id="g{x}{y}"><stop offset="0" stop-color="{c}" stop-opacity="{o}"/><stop offset="1" stop-color="{c}" stop-opacity="0"/></radialGradient><circle cx="{x}" cy="{y}" r="{r}" fill="url(#g{x}{y})"/>'
def diya(x,y,k=1): return glow(int(x),int(y-60*k),int(150*k),'#ffd25e',.65)+f'<g transform="translate({x} {y}) scale({k})"><path d="M0 -112Q36 -58 0 -18Q-36 -58 0 -112Z" fill="#ffb02e"/><path d="M0 -84Q17 -52 0 -24Q-17 -52 0 -84Z" fill="#fff3c4"/><path d="M-100 -20Q0 6 100 -20Q82 52 0 56Q-82 52 -100 -20Z" fill="#c8502a"/><path d="M-100 -20Q0 6 100 -20Q0 -38 -100 -20Z" fill="#8f2f16"/><path d="M-66 18Q0 42 66 18" stroke="#ffd25e" stroke-width="6" fill="none" stroke-dasharray="3 14" stroke-linecap="round"/></g>'
def crescent(x,y,r,c='#ffe08a'): return glow(x,y,int(r*2.1),c,.35)+f'<path d="M{x+r*.5} {y-r*.86}A{r} {r} 0 1 0 {x+r*.5} {y+r*.86}A{r*.8} {r*.8} 0 1 1 {x+r*.5} {y-r*.86}Z" fill="{c}"/>'
def star5(x,y,r,c='#ffe08a'): return '<path d="M'+'L'.join(f'{x+(r if i%2==0 else r*.42)*S(i*PI/5):.1f} {y-(r if i%2==0 else r*.42)*C(i*PI/5):.1f}' for i in range(10))+f'Z" fill="{c}"/>'
def lantern(x,l,c): return f'<path d="M{x} 0V{l}" stroke="#ffe08a" stroke-width="3"/>'+glow(x,l+70,120,'#ffd25e',.5)+f'<g transform="translate({x} {l})"><path d="M-22 14L0 -6L22 14Z" fill="#ffe08a"/><path d="M-30 14H30L44 70L30 126H-30L-44 70Z" fill="{c}"/><path d="M-12 30H12L20 70L12 110H-12L-20 70Z" fill="#fff0bd"/><rect x="-26" y="126" width="52" height="12" rx="4" fill="#ffe08a"/></g>'
def kite(x,y,r,a,b,rot): return f'<g transform="translate({x} {y}) rotate({rot})"><path d="M0 {r}Q34 {r+60} 0 {r+110}T0 {r+210}" stroke="#fff" stroke-width="3" fill="none"/><path d="M0 {-r}L{r*.8} 0L0 {r}L{-r*.8} 0Z" fill="{a}"/><path d="M0 {-r}L{r*.8} 0H{-r*.8}Z" fill="{b}"/><path d="M0 {-r}V{r}M{-r*.8} 0Q0 {-r*.5} {r*.8} 0" stroke="#fff" stroke-width="3" fill="none"/><path d="M0 {r}l-20 30h40z" fill="{b}"/></g>'
def lotus(x,y,k,a='#f58fb0',b='#ffc2d4'):
    p=lambda t,c:f'<path d="M0 0Q-46 -80 0 -170Q46 -80 0 0Z" fill="{c}" transform="rotate({t})"/>'
    return f'<g transform="translate({x} {y}) scale({k})">'+p(-78,a)+p(78,a)+p(-52,b)+p(52,b)+p(-26,a)+p(26,a)+p(0,b)+'<path d="M-150 6Q0 52 150 6Q0 24 -150 6Z" fill="#4fa88c"/></g>'
def wheel(x,y,r,c,w=5): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="{c}" stroke-width="{w}"/><circle cx="{x}" cy="{y}" r="{r*.14}" fill="{c}"/>'+''.join(f'<path d="M{x} {y}L{x+r*C(i*PI/12):.1f} {y+r*S(i*PI/12):.1f}" stroke="{c}" stroke-width="{w*.5}"/>' for i in range(24))
def tricolour():
    wave=lambda y:f'M-20 {y}C180 {y-90} 340 {y+70} 540 {y}S900 {y-80} 1100 {y}'
    return burst(190,330,105,'#ff9a3d','#ffd0a0',20)+burst(860,345,105,'#57c784','#c5f2d6',20)+''.join(f'<path d="{wave(y)}" stroke="{c}" stroke-width="66" fill="none"/>' for y,c in ((130,'#ff9933'),(195,'#ffffff'),(260,'#138808')))+wheel(540,195,29,'#0b3d91',4)
def splash(x,y,r,c):
    n=9; q=[(x+(r*(.95+.6*R()) if i%2 else r*.72)*C(i*PI/n),y+(r*(.95+.6*R()) if i%2 else r*.72)*S(i*PI/n)) for i in range(2*n)]
    m=[((q[i][0]+q[i-1][0])/2,(q[i][1]+q[i-1][1])/2) for i in range(2*n)]
    d=f'M{m[0][0]:.0f} {m[0][1]:.0f}'+''.join(f'Q{q[i][0]:.0f} {q[i][1]:.0f} {m[(i+1)%(2*n)][0]:.0f} {m[(i+1)%(2*n)][1]:.0f}' for i in range(2*n))+'Z'
    return f'<path d="{d}" fill="{c}" opacity=".92"/>'+''.join(f'<circle cx="{x+r*(1.25+.5*R())*C(t):.0f}" cy="{y+r*(1.25+.5*R())*S(t):.0f}" r="{5+13*R():.0f}" fill="{c}"/>' for t in [R()*6.28 for _ in range(12)])
def bow(x,y,k): return glow(x,y,330,'#ffb347',.55)+f'<g transform="translate({x} {y}) scale({k}) rotate(-24)"><path d="M-30 -190Q150 0 -30 190" stroke="#ffd25e" stroke-width="18" fill="none" stroke-linecap="round"/><path d="M-30 -190L-110 0L-30 190" stroke="#fff" stroke-width="4" fill="none"/><path d="M-118 0H210" stroke="#fff3d6" stroke-width="10"/><path d="M198 -24L262 0L198 24Z" fill="#e8654a"/><path d="M-118 0l-36 -24h42l30 24l-30 24h-42z" fill="#e8654a"/></g>'
def rakhi(x,y):
    return f'<path d="M-20 {y+60}C200 {y-60} 330 {y+70} {x} {y}S900 {y-70} 1100 {y+50}" stroke="#e8654a" stroke-width="20" fill="none"/><path d="M-20 {y+60}C200 {y-60} 330 {y+70} {x} {y}S900 {y-70} 1100 {y+50}" stroke="#ffd25e" stroke-width="7" stroke-dasharray="18 16" fill="none"/>'+glow(x,y,260,'#ffd25e',.5)+''.join(f'<circle cx="{x+130*C(i*PI/10):.0f}" cy="{y+130*S(i*PI/10):.0f}" r="24" fill="{"#d9442c" if i%2 else "#f2b84b"}"/>' for i in range(20))+f'<circle cx="{x}" cy="{y}" r="118" fill="#17685f"/>'+''.join(f'<circle cx="{x+92*C(i*PI/8):.0f}" cy="{y+92*S(i*PI/8):.0f}" r="11" fill="#fff"/>' for i in range(16))+flower(x,y,84,'#ffd25e','#ffb02e',12)
def matki(x,y): return f'<path d="M{x-420} 40Q{x} 110 {x+420} 40" stroke="#ffe08a" stroke-width="6" fill="none"/><path d="M{x-66} {y-72}L{x} 74L{x+66} {y-72}" stroke="#ffe08a" stroke-width="5" fill="none"/>'+''.join(marigold(x-400+i*100,44+66*(1-((i-4)/4)**2)*.9,26,'#f39a1e' if i%2 else '#e8654a') for i in range(9) if i!=4)+f'<ellipse cx="{x}" cy="{y+40}" rx="135" ry="112" fill="#c8502a"/><path d="M{x-76} {y-78}H{x+76}L{x+62} {y-44}H{x-62}Z" fill="#8f2f16"/><path d="M{x-70} {y-80}Q{x-50} {y-118} {x-14} {y-100}Q{x+20} {y-128} {x+44} {y-98}Q{x+72} {y-96} {x+70} {y-78}Z" fill="#fff"/><path d="M{x-128} {y+30}Q{x} {y+74} {x+128} {y+30}" stroke="#ffd25e" stroke-width="10" fill="none"/><path d="M{x-118} {y+62}Q{x} {y+104} {x+118} {y+62}" stroke="#fff" stroke-width="8" stroke-dasharray="2 18" stroke-linecap="round" fill="none"/>'
def feather(x,y,rot,k=1): return f'<g transform="translate({x} {y}) rotate({rot}) scale({k})"><path d="M0 230Q12 90 0 0" stroke="#d6e7a0" stroke-width="7" fill="none"/>'+''.join(f'<path d="M4 {170-i*16}Q{s*40} {140-i*16} {s*(54-abs(i-4)*2)} {104-i*16}" stroke="#3f9c7a" stroke-width="5" fill="none"/>' for i in range(9) for s in(-1,1))+'<ellipse cx="0" cy="-30" rx="62" ry="82" fill="#2f8f6f"/><ellipse cx="0" cy="-22" rx="44" ry="58" fill="#e0b23a"/><ellipse cx="0" cy="-14" rx="32" ry="42" fill="#1fa3b5"/><path d="M0 14Q-26 -6 -18 -30Q-8 -40 0 -26Q8 -40 18 -30Q26 -6 0 14Z" fill="#17306e"/></g>'
def modak(x,y,k=1): return f'<g transform="translate({x} {y}) scale({k})"><path d="M0 -120Q20 -66 66 -36Q92 20 40 44H-40Q-92 20 -66 -36Q-20 -66 0 -120Z" fill="#ffe9bd"/><path d="M0 -112Q-8 -40 -40 40M0 -112Q8 -40 40 40M0 -112V42M-30 -56Q-62 -10 -62 24M30 -56Q62 -10 62 24" stroke="#e2b25f" stroke-width="5" fill="none"/></g>'
def specs(x,y): return glow(x,y,330,'#fff3d6',.35)+f'<g fill="none" stroke="#fff3d6" stroke-width="18"><circle cx="{x-140}" cy="{y}" r="104"/><circle cx="{x+140}" cy="{y}" r="104"/><path d="M{x-40} {y-16}Q{x} {y-56} {x+40} {y-16}M{x-242} {y-22}L{x-350} {y-62}M{x+242} {y-22}L{x+350} {y-62}" stroke-linecap="round"/></g><path d="M{x-190} {y-46}l60 -24M{x+90} {y-46}l60 -24" stroke="#fff" stroke-width="10" opacity=".4" stroke-linecap="round"/>'
def book(x,y): return glow(x,y-20,340,'#9fc6ff',.6)+f'<path d="M{x} {y-70}Q{x-110} {y-130} {x-240} {y-92}V{y+96}Q{x-110} {y+58} {x} {y+120}Q{x+110} {y+58} {x+240} {y+96}V{y-92}Q{x+110} {y-130} {x} {y-70}Z" fill="#fff"/><path d="M{x} {y-70}V{y+120}" stroke="#9db4d6" stroke-width="5"/>'+''.join(f'<path d="M{x-30} {y-34+i*34}Q{x-120} {y-76+i*34} {x-206} {y-50+i*34}M{x+30} {y-34+i*34}Q{x+120} {y-76+i*34} {x+206} {y-50+i*34}" stroke="#7d9fd3" stroke-width="6" fill="none" stroke-linecap="round"/>' for i in range(4))
def sunwater(x,y): return glow(x,y,420,'#ffcf6b',.75)+f'<circle cx="{x}" cy="{y}" r="140" fill="#ffb02e"/>'+''.join(f'<path d="M{x+172*C(t):.0f} {y+172*S(t):.0f}L{x+222*C(t):.0f} {y+222*S(t):.0f}" stroke="#ffd25e" stroke-width="12" stroke-linecap="round"/>' for t in [PI+i*PI/10 for i in range(11)])+f'<rect y="{y+40}" width="1080" height="900" fill="#1b5f7a"/>'+''.join(f'<path d="M{x-w} {y+64+i*24}H{x+w}" stroke="#ffcf6b" stroke-width="9" stroke-linecap="round" opacity="{.9-i*.13:.2f}"/>' for i,w in enumerate((150,112,130,84,60)))
def tree(x,y): return glow(x,y+40,330,'#ffe08a',.4)+f'<rect x="{x-20}" y="{y+205}" width="40" height="46" fill="#7a4a24"/><path d="M{x} {y-130}L{x+92} {y+10}H{x+50}L{x+130} {y+112}H{x+76}L{x+170} {y+212}H{x-170}L{x-76} {y+112}H{x-130}L{x-50} {y+10}H{x-92}Z" fill="#2f9a63"/>'+''.join(f'<circle cx="{x+a}" cy="{y+b}" r="13" fill="{c}"/>' for a,b,c in((-26,-20,'#e8654a'),(28,-4,'#ffd25e'),(-58,82,'#ffd25e'),(4,66,'#fff'),(60,90,'#e8654a'),(-104,186,'#e8654a'),(-36,168,'#fff'),(36,182,'#ffd25e'),(104,184,'#fff')))+star5(x,y-140,42,'#ffd25e')+''.join(f'<circle cx="{R()*1080:.0f}" cy="{R()*820:.0f}" r="{3+5*R():.0f}" fill="#fff" opacity=".75"/>' for _ in range(70))
def trishul(x,y): return crescent(x+215,y-50,76,'#e9f1ff')+glow(x,y,300,'#8fb8ff',.5)+f'<g stroke="#ffe08a" stroke-width="20" fill="none" stroke-linecap="round"><path d="M{x} {y-170}V{y+220}"/><path d="M{x-96} {y-140}Q{x-112} {y+20} {x} {y+26}Q{x+112} {y+20} {x+96} {y-140}"/></g>'+''.join(f'<path d="M{a} {b-62}l24 52h-48z" fill="#ffe08a"/>' for a,b in((x,y-160),(x-96,y-130),(x+96,y-130)))+f'<path d="M{x-44} {y+70}L{x+44} {y+130}V{y+70}L{x-44} {y+130}Z" fill="#e8654a"/>'
def mosque(x,y): return f'<linearGradient id="mq" gradientUnits="userSpaceOnUse" x1="0" y1="200" x2="0" y2="{y+190}"><stop offset="0" stop-color="#8fe6d8"/><stop offset="1" stop-color="#2b7a78" stop-opacity="0"/></linearGradient>'+glow(x,y+40,300,'#ffe08a',.35)+f'<g fill="url(#mq)"><path d="M{x-150} {y+500}V{y+110}Q{x-150} {y} {x} {y-70}Q{x+150} {y} {x+150} {y+110}V{y+500}Z"/><rect x="{x-330}" y="{y-60}" width="50" height="600"/><rect x="{x+280}" y="{y-60}" width="50" height="600"/><path d="M{x-340} {y-60}Q{x-305} {y-140} {x-270} {y-60}ZM{x+270} {y-60}Q{x+305} {y-140} {x+340} {y-60}Z"/></g>'
def train():
    s='<g transform="translate(120 868) scale(.72)"><path d="M0 0H880Q975 4 1005 100V120H0Z" fill="#d9442c"/><path d="M0 0H880Q902 1 918 14H0Z" fill="#f0705a"/><path d="M0 92H1002L1005 120H0Z" fill="#8f2513"/><path d="M862 26H918Q952 46 964 76H862Z" fill="#bfe8f2"/>'
    s+=''.join(f'<rect x="{24+i*80}" y="34" width="56" height="44" rx="7" fill="#ffe7a0"/>' for i in range(10))
    return s+''.join(f'<circle cx="{24+i*168+d}" cy="124" r="15" fill="#1c2b30"/><circle cx="{24+i*168+d}" cy="124" r="5" fill="#8fa3a8"/>' for i in range(5) for d in(30,92))+'</g>'
NIGHT=('#071a2b','#1a5f58'); DUSK=('#5a1f3d','#d9663a'); DAWN=('#124a6b','#f0a04b')
FEST=[
('sankranti','Happy','Makar Sankranti','Lohri, Pongal and Sankranti wishes to all',('#1b6f9c','#f0a04b'),lambda:glow(540,300,330,'#ffe08a',.7)+kite(200,170,92,'#d9442c','#ffd25e',-18)+kite(520,130,84,'#17685f','#8fe6d8',12)+kite(830,215,92,'#7b3fa0','#ffb3c8',-14)),
('republic-day','Happy','Republic Day','Jai Hind! Proud of our country',NIGHT,tricolour),
('basant-panchami','Happy','Basant Panchami','May your studies bring you success',('#8a5a10','#f2b84b'),lambda:book(540,250)+marigold(150,170,70)+marigold(930,300,60)+marigold(170,370,46)+marigold(820,120,40)),
('maha-shivratri','Happy','Maha Shivratri','May you find peace and strength',('#0a1538','#2f4f8f'),lambda:stars()+trishul(540,230)),
('eid-ul-fitr','Eid','Mubarak','Peace and happiness to your family',('#0a2a3a','#17685f'),lambda:stars()+crescent(540,225,130)+star5(590,225,44)+lantern(170,120,'#e8654a')+lantern(310,40,'#2fa08c')+lantern(790,50,'#e8654a')+lantern(920,190,'#2fa08c')),
('holi','Happy','Holi','A new colour for every dream',('#38205f','#a13f86'),lambda:splash(210,210,120,'#ff5a8a')+splash(545,170,110,'#ffd23f')+splash(850,270,118,'#37c6c0')+splash(380,360,62,'#7be04f')+splash(700,385,56,'#ff8a3d')),
('ambedkar-jayanti','Greetings on','Ambedkar Jayanti','Educate yourself. Knowledge is power',('#0b1f4a','#2f62b5'),lambda:stars(30)+book(540,255)),
('ram-navami','Happy','Ram Navami','May truth and hard work win',DUSK,lambda:toran()+bow(520,290,.85)),
('mahavir-jayanti','Happy','Mahavir Jayanti','Live and let live. Be kind to all',('#7a3a12','#f2b84b'),lambda:glow(540,260,380,'#fff3c4',.75)+lotus(540,390,1.5)+lotus(170,410,.6)+lotus(910,410,.6)),
('eid-al-adha','Eid al-Adha','Mubarak','Peace and happiness to your family',('#0a2038','#2b7a78'),lambda:stars()+mosque(540,330)+crescent(770,130,70)+lantern(160,60,'#e8654a')+lantern(300,20,'#2fa08c')),
('buddha-purnima','Happy','Buddha Purnima','May your mind find peace',('#1b1f4d','#5a6fb0'),lambda:stars()+glow(540,220,360,'#fff3c4',.5)+'<circle cx="540" cy="210" r="140" fill="#fff3d0"/>'+lotus(540,420,1.15)),
('independence-day','Happy','Independence Day','Jai Hind! Freedom to dream and do',NIGHT,tricolour),
('raksha-bandhan','Happy','Raksha Bandhan','For every brother and sister',('#5a1f4d','#c25b7c'),lambda:rakhi(540,250)),
('janmashtami','Happy','Janmashtami','May joy fill your home',('#101f55','#2a6f8f'),lambda:stars()+matki(540,270)+feather(200,290,-18)+feather(890,290,18)),
('ganesh-chaturthi','Happy','Ganesh Chaturthi','A good start to all your work',DUSK,lambda:toran()+glow(540,320,330,'#ffe08a',.6)+modak(540,270,1.05)+modak(395,385,.9)+modak(540,385,.9)+modak(685,385,.9)+marigold(190,330,60)+marigold(890,330,60)),
('gandhi-jayanti','Remembering Bapu','Gandhi Jayanti','Truth and peace, every day',('#3c3a2a','#8a7a4a'),lambda:specs(540,250)),
('dussehra','Happy','Dussehra','May good win over evil',('#3d1018','#d9572f'),lambda:stars(30)+bow(520,260,.95)),
('diwali','Happy','Diwali','May light fill your new path',('#120a33','#5b2a63'),lambda:stars()+burst(190,170,125,'#ffd25e','#fff0c2')+burst(870,190,135,'#ff8d73','#ffc2b0')+diya(540,330,1.35)+diya(250,420,.72)+diya(830,420,.72)),
('chhath-puja','Happy','Chhath Puja','May the sun bless your family',('#b5472a','#f2a24b'),lambda:sunwater(540,270)+diya(190,430,.6)+diya(890,430,.6)),
('guru-nanak-jayanti','Happy','Guru Nanak Jayanti','Light, service and kindness',('#0d2350','#c77a2b'),lambda:stars()+glow(540,250,420,'#ffd25e',.55)+''.join(diya(x,y,k) for x,y,k in((540,300,1.1),(330,350,.8),(750,350,.8),(150,410,.62),(930,410,.62)))),
('christmas','Merry','Christmas','Joy and peace to your family',('#0b2a3f','#1f6f63'),lambda:tree(540,190)),
('new-year-2028','Happy New Year','2028','New year, new hope',NIGHT,lambda:stars(90)+burst(215,240,165,'#f2b84b','#ffe3a3',30)+burst(840,250,175,'#e8654a','#ffc2b0',30)+burst(530,140,100,'#7fd6c8','#d5f5ef',22)),
]
if __name__=='__main__':
    os.makedirs(ROOT+'/assets/festivals',exist_ok=True)
    with sync_playwright() as p:
        b=p.chromium.launch(); g=b.new_page(viewport={'width':1080,'height':1080})
        for i,(id,small,big,wish,sky,art) in enumerate(FEST):
            if sys.argv[1:] and id not in sys.argv[1:]: continue
            random.seed(20+i); e=html.escape
            g.set_content(f'''<meta charset=utf8><style>{FONT}*{{margin:0;box-sizing:border-box}}body{{width:1080px;height:1080px;position:relative;overflow:hidden;background:linear-gradient({sky[0]},{sky[1]} 85%);font-family:Hind;text-align:center;color:#fff}}div{{position:absolute;left:0;right:0;line-height:1;white-space:nowrap;text-shadow:0 3px 16px rgba(5,15,25,.65)}}#b{{top:594px;height:150px;display:grid;place-items:center;font-weight:700;filter:drop-shadow(0 6px 10px rgba(5,15,25,.5))}}#b span{{background:linear-gradient(#fff5d6 20%,#ffd566 55%,#f2a93b 82%);-webkit-background-clip:text;color:transparent;text-shadow:none;padding:.12em 0 .06em}}</style>
<svg width="1080" height="1080" style="position:absolute;inset:0">{art()}<linearGradient id="sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{sky[0]}" stop-opacity="0"/><stop offset=".25" stop-color="{sky[0]}" stop-opacity=".55"/><stop offset="1" stop-color="{sky[0]}" stop-opacity="0"/></linearGradient><rect y="450" width="1080" height="420" fill="url(#sh)"/>{train()}<rect y="967" width="1080" height="8" fill="#1c2b30"/><rect y="975" width="1080" height="105" fill="#fff8ea"/><rect y="975" width="1080" height="12" fill="#f2b84b"/></svg>
<div style="top:515px;font-size:74px;font-weight:700">{e(small)}</div><div id="b"><span>{e(big)}</span></div><div style="top:782px;font-size:46px;font-weight:600">{e(wish)}</div><div style="top:1004px;font-size:60px;font-weight:700;color:#b2341c;text-shadow:none">SarthakYojana.in</div>''')
            g.evaluate("()=>{const s=document.querySelector('#b span');let f=190;do{s.style.fontSize=f+'px';f-=4}while(s.offsetWidth>960||s.offsetHeight>192)}"); g.evaluate('document.fonts.ready'); g.wait_for_timeout(80)
            g.evaluate("()=>{const s=document.querySelector('#b span');let f=190;do{s.style.fontSize=f+'px';f-=4}while(s.offsetWidth>960||s.offsetHeight>192)}")
            g.screenshot(path=f'{ROOT}/assets/festivals/{id}.jpg',type='jpeg',quality=82)
