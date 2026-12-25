#!/usr/bin/env python3
"""One vertical video (1080x1920, about 25 seconds, with music) from one small JSON file.
   python3 make.py specs/<id>.json          -> videos/<id>.mp4
   python3 make.py specs/<id>.json --test   -> test-<id>.jpg (one picture per scene; always look at it first)
Needs a checkout of the website branch (master) for fonts and drawings: SITE=/path/to/sarthak
See README.md for the JSON."""
import sys,os,json,re,base64,subprocess,tempfile,shutil,html
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from scipy.io import wavfile
from playwright.sync_api import sync_playwright
SITE=os.environ.get('SITE','/home/claude/sarthak');FPS=30;R=44100
DUR=dict(hook=3.4,number=4.2,cards=5.2,steps=5.2,dates=4.2,end=3.8)
EXTRA={'power': '<rect width="320" height="130" fill="#cfeaf7"></rect><path d="M0 104h320v26H0z" fill="#7fa65a"></path><path d="M0 31Q46 43 92 27v1.2Q46 44.2 0 32.2z" fill="#26323a"></path><path d="M92 27Q155 47 218 35v1.2Q155 48.2 92 28.2z" fill="#26323a"></path><path d="M218 35Q269 47 320 29v1.2Q269 48.2 218 36.2z" fill="#26323a"></path><path d="M0 45Q46 57 92 41v1.2Q46 58.2 0 46.2z" fill="#26323a"></path><path d="M92 41Q155 61 218 49v1.2Q155 62.2 92 42.2z" fill="#26323a"></path><path d="M218 49Q269 61 320 43v1.2Q269 62.2 218 50.2z" fill="#26323a"></path><path d="M88.5 24h7v84h-7z" fill="#6b3f22"></path><path d="M66 32h52v4h-52z" fill="#8a5a33"></path><path d="M68 27h3v5h-3z" fill="#1f5fa8"></path><path d="M79 27h3v5h-3z" fill="#1f5fa8"></path><path d="M102 27h3v5h-3z" fill="#1f5fa8"></path><path d="M113 27h3v5h-3z" fill="#1f5fa8"></path><path d="M66 46h52v4h-52z" fill="#8a5a33"></path><path d="M68 41h3v5h-3z" fill="#1f5fa8"></path><path d="M79 41h3v5h-3z" fill="#1f5fa8"></path><path d="M102 41h3v5h-3z" fill="#1f5fa8"></path><path d="M113 41h3v5h-3z" fill="#1f5fa8"></path><path d="M214.5 32h7v76h-7z" fill="#6b3f22"></path><path d="M192 40h52v4h-52z" fill="#8a5a33"></path><path d="M194 35h3v5h-3z" fill="#1f5fa8"></path><path d="M205 35h3v5h-3z" fill="#1f5fa8"></path><path d="M228 35h3v5h-3z" fill="#1f5fa8"></path><path d="M239 35h3v5h-3z" fill="#1f5fa8"></path><path d="M192 54h52v4h-52z" fill="#8a5a33"></path><path d="M194 49h3v5h-3z" fill="#1f5fa8"></path><path d="M205 49h3v5h-3z" fill="#1f5fa8"></path><path d="M228 49h3v5h-3z" fill="#1f5fa8"></path><path d="M239 49h3v5h-3z" fill="#1f5fa8"></path><path d="M103 56h2.5l9 50h-2.5zM111 56h2.5l9 50h-2.5z" fill="#d98f1f"></path><path d="M104 62h10v2h-10z" fill="#d98f1f"></path><path d="M105.7 71h10v2h-10z" fill="#d98f1f"></path><path d="M107.4 80h10v2h-10z" fill="#d98f1f"></path><path d="M109.1 89h10v2h-10z" fill="#d98f1f"></path><path d="M110.8 98h10v2h-10z" fill="#d98f1f"></path><path d="M206 66h24v20h-24z" fill="#7d8b91"></path><path d="M209 61h4v5h-4zM216 61h4v5h-4zM223 61h4v5h-4z" fill="#1f5fa8"></path><path d="M219 69l-7 9h5l-2 7 8-10h-5l3-6z" fill="#ffcf5c"></path><path d="M146 80h40v26h-40z" fill="#fff3d6"></path><path d="M140 80l26-18 26 18z" fill="#b2341c"></path><path d="M152 87h11v10h-11z" fill="#ffcf5c"></path><path d="M170 87h10v19h-10z" fill="#6b3f22"></path>', 'fire': '<rect width="320" height="130" fill="#cfeaf7"></rect><path d="M0 104h320v26H0z" fill="#7d8b91"></path><path d="M78 58h108v40H78z" fill="#d6452b"></path><path d="M190 44h34l16 24v30h-50z" fill="#d6452b"></path><path d="M198 50h22l12 18h-34z" fill="#cfeaf7"></path><path d="M78 82h162v6H78z" fill="#fff"></path><path d="M86 64h22v14H86zM114 64h22v14h-22zM142 64h22v14h-22z" fill="#8f2513"></path><path d="M72 44h112v4H72zM72 54h112v4H72z" fill="#c98a2b"></path><path d="M80 44h4v14h-4zM98 44h4v14h-4zM116 44h4v14h-4zM134 44h4v14h-4zM152 44h4v14h-4zM170 44h4v14h-4z" fill="#c98a2b"></path><path d="M204 36h14v8h-14z" fill="#1f5fa8"></path><circle cx="104" cy="100" r="11" fill="#26323a"></circle><circle cx="160" cy="100" r="11" fill="#26323a"></circle><circle cx="216" cy="100" r="11" fill="#26323a"></circle><circle cx="104" cy="100" r="4" fill="#fff"></circle><circle cx="160" cy="100" r="4" fill="#fff"></circle><circle cx="216" cy="100" r="4" fill="#fff"></circle>', 'forest': '<rect width="320" height="130" fill="#cfeaf7"></rect><path d="M0 102h320v28H0z" fill="#5b7f2b"></path><path d="M88.8 88.0h6.4v17.6h-6.4z" fill="#6b3f22"></path><path d="M92 33.599999999999994l17.6 27.200000000000003h-35.2zM92 51.199999999999996l21.6 30.400000000000002h-43.2zM92 68.8l24.8 25.6h-49.6z" fill="#2f6f4a"></path><path d="M228.6 87.0h6.8v18.7h-6.8z" fill="#6b3f22"></path><path d="M232 29.200000000000003l18.7 28.9h-37.4zM232 47.9l22.95 32.3h-45.9zM232 66.6l26.349999999999998 27.2h-52.699999999999996z" fill="#2f6f4a"></path><path d="M124 84h8v22h-8z" fill="#6b3f22"></path><path d="M128 16l22 34h-44zM128 38l27 38h-54zM128 60l31 32h-62z" fill="#3f8a5a"></path><path d="M196.2 85.0h7.6v20.9h-7.6z" fill="#6b3f22"></path><path d="M200 20.400000000000006l20.9 32.3h-41.8zM200 41.300000000000004l25.65 36.1h-51.3zM200 62.2l29.45 30.4h-58.9z" fill="#3f8a5a"></path><path d="M160.12 89.6h5.76v15.84h-5.76z" fill="#6b3f22"></path><path d="M163 40.64l15.84 24.48h-31.68zM163 56.480000000000004l19.439999999999998 27.36h-38.879999999999995zM163 72.32l22.32 23.04h-44.64z" fill="#17685f"></path>'}
THEMES=[dict(sky=['#cdeeea','#ffe2a3','#e6dcf2'],hot='#b2341c',dark='#17685f'),dict(sky=['#fde6b8','#cfe9f5','#dff0c8'],hot='#1f5fa8',dark='#5c2d1c'),dict(sky=['#d5dcf5','#fbe3a6','#cdeeea'],hot='#6b4a94',dark='#26356f'),dict(sky=['#d9f0dc','#f6dcd2','#cfeaf7'],hot='#17685f',dark='#b2341c')]
E=lambda s:html.escape(str(s)).replace('\n','<br>')
def scene(i,s,th):
    k=s['type'];a=lambda c,x,st='':f'<div class="a {c}" style="{st}">{x}</div>'
    if k=='hook':b=(a('pill',E(s['tag'])) if s.get('tag') else '')+a('h1',E(s['line1']),'margin-top:40px')+a('h1 hot',E(s['line2']))+(a('p',E(s['sub']),'margin-top:32px') if s.get('sub') else '')
    elif k=='number':b=a('big hot',f'<span class=num data-n="{s["n"]}">{s["n"]:,}</span>')+a('h2',E(s['label']))+''.join(a('bar',f'<div class=bl><span>{E(x[0])}</span><b>{x[1]:,}</b></div><div class=bt><i style="width:{x[1]/max(y[1] for y in s["bars"])*100}%"></i></div>') for x in s.get('bars',[]))
    elif k in('cards','steps'):b=a('h2',E(s['title']))+''.join(a('card',(f'<div class=no>{j+1}</div>' if k=='steps' else '')+f'<div><b>{E(x[0])}</b>'+(f'<span>{E(x[1])}</span>' if len(x)>1 else '')+'</div>') for j,x in enumerate(s['items']))+(a('card warn',f'<div><b>{E(s["warn"])}</b></div>') if s.get('warn') else '')
    elif k=='dates':b=a('h2',E(s['title']))+'<div class=cals>'+''.join(a('cal',f'<i>{E(x[0])}</i><b>{E(x[1])}</b><u>{E(x[2])}</u>') for x in s['days'])+'</div>'+(a('p',E(s['note']),'margin-top:52px') if s.get('note') else '')
    else:b=a('h2',E(s.get('title','Full details and\nofficial links')))+a('site','sarthakyojana.in')+a('p','Read the official notice<br>before you apply.','margin-top:40px')+a('p sm','Not a government website.')
    return f'<div class="s {k}" data-k={k}>{b}</div>'
def page(spec):
    th=THEMES[spec.get('theme',0)%4]
    js=open(SITE+'/assets/js/main.js',encoding='utf-8').read();pic=json.loads(re.search(r'^const PICS = (\{.*\});$',js,re.M)[1]);pic={**pic,**EXTRA}[spec['picture']].replace('v10h-12V74h-10V62h10z" fill="#d6452b"','v10h-12V74h-10V62h10z" fill="#1f5fa8"')  # blue cross: a red cross on white is a protected emblem
    parts=re.findall(r'<(?:rect|path|circle)[^>]*></(?:rect|path|circle)>',pic);ground=re.search(r'fill="(#\w+)"',parts[1])[1];ground='#5b7f2b' if spec['picture']=='farm' else ground;gy=re.search(r'M0 (\d+)',parts[1]);gy=int(gy[1]) if gy else 104
    moon=[x for x in parts[2:] if spec['picture']=='farm' and 'ffcf5c' in x];thing=[x for x in parts[2:] if x not in moon]
    font=''.join(f"@font-face{{font-family:Hind;font-weight:{w};src:url(data:font/woff2;base64,{base64.b64encode(open(f'{SITE}/assets/fonts/hind-latin-{w}.woff2','rb').read()).decode()})}}" for w in(400,600,700))
    T=[0.0]
    for s in spec['scenes']:T.append(round(T[-1]+s.get('sec',DUR[s['type']]),2))
    return T,f'''<!DOCTYPE html><meta charset=utf-8><style>{font}*{{margin:0;box-sizing:border-box}}body{{width:1080px;height:1920px;overflow:hidden;font-family:Hind;color:#1c2b30;position:relative}}#w{{position:absolute;inset:0}}
.s{{position:absolute;left:80px;width:860px;top:190px;opacity:0}}.end{{top:270px}}.a{{transform-origin:left center}}.h1{{font-size:122px;line-height:1.06;font-weight:700;letter-spacing:-1px}}.h2{{font-size:78px;line-height:1.12;font-weight:700}}.p{{font-size:48px;line-height:1.3;font-weight:600}}.sm{{font-size:38px;margin-top:24px;font-weight:400}}.hot{{color:{th['hot']}}}
.pill{{display:inline-block;background:{th['hot']};color:#fff;font-weight:700;font-size:44px;border-radius:99px;padding:18px 42px 8px}}.big{{font-size:{360 if max([len(str(s.get('n','')))+(1 if s.get('n',0)>999 else 0) for s in spec['scenes']])<4 else 270}px;line-height:.9;font-weight:700}}
.bar{{margin-top:34px}}.bl{{display:flex;justify-content:space-between;font-size:46px;font-weight:600}}.bt{{height:44px;border-radius:22px;background:rgba(255,255,255,.65);overflow:hidden;margin-top:2px}}.bt i{{display:block;height:100%;border-radius:22px;background:{th['dark']};transform-origin:left}}
.card{{background:#fff;border-radius:34px;padding:32px 40px 24px;margin-top:24px;display:flex;gap:30px;align-items:center;box-shadow:0 10px 0 rgba(28,43,48,.12)}}.card b{{display:block;font-size:52px;line-height:1.15}}.card span{{font-size:40px;line-height:1.25;color:#4b5a60}}.warn{{background:{th['hot']};margin-top:44px}}.warn b{{color:#fff}}
.no{{flex:none;width:100px;height:100px;border-radius:50%;background:{th['dark']};color:#fff;font-weight:700;font-size:62px;line-height:116px;text-align:center}}.cals{{display:flex;gap:36px;margin-top:56px}}.cal{{background:#fff;border-radius:36px;overflow:hidden;width:405px;text-align:center;box-shadow:0 12px 0 rgba(28,43,48,.14)}}.cal i{{display:block;font-style:normal;background:{th['hot']};color:#fff;font-weight:700;font-size:46px;padding:22px 0 10px}}.cal b{{display:block;font-size:190px;line-height:1;padding:46px 0 0}}.cal u{{display:block;text-decoration:none;font-size:44px;font-weight:600;padding:0 14px 26px}}
.site{{margin-top:44px;background:{th['dark']};color:#fff;border-radius:34px;padding:44px 40px 30px;font-size:76px;font-weight:700;line-height:1.1;text-align:center}}</style>
<svg id=w viewBox="0 0 1080 1920"><rect id=sky width=1080 height=1920 /><g id=cl fill="#fff"></g><g transform="translate(-132 1290) scale(4.2)">{''.join(moon)}<g>{parts[1]}</g></g><rect y="{1290+gy*4.2+30}" width=1080 height=700 fill="{ground}"/><g id=th>{''.join(thing)}</g></svg>
{''.join(scene(i,s,th) for i,s in enumerate(spec['scenes']))}<script>
const T={json.dumps(T)},SKY={json.dumps(th['sky'])},cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),out=x=>1-Math.pow(1-cl(x),3),back=x=>{{x=cl(x);return 1+2.4*Math.pow(x-1,3)+1.4*Math.pow(x-1,2)}},mix=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-k)+parseInt(b.substr(i,2),16)*k).toString(16).padStart(2,'0')).join(''),$=i=>document.getElementById(i),S=[...document.querySelectorAll('.s')];
function render(t){{let i=T.findIndex((x,k)=>t<T[k+1]);if(i<0)i=S.length-1;const c=j=>SKY[j==S.length-1?0:j%3],k=i?out((t-T[i])/.6):1;$('sky').setAttribute('fill',i?mix(c(i-1),c(i),k):c(0));
$('cl').innerHTML=[[100,1150,1],[640,1080,.8],[1150,1190,1.1]].map(([x,y,s],j)=>{{const q=((x+t*(16+j*5)+200)%1500)-200;return `<g opacity=".75" transform="translate(${{q}} ${{y}}) scale(${{s}})"><circle r="44"/><circle cx="52" cy="-22" r="56"/><circle cx="112" r="42"/><rect x="-10" y="0" width="130" height="42" rx="20"/></g>`}}).join('');
const hop=i?Math.sin(cl((t-T[i])/.5)*Math.PI)*26:0,roll={1 if spec['picture'] in('railway','medical','navy','fire') else 0}?Math.sin(t*.5)*60:0;$('th').setAttribute('transform',`translate(${{-132+roll}} ${{1290-hop+Math.sin(t*2.4)*4}}) scale(4.2)`);
S.forEach((e,i)=>{{const u=t-T[i],end=T[i+1]-t,last=i==S.length-1;if(u<0||(end<=0&&!last)){{e.style.opacity=0;return}}e.style.opacity=1;const ex=!last&&end<.3?out(1-end/.3):0;e.style.transform=`translateX(${{-ex*1040}}px)`;
[...e.querySelectorAll('.a')].forEach((a,j)=>{{const first=i==0&&j<2,k=(u-(i==0?(j-1)*.3:.1+j*.24))/.5;if(first){{a.style.opacity=1;a.style.transform='none';return}}a.style.opacity=cl(k*3);a.style.transform=`translateY(${{(1-back(k))*90}}px)`;const b=a.querySelector('.bt i');if(b)b.style.transform=`scaleX(${{out((u-.4-j*.24)/.8)}})`}});
const n=e.querySelector('.num');if(n)n.textContent=Math.round(+n.dataset.n*out((u-.1)/1.1)).toLocaleString('en-IN')}})}}
function tight(){{return S.filter(e=>e.offsetTop+e.offsetHeight>1290||e.scrollWidth>e.clientWidth+2).map(e=>e.dataset.k+' '+(e.offsetTop+e.offsetHeight))}}</script>'''
def openpage(p,f):
    g=p.chromium.launch().new_page(viewport={'width':1080,'height':1920});g.goto('file://'+f);g.evaluate("Promise.all([400,600,700].map(w=>document.fonts.load(w+' 40px Hind')))");g.wait_for_timeout(200);return g
def film(a):
    f,i,t0,t1,d=a
    with sync_playwright() as p:
        g=openpage(p,f);tmp=f'{d}/p{i}.mp4'
        q=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-vf','format=yuv420p','-c:v','libx264','-crf','18','-preset','veryfast','-pix_fmt','yuv420p',tmp],stdin=subprocess.PIPE)
        for n in range(round(t0*FPS),round(t1*FPS)):g.evaluate(f'render({n/FPS})');q.stdin.write(g.screenshot(type='jpeg',quality=92))
        q.stdin.close();assert q.wait()==0;os.rename(tmp,f'{d}/s{i}.mp4')
def music(T,counts,seed,out):
    D=T[-1];N=int(R*D);L=np.zeros(N+R*3);rng=np.random.default_rng(seed);f=lambda m:440*2**((m-69)/12);key=int(rng.integers(-4,4));bpm=int(rng.integers(96,118));b=60/bpm
    def put(t,w,g):
        i=int(t*R);w=w[:len(L)-i];L[i:i+len(w)]+=w*g
    def pluck(m,d=.9):
        t=np.arange(int(d*R))/R;h=[.35,.2,.5][seed%3];return (np.sin(2*np.pi*f(m)*t)+h*np.sin(4*np.pi*f(m)*t)*np.exp(-6*t)+.12*np.sin(8*np.pi*f(m)*t)*np.exp(-14*t))*np.exp(-4.5*t)*np.minimum(1,t/.004)
    def bass(m):
        t=np.arange(int(.5*R))/R;return np.sin(2*np.pi*f(m)*t)*np.exp(-3*t)*np.minimum(1,t/.01)
    def tick():
        t=np.arange(int(.07*R))/R;return np.diff(rng.normal(size=len(t)),prepend=0)*np.exp(-60*t)
    pop=(lambda t:np.sin(2*np.pi*(420*t+1800*t*t))*np.exp(-28*t))(np.arange(int(.12*R))/R)
    C=[(0,4,7,12),(5,9,12,17),(-3,0,4,9),(-5,-1,2,7),(2,5,9,14)];prog=[[0,1,2,3],[0,2,1,3],[2,1,0,3],[0,4,1,3]][int(rng.integers(4))];pat=[[0,2,1,3,2,1,3,2],[0,1,2,3,2,3,1,2],[3,2,1,2,0,1,2,1]][int(rng.integers(3))]
    for bar in range(int(D/(4*b))+1):
        t0=bar*4*b;c=[60+key+x for x in C[prog[bar%4]]]
        for k in range(8):
            t=t0+k*b/2
            if t<D-1.4:put(t,pluck(c[pat[k]]),.10 if k%2 else .14);put(t,tick(),.018)
        for k in(0,1.5,2,3):
            if t0+k*b<D-1.2:put(t0+k*b,bass(c[0]-24+12*(k==1.5)),.24)
    for x in(0,4,7,12):put(D-1.25,pluck(60+key+x,2),.12)
    for i,n in enumerate(counts):
        for j in range(n):put(T[i]+.12+j*.24,pop,.09)
    x=L[:N];x*=np.minimum(1,(N-np.arange(N))/(R*.8));x=np.tanh(x*1.3);x=x/abs(x).max()*.6;wavfile.write(out,R,(np.stack([x,np.roll(x,180)],1)*32767).astype(np.int16))
def main():
    f=sys.argv[1];spec=json.load(open(f,encoding='utf-8'));id=os.path.basename(f)[:-5];T,h=page(spec);d=tempfile.mkdtemp();p1=d+'/v.html';open(p1,'w',encoding='utf-8').write(h)
    with sync_playwright() as p:
        g=openpage(p,p1);bad=g.evaluate('tight()');counts=g.evaluate("S.map(e=>e.querySelectorAll('.a').length)")
        if bad:print('TOO LONG, shorten the text:',bad)
        if '--test' in sys.argv:
            from PIL import Image
            o=Image.new('RGB',(len(T[1:])*370,640),'white')
            for i in range(len(T)-1):g.evaluate(f'render({T[i+1]-.5})');g.screenshot(path=d+'/t.png');o.paste(Image.open(d+'/t.png').convert('RGB').resize((360,640)),(i*370,0))
            o.save(f'test-{id}.jpg');print(f'test-{id}.jpg',T[-1],'seconds');return
    assert not bad
    with ProcessPoolExecutor(min(6,os.cpu_count() or 2)) as ex:list(ex.map(film,[(p1,i,T[i],T[i+1],d) for i in range(len(T)-1)]))
    music(T,counts,sum(map(ord,id)),d+'/a.wav');open(d+'/l.txt','w').write(''.join(f"file s{i}.mp4\n" for i in range(len(T)-1)));os.makedirs('videos',exist_ok=True)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','concat','-safe','0','-i',d+'/l.txt','-i',d+'/a.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','160k','-movflags','+faststart',f'videos/{id}.mp4'],check=True);shutil.rmtree(d);print(f'videos/{id}.mp4',T[-1],'seconds')
main()
