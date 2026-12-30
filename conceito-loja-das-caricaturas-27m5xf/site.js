const EN=document.documentElement.lang==='en',t=(pt,en)=>EN?en:pt,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const eur=c=>EN?'€'+(c/100).toFixed(2):(c/100).toFixed(2).replace('.',',')+' €',Q=new URLSearchParams(location.search);
const el=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};

// Basket line: product.options.quantity.photos.idea.phrase, for example "tela.1-0.1.2.1.0". Lines are joined by "~".
// It lives in this browser tab. Where the browser allows no storage, it travels in the links instead.
const LINE=/^[a-z0-9-]{3,20}\.(\d{1,2}(-\d{1,2}){0,2})?\.[1-9]\d?\.\d{1,2}\.[01]\.[01]$/;
const read=s=>(s||'').split('~').filter(x=>LINE.test(x)).slice(0,30).map(x=>x.split('.')),write=()=>cart.map(x=>x.join('.')).join('~');
let kept=true,cart=[];
try{sessionStorage.setItem('ldc-t','1');cart=read(sessionStorage.getItem('ldc-cesto'))}catch{kept=false;cart=read(Q.get('c'))}
const save=()=>{const n=cart.reduce((a,x)=>a+ +x[2],0),b=$('#n');b.textContent=n;b.hidden=!n;
 if(kept)sessionStorage.setItem('ldc-cesto',write());else here('c',write())};
// keep this page's own address up to date, so that Back and Reload find the same choice
const here=(k,v)=>{v?Q.set(k,v):Q.delete(k);try{history.replaceState(null,'',location.pathname+(String(Q)?'?'+Q:'')+location.hash)}catch{}};
save();
if(!kept)document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||a.target||/^(#|[a-z]+:)/i.test(a.getAttribute('href')))return;
 const u=new URL(a.href);cart.length?u.searchParams.set('c',write()):u.searchParams.delete('c');a.href=u.href},true);
const say=(m,href,l)=>{const T=$('.toast');T.replaceChildren(el('span',{textContent:m}),...(href?[el('a',{href,textContent:l})]:[]));T.hidden=false;clearTimeout(say.t);say.t=setTimeout(()=>T.hidden=true,7000)};
document.addEventListener('keydown',e=>{const m=$('.menu[open]');if(e.key==='Escape'&&m){m.open=false;m.querySelector('summary').focus()}});
document.addEventListener('click',e=>{const m=$('.menu[open]');if(m&&!m.contains(e.target))m.open=false});
{const c=$('.occ-bar [aria-current]');if(c)c.parentElement.scrollLeft=c.offsetLeft-24}

// home: the price of each format for 1 to 4 people
if($('#pessoas')){const draw=()=>{const n=$('#pessoas input:checked').value;$$('.fmt').forEach(a=>{const p=JSON.parse(a.dataset.p)[n],s=a.querySelector('.pr');a.dataset.h||=a.getAttribute('href');const d=a.querySelector('.dim');if(d)d.textContent=p&&p[2]?', '+p[2]:'';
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
  photos()};
 const people=()=>{const i=P.g.findIndex(g=>g[0]==='n');return i<0?1:parseInt(P.g[i][2][sel()[i]].match(/\d+/)[0])};
 const base=$('#fnote')?.textContent,photos=()=>{const n=$('#fnote');if(!n)return;const p=people();n.textContent=(files.length&&files.length<p?t(`Escolheu ${p} pessoas: junte pelo menos uma fotografia de cada uma. `,`You chose ${p} people: add at least one photo of each. `):'')+base};
 const thumbs=()=>{$('#thumbs').replaceChildren(...files.map((x,i)=>{const b=el('button',{type:'button',textContent:'×',ariaLabel:t('Retirar ','Remove ')+x.f.name,onclick(){URL.revokeObjectURL(x.u);files.splice(i,1);thumbs();$('#fotos').focus()}});return el('li',{},el('img',{src:x.u,alt:x.f.name}),b)}));photos()};
 $('#fotos')?.addEventListener('change',e=>{files.push(...[...e.target.files].filter(x=>x.type.startsWith('image/')).slice(0,12-files.length).map(x=>({f:x,u:URL.createObjectURL(x)})));e.target.value='';thumbs()});
 f.addEventListener('change',e=>{if(e.target.name){here('v',sel().join('-'))}draw()});f.addEventListener('input',e=>{if(e.target.matches('.fld *'))draw()});
 $$('[data-q]').forEach(b=>b.onclick=()=>{qty=Math.min(20,Math.max(1,qty+ +b.dataset.q));draw()});
 $('#pedir')?.addEventListener('click',()=>{$('.ask').scrollIntoView({block:'center'});$('.js-wa').focus({preventScroll:true})});
 $('#add')?.addEventListener('click',()=>{const k=sel().join('-');if(typeof P.v[k]!=='number')return;cart.push([P.k,k,String(qty),String(files.length),$('#ideia').value.trim()?'1':'0',$('#frase')?.value.trim()?'1':'0']);save();
  say(t('Está no cesto.','It is in your basket.'),'../cesto/index.html',t('Ver o cesto','See the basket'))});
 // the language link keeps the choice
 $$('.lang').forEach(a=>a.addEventListener('click',()=>{const u=new URL(a.href);u.searchParams.set('v',sel().join('-'));a.href=u.href},true));
 $$('.thumbs button').forEach(b=>b.onclick=()=>{const m=$('.js-main'),i=b.querySelector('img');m.srcset=i.srcset;m.src=i.src;m.width=b.dataset.w;m.height=b.dataset.h;$$('.thumbs button').forEach(x=>x.toggleAttribute('aria-current',x===b));b.setAttribute('aria-current','true')});
 draw()}

// basket page
if($('#items')){const I=JSON.parse($('#items').textContent),dir=$('.logo img').getAttribute('src').replace('logo.webp','');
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
