import sys
src,out=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
CSS=r'''
<link id="gj-fonts" href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600;700&display=swap" rel="stylesheet">
<style id="gj-theme">
/* ═══ GROUNDED — PRIVATE BANK THEME (emerald + gold) ═══ */
:root{--bg:#06120D;--surface:#0C1D16;--surface2:#11271E;--border:#1E3A2D;--green:#3DDC97;--red:#FF7A7A;--gold:#D9B45A;--blue:#8DB8E8;--text:#F4EFE2;--muted:#A6B5AC;--dim:#1A3427;
  --gold-grad:linear-gradient(135deg,#F3D98B 0%,#D9B45A 45%,#A8812C 100%);--ink:#0A1A12;--card-shadow:0 1px 0 rgba(255,255,255,.03) inset,0 8px 24px rgba(0,0,0,.35);}
body.theme-ivory{--bg:#F6F1E6;--surface:#FFFDF7;--surface2:#F1EADA;--border:#E0D4BC;--green:#0E6B45;--red:#B3362B;--gold:#9C7414;--blue:#1E5AA0;--text:#13221A;--muted:#5E6A62;--dim:#E6DCC6;
  --gold-grad:linear-gradient(135deg,#E9C86B 0%,#C9A13D 50%,#9C7414 100%);--ink:#13221A;--card-shadow:0 1px 2px rgba(19,34,26,.06),0 6px 18px rgba(19,34,26,.06);}
body{background:radial-gradient(1200px 600px at 85% -10%,rgba(217,180,90,.07),transparent 60%),radial-gradient(900px 500px at -10% 10%,rgba(61,220,151,.05),transparent 60%),var(--bg) !important;background-attachment:fixed !important;font-size:14px;line-height:1.5;-webkit-font-smoothing:antialiased;}
body.theme-ivory{background:var(--bg) !important;}
/* header */
.header{background:color-mix(in srgb,var(--surface) 82%,transparent) !important;backdrop-filter:blur(14px);border-bottom:1px solid transparent !important;border-image:linear-gradient(90deg,transparent,var(--gold),transparent) 1 !important;}
.logo-mark{background:var(--gold-grad) !important;color:var(--ink) !important;font-family:'Playfair Display',serif !important;font-size:17px !important;border-radius:9px !important;box-shadow:0 4px 14px rgba(217,180,90,.25);}
.logo-text{font-family:'Playfair Display',serif;font-size:18px !important;font-weight:600 !important;letter-spacing:.01em !important;}
.logo-sub{color:var(--gold) !important;opacity:.8}
.account-pill .bal{color:var(--gold) !important;}
.nlb{background:var(--surface2) !important;border-radius:10px !important;}
.nlb-fill{background:var(--gold-grad) !important;}
/* tabs */
.tabs{background:transparent !important;border-bottom:1px solid var(--border) !important;gap:2px;}
.tab{font-weight:500 !important;letter-spacing:.01em;}
.tab.active{color:var(--gold) !important;border-bottom-color:var(--gold) !important;}
/* headings */
.section-title{font-family:'Playfair Display',serif !important;font-size:26px !important;font-weight:600 !important;letter-spacing:.005em;margin-bottom:6px !important;}
.section-sub{font-size:13.5px !important;}
.card-title,.fd-card-title{letter-spacing:.08em !important;color:var(--gold) !important;font-size:11px !important;}
/* cards */
.card,.stat-card,.fd-card,.rv-stat,.rv-card,.modal,.table-wrap{border-radius:14px !important;box-shadow:var(--card-shadow);border-color:var(--border) !important;}
.card,.stat-card,.fd-card,.rv-stat{background:linear-gradient(180deg,color-mix(in srgb,var(--surface) 100%,white 2%),var(--surface)) !important;}
.stat-card .stat-value,.stat-value,.fd-big{letter-spacing:-.01em;}
/* buttons */
.btn{background:var(--gold-grad) !important;color:var(--ink) !important;border-radius:9px !important;box-shadow:0 4px 14px rgba(217,180,90,.18);}
.btn:hover{opacity:.92}
.btn.secondary{background:transparent !important;color:var(--text) !important;border:1px solid var(--border) !important;box-shadow:none;}
.btn.secondary:hover{border-color:var(--gold) !important;color:var(--gold) !important;}
button[onclick="saveFile()"]{background:var(--gold-grad) !important;color:var(--ink) !important;border-radius:9px !important;}
.journal-tab.active,.risk-btn.active-risk,.goal-add-row button{background:var(--gold) !important;border-color:var(--gold) !important;color:var(--ink) !important;}
/* forms */
.form-input,.form-select,.form-textarea{border-radius:9px !important;}
.form-input:focus,.form-select:focus,.form-textarea:focus{border-color:var(--gold) !important;box-shadow:0 0 0 3px rgba(217,180,90,.15);}
select option{background:var(--surface);color:var(--text);}
::placeholder{color:var(--muted);opacity:.7}
/* tables */
thead th{background:var(--surface2) !important;color:var(--gold) !important;letter-spacing:.08em;font-size:10.5px !important;}
tbody tr{border-bottom:1px solid var(--border) !important;}
tr:hover{background:color-mix(in srgb,var(--gold) 6%,transparent) !important;}
.pnl-pos{color:var(--green) !important;}.pnl-neg{color:var(--red) !important;}
/* modal overlay */
.modal-overlay{background:rgba(3,10,7,.7) !important;backdrop-filter:blur(4px);}
/* progress fills */
.fd-fill-green,.mil-fill,#milBar{background:var(--gold-grad) !important;}
/* scrollbars */
::-webkit-scrollbar{width:10px;height:10px}::-webkit-scrollbar-track{background:transparent}
::-webkit-scrollbar-thumb{background:var(--border);border-radius:99px;border:2px solid var(--bg)}::-webkit-scrollbar-thumb:hover{background:var(--gold)}
::selection{background:rgba(217,180,90,.35)}
#gjThemeBtn{padding:7px 12px;font-size:12px;margin-right:8px;flex-shrink:0}
</style>
<script id="gj-theme-js">
function gjSetTheme(t){document.body.classList.toggle('theme-ivory',t==='ivory');try{localStorage.setItem('gjTheme',t)}catch(e){}var b=document.getElementById('gjThemeBtn');if(b)b.textContent=t==='ivory'?'🌙 Emerald':'☀ Ivory';try{var f=document.getElementById('tvIframe');if(f&&typeof loadTV==='function'){var m=/symbol=([^&]+)/.exec(f.src);loadTV(m?decodeURIComponent(m[1]):'SPY');}}catch(e){}}
function gjToggleTheme(){gjSetTheme(document.body.classList.contains('theme-ivory')?'emerald':'ivory');}
document.addEventListener('DOMContentLoaded',function(){var t='emerald';try{t=localStorage.getItem('gjTheme')||'emerald'}catch(e){}gjSetTheme(t);});
</script>
'''
if 'id="gj-theme"' in s:
    a=s.find('<link id="gj-fonts"'); b=s.find('</script>',s.find('<script id="gj-theme-js">'))+len('</script>')
    s=s[:a]+CSS.strip()+'\n'+s[b:]
else:
    i=s.find('</head>'); assert i>0
    s=s[:i]+CSS+s[i:]
btn='<button id="gjThemeBtn" onclick="gjToggleTheme()" class="btn secondary">☀ Ivory</button>\n  '
if 'id="gjThemeBtn"' not in s:
    k=s.find('<button id="pmToggle"'); assert k>0; s=s[:k]+btn+s[k:]

# chart follows theme
old="toolbarbg=FAF7F2&theme=light&style=1&timezone=America%2FNew_York"
jsnew="toolbarbg=${document.body.classList.contains('theme-ivory')?'FFFDF7':'0C1D16'}&theme=${document.body.classList.contains('theme-ivory')?'light':'dark'}&style=1&timezone=America%2FNew_York"
k=s.find('function loadTV(')
seg=s[k:k+1500]
if old in seg:
    s=s[:k]+seg.replace(old,jsnew,1)+s[k+1500:]

open(out,'w',encoding='utf-8').write(s); print('ok')
