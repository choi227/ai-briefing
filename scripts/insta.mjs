// 인스타그램 심층 카드뉴스 렌더러
// 사용: node scripts/insta.mjs scripts/posts/YYYY-MM-DD.json
// 결과: public/cards/YYYY-MM-DD/01.jpg ~ NN.jpg, caption.txt (1080x1350 JPEG)
// 게시물 원고(JSON) 형식은 INSTAGRAM.md 참고
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const src = process.argv[2];
if (!src) { console.error('사용: node scripts/insta.mjs scripts/posts/YYYY-MM-DD.json'); process.exit(1); }
const p = JSON.parse(fs.readFileSync(src, 'utf8'));
const outDir = path.join(here, '..', 'public', 'cards', p.date);
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

const BRAND = '스킬픽';
const HANDLE = '@skillpick.daily';
const PIECE = '<svg viewBox="-10 -70 280 280" width="34" height="34"><path d="M0,0 L70,0 C70,-10 60,-20 60,-35 C60,-62 140,-62 140,-35 C140,-20 130,-10 130,0 L200,0 L200,70 C210,70 220,60 235,60 C262,60 262,140 235,140 C220,140 210,130 200,130 L200,200 L0,200 L0,130 C10,130 20,140 35,140 C62,140 62,60 35,60 C20,60 10,70 0,70 Z" fill="#7c4dff" stroke="#7c4dff" stroke-width="14" stroke-linejoin="round"/></svg>';
const SITE = 'ai-briefing.a2teosis.workers.dev';
const font = w => `url(data:font/woff2;base64,${fs.readFileSync(path.join(here, 'fonts', `Pretendard-${w}.woff2`)).toString('base64')})`;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// **굵게** 와 줄바꿈만 허용
const rich = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
const k = n => n >= 10000 ? (n / 10000).toFixed(1).replace(/\.0$/, '') + '만' : n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, '') + '천' : String(n);

const css = `
@font-face{font-family:P;font-weight:400;src:${font('Regular')}}
@font-face{font-family:P;font-weight:600;src:${font('SemiBold')}}
@font-face{font-family:P;font-weight:700;src:${font('Bold')}}
@font-face{font-family:P;font-weight:800;src:${font('ExtraBold')}}
*{box-sizing:border-box;margin:0}
html,body{width:1080px;height:1350px}
body{font-family:P,sans-serif;color:#111417;background:#f4f3f6;word-break:keep-all;overflow-wrap:anywhere;-webkit-font-smoothing:antialiased}
b{font-weight:700;color:#5b1fd1}
.pg{width:1080px;height:1350px;position:relative;overflow:hidden;display:flex;flex-direction:column;padding:72px 76px 64px}
.brand{font-size:28px;font-weight:800;letter-spacing:.02em;display:flex;align-items:center;gap:14px}
.brand i{width:14px;height:14px;border-radius:4px;background:#7c4dff;display:inline-block}
.no{position:absolute;top:72px;right:76px;font-size:24px;font-weight:600;opacity:.55}
.mid{margin:auto 0;padding:20px 0}
.mid>.panel:first-child,.mid>.repo:first-child{margin-top:0}
.foot{margin-top:auto;text-align:center;font-size:24px;font-weight:700;letter-spacing:.02em;color:#111417;opacity:.85}
.foot span{font-weight:400;letter-spacing:.02em;opacity:.6;margin-left:10px}

/* 표지: 어두운 배경 + 큰 제목 */
.cover{background:#0d0f14;color:#fff}
.cover .bg{position:absolute;left:60px;top:170px;font-size:330px;font-weight:800;letter-spacing:-.06em;line-height:.9;color:#1c1f29;white-space:nowrap;text-align:right}
.cover .glow{position:absolute;width:900px;height:900px;border-radius:50%;background:radial-gradient(circle,#5b1fd155,transparent 65%);right:-300px;top:-200px}
.cover.photo .ph{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.cover.photo .shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(13,15,20,.35) 0%,rgba(13,15,20,0) 22%,rgba(13,15,20,0) 42%,rgba(13,15,20,.85) 68%,#0d0f14 100%)}
.cover.photo .tag{position:relative;margin-top:auto;align-self:flex-start;font-size:26px;font-weight:700;letter-spacing:.06em;color:#0d0f14;background:#fff;padding:8px 16px;border-radius:6px}
.cover.photo h1{font-size:96px;margin-top:24px}
.cover.photo .brand{position:relative}
.cover.photo .no{z-index:1}
.cover.photo{padding-left:120px;padding-right:120px} /* 프로필 격자 3:4 잘림 대비 좌우 안전 여백 */
.cover .kicker{display:inline-block;margin-top:auto;font-size:30px;font-weight:700;color:#0d0f14;background:#c9b6ff;padding:10px 22px;border-radius:10px;align-self:flex-start;position:relative}
.cover h1{position:relative;font-size:104px;font-weight:800;letter-spacing:-.045em;line-height:1.14;margin-top:30px;text-wrap:balance}
.cover h1 em{font-style:normal;color:#c9b6ff}
.cover .sub{position:relative;font-size:34px;line-height:1.5;color:#b9bcc6;margin-top:30px}
.cover .rank{position:relative;margin-top:40px;display:flex;flex-direction:column;gap:12px}
.cover .rank div{display:flex;gap:18px;align-items:baseline;font-size:28px;color:#8d919c}
.cover .rank div.on{color:#fff;font-weight:700}
.cover .rank span:first-child{width:36px;font-weight:800}
.cover .rank span:last-child{margin-left:auto;color:#e9b24a;font-weight:700}
.cover .swipe{position:relative;margin-top:48px;font-size:24px;color:#8d919c;font-weight:600}

/* 본문 */
.panel{background:#fff;border-radius:34px;padding:56px 56px 60px;margin-top:44px;box-shadow:0 2px 0 #e7e4ee}
.step{font-size:26px;font-weight:700;color:#7c4dff;letter-spacing:.04em}
h2{font-size:58px;font-weight:800;letter-spacing:-.035em;line-height:1.22;margin-top:14px;text-wrap:balance}
.body{font-size:35px;line-height:1.66;color:#2d3237;margin-top:30px}
.pts{margin-top:34px;display:flex;flex-direction:column;gap:22px}
.pts div{font-size:33px;line-height:1.5;padding:26px 30px;background:#f6f4fb;border-radius:20px;color:#2d3237}
.pts div strong{display:block;font-size:26px;color:#5b1fd1;margin-bottom:6px;font-weight:700}
.stats{display:grid;grid-template-columns:1fr 1fr;gap:22px;margin-top:36px}
.stat{background:#f6f4fb;border-radius:24px;padding:34px 32px}
.stat strong{display:block;font-size:68px;font-weight:800;letter-spacing:-.04em;color:#5b1fd1;line-height:1.1}
.stat span{display:block;font-size:27px;color:#5d636a;margin-top:10px;line-height:1.4}
.code{margin-top:34px;background:#0d0f14;color:#e8e6f0;border-radius:22px;padding:34px 36px;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:23px;line-height:1.7;white-space:pre-wrap;word-break:break-all;letter-spacing:-.02em}
.code .c{color:#7d8290}
.note{margin-top:28px;font-size:28px;line-height:1.55;color:#5d636a}
.shot{display:block;width:100%;margin-top:30px;border-radius:18px;border:2px solid #e7e4ee}
.mag{background:#0d0f14;color:#fff}
.mag .media{margin-top:36px;height:620px;flex-shrink:0;display:flex;align-items:center;justify-content:center;overflow:visible}
.mag .media>svg{width:108%;height:100%;margin:0 -4%}
.mag .media>img{width:100%;height:100%;object-fit:contain;background:#f4f4f4}
.mag .media .term{width:100%;height:100%;background:#11131a;border:2px solid #262a36;border-radius:24px;overflow:hidden;display:flex;flex-direction:column}
.mag .media .term .bar{height:54px;display:flex;align-items:center;gap:12px;padding:0 26px;background:#1c1f29;font-size:22px;color:#8d919c}
.mag .media .term .bar i{width:16px;height:16px;border-radius:50%;background:#3a3d48;display:inline-block}
.mag .media .term .code{flex:1;font-size:25px;padding:44px 34px}
.code .p{color:#c9b6ff}
.code .cur{display:inline-block;width:.6em;height:1.1em;background:#c9b6ff;vertical-align:-.15em}
.mag .media .code{margin:0;width:100%;height:100%;display:block;padding:60px 40px;border-radius:0;font-size:24px}
.mag .media .pts{width:100%;padding:0;margin:0}
.mag .media .pts div{background:#262a36;color:#e8e6f0}
.mag .media .pts div strong{color:#c9b6ff}
.mag .media .repo{margin:0;width:100%;background:#1c1f29;box-shadow:none;color:#fff}
.mag .media .repo .own{color:#b9bcc6}.mag .media .repo .own strong{color:#fff}.mag .media .repo .meta{border-top-color:#2d3142}.mag .media .repo .ds{color:#8d919c}
.mag h2 b{color:#c9b6ff}
.mag .media .pts{gap:14px}
.mag .media .pts div{font-size:29px;padding:18px 26px}
.mag .media .pts div strong{font-size:23px;margin-bottom:2px}
.mag .num{margin-top:44px;align-self:flex-start;min-width:46px;height:46px;padding:0 10px;background:#3a3d48;color:#fff;font-size:26px;font-weight:700;display:flex;align-items:center;justify-content:center;border-radius:4px}
.mag h2{color:#fff;font-size:60px;margin-top:22px}
.mag .body{color:#b9bcc6;font-size:32px;line-height:1.6;margin-top:20px}
.mag .body strong,.mag .body b{color:#fff}
.mag .src{font-size:22px;margin-top:14px;color:#6a7077}
.mag .foot{color:#fff}
.src{margin-top:30px;font-size:24px;color:#8d919c}

/* GitHub 저장소 카드 */
.repo{background:#fff;border-radius:34px;margin-top:44px;padding:52px 56px 44px;border-left:12px solid #7c4dff;box-shadow:0 2px 0 #e7e4ee}
.repo .own{font-size:44px;font-weight:400;letter-spacing:-.02em;color:#3b4046}
.repo .own strong{font-weight:800;color:#111417}
.repo .ds{font-size:25px;color:#6a7077;margin-top:18px;line-height:1.5}
.repo .meta{display:flex;gap:46px;margin-top:34px;padding-top:28px;border-top:2px solid #efedf3}
.repo .meta div{font-size:34px;font-weight:800}
.repo .meta div span{display:block;font-size:21px;font-weight:600;color:#8d919c;margin-top:2px}
.repo .meta .hot{color:#d9890a;position:relative}
.repo .meta i{font-style:normal;display:inline-block}
.star{position:absolute;left:40px;top:0;font-size:26px;color:#f2b53a;opacity:0}
.repo+.panel{margin-top:26px}

/* 마무리 */
.outro{background:#0d0f14;color:#fff;justify-content:center}
.outro h2{font-size:72px;color:#fff}
.outro .body{color:#b9bcc6}
.outro .q{margin-top:56px;font-size:38px;font-weight:700;line-height:1.5;color:#fff;background:#1c1f29;border-radius:24px;padding:40px 44px}
.outro .cta{margin-top:40px;font-size:34px;font-weight:700;color:#0d0f14;background:#c9b6ff;border-radius:20px;padding:28px 36px;line-height:1.5}
.outro .cta b{color:#0d0f14}
.outro .site{margin-top:44px;font-size:30px;color:#c9b6ff;font-weight:700}
.outro .foot{color:#fff}
.outro h2 b{color:#c9b6ff}
`;

const n = p.slides.length + 2;
const head = (i, dark) => `<div class="brand">${PIECE}${BRAND}</div><div class="no">${i} / ${n}</div>`;
const foot = () => `<div class="foot">${HANDLE}<span>${p.series || ''}</span></div>`;
const pages = [];
const motion = new Map();

const c = p.cover;
const img = f => `data:image/${path.extname(f).slice(1).replace('jpg','jpeg')};base64,${fs.readFileSync(path.resolve(path.dirname(src), f)).toString('base64')}`;
pages.push(c.image ? `<div class="pg cover photo"><img class="ph" src="${img(c.image)}" style="object-position:${c.pos || 'center'}"><div class="shade"></div>${head(1, true)}
  <span class="tag">${esc(c.tag || 'AI | SKILL')}</span>
  <h1${c.size ? ` style="font-size:${c.size}px"` : ''}>${esc(c.title).replace(/\n/g, '<br>').replace(/\*\*(.+?)\*\*/g, '<em>$1</em>')}</h1>
  ${c.sub ? `<div class="sub">${rich(c.sub)}</div>` : ''}
  <div class="swipe">밀어서 자세히 보기 →</div></div>` : `<div class="pg cover"><div class="glow"></div>${c.bg ? `<div class="bg">${esc(c.bg)}</div>` : ''}${head(1, true)}
  <span class="kicker">${esc(c.kicker)}</span>
  <h1>${esc(c.title).replace(/\n/g, '<br>').replace(/\*\*(.+?)\*\*/g, '<em>$1</em>')}</h1>
  ${c.sub ? `<div class="sub">${rich(c.sub)}</div>` : ''}
  ${c.rank ? `<div class="rank">${c.rank.map((r, j) => `<div class="${r.on ? 'on' : ''}"><span>${j + 1}</span><span>${esc(r.name)}</span><span>★ ${k(r.today)}</span></div>`).join('')}</div>` : ''}
  <div class="swipe">밀어서 자세히 보기 →</div></div>`);

p.slides.forEach((s, j) => {
  const i = j + 2;
  let inner = '';
  if (s.repo) {
    const [own, name] = s.repo.name.split('/');
    inner += `<div class="repo"><div class="own">${esc(own)}/<strong>${esc(name)}</strong></div><div class="ds">${esc(s.repo.desc)}</div>
      <div class="meta"><div><i data-n="${s.repo.stars}">${k(s.repo.stars)}</i><span>Stars</span></div>${s.repo.forks ? `<div><i data-n="${s.repo.forks}">${k(s.repo.forks)}</i><span>Forks</span></div>` : ''}${s.repo.today ? `<div class="hot"><i data-n="${s.repo.today}" data-raw="1" data-plus="1">+${s.repo.today.toLocaleString()}</i><span>오늘 받은 별</span></div>` : ''}${s.repo.lang ? `<div>${esc(s.repo.lang)}<span>언어</span></div>` : ''}</div></div>`;
  }
  inner += `<div class="panel">${s.step ? `<div class="step">${esc(s.step)}</div>` : ''}<h2>${rich(s.heading)}</h2>
    ${s.body ? `<div class="body">${rich(s.body)}</div>` : ''}
    ${s.stats ? `<div class="stats">${s.stats.map(t => `<div class="stat"><strong>${esc(t.value)}</strong><span>${esc(t.label)}</span></div>`).join('')}</div>` : ''}
    ${s.points ? `<div class="pts">${s.points.map(t => `<div>${t.label ? `<strong>${esc(t.label)}</strong>` : ''}${rich(t.text ?? t)}</div>`).join('')}</div>` : ''}
    ${s.code ? `<div class="code">${esc(s.code).replace(/^(#.*)$/gm, '<span class="c">$1</span>')}</div>` : ''}
    ${s.image ? `<img class="shot" src="data:image/${path.extname(s.image).slice(1)};base64,${fs.readFileSync(path.resolve(path.dirname(src), s.image)).toString('base64')}">` : ''}
    ${s.note ? `<div class="note">${rich(s.note)}</div>` : ''}
    ${s.source ? `<div class="src">출처: ${esc(s.source)}</div>` : ''}</div>`;
  if (p.style === 'mag') {
    let media = '';
    if (s.svg) media = fs.readFileSync(path.resolve(path.dirname(src), s.svg), 'utf8');
    else if (s.image) media = `<img src="data:image/${path.extname(s.image).slice(1)};base64,${fs.readFileSync(path.resolve(path.dirname(src), s.image)).toString('base64')}">`;
    else if (s.code) { const hl = esc(s.code).replace(/^(#.*)$/gm, '<span class="c">$1</span>').replace(/^(&gt; )/gm, '<span class="p">$1</span>'); media = s.terminal ? `<div class="term"><div class="bar"><i></i><i></i><i></i><span>${esc(s.terminal)}</span></div><div class="code" data-full="${esc(s.code)}">${hl}</div></div>` : `<div class="code">${hl}</div>`; }
    else if (s.points) media = `<div class="pts">${s.points.map(t => `<div>${t.label ? `<strong>${esc(t.label)}</strong>` : ''}${rich(t.text ?? t)}</div>`).join('')}</div>`;
    else if (s.repo) media = inner.slice(0, inner.indexOf('<div class="panel">'));
    if (s.motion) motion.set(pages.length, s.motionSecs || p.motionSecs || 6);
    pages.push(`<div class="pg mag">${head(i, true)}<div class="media">${media}</div><div class="num">${j + 1}</div><h2>${rich(s.heading)}</h2>${s.body ? `<div class="body">${rich(s.body)}</div>` : ''}${s.source ? `<div class="src">출처: ${esc(s.source)}</div>` : ''}${foot()}</div>`);
    return;
  }
  pages.push(`<div class="pg">${head(i)}<div class="mid">${inner}</div>${foot()}</div>`);
});

const o = p.outro;
pages.push(`<div class="pg outro">${head(n, true)}<div style="margin:auto 0">
  <h2>${rich(o.heading)}</h2>${o.body ? `<div class="body">${rich(o.body)}</div>` : ''}
  ${o.question ? `<div class="q">${rich(o.question)}</div>` : ''}
  ${o.cta ? `<div class="cta">${rich(o.cta)}</div>` : ''}
  <div class="site">${esc(p.site || '설치 가이드는 프로필 링크에서')}</div></div>${foot()}</div>`);


const SEEK = `
const E=(a,b,t)=>Math.min(1,Math.max(0,(t-a)/(b-a)));
const ease=x=>1-Math.pow(1-x,3);
const fmt=n=>n>=10000?(n/10000).toFixed(1).replace(/\.0$/,'')+'만':n>=1000?(n/1000).toFixed(1).replace(/\.0$/,'')+'천':String(Math.round(n));
const hot=document.querySelector('.hot');
if(hot){for(let i=0;i<7;i++){const st=document.createElement('b');st.className='star';st.textContent='★';hot.appendChild(st)}}
window.__seek=t=>{
  const m=document.querySelector('.media>*');
  if(m){const p=ease(E(0,.8,t));const z=m.tagName==='IMG'?1+0.05*E(.8,6,t):1;m.style.transform='translateY('+((1-p)*70)+'px) scale('+((.95+.05*p)*z)+')';m.style.opacity=p;}
  [['.num',.5],['h2',.7],['.body',.9],['.src',1.0]].forEach(([q,d])=>{const e=document.querySelector('.mag '+q);if(e){const p=ease(E(d,d+.6,t));e.style.opacity=p;e.style.transform='translateY('+((1-p)*30)+'px)'}});
  document.querySelectorAll('[data-n]').forEach((e,i)=>{const n=+e.dataset.n;const p=ease(E(.8+i*.25,2.4+i*.25,t));const v=n*p;e.textContent=(e.dataset.plus?'+':'')+(e.dataset.raw?Math.round(v).toLocaleString():fmt(v))});
  if(hot){const num=hot.querySelector('i');const p=E(2.9,3.4,t);num.style.transform='scale('+(t<2.9?1:1+0.35*Math.sin(p*Math.PI))+')';num.style.textShadow=t>3?'0 0 '+(10+8*Math.sin((t-3)*5))+'px rgba(242,181,58,.75)':'none';
    hot.querySelectorAll('.star').forEach((s,i)=>{if(t<3){s.style.opacity=0;return}const ph=((t-3)+i*.34)%2.4;s.style.opacity=Math.sin(ph/2.4*Math.PI);s.style.transform='translate('+((i%4-1.5)*22)+'px,'+(-ph*70-10)+'px) scale('+(.6+ph*.25)+')'})}
  document.querySelectorAll('[data-t]').forEach(g=>{const a=+g.dataset.t;const p=ease(E(a,a+.45,t));g.style.opacity=p;if(g.classList.contains('pop'))g.style.transform='scale('+(.85+.15*p+(g.classList.contains('focal')&&t>a+.45?0.03*Math.sin((t-a-.45)*4):0))+')'});
  document.querySelectorAll('[data-draw]').forEach(l=>{const a=+l.dataset.draw;const L=l.getTotalLength();const p=ease(E(a,a+.5,t));if(!l.dataset.m){l.dataset.m=l.getAttribute('marker-end')||'';}l.style.strokeDasharray=L;l.style.strokeDashoffset=L*(1-p);if(p<.98)l.removeAttribute('marker-end');else if(l.dataset.m)l.setAttribute('marker-end',l.dataset.m)});
  const r=document.getElementById('route'),pk=document.getElementById('packet');if(r&&pk){if(t<3.8){pk.setAttribute('opacity',0)}else{const L=r.getTotalLength();const ph=((t-3.8)%1.8)/1.8;const q=r.getPointAtLength(L*ph);pk.setAttribute('cx',q.x);pk.setAttribute('cy',q.y);pk.setAttribute('opacity',ph<.08?ph/.08:ph>.92?(1-ph)/.08:1);pk.style.filter='drop-shadow(0 0 4px rgba(191,69,32,.9))'}}
  document.querySelectorAll('.mag .media .pts>div').forEach((d,i)=>{const p=ease(E(.7+i*.35,1.15+i*.35,t));d.style.opacity=p;d.style.transform='translateX('+((1-p)*-70)+'px)';d.style.boxShadow=(t>1.15+i*.35&&t<1.6+i*.35)?'0 0 0 3px rgba(201,182,255,.55)':'none'});
  document.querySelectorAll('[data-fly]').forEach(g=>{const [dx,dy]=g.dataset.fly.split(',').map(Number);const a=+g.dataset.t;const p=ease(E(a,a+.5,t));g.setAttribute('transform','translate('+(dx*(1-p))+','+(dy*(1-p))+')')});
  document.querySelectorAll('[data-ring]').forEach(c=>{const a=+c.dataset.ring;if(t<a){c.setAttribute('opacity',0);return}const ph=((t-a)%1.3)/1.3;c.setAttribute('r',6+ph*24);c.setAttribute('opacity',1-ph)});
  document.querySelectorAll('.code[data-full]').forEach(c=>{const full=c.dataset.full;let n=0,tt=.7;for(;n<full.length;n++){tt+=full[n]==='\\n'?.35:1/34;if(tt>t)break}const shown=full.slice(0,n);const esc=x=>x.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');c.innerHTML=esc(shown).replace(/^(#.*)$/gm,'<span class="c">$1</span>').replace(/^(&gt; )/gm,'<span class="p">$1</span>')+(Math.floor(t*2.5)%2||n<full.length?'<span class="cur"></span>':'')});
  document.querySelectorAll('.mag h2 b').forEach(b=>{const p=ease(E(1.3,2.0,t));b.style.backgroundImage='linear-gradient(transparent 68%, rgba(124,77,255,.5) 68%)';b.style.backgroundRepeat='no-repeat';b.style.backgroundSize=(p*100)+'% 100%'});
};`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
for (let i = 0; i < pages.length; i++) {
  await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${pages[i]}</body></html>`);
  await page.evaluate(() => document.fonts.ready);
  const over = await page.evaluate(() => { const g = document.querySelector('.pg'); return g.scrollHeight > g.clientHeight; });
  if (over) console.warn(`경고: ${i + 1}장 내용이 넘침 — 글을 줄이세요`);
  await page.screenshot({ path: path.join(outDir, `${String(i + 1).padStart(2, '0')}.jpg`), type: 'jpeg', quality: 92 });
  if (motion.has(i)) {
    const { execFileSync } = await import('node:child_process');
    const tmp = fs.mkdtempSync(path.join(outDir, 'f-'));
    await page.evaluate(SEEK);
    const fps = 30, secs = motion.get(i);
    for (let f = 0; f < fps * secs; f++) {
      await page.evaluate(t => window.__seek(t), f / fps);
      await page.screenshot({ path: path.join(tmp, `${String(f).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 95 });
    }
    const out = path.join(outDir, `${String(i + 1).padStart(2, '0')}.mp4`);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', path.join(tmp, '%04d.jpg'), '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-shortest', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-c:a', 'aac', '-movflags', '+faststart', out]);
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}
await browser.close();
fs.writeFileSync(path.join(outDir, 'caption.txt'), String(p.caption).slice(0, 2200));
console.log(JSON.stringify({ dir: outDir, cards: pages.length }));
