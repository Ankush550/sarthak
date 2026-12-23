# Makes the 1200x675 banner of one job or admit card in the site's own style.
# python3 scripts/make-banner.py FILE.jpg "Organisation" "Title" "502 Posts" "Last date: 30 January 2027"
# Needs: pip install playwright, and Chromium.
import base64,html,json,os,re,sys
from playwright.sync_api import sync_playwright
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
main=open(ROOT+'/assets/js/main.js',encoding='utf-8').read()
pic=json.loads(re.search(r'^const PICS = (\{.*\});$',main,re.M)[1])
B=[sys.argv[1:6]+['']]
F=''.join(f"@font-face{{font-family:Hind;font-weight:{w};src:url(data:font/woff2;base64,{base64.b64encode(open(ROOT+f'/assets/fonts/hind-latin-{w}.woff2','rb').read()).decode()})}}" for w in (400,600,700))
R=[('medical','medical|nurs'),('railway','railway|rrb|rrc'),('bank','bank|nabard|ippb'),('navy','navy|dock|ship|army'),('police','police|crpf'),('law','legal|law'),('farm','agricult'),('science','atomic|scientific'),('factory','limited|ltd|apprentice|electronics')]
G=lambda k:{'navy':'#1f7fa8','farm':'#5b7f2b'}.get(k) or re.findall(r'fill="(#\w+)"',pic[k])[1]
H=lambda k:{'navy':24,'farm':14,'railway':20}.get(k,16.9)
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':1200,'height':675})
    for img,org,title,chip,last,cat in B:
        t=(title+' '+org).lower(); k=next((a for a,x in R if re.search(x,t)),'office'); title=re.sub(r' – [\d,]+ Posts$','',title)
        g.set_content(f'''<style>{F}*{{margin:0;box-sizing:border-box}}body{{font-family:Hind;width:1200px;height:675px;background:#fff;color:#1c2b30;overflow:hidden}}svg{{display:block;width:1200px;height:290px}}.t{{padding:28px 56px 0}}h1{{font-size:{50 if len(title)<60 else 43}px;line-height:1.18;margin:4px 0 20px}}p{{font-size:26px;color:#4b5a60}}.c{{display:flex;gap:28px;align-items:center;font-size:32px;font-weight:700;color:#b2341c}}.c b{{background:#17685f;color:#fff;border-radius:99px;padding:12px 30px 6px}}.f{{position:absolute;bottom:0;left:0;right:0;background:#f2b84b;padding:14px 56px 8px;display:flex;justify-content:space-between;font-size:23px}}</style><svg viewBox="0 6 320 118" preserveAspectRatio="none" style="display:none"></svg><svg viewBox="0 0 320 130" preserveAspectRatio="xMidYMid meet" style="background:linear-gradient(to top,{G(k)} {H(k)}%,{re.search(r'fill="(#\w+)"',pic[k])[1]} {H(k)}%)">{pic[k]}</svg><div class="t"><p>{html.escape(org)}</p><h1>{html.escape(title)}</h1><div class="c"><b>{html.escape(chip)}</b>{html.escape(last)}</div></div><div class="f"><b>SarthakYojana.in</b><span>Information website, not a government site</span></div>''')
        g.wait_for_timeout(60); o=g.evaluate("document.querySelector('.c').getBoundingClientRect().bottom>document.querySelector('.f').getBoundingClientRect().top-6")
        if o: print('tight',title)
        g.screenshot(path=ROOT+'/assets/images/'+img,type='jpeg',quality=84)
