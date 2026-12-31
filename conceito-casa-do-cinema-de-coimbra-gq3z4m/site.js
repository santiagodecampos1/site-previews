(function(){
// Everything can be read and bought without this file. It adds the menus, the screen that follows the session, today's date, the filters and the calculator.
var D=document,R=D.documentElement,$=function(s,r){return (r||D).querySelector(s)},A=function(s,r){return [].slice.call((r||D).querySelectorAll(s))},en=R.lang==='en',go=R.classList.contains('go'),phone=matchMedia('(max-width:900px)');
if(!go)R.classList.add('calm');
/* menus */
var head=$('header.site'),btn=$('.mbtn'),shade=$('.shade'),bar=$('.actbar'),mb=$('.mb');
function menu(on,back){head.classList.toggle('open',on);btn.setAttribute('aria-expanded',on);shade.classList.toggle('on',on||bar.classList.contains('open'));if(back)btn.focus()}
function sheet(on,back){bar.classList.toggle('open',on);mb.setAttribute('aria-expanded',on);shade.classList.toggle('on',on);if(back)mb.focus()}
btn.addEventListener('click',function(){menu(!head.classList.contains('open'))});mb.addEventListener('click',function(){sheet(!bar.classList.contains('open'))});
shade.addEventListener('click',function(){menu(false);sheet(false)});
D.addEventListener('keydown',function(e){if(e.key!=='Escape')return;if(head.classList.contains('open'))menu(false,true);if(bar.classList.contains('open'))sheet(false,true)});
head.addEventListener('focusout',function(e){if(e.relatedTarget&&!head.contains(e.relatedTarget))menu(false)});bar.addEventListener('focusout',function(e){if(e.relatedTarget&&!bar.contains(e.relatedTarget))sheet(false)});
/* one picture dissolves into the next */
function swap(box,src,o){var last=box.querySelectorAll('img');last=last[last.length-1];if(last.getAttribute('src')===src)return;var n=new Image();n.alt='';n.decoding='async';if(o)n.style.objectPosition=o;n.style.opacity=0;n.src=src;
  var put=function(){A('img',box).slice(0,-1).forEach(function(x){if(x!==last)x.remove()});last.after(n);n.getBoundingClientRect();n.style.opacity=1;setTimeout(function(){var l=box.querySelectorAll('img');if(l[l.length-1]===n)A('img',box).forEach(function(x){if(x!==n)x.remove()})},850)};box._w=src;(n.decode?n.decode():Promise.resolve()).catch(function(){}).then(function(){if(box._w===src)put()})}
var fr=$('.gin .fr');A('.gin a').forEach(function(a){var f=function(){swap(fr,a.dataset.pic)};a.addEventListener('pointerenter',f);a.addEventListener('focus',f)});
/* what has already started, in Coimbra's time */
var now=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Lisbon',dateStyle:'short',timeStyle:'short'}).format(new Date()).replace(' ','T'),left=function(x){return x.dataset.t>now},today=now.slice(0,10);
/* the room */
var scr=$('.screen');if(scr){var glow=$('.glow'),cap=$('[data-cap]'),h=$('h1[data-h]'),tabs=A('.days a'),lists=A('.now ol'),base=$('.glow img').getAttribute('src').replace(/s\d+-720\.webp$/,'');
  var show=function(b){A('.now button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});swap(scr,base+'s'+b.dataset.s+'-1280.webp',b.dataset.pos);swap(glow,base+'s'+b.dataset.s+'-720.webp');cap.textContent=b.dataset.n;scr.href=b.dataset.u};
  var pick=function(d){tabs.forEach(function(a){if(a.dataset.d===d){a.setAttribute('aria-current','true');h.textContent=d===today?a.dataset.h.replace(/^(\S+ \S+).*/,en?'$1 today.':'$1 hoje.'):a.dataset.h}else a.removeAttribute('aria-current')});lists.forEach(function(l){l.hidden=l.dataset.d!==d;if(l.dataset.d===d)show(A('button',l).filter(left)[0]||$('button',l))})};
  tabs.forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();pick(a.dataset.d)})});
  A('.now button').forEach(function(b){b.addEventListener('click',function(){show(b)});b.addEventListener('focus',function(){show(b)});b.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse')show(b)})});
  var any=A('.now button').some(left);if(any){A('.now button').forEach(function(b){if(!left(b))b.parentNode.classList.add('gone')});var first=lists.filter(function(l){return A('button',l).some(left)})[0].dataset.d;tabs.forEach(function(a){a.hidden=a.dataset.d<first});if(first!==tabs[0].dataset.d)pick(first)}
}
if(A('.prog li,.when li').some(left))A('.prog li,.when li').forEach(function(l){if(!left(l))l.classList.add('gone')});
/* the poster you click travels to its film */
A('[data-poster]').forEach(function(a){a.addEventListener('click',function(){var s=$('.screen img');if(s)s.style.viewTransitionName='none';$('img',a).style.viewTransitionName='poster'})});
/* the posters pass by as you scroll, until you take hold of them */
var reel=$('.reel');if(reel&&go){var mine=false;['pointerdown','wheel','touchstart','focusin'].forEach(function(k){reel.addEventListener(k,function(e){if(k!=='wheel'||Math.abs(e.deltaX)>Math.abs(e.deltaY))mine=true},{passive:true})});
  addEventListener('scroll',function(){if(mine||phone.matches)return;var r=reel.getBoundingClientRect(),p=(innerHeight-r.top)/(innerHeight+r.height);p=(p-.22)/.62;if(p>-.1&&p<1.1)reel.scrollLeft=Math.max(0,Math.min(1,p))*(reel.scrollWidth-reel.clientWidth)},{passive:true})}
/* filters */
var fs=A('.filt button');fs.forEach(function(b){b.addEventListener('click',function(){fs.forEach(function(x){x.setAttribute('aria-pressed',x===b)});var n=0;A('.prog section').forEach(function(s){var c=0;A('li',s).forEach(function(l){var ok=!b.dataset.f||l.dataset.k.split(' ').indexOf(b.dataset.f)>-1;l.hidden=!ok;c+=ok});s.hidden=!c;n+=c});$('.none').hidden=n>0})});
/* the calculator */
var v=$('#vezes');if(v){var form=v.form;form.addEventListener('submit',function(e){e.preventDefault()});
  var calc=function(){var n=+v.value,r=form.elements.tipo.value==='r',one=r?5:6,pass=r?40:50,k=Math.max(1,Math.floor(n/10)),c={b:n*one,p:k*pass+Math.min(pass,Math.max(0,n-10*k)*one),s:50+2*n},max=Math.max(c.b,c.p,c.s),min=Math.min(c.b,c.p,c.s),done=false;
    $('[data-n]',form).textContent=n;$('[data-w]').textContent=en?(n===1?'screening':'screenings'):(n===1?'sessão':'sessões');v.setAttribute('aria-valuetext',n+' '+$('[data-w]').textContent);
    A('.opts li').forEach(function(l){var x=c[l.dataset.k],w=x===min&&!done;if(w)done=true;l.classList.toggle('win',w);$('b',l).textContent=x+' €';$('i',l).style.setProperty('--v',x/max)})};
  form.addEventListener('input',calc);calc()}
})();
