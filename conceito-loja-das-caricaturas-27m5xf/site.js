const EN=document.documentElement.lang==='en',t=(pt,en)=>EN?en:pt,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const eur=c=>EN?'€'+(c/100).toFixed(2):(c/100).toFixed(2).replace('.',',')+' €',Q=new URLSearchParams(location.search);
const el=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};

// Basket line: product.options.quantity.photos.idea.phrase, for example "tela.1-0.1.2.1.0". Lines are joined by "~".
// It lives in this browser tab. Where the browser allows no storage, it travels in the links instead.
const LINE=/^[a-z0-9-]{3,20}\.(\d{1,2}(-\d{1,2}){0,2})?\.[1-9]\d?\.\d{1,2}\.[01]\.[01]$/;
const read=s=>(s||'').split('~').filter(x=>LINE.test(x)).slice(0,30).map(x=>x.split('.')),write=()=>cart.map(x=>x.join('.')).join('~');
let kept=true,cart=[];
try{sessionStorage.setItem('ldc-t','1');cart=read(sessionStorage.getItem('ldc-cesto'))}catch{kept=false;cart=read(Q.get('c'))}
const save=()=>{const n=cart.reduce((a,x)=>a+ +x[2],0);$$('.n').forEach(b=>{b.classList.toggle('salta',b.textContent!==String(n)&&!!n);b.textContent=n;b.hidden=!n});
 if(kept)sessionStorage.setItem('ldc-cesto',write());else here('c',write())};
// keep this page's own address up to date, so that Back and Reload find the same choice
const here=(k,v)=>{v?Q.set(k,v):Q.delete(k);try{history.replaceState(null,'',location.pathname+(String(Q)?'?'+Q:'')+location.hash)}catch{}};
save();
if(!kept)document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||a.target||/^(#|[a-z]+:)/i.test(a.getAttribute('href')))return;
 const u=new URL(a.href);cart.length?u.searchParams.set('c',write()):u.searchParams.delete('c');a.href=u.href},true);
const say=(m,href,l)=>{const T=$('.toast');T.replaceChildren(el('span',{textContent:m}),...(href?[el('a',{href,textContent:l})]:[]));T.hidden=false;clearTimeout(say.t);say.t=setTimeout(()=>T.hidden=true,7000)};
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches||/Headless/.test(navigator.userAgent),R=document.documentElement,quieto=self.origin==='null';
const ease=x=>1-Math.pow(1-x,3),lerp=(a,b,x)=>a+(b-a)*x;

// ---- menu on computers: one sheet comes down, its content changes into the next, the drawing follows the link ----
{const H=$('header.site'),F=$('.folhas'),B=$$('.tabs button'),P=$$('.pan'),pic=$('.pic'),V=$('.veu');let cur=-1,t0;
 const show=a=>{if(!a||pic.dataset.now===a.dataset.pic)return;pic.dataset.now=a.dataset.pic;$$('.pan a').forEach(x=>x.classList.toggle('now',x===a));const i=el('img',{alt:'',src:a.dataset.pic});i.decode().catch(()=>{}).then(()=>{if(pic.dataset.now===a.dataset.pic)pic.replaceChildren(i)})};
 const open=n=>{clearTimeout(t0);if(n===cur)return;const d=cur<0?0:n>cur?1:-1;P.forEach((p,i)=>{p.style.setProperty('--de',(i===n?d:-d)*70+'px');if(i===n){p.style.transition='none';p.offsetWidth;p.style.transition=''}p.classList.toggle('on',i===n)});B.forEach((b,i)=>b.setAttribute('aria-expanded',i===n));cur=n;
  F.style.height=P[n].offsetHeight+'px';F.classList.add('open');V.classList.add('on');show(P[n].querySelector('[aria-current]')||P[n].querySelector('a'))};
 const close=back=>{clearTimeout(t0);if(cur<0)return;const b=B[cur];cur=-1;F.style.height='0px';F.classList.remove('open');V.classList.remove('on');P.forEach(p=>{p.style.setProperty('--de','0px');p.classList.remove('on')});B.forEach(x=>x.setAttribute('aria-expanded','false'));pic.dataset.now='';if(back)b.focus()};
 const mouse=matchMedia('(hover: hover) and (pointer: fine)').matches;
 B.forEach((b,i)=>{b.addEventListener('click',e=>{if(cur===i&&!(b.dataset.h&&Date.now()-b.dataset.h<450))close();else open(i)});if(mouse)b.addEventListener('pointerenter',()=>{clearTimeout(t0);t0=setTimeout(()=>{if(cur!==i){b.dataset.h=Date.now();open(i)}},cur<0?110:40)})});
 if(mouse)H.addEventListener('pointerleave',()=>{clearTimeout(t0);t0=setTimeout(()=>close(H.contains(document.activeElement)&&F.contains(document.activeElement)),260)}),H.addEventListener('pointerenter',()=>clearTimeout(t0));
 F.addEventListener('pointerover',e=>show(e.target.closest('.pan a')));F.addEventListener('focusin',e=>show(e.target.closest('.pan a')));V.addEventListener('click',()=>close());
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close(true)});document.addEventListener('focusin',e=>{if(cur>=0&&!H.contains(e.target))close()});
 // ---- phones: the round button grows into the drawer; every group opens on a small sheet beside its link ----
 const G=$('.gaveta'),M=$('.mb'),g=$('.g'),S=$$('button.g1');$$('.g>li').forEach((x,i)=>x.style.setProperty('--j',i));
 const sub=b=>{const on=b&&b.getAttribute('aria-expanded')!=='true';S.forEach(x=>x.setAttribute('aria-expanded',on&&x===b));g.classList.toggle('sub',!!on);if(on){const p=b.nextElementSibling,y=b.parentElement.offsetTop;p.style.setProperty('--sy',y+'px')}};
 const dr=on=>{const r=M.getBoundingClientRect();G.style.setProperty('--bx',r.left+r.width/2+'px');G.style.setProperty('--by',r.top+r.height/2+'px');M.setAttribute('aria-expanded',on);G.classList.toggle('on',on);R.style.overflow=on?'hidden':'';for(const x of [$('main'),$('footer')])x.inert=on;if(!on)sub()};
 M.addEventListener('click',()=>dr(M.getAttribute('aria-expanded')!=='true'));S.forEach(b=>b.addEventListener('click',()=>sub(b)));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&M.getAttribute('aria-expanded')==='true'){dr(false);M.focus()}});matchMedia('(min-width:861px)').addEventListener('change',e=>e.matches&&dr(false))}

// ---- page changes: the drawing that was clicked travels to its place on the next page ----
document.addEventListener('click',e=>{const a=e.target.closest('a[href*="index.html"]');if(!a||calm||a.target||e.defaultPrevented)return;const i=[...a.querySelectorAll('img')].find(x=>x.offsetWidth)||(a.closest('.folhas')&&$('.pic img'));$$('.viaja').forEach(x=>x.style.viewTransitionName='none');if(i&&/ocasiao-|produto-/.test(a.pathname))i.style.viewTransitionName='folha'});
if(!calm&&(quieto||!('onpagereveal' in window))){R.classList.add('troca');document.addEventListener('click',e=>{const a=e.target.closest('a[href*="index.html"]');if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||a.target||a.pathname===location.pathname)return;e.preventDefault();document.body.classList.add('vai-se');setTimeout(()=>location.href=a.href,190)});addEventListener('pageshow',()=>document.body.classList.remove('vai-se'))}

// ---- the drawing is painted in front of you ----
// Rows the brush follows over each figure: [height, from, to], in fractions of the drawing. The scene around it stays in ink, to be painted by hand.
const LINHAS={1:[[.04,.42,.74],[.09,.36,.8],[.14,.36,.84],[.19,.36,.8],[.24,.34,.76],[.29,.36,.76],[.34,.2,.84],[.39,.16,.88],[.44,.15,.88],[.49,.14,.86],[.54,.16,.84],[.59,.3,.66],[.64,.28,.66],[.69,.28,.66],[.74,.27,.68],[.79,.25,.68],[.84,.26,.76],[.89,.5,.78],[.94,.56,.74]],
 2:[[.08,.42,.7],[.13,.32,.78],[.18,.3,.82],[.23,.28,.88],[.28,.26,.9],[.33,.24,.9],[.38,.24,.9],[.43,.12,.88],[.48,.12,.9],[.53,.16,.84],[.58,.24,.84],[.63,.24,.84],[.68,.18,.86],[.73,.18,.86],[.78,.2,.86],[.83,.15,.86],[.88,.13,.86],[.93,.15,.84],[.97,.25,.76]],
 3:[[.17,.24,.36],[.22,.22,.38],[.27,.23,.66],[.32,.24,.68],[.37,.26,.68],[.42,.27,.68],[.47,.25,.72],[.52,.24,.76],[.57,.25,.8],[.62,.32,.8],[.67,.32,.82],[.72,.32,.8],[.77,.32,.82],[.82,.32,.86],[.87,.28,.82],[.92,.25,.46]],
 4:[[.43,.28,.52],[.48,.26,.86],[.53,.26,.86],[.58,.26,.86],[.63,.12,.86],[.68,.04,.88],[.73,.0,.88],[.78,.0,.88],[.83,.28,.88],[.88,.3,.86],[.93,.3,.86],[.97,.32,.8]],
 par:[[.08,.35,.7],[.15,.22,.8],[.22,.2,.8],[.29,.18,.8],[.36,.18,.8],[.43,.2,.82],[.5,.2,.9],[.57,.25,.9],[.64,.25,.9],[.71,.2,.9],[.78,.2,.94],[.85,.2,.98],[.92,.5,.98]]};
function pinta(box,auto){const cv=box.querySelector('canvas'),x=cv.getContext('2d'),br=box.querySelector('.pincel');let pat,W,H,run=0,W0,painted=false;
 const cor=()=>box.querySelector('.cor img')||box.querySelector('.cor');
 const seed=[...Array(15)].map((_,i)=>({o:(i-7)/7+(Math.random()-.5)*.07,w:.5+Math.random()*.9}));
 const fit=()=>{const d=Math.min(devicePixelRatio||1,2);W0=box.clientWidth;W=cv.width=Math.round(box.clientWidth*d);H=cv.height=Math.round(box.clientHeight*d)};
 const mk=()=>{const i=cor();if(!i.naturalWidth)return false;pat=x.createPattern(i,'no-repeat');pat.setTransform(new DOMMatrix().scale(W/i.naturalWidth,H/i.naturalHeight));x.strokeStyle=pat;x.lineCap='round';x.lineJoin='round';return true};
 // one short piece of a brush stroke: fifteen bristles side by side, the outer ones thinner and drier
 const dab=(a,b,c,d,w)=>{if(!pat)return;const l=Math.hypot(c-a,d-b)||1,nx=-(d-b)/l,ny=(c-a)/l;for(const s of seed){const e=Math.abs(s.o);if(e>.72&&Math.random()<e-.55)continue;const o=s.o*w*.5;x.lineWidth=Math.max(1.5,w/15*2.1*s.w*(1.15-e*.55));x.beginPath();x.moveTo(a+nx*o,b+ny*o);x.lineTo(c+nx*o,d+ny*o);x.stroke()}};
 const tip=(a,b,rot=0)=>{if(br)br.style.transform=`translate(${a/W*box.clientWidth}px,${b/H*box.clientHeight}px) rotate(${rot}deg)`};
 const go=async n=>{const me=++run;fit();x.clearRect(0,0,W,H);painted=false;const i=cor();try{await i.decode()}catch{}if(me!==run||!mk())return;if(calm){box.classList.add('toda');return}
  const pts=[];LINHAS[n].forEach(([y,a,b],k)=>{const s=k%2?[b,a]:[a,b];pts.push([s[0]*W,(y-.012)*H],[s[1]*W,(y+.018)*H])});const len=[0];for(let k=1;k<pts.length;k++)len.push(len[k-1]+Math.hypot(pts[k][0]-pts[k-1][0],pts[k][1]-pts[k-1][1]));
  const total=len.at(-1),ms=2500,w=Math.min(W*.135,H*.082),t0=performance.now();let p=pts[0],k=1;if(br)br.classList.add('on');
  await new Promise(done=>{const step=now=>{if(me!==run)return done();const f=Math.min(1,(now-t0)/ms),to=total*(f<.5?2*f*f*.6+f*.4:1-Math.pow(1-f,1.6)*1.515*(1-f*.0)*.66);let q;const target=Math.max(0,Math.min(total,f>=1?total:to));
    while(k<pts.length-1&&len[k]<target){dab(p[0],p[1],pts[k][0],pts[k][1],w);p=pts[k];k++}const u=Math.min(1,Math.max(0,(target-len[k-1])/(len[k]-len[k-1])));q=[lerp(pts[k-1][0],pts[k][0],u),lerp(pts[k-1][1],pts[k][1],u)];dab(p[0],p[1],q[0],q[1],w);p=q;tip(q[0],q[1],Math.sin(now/90)*7);f<1?requestAnimationFrame(step):done()};requestAnimationFrame(step)});
  if(me===run&&br&&!box.matches(':hover'))br.classList.remove('on');painted=true};
 let last=null;const at=e=>{const r=box.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]};
 box.addEventListener('pointerdown',e=>{last=at(e);dab(last[0]-1,last[1],last[0]+1,last[1],W*.13);br?.classList.add('on');tip(...last)});
 box.addEventListener('pointermove',e=>{const p=at(e),w=W*(e.pointerType==='mouse'?.12:.15);if(last)dab(last[0],last[1],p[0],p[1],w);last=p;br?.classList.add('on');tip(p[0],p[1],-6)});
 for(const n of ['pointerleave','pointerup','pointercancel'])box.addEventListener(n,e=>{if(n!=='pointerup'||e.pointerType!=='mouse'){last=null;br?.classList.remove('on')}});
 addEventListener('resize',()=>{if(Math.abs(box.clientWidth-W0)>2&&!calm){run++;fit();if(mk())x.drawImage(cor(),0,0,W,H)}});
 return {go}}
const tela=$('.abre .tela-d');
if(tela){const P=pinta(tela);if(calm)tela.classList.add('toda');P.go(1);const small=matchMedia('(max-width:760px)').matches;
 $$('.tintas button').forEach(b=>b.addEventListener('click',async()=>{$$('.tintas button').forEach(x=>x.setAttribute('aria-pressed',x===b));const n=b.dataset.n,sz=u=>small?u.replace('.webp','-s.webp'):u;
  const load=async(c,u)=>{const pic=tela.querySelector('.'+c),i=pic.querySelector('img')||pic;pic.querySelector('source')?.remove();i.src=sz(u);if(c==='cor')i.alt=b.dataset.alt;try{await i.decode()}catch{}};tela.animate&&!calm&&tela.animate([{opacity:1,translate:'0 0'},{opacity:0,translate:'40px 0'}],{duration:160,fill:'forwards'});await Promise.all([load('tinta',b.dataset.t),load('cor',b.dataset.c)]);if(b.getAttribute('aria-pressed')!=='true')return;
  tela.style.setProperty('--ar',b.dataset.w/b.dataset.h);tela.getAnimations().forEach(a=>a.cancel());if(!calm)tela.animate([{opacity:0,translate:'-50px 0',rotate:'-2deg'},{opacity:1,translate:'0 0',rotate:'0deg'}],{duration:380,easing:'cubic-bezier(.2,.8,.2,1)'});P.go(+n)}))}

// ---- the same drawing on everything: its four corners travel from one product to the next ----
// Corners in fractions of the product photo: top left, top right, bottom right, bottom left.
const LUGAR={digital:[[.2,.03],[.8,.03],[.8,.878],[.2,.878]],papel:[[.2,.115],[.733,.065],[.813,.82],[.28,.87]],tela:[[.235,.062],[.772,.062],[.772,.822],[.235,.822]],trofeu:[[.313,.165],[.717,.165],[.717,.737],[.313,.737]],'moldura-3d':[[.315,.15],[.845,.108],[.86,.765],[.3,.853]],caneca:[[.335,.35],[.672,.35],[.672,.826],[.335,.826]],'t-shirt':[[.367,.318],[.623,.318],[.623,.68],[.367,.68]]};
if($('.cena')){const C=$('.cena'),O=$('.obra'),W=600,H=848;let cur='papel',now,run=0;
 const corners=k=>{const et=$('.etiq').offsetHeight;C.style.setProperty('--et',et+'px');const w=C.clientWidth,h=C.clientHeight-et,i=C.querySelector(`.fundo[data-k="${k}"]`),nw=i?+i.getAttribute('width'):1,nh=i?+i.getAttribute('height'):1,s=i?Math.max(w/nw,h/nh):Math.min(w,h),ox=(w-nw*s)/2,oy=i?(h-nh*s)/2:Math.max(0,(h-s*.94)/2);return LUGAR[k].map(([x,y])=>[ox+x*nw*s,oy+y*nh*s])};
 const put=q=>{now=q;const [a,b,c,d]=q,dx1=b[0]-c[0],dx2=d[0]-c[0],sx=a[0]-b[0]+c[0]-d[0],dy1=b[1]-c[1],dy2=d[1]-c[1],sy=a[1]-b[1]+c[1]-d[1],D=dx1*dy2-dx2*dy1,g=(sx*dy2-dx2*sy)/D,h=(dx1*sy-sx*dy1)/D;
  O.style.transform=`matrix3d(${[(b[0]-a[0]+g*b[0])/W,(b[1]-a[1]+g*b[1])/W,0,g/W,(d[0]-a[0]+h*d[0])/H,(d[1]-a[1]+h*d[1])/H,0,h/H,0,0,1,0,a[0],a[1],0,1].map(v=>+v.toFixed(7)).join()})`};
 // a phone fetches each product photo only when it is asked for
 const pede=k=>$$('.fundo[data-src]').forEach(f=>{if(k===true||f.dataset.k===k){f.src=f.dataset.src;f.removeAttribute('data-src')}});
 if(innerWidth>860)new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){o.disconnect();pede(true)}},{rootMargin:'600px'}).observe(C);
 const to=(k,quick)=>{const me=++run,from=now,goal=corners(k);cur=k;pede(k);C.dataset.k=k;$$('.fundo').forEach(f=>{f.style.opacity=f.dataset.k===k?1:0;f.style.scale=f.dataset.k===k?1:1.06});if(quick||calm||!from)return put(goal);const t0=performance.now(),cx=goal.reduce((s,p)=>s+p[0],0)/4,cy=goal.reduce((s,p)=>s+p[1],0)/4;
  const step=t=>{if(me!==run)return;const f=Math.min(1,(t-t0)/680),e=f<.5?4*f*f*f:1-Math.pow(-2*f+2,3)/2,lift=1+Math.sin(Math.PI*f)*.13,turn=Math.sin(Math.PI*f)*.07;put(goal.map((p,i)=>{const x=(lerp(from[i][0],p[0],e)-cx)*lift,y=(lerp(from[i][1],p[1],e)-cy)*lift;return[cx+x*Math.cos(turn)-y*Math.sin(turn),cy+x*Math.sin(turn)+y*Math.cos(turn)]}));if(f<1)requestAnimationFrame(step)};requestAnimationFrame(step)};
 O.classList.add('viva');to('papel',true);new ResizeObserver(()=>to(cur,true)).observe(C);
 const F=$$('button.fmt'),price=()=>{const n=$('#pessoas input:checked').value;F.forEach(b=>{const p=JSON.parse(b.dataset.p)[n];b.querySelector('.pr').replaceChildren(...(p?[el('small',{textContent:t('desde ','from ')}),eur(p[0])]:[t('sob consulta','on request')]))});label()};
 const label=()=>{const b=F.find(x=>x.getAttribute('aria-pressed')==='true'),n=$('#pessoas input:checked').value,p=JSON.parse(b.dataset.p)[n];$('.etiq .q').textContent=b.querySelector('.nm').textContent+(p?', '+t('desde ','from ')+eur(p[0]):', '+t('sob consulta','on request'));$('.etiq .s').textContent=b.dataset.s+(p&&p[2]?', '+p[2]:p&&p[3]?` (${p[3]})`:'');
  const u=b.dataset.h.startsWith('formato-')?b.dataset.h+'?n='+n:p?p[1]:b.dataset.h;$('.etiq .vai').href='./'+u};
 F.forEach(b=>b.addEventListener('click',()=>{F.forEach(x=>x.setAttribute('aria-pressed',x===b));to(b.dataset.k);label()}));
 const w=$(`#pessoas [value="${+Q.get('n')||1}"]`);if(w)w.checked=true;$('#pessoas').addEventListener('change',()=>{here('n',$('#pessoas input:checked').value);price()});price();
 // the first time it is seen, the drawing goes from the paper to the canvas by itself
 if(!calm)new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){o.disconnect();setTimeout(()=>{if(cur==='papel')F.find(b=>b.dataset.k==='tela').click()},700)}},{threshold:.55}).observe(C)}

// ---- gallery: the sheets lie on one table; choosing an occasion moves them; with a mouse they can be pushed around ----
if($('.mesa-g')){const U=$('.mesa-g'),L=$$('.mesa-g li'),rnd=i=>{const x=Math.sin(i*127.1+3)*43758.5;return x-Math.floor(x)};let who='';$('.filtros').hidden=false;U.classList.add('solta');
 const lay=()=>{const W=U.clientWidth,n=W<700?2:W<1150?3:4,g=W<700?14:Math.min(70,W*.035),pad=W<700?18:W*.045,cw=(W-2*pad-g*(n-1))/n,up=$('.gcab').offsetHeight+$('.filtros').offsetHeight,y=Array.from({length:n},(_,c)=>n===4&&c>1?-up+(c-2)*90-20:(c%2)*(W<700?34:60));let k=0;
  L.forEach((li,i)=>{const on=!who||li.dataset.o.split(' ').includes(who);li.classList.toggle('fora',!on);li.inert=!on;li.style.setProperty('--k',on?k:0);if(!on){li.style.transform=`translate(${W*.5-cw/2}px,${Math.max(200,scrollY+innerHeight*.4)}px) rotate(${(rnd(i)-.5)*80}deg)`;return}
   const a=+li.dataset.a,c=y.indexOf(Math.min(...y)),grow=W<700?1:.86+rnd(i+who.length)*.34,w=cw*grow,x=pad+c*(cw+g)+(cw-w)/2+(rnd(i+7)-.5)*g*.7,rot=(rnd(i+who.length*3)-.5)*(W<700?6:11);
   li.style.width=w+'px';li.style.zIndex=1+Math.floor(rnd(i+2)*20);li.style.transform=`translate(${x}px,${y[c]}px) rotate(${rot}deg)`;li.style.setProperty('--dx',(W/2-x-w/2)*.75+'px');li.style.setProperty('--dr',(rnd(i+5)-.5)*60+'deg');li._x=x;li._y=y[c];li._r=rot;y[c]+=w/a+g*.8;k++});
  U.style.height=Math.max(...y)+20+'px';return k};
 lay();addEventListener('resize',lay);
 $$('.filtros button').forEach(b=>b.addEventListener('click',()=>{$$('.filtros button').forEach(x=>x.setAttribute('aria-pressed',x===b));who=b.dataset.o;const n=lay();$('#quantos').textContent=t(n+' desenhos',n+' drawings');const top=$('.filtros').getBoundingClientRect().top;if(top<70)scrollTo({top:scrollY+top-100,behavior:calm?'auto':'smooth'})}));
 let d=null,z=40;U.addEventListener('pointerdown',e=>{const li=e.target.closest('li');if(!li||e.pointerType!=='mouse'||e.button)return;d={li,x:e.clientX,y:e.clientY,go:false}});
 addEventListener('pointermove',e=>{if(!d)return;const a=e.clientX-d.x,b=e.clientY-d.y;if(!d.go&&Math.hypot(a,b)<6)return;d.go=true;d.li.classList.add('pega');d.li.style.transform=`translate(${d.li._x+a}px,${d.li._y+b}px) rotate(${d.li._r*.4}deg)`;d.a=a;d.b=b});
 addEventListener('pointerup',()=>{if(!d)return;if(d.go){const li=d.li;li._x+=d.a;li._y+=d.b;li.style.zIndex=Math.min(58,++z);li.classList.remove('pega');li.dataset.p=1;setTimeout(()=>delete li.dataset.p,60)}d=null});
 U.addEventListener('click',e=>{const li=e.target.closest('li');if(li&&li.dataset.p){e.preventDefault();e.stopPropagation()}},true)}

// ---- how it works: the picture follows the step being read ----
if($('.filme')&&!calm){const S=$('.palma'),I=$$('.filme li'),P=pinta($('.palma .tela-d'));let now=0;S.dataset.p=1;$('.palma .tela-d').style.pointerEvents='none';
 const set=n=>{if(n===now)return;const was=now;now=n;S.dataset.p=n;if(n===3&&was<3)P.go('par');I.forEach((l,i)=>l.classList.toggle('agora',i===n-1))};
 const see=()=>{const m=innerWidth<861?innerHeight*.86:innerHeight*.62;let n=1;I.forEach((l,i)=>{if(l.getBoundingClientRect().top<m)n=i+1});set(n)};addEventListener('scroll',see,{passive:true});see()}

// format pages: the price of each style for 1 to 4 people
if($('#pessoas')&&!$('.cena')){const draw=()=>{const n=$('#pessoas input:checked').value;$$('.fmt').forEach(a=>{const p=JSON.parse(a.dataset.p)[n],s=a.querySelector('.pr');a.dataset.h||=a.getAttribute('href');const d=a.querySelector('.dim');if(d)d.textContent=p&&p[2]?', '+p[2]:'';
  s.replaceChildren(...(p?[el('small',{textContent:t('desde ','from ')}),eur(p[0]),...(p[3]?[el('small',{textContent:` (${p[3]})`})]:[])]:[t('sob consulta','on request')]));
  a.href=a.dataset.h.startsWith('formato-')?a.dataset.h+'?n='+n:p?p[1]:a.dataset.h.split('?')[0]});};
 const w=$(`#pessoas [value="${+Q.get('n')||1}"]`);if(w)w.checked=true;$('#pessoas').addEventListener('change',()=>{here('n',$('#pessoas input:checked').value);draw()});draw()}

// product page
if($('#p')){const P=JSON.parse($('#p').textContent),f=$('#f'),live=P.k==='ao-vivo';let qty=1,files=[];
 const want=(Q.get('v')||'').split('-');if(Q.get('v')in P.v)want.forEach((x,i)=>{const r=f.querySelector(`[name=g${i}][value="${x}"]`);if(r)r.checked=true});
 const sel=()=>P.g.map((g,i)=>f.querySelector(`[name=g${i}]:checked`).value),names=s=>P.g.map((g,i)=>g[1]+': '+g[2][s[i]]).join(', ');
 const word=v=>v==='r'?t('sob consulta','on request'):t('indisponível','unavailable');
 const draw=()=>{const s=sel(),v=P.v[s.join('-')],num=typeof v==='number';
  P.g.forEach((g,i)=>f.querySelectorAll(`[name=g${i}]`).forEach(r=>{const k=[...s];k[i]=r.value;const x=P.v[k.join('-')],tag=r.nextElementSibling.querySelector('i');r.closest('label').classList.toggle('off',x==='x');if(tag)tag.textContent=typeof x==='number'?eur(x):word(x)}));
  if(!live){$('#preco').textContent=num?eur(v*qty):v==='r'?t('Preço sob consulta','Price on request'):t('Não disponível nesta combinação','Not available in this combination');$('#preco').dataset.c=num?v*qty:v;
   $('#det').textContent=num&&qty>1?`${qty} x ${eur(v)}`:'';$('#add').hidden=$('.many').hidden=!num;$('.ask').hidden=$('#pedir').hidden=v!=='r';$('#qtd').textContent=qty}
  const val=q=>$(q)?.value.trim(),more=[[t('Data','Date'),val('#data')],[t('Local','Place'),val('#local')],[t('Convidados','Guests'),val('#conv')],[t('Frase para a base','Phrase for the base'),val('#frase')],[t('Ideia','Idea'),val('#ideia')]].filter(x=>x[1]).map(x=>x.join(': ')).join('\n');
  const m=encodeURIComponent(t('Bom dia, gostaria de um orçamento para: ','Hello, I would like a quote for: ')+P.n+(P.g.length?`\n${names(s)}`:'')+(more?'\n'+more:''));
  $('.js-wa').href='https://wa.me/351937462847?text='+m;$('.js-mail').href=`mailto:geral@lojadascaricaturas.pt?subject=${encodeURIComponent(P.n)}&body=${m}`;
  const c=$('#telar'),z=P.g.findIndex(g=>g[0]==='s');if(c){const [w,h]=P.g[z][2][s[z]].match(/\d+/g).map(Number),x=150-w/2,y=Math.min(58-h/2,106-h);for(const [n,o] of [[c,1],[$('#telai'),0]])for(const [a,b] of Object.entries({x:x-o,y:y-o,width:w+2*o,height:h+2*o}))n.setAttribute(a,b);
   $('#telat').textContent=t(`Tela de ${w} x ${h} cm, por cima de um sofá com cerca de 2 m. Proporção aproximada.`,`A ${w} x ${h} cm canvas above a sofa of about 2 m. Approximate proportion.`)}
  $$('.precario [data-v]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===s.join('-')));photos()};
 const people=()=>{const i=P.g.findIndex(g=>g[0]==='n');return i<0?1:parseInt(P.g[i][2][sel()[i]].match(/\d+/)[0])};
 const base=$('#fnote')?.textContent,photos=()=>{const n=$('#fnote');if(!n)return;const p=people();n.textContent=(files.length&&files.length<p?t(`Escolheu ${p} pessoas: junte pelo menos uma fotografia de cada uma. `,`You chose ${p} people: add at least one photo of each. `):'')+base};
 const thumbs=()=>{$('#thumbs').replaceChildren(...files.map((x,i)=>{const b=el('button',{type:'button',textContent:'×',ariaLabel:t('Retirar ','Remove ')+x.f.name,onclick(){URL.revokeObjectURL(x.u);files.splice(i,1);thumbs();$('#fotos').focus()}});return el('li',{},el('img',{src:x.u,alt:x.f.name}),b)}));photos()};
 $('#fotos')?.addEventListener('change',e=>{files.push(...[...e.target.files].filter(x=>x.type.startsWith('image/')).slice(0,12-files.length).map(x=>({f:x,u:URL.createObjectURL(x)})));e.target.value='';thumbs()});
 f.addEventListener('change',e=>{if(e.target.name){here('v',sel().join('-'))}draw()});f.addEventListener('input',e=>{if(e.target.matches('.fld *'))draw()});
 $$('.precario [data-v]').forEach(b=>b.addEventListener('click',()=>{b.dataset.v.split('-').forEach((x,i)=>{const r=f.querySelector(`[name=g${i}][value="${x}"]`);if(r)r.checked=true});here('v',b.dataset.v);draw();$('.buy').scrollIntoView({block:'center',behavior:calm?'auto':'smooth'});say(P.n+': '+b.textContent,'#f',t('Ver a escolha','See the choice'))}));
 $$('[data-q]').forEach(b=>b.onclick=()=>{qty=Math.min(20,Math.max(1,qty+ +b.dataset.q));draw()});
 $('#pedir')?.addEventListener('click',()=>{$('.ask').scrollIntoView({block:'center'});$('.js-wa').focus({preventScroll:true})});
 $('#add')?.addEventListener('click',()=>{const k=sel().join('-');if(typeof P.v[k]!=='number')return;cart.push([P.k,k,String(qty),String(files.length),$('#ideia').value.trim()?'1':'0',$('#frase')?.value.trim()?'1':'0']);save();
  say(t('Está no cesto.','It is in your basket.'),'../cesto/index.html',t('Ver o cesto','See the basket'))});
 // the language link keeps the choice
 $$('.lang').forEach(a=>a.addEventListener('click',()=>{const u=new URL(a.href);u.searchParams.set('v',sel().join('-'));a.href=u.href},true));
 $$('.thumbs button').forEach(b=>b.onclick=()=>{const m=$('.js-main'),i=b.querySelector('img');m.srcset=i.srcset;m.src=i.src;m.width=b.dataset.w;m.height=b.dataset.h;m.parentElement.classList.remove('nova');m.offsetWidth;m.parentElement.classList.add('nova');$$('.thumbs button').forEach(x=>x.toggleAttribute('aria-current',x===b));b.setAttribute('aria-current','true')});
 draw()}

// basket page
if($('#items')){const I=JSON.parse($('#items').textContent),dir=$('.logo img').getAttribute('src').replace('logo-s.webp','');
 const draw=focus=>{cart=cart.filter(x=>I[x[0]]&&typeof I[x[0]].v[x[1]]==='number');save();$('#vazio').hidden=!!cart.length;$('#cheio').hidden=!cart.length;let sum=0,post=false;
  $('#linhas').replaceChildren(...cart.map((x,k)=>{const p=I[x[0]],ix=x[1].split('-'),v=p.v[x[1]],q=+x[2];sum+=v*q;
   const digital=p.g.some((g,i)=>g[1][ix[i]]==='Digital');post||=!digital;
   const o=p.g.map((g,i)=>g[0]==='n'?t(g[1][ix[i]]==='1'?'1 pessoa':g[1][ix[i]]+' pessoas',g[1][ix[i]]==='1'?'1 person':g[1][ix[i]]+' people'):g[1][ix[i]]).join(', ');
   const extra=[+x[3]?t(`${x[3]} ${x[3]==='1'?'fotografia':'fotografias'}`,`${x[3]} ${x[3]==='1'?'photo':'photos'}`):t('fotografias por enviar','photos still to send'),...(x[4]==='1'?[t('ideia escrita','idea written')]:[]),...(x[5]==='1'?[t('frase para a base','phrase for the base')]:[])].join(', ');
   const step=d=>el('button',{type:'button',textContent:d>0?'+':'−',ariaLabel:(d>0?t('Mais um','One more'):t('Menos um','One less'))+': '+p.n,disabled:d<0?q<2:q>19,onclick(){x[2]=String(q+d);draw([k,d>0?1:0])}});
   return el('li',{},el('a',{className:'pic',href:`../produto-${x[0]}/index.html?v=${x[1]}`,tabIndex:-1,ariaHidden:'true'},el('img',{src:dir+p.i+'-s.webp',alt:''})),
    el('div',{},el('a',{href:`../produto-${x[0]}/index.html?v=${x[1]}`,textContent:p.n}),el('p',{textContent:o}),el('p',{textContent:extra})),
    el('div',{className:'qty'},step(-1),el('output',{textContent:q}),step(1)),el('strong',{textContent:eur(v*q)}),
    el('button',{type:'button',className:'out',textContent:t('Retirar','Remove'),ariaLabel:t('Retirar: ','Remove: ')+p.n,onclick(){cart.splice(k,1);draw();say(t('Retirado do cesto.','Removed from the basket.'));($('#linhas .out')||$('#vazio .btn')).focus()}}))}));
  $('#total').textContent=eur(sum);$('#total').dataset.c=sum;
  $('#portes').textContent=!cart.length?'':!post?t('Só tem desenhos digitais: chegam por email, sem portes.','Digital drawings only: they arrive by email, with no delivery cost.'):sum>6000?t('Portes grátis nesta encomenda.','Free delivery on this order.'):t(`Portes grátis em encomendas superiores a 60 €. Os portes não estão incluídos neste total.`,'Free delivery on orders over €60. Delivery is not included in this total.');
  if(focus){const b=$$('#linhas li')[focus[0]].querySelectorAll('.qty button')[focus[1]];(b.disabled?$$('#linhas li')[focus[0]].querySelectorAll('.qty button')[1]:b).focus()}};draw()}
