(function(){
// Everything can be read and reached without this file. It adds the menus, the map and list filters, the sums and the big wheel.
var D=document,R=D.documentElement,$=function(s,r){return (r||D).querySelector(s)},A=function(s,r){return [].slice.call((r||D).querySelectorAll(s))},en=R.lang==='en',t=function(p,e){return en?e:p};
var calm=matchMedia('(prefers-reduced-motion: reduce)').matches||/Headless/.test(navigator.userAgent),mouse=matchMedia('(hover: hover) and (pointer: fine)').matches,veil=$('.veil');
/* ---- desktop menu: the header grows, panels change into each other, the picture follows the link ---- */
var shell=$('.shell'),tabs=A('.tabs button'),pans=A('.pan'),pic=$('.pic'),ink=$('.ink'),cur=-1,timer;
function show(a){if(!a||a.dataset.pic===pic.dataset.now)return;pic.dataset.now=a.dataset.pic;A('.pan a').forEach(function(x){x.classList.toggle('now',x===a)});
  var i=new Image();i.alt='';i.className=a.dataset.kind==='a'?'draw':'';i.src=a.dataset.pic;var put=function(){if(pic.dataset.now!==a.dataset.pic)return;pic.appendChild(i);while(pic.children.length>2)pic.removeChild(pic.firstChild)};i.decode?i.decode().then(put,put):put()}
function open(n){clearTimeout(timer);if(n===cur)return;var dir=cur<0?0:n>cur?1:-1;
  pans.forEach(function(p,i){p.style.setProperty('--from',(i===n?dir:-dir)*60+'px');if(i===n){p.style.transition='none';p.offsetWidth;p.style.transition=''}p.classList.toggle('on',i===n)});
  tabs.forEach(function(b,i){b.setAttribute('aria-expanded',i===n)});cur=n;var b=tabs[n];ink.style.setProperty('--ix',b.offsetLeft+'px');ink.style.setProperty('--iw',b.offsetWidth+'px');
  shell.style.setProperty('--ph',Math.max(300,$('ul',pans[n]).offsetHeight+34)+'px');shell.classList.add('open');veil.classList.add('on');show($('a[aria-current]',pans[n])||$('a',pans[n]))}
function shut(back){clearTimeout(timer);if(cur<0)return;var b=tabs[cur];cur=-1;shell.classList.remove('open');veil.classList.remove('on');tabs.forEach(function(x){x.setAttribute('aria-expanded',false)});if(back)b.focus()}
tabs.forEach(function(b,i){b.addEventListener('click',function(e){if(cur===i&&!(mouse&&e.detail&&Date.now()-b._t<500))shut();else open(i)});
  if(mouse)b.addEventListener('pointerenter',function(){clearTimeout(timer);timer=setTimeout(function(){if(cur!==i){b._t=Date.now();open(i)}},cur<0?110:50)})});
if(mouse){shell.addEventListener('pointerleave',function(){clearTimeout(timer);timer=setTimeout(shut,260)});shell.addEventListener('pointerenter',function(e){if(cur>=0)clearTimeout(timer)})}
pans.forEach(function(p){p.addEventListener('pointerover',function(e){show(e.target.closest('a'))});p.addEventListener('focusin',function(e){show(e.target.closest('a'))})});
shell.addEventListener('focusout',function(e){if(e.relatedTarget&&!shell.contains(e.relatedTarget))shut()});
/* ---- phone menu: the bottom bar opens upwards ---- */
var bar=$('.actbar'),mb=$('.mb'),sheet=$('.sheet');
function phone(on,back){bar.style.setProperty('--sh',sheet.scrollHeight+'px');bar.classList.toggle('open',on);mb.setAttribute('aria-expanded',on);veil.classList.toggle('on',on);if(back)mb.focus()}
mb.addEventListener('click',function(){phone(!bar.classList.contains('open'))});
bar.addEventListener('focusout',function(e){if(e.relatedTarget&&!bar.contains(e.relatedTarget)&&bar.classList.contains('open'))phone(false)});
veil.addEventListener('click',function(){shut();phone(false)});
D.addEventListener('keydown',function(e){if(e.key==='Escape'){if(cur>=0)shut(true);if(bar.classList.contains('open'))phone(false,true);A('.pin.tap').forEach(function(p){p.classList.remove('tap')})}});
/* ---- who can ride: the park's own limits, never rounded ---- */
function fits(l,h,a){if(l.h&&h<l.h)return['no',t('Falta altura','Not tall enough')];if(l.H&&h>l.H)return['no',t('Já é alto demais','Too tall')];
  if(l.a&&a<l.a)return['no',l.adv?t('Não aconselhável nesta idade','Not advisable at this age'):t('Ainda não tem idade','Not old enough')];if(l.A&&a>l.A)return['no',t('Passou a idade','Over the age limit')];
  if(l.ns)return['open',t('Sem limites indicados','No limits given')];if(l.ad&&(a<l.ad[0]||h<l.ad[1]))return['adult',t('Dentro dos limites, com um adulto','Within the limits, with an adult')];return['yes',t('Dentro dos limites','Within the limits')]}
var area='';
function paint(form,move){var h=+form.h.value,a=+form.i.value,n={yes:0,adult:0,open:0,no:0},list=A('.list .ride');
  [form.h,form.i].forEach(function(x){x.style.setProperty('--v',(x.value-x.min)/(x.max-x.min)*100+'%')});
  var o=A('output',form),ht=(h/100).toFixed(2);o[0].textContent=(en?ht:ht.replace('.',','))+' m';o[1].textContent=a===1?t('1 ano','1 year'):a===18?t('18 ou mais','18 or over'):a+t(' anos',' years');
  A('.map .pin').concat(list).forEach(function(el){var f=fits(JSON.parse(el.dataset.l),h,a);el.classList.remove('yes','adult','open','no');el.classList.add(f[0]);n[f[0]]++;var s=$('.st',el);if(s)s.textContent=f[1]});
  var all=n.yes+n.adult,txt=all+t(all===1?' atração dentro dos limites':' atrações dentro dos limites',all===1?' attraction within the limits':' attractions within the limits')+(n.adult?', '+n.adult+t(' com um adulto',' with an adult'):'')+t('. Mais '+n.open+' piscinas sem limites indicados.','. Plus '+n.open+' pools with no limits given.');
  var res=$('.res',form);res.textContent=txt+' ';if(form.dataset.plan==='home'){var l=D.createElement('a');l.href='divertimentos/index.html#q='+h+'-'+a;l.textContent=t('Ver quais','See which');res.appendChild(l)}
  if(list.length){var go=function(){var ul=list[0].parentElement,w={yes:0,adult:1,open:2,no:3};list.slice().sort(function(x,y){var c=function(z){return w[z.classList.contains('yes')?'yes':z.classList.contains('adult')?'adult':z.classList.contains('open')?'open':'no']};return c(x)-c(y)||x._o-y._o}).forEach(function(x){x.hidden=!!area&&x.dataset.a!==area;ul.appendChild(x)})};
    if(!move)return;if(move===1&&!calm&&D.startViewTransition&&!D.hidden)D.startViewTransition(go).ready.catch(function(){});else go()}}
A('.list .ride').forEach(function(x,i){x._o=i});
A('.plan').forEach(function(f){var q=/#q=(\d+)-(\d+)/.exec(location.hash);if(q){f.h.value=q[1];f.i.value=q[2]}
  f.addEventListener('input',function(){paint(f)});f.addEventListener('change',function(){paint(f,1)});f.addEventListener('submit',function(e){e.preventDefault()});
  var home=f.dataset.plan==='home';paint(f,2);if(home&&!calm){A('.map .pin').forEach(function(p){p._c=p.className;p.className='pin'});setTimeout(function(){paint(f)},900)}
  A('.chip').forEach(function(c){c.addEventListener('click',function(){area=c.dataset.f;A('.chip').forEach(function(x){x.setAttribute('aria-pressed',x===c)});paint(f,1)})})});
/* pins: keep the card on the screen; on touch the first tap shows it, the second opens the ride */
A('.map .pin').forEach(function(p){var x=parseFloat(p.style.getPropertyValue('--x')),y=parseFloat(p.style.getPropertyValue('--y'));if(y<44)p.classList.add('low');if(x<16)p.classList.add('lft');if(x>84)p.classList.add('rgt');
  p.addEventListener('click',function(e){if(!mouse&&!p.classList.contains('tap')){e.preventDefault();A('.pin.tap').forEach(function(o){o.classList.remove('tap')});p.classList.add('tap');place(p)}})});
function place(p){var c=$('.tip',p),w=$('.mapw');if(!c||!w)return;c.style.margin='0';var r=c.getBoundingClientRect(),m=w.getBoundingClientRect(),how=calm?'auto':'smooth';
  var up=Math.max(0,r.bottom+14-m.bottom),dn=Math.max(0,m.top+14-r.top);if(p.classList.contains('low'))c.style.marginTop=-up+'px';else c.style.marginBottom=-dn+'px';
  var x=r.left<14?r.left-14:Math.max(0,r.right+14-innerWidth);if(x)w.scrollBy({left:x,behavior:how});
  var over=r.bottom-up+dn+120-innerHeight;if(over>0)scrollBy({top:over,behavior:how})}
D.addEventListener('click',function(e){if(!e.target.closest('.pin'))A('.pin.tap').forEach(function(o){o.classList.remove('tap')})});
var mw=$('.mapw');if(mw&&mw.scrollWidth>mw.clientWidth+20)mw.scrollLeft=(mw.scrollWidth-mw.clientWidth)*.3;
/* ---- prices ---- */
var calc=$('.calc');if(calc){var P=JSON.parse(calc.dataset.p),shown=0,raf;var eur=function(c){var s=(c/100).toFixed(2).replace('.00','');return en?'€'+s:s.replace('.',',')+' €'};
  var sum=function(){var k=+calc.per.value,n=A('.stp output',calc).map(function(o){return +o.textContent}),tot=n.reduce(function(s,q,i){return s+q*P[k][i]},0),ppl=n.reduce(function(s,q){return s+q},0),b=$('.tot b');
    $('.tot small').textContent=!ppl?t('Junte pelo menos uma pessoa.','Add at least one person.'):ppl+t(ppl===1?' pessoa':' pessoas',ppl===1?' person':' people')+t(', com todas as atrações incluídas.',', with every attraction included.');
    cancelAnimationFrame(raf);var from=shown,t0=performance.now();shown=tot;if(calm||D.hidden){b.textContent=eur(tot);return}
    (function step(now){var x=Math.min(1,Math.max(0,(now-t0)/380));x=1-Math.pow(1-x,3);b.textContent=eur(x>=1?tot:Math.round((from+(tot-from)*x)/50)*50);if(x<1)raf=requestAnimationFrame(step)})(t0)};
  calc.addEventListener('change',sum);calc.addEventListener('submit',function(e){e.preventDefault()});A('.stp button',calc).forEach(function(b){b.addEventListener('click',function(){var o=$('output',b.parentElement);o.textContent=Math.min(60,Math.max(0,+o.textContent+ +b.dataset.d));sum()})});sum()}
A('form.demo').forEach(function(f){f.addEventListener('submit',function(e){e.preventDefault();$('.ok',f).hidden=false})});
/* ---- the wheel turns with the scroll ---- */
var wheel=$('.wheel');if(wheel&&!matchMedia('(prefers-reduced-motion: reduce)').matches){wheel.classList.add('spin');var rotor=$('.rotor');
  if(calm)wheel.classList.add('still');else{var tick=false,turn=function(){tick=false;var r=wheel.getBoundingClientRect(),x=Math.min(1,Math.max(0,-r.top/(r.height-innerHeight)));if(r.bottom<-200||r.top>innerHeight+200)return;var n=rotor.children.length;rotor.style.setProperty('--a',(-x*360*(n-1)/n).toFixed(3)+'deg');wheel.style.setProperty('--pr',x.toFixed(4))};
    addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(turn)}},{passive:true});addEventListener('resize',turn);turn()}}
/* ---- cursor ---- */
if(mouse&&!calm)A('[data-tilt]').forEach(function(c){c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect();c.style.setProperty('--mx',((e.clientX-r.left)/r.width-.5)*22+'px');c.style.setProperty('--my',((e.clientY-r.top)/r.height-.5)*14+'px')});c.addEventListener('pointerleave',function(){c.style.setProperty('--mx','0px');c.style.setProperty('--my','0px')})});
/* ---- page change where the browser can't do it by itself (older browsers and the sandboxed preview): a grass hill passes ---- */
if(!calm&&(!('onpagereveal' in window)||self.origin==='null')){var cov=D.createElement('div');cov.className='cover off';D.body.appendChild(cov);
  D.addEventListener('click',function(e){var a=e.target.closest('a');if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||a.target||!/index\.html/.test(a.getAttribute('href')||'')||a.pathname===location.pathname)return;e.preventDefault();cov.className='cover in';setTimeout(function(){location.href=a.href},360)});
  addEventListener('pageshow',function(e){if(e.persisted)cov.className='cover off'})}
})();
