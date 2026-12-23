# Makes the 1080x1350 picture for Facebook, Instagram and Telegram: assets/social/<id>.jpg
# python3 scripts/make-social.py            makes the missing ones
# python3 scripts/make-social.py <id> ...   makes these again
# Text comes from data/social-text.json ("layout" is number, date, list or ask). Needs: pip install playwright, and Chromium.
import base64,html,json,os,re,sys
from playwright.sync_api import sync_playwright
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
PIC=json.loads(re.search(r'^const PICS = (\{.*\});$',open(ROOT+'/assets/js/main.js',encoding='utf-8').read(),re.M)[1])
T=json.load(open(ROOT+'/data/social-text.json',encoding='utf-8'))
F=''.join(f"@font-face{{font-family:Hind;font-weight:{w};src:url(data:font/woff2;base64,{base64.b64encode(open(ROOT+f'/assets/fonts/hind-latin-{w}.woff2','rb').read()).decode()})}}" for w in (400,600,700))
R=[('navy','navy|dock|army'),('medical','medical|nurs'),('railway','railway|rrb|rrc'),('bank','bank|nabard|ippb|ibps|sbi'),('police','police|crpf|farzi'),('law','legal|law'),('farm','agri|kvk'),('science','barc|scientific'),('factory','nlc|ecil|apprentice')]
G={'navy':'#1f7fa8','farm':'#5b7f2b'}; H={'navy':24,'farm':14,'railway':20}
e=html.escape
def pic(k,h):
    c=re.findall(r'fill="(#\w+)"',PIC[k]); gr=G.get(k) or c[1]
    return f'<svg class="pic" viewBox="0 0 320 130" preserveAspectRatio="xMidYMax meet" style="height:{h}px;background:linear-gradient(to top,{gr} {H.get(k,16.9)}%,{c[0]} {H.get(k,16.9)}%)">{PIC[k]}</svg>'
rows=lambda r:'<ul>'+''.join(f'<li>{e(x)}</li>' for x in r)+'</ul>'
def body(d,k,adm):
    h,b,r=e(d['head']),e(d['big']),rows(d['rows'])
    if d['layout']=='number': return f'<style>body{{background:#17685f;color:#fff}}.n{{font-size:{300 if len(d["big"])<4 else 270}px;line-height:.95;font-weight:700;color:#ffcf5c}}.w{{padding:62px 70px 0}}li:before{{background:#ffcf5c}}</style><div class=w><div class=n>{b}</div><div class=u>{e(d.get("unit","posts"))}</div><h1>{h}</h1>{r}</div>{pic(k,390)}'
    if d['layout']=='date': return f'<style>body{{background:#fbe3a6}}.w{{padding:60px 70px 0}}.cal{{background:#fff;border-radius:36px;overflow:hidden;margin-bottom:44px;text-align:center}}.cal i{{display:block;font-style:normal;background:#b2341c;color:#fff;font-weight:700;font-size:44px;padding:20px 0 10px}}.cal b{{display:block;font-size:104px;line-height:1.1;padding:44px 0 26px}}li:before{{background:#b2341c}}</style><div class=w><div class=cal><i>{"Admit card" if adm else "Last date to apply"}</i><b>{b}</b></div><h1>{h}</h1>{r}</div>{pic(k,390)}'
    if d['layout']=='list': return f'<style>body{{background:#fff}}.w{{padding:48px 70px 0}}li{{border-bottom:3px solid #d5e2df;padding:21px 0 13px 74px;margin:0;font-weight:600}}li:before{{content:"✓";background:#17685f;color:#fff;width:46px;height:46px;top:20px;font-size:32px;line-height:46px;text-align:center}}.t{{display:inline-block;background:#b2341c;color:#fff;font-weight:700;font-size:44px;border-radius:99px;padding:14px 40px 4px;margin-bottom:22px}}</style>{pic(k,360)}<div class=w><div class=t>{b}</div><h1>{h}</h1>{r}</div>'
    return f'<style>body{{background:#cdeeea}}.w{{padding:76px 70px 0}}h1{{font-size:{92 if len(d["head"])<44 else 80}px;line-height:1.12;margin-bottom:38px;color:#a62f18}}.t{{display:inline-block;background:#1c2b30;color:#fff;font-weight:700;font-size:50px;border-radius:99px;padding:16px 44px 6px;margin-bottom:34px}}li:before{{background:#17685f}}</style><div class=w><h1>{h}</h1><div class=t>{b}</div>{r}</div>{pic(k,430)}'
os.makedirs(ROOT+'/assets/social',exist_ok=True)
with sync_playwright() as p:
    g=p.chromium.launch().new_page(viewport={'width':1080,'height':1350})
    for key,d in T.items():
        if key.startswith('daily/'): d.setdefault('unit','jobs')
        i=key.split('/')[1]; out=f'{ROOT}/assets/social/{i}.jpg'
        if (sys.argv[1:] and i not in sys.argv[1:]) or (not sys.argv[1:] and os.path.exists(out)): continue
        k=next((a for a,x in R if re.search(x,i)),'office')
        g.set_content(f'<meta charset=utf-8><style>{F}*{{margin:0;box-sizing:border-box}}body{{font-family:Hind;width:1080px;height:1350px;color:#1c2b30;position:relative;overflow:hidden}}h1{{font-size:68px;line-height:1.15;margin-bottom:26px}}.u{{font-size:58px;font-weight:700;margin:-6px 0 22px}}ul{{list-style:none;padding:0}}li{{font-size:42px;line-height:1.3;position:relative;padding-left:44px;margin-bottom:14px}}li:before{{content:"";position:absolute;left:0;top:14px;width:22px;height:22px;border-radius:50%}}.pic{{display:block;width:1080px}}.w+.pic{{position:absolute;bottom:84px;left:0}}.f{{position:absolute;bottom:0;left:0;right:0;height:84px;background:#1c2b30;color:#fff;padding:0 70px;display:flex;justify-content:space-between;align-items:center;font-size:32px}}.f b{{font-size:38px;color:#ffcf5c}}</style>{body(d,k,key.startswith("admit"))}<div class=f><b>SarthakYojana.in</b><span>Not a government website</span></div>')
        g.wait_for_timeout(80)
        if g.evaluate("(()=>{const w=document.querySelector('.w').getBoundingClientRect().bottom,p=document.querySelector('.w+.pic');return w>(p?p.getBoundingClientRect().top:1266)-10})()"): print('TOO LONG',i)
        g.screenshot(path=out,type='jpeg',quality=86); print(i,k,d['layout'])
