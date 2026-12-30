const EN=document.documentElement.lang==='en',t=(pt,en)=>EN?en:pt,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const {bikes:BIKES,groups:GROUPS}=JSON.parse($('#data').textContent),Q=new URLSearchParams(location.search);
// "YZ250F", "yz 250 f" and "YZ-250F" are the same bike: compare letters and digits only
const flat=s=>(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
// a word of the search starts a word of the product, also when the shop writes it in two ("pro circuit") or in one
const finds=(text,w)=>{w=w.length>3?w.replace(/s$/,''):w;return text.split('|').some(x=>{const l=x.split(/[\s\/-]+/).map(flat).filter(Boolean);return l.some((y,i)=>y.startsWith(w)||(w.length>3&&y.length>1&&(y+(l[i+1]||'')).startsWith(w)))})};
const say=m=>{const T=$('.toast');T.textContent=m;T.hidden=false;clearTimeout(say.t);say.t=setTimeout(()=>T.hidden=true,3500)};

// The basket lives in this browser tab. Where the browser allows no storage, it travels in the links instead.
let kept=true,cart=[];
try{sessionStorage.setItem('rc4-test','1');cart=JSON.parse(sessionStorage.getItem('rc4-cart')||'[]')}catch{kept=false;try{cart=JSON.parse(Q.get('c')||'[]')}catch{}}
if(!Array.isArray(cart))cart=[];
const count=()=>{$('#n').textContent=cart.length;$('#n').hidden=!cart.length};
const save=()=>{if(kept)sessionStorage.setItem('rc4-cart',JSON.stringify(cart));count()};count();
if(!kept){document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||a.target||/^(#|[a-z]+:)/i.test(a.getAttribute('href')))return;const u=new URL(a.href);cart.length?u.searchParams.set('c',JSON.stringify(cart)):u.searchParams.delete('c');a.href=u.href},true);
 document.addEventListener('submit',e=>{if(!cart.length)return;const i=e.target.elements.c||e.target.appendChild(Object.assign(document.createElement('input'),{type:'hidden',name:'c'}));i.value=JSON.stringify(cart)},true)}
$$('[data-add]').forEach(b=>b.addEventListener('click',()=>{const s=$('.sizes input:checked');cart.push([b.dataset.add,s?s.value:'']);save();say(t('Está no carrinho.','It is in your basket.'))}));

// bike picker
$$('.pick').forEach(f=>{const b=f.elements.marca,m=f.elements.modelo;b.addEventListener('change',()=>{m.replaceChildren(...BIKES.filter(x=>x.brand===b.value).map(x=>new Option(x.model,x.slug)));f.querySelectorAll('[value=""]').forEach(o=>o.remove())})});

// parts list: by bike, by category, by search
const grid=$('#lista');
if(grid){const cards=[...grid.children],chips=$('.chips'),term=(Q.get('q')||'').trim(),grupo=GROUPS[Q.get('grupo')]?Q.get('grupo'):'';
 const hit=term&&BIKES.find(x=>flat(term).includes(flat(x.model))),bike=hit||BIKES.find(x=>x.slug===Q.get('modelo'))||(term||grupo?null:BIKES[0]);
 // what is left of the search once the bike is taken out of it, however it was spaced
 let rest=term;if(hit)rest=rest.replace(new RegExp(flat(hit.model).split('').join('[^a-z0-9]*'),'i'),' ').replace(new RegExp(hit.brand,'i'),' ');
 rest=rest.split(/\s+/).map(flat).filter(w=>w&&!['de','da','do','para','for','the','a','o'].includes(w));
 const pool=cards.filter(c=>(!grupo||bike||c.dataset.t===grupo)&&(!bike||c.dataset.m.split(' ').includes(bike.slug))&&rest.every(w=>finds(c.dataset.s,w)));
 const h=$('#titulo'),sub=$('#conta'),f=$('.fits .pick'),n=pool.length;
 if(bike){f.elements.marca.value=bike.brand;f.elements.marca.dispatchEvent(new Event('change'));f.elements.modelo.value=bike.slug;h.textContent=t('Peças para a ','Parts for the ')+bike.name;
  sub.textContent=rest.length?t(`«${term}»: ${n} neste esboço.`,`“${term}”: ${n} in this sketch.`):t(`${bike.total} peças da loja indicam este modelo. O esboço mostra ${n}.`,`${bike.total} parts in the shop list this model. This sketch shows ${n}.`)}
 else{const all=()=>new Option(t('Escolher','Choose'),'',true,true);f.elements.marca.prepend(all());f.elements.modelo.replaceChildren(all());f.elements.marca.required=true;
  h.textContent=grupo?GROUPS[grupo][0]:t(`Pesquisa: «${term}»`,`Search: “${term}”`);sub.textContent=grupo?t(`${GROUPS[grupo][1]} produtos na loja. O esboço mostra ${n}.`,`${GROUPS[grupo][1]} products in the shop. This sketch shows ${n}.`):t(`${n} ${n===1?'produto':'produtos'} neste esboço.`,`${n} ${n===1?'product':'products'} in this sketch.`)}
 document.title=h.textContent+' | RC4';
 const groups=[...new Set(pool.map(c=>c.dataset.t))],show=c=>{cards.forEach(x=>x.hidden=!(pool.includes(x)&&(!c||x.dataset.t===c)));chips.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===c))};
 if(groups.length>1)chips.replaceChildren(...['',...groups].map(g=>{const b=document.createElement('button');b.type='button';b.dataset.c=g;b.textContent=g?(GROUPS[g]||[t('Outros','Other')])[0]:t('Tudo','All');b.onclick=()=>show(g);return b}));
 $('.none').hidden=n>0;show('')}

// basket page
if($('#items')){const I=JSON.parse($('#items').textContent),eur=c=>(c/100).toFixed(2).replace('.',',')+' €';
 const draw=()=>{cart=cart.filter(x=>I[x[0]]);save();$('#vazio').hidden=!!cart.length;$('#cheio').hidden=!cart.length;let from=false,sum=0;
  $('#linhas').replaceChildren(...cart.map(([id,size],k)=>{const [name,p,d]=I[id];sum+=p;from||=d;const li=document.createElement('li'),a=document.createElement('a'),im=new Image,pr=document.createElement('strong'),x=document.createElement('button');
   a.href=`../produto-${id}/index.html`;im.src=$('.logo img').getAttribute('src').replace('logo',id);im.alt='';a.append(im,name+(size?` (${size})`:''));pr.textContent=(d?t('desde ','from '):'')+eur(p);x.type='button';x.textContent=t('Retirar','Remove');x.setAttribute('aria-label',x.textContent+': '+name);x.onclick=()=>{cart.splice(k,1);draw()};li.append(a,pr,x);return li}));
  $('#total').textContent=(from?t('desde ','from '):'')+eur(sum)};draw()}
