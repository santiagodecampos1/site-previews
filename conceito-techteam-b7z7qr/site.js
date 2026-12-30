(function(){
// Everything can be read and reached without this file: the machine is simply shown open. It adds the scroll, the menus, the plan and the message.
var D=document,R=D.documentElement,$=function(s,r){return (r||D).querySelector(s)},A=function(s,r){return [].slice.call((r||D).querySelectorAll(s))},en=R.lang==='en',go=R.classList.contains('go');
var mouse=matchMedia('(hover: hover) and (pointer: fine)').matches,phone=matchMedia('(max-width: 900px)');
if(!go)R.classList.add('calm');
var clamp=function(x){return x<0?0:x>1?1:x},ease=function(x){x=clamp(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2},span=function(p,a,b){return ease((p-a)/(b-a))},mix=function(a,b,k){return a+(b-a)*k};
/* ---- computers: the page moves aside and the menu is underneath ---- */
var btn=$('.mbtn'),pg=$('.page'),upic=$('.upic'),y0=0;
function menu(on,back){if(on===R.classList.contains('menu'))return;R.classList.toggle('menu',on);btn.setAttribute('aria-expanded',on);$('.lb',btn).textContent=on?(en?'Close':'Fechar'):'Menu';pg.inert=on;y0=scrollY;if(back)btn.focus()}
btn.addEventListener('click',function(){menu(!R.classList.contains('menu'))});
D.addEventListener('click',function(e){if(R.classList.contains('menu')&&!e.target.closest('header.site'))menu(false)});
addEventListener('scroll',function(){if(R.classList.contains('menu')&&Math.abs(scrollY-y0)>120)menu(false)},{passive:true});
$('.under').addEventListener('focusout',function(e){if(e.relatedTarget&&!e.relatedTarget.closest('header.site'))menu(false)});
A('.under a[data-pic]').forEach(function(a){var f=function(){var i=$('img',upic);if(i.getAttribute('src')===a.dataset.pic)return;var n=new Image();n.alt='';n.src=a.dataset.pic;upic.replaceChild(n,i)};a.addEventListener('pointerenter',f);a.addEventListener('focus',f)});
/* ---- phones: the bar opens upwards ---- */
var bar=$('.actbar'),mb=$('.mb'),up=$('.sheet-up'),veil=D.createElement('div');veil.className='veil';D.body.appendChild(veil);
function sheet(on,back){up.style.setProperty('--sh',up.scrollHeight+'px');bar.classList.toggle('open',on);veil.classList.toggle('on',on);mb.setAttribute('aria-expanded',on);if(back)mb.focus()}
mb.addEventListener('click',function(){sheet(!bar.classList.contains('open'))});veil.addEventListener('click',function(){sheet(false)});
bar.addEventListener('focusout',function(e){if(e.relatedTarget&&!bar.contains(e.relatedTarget))sheet(false)});
D.addEventListener('keydown',function(e){if(e.key!=='Escape')return;if(R.classList.contains('menu'))menu(false,true);if(bar.classList.contains('open'))sheet(false,true)});
/* ---- the machine opens and closes with the scroll ---- */
var rig=$('.rig');if(rig&&go){
  var bench=$('.bench'),end=$('.end'),mat=$('.mat',rig),scw=$('.scw',rig),bolt=$('.bolt',rig),cast=$('.cast',rig),say=$('.say'),caps=A('.pick>div'),fin=$('.fin'),slot=$('.slot',rig),thr=A('.thr',rig),hole=parseFloat(scw.style.getPropertyValue('--hole')),run=$('.run'),L,cur=-1,want=0,mx=0,my=0,tx=0,ty=0,busy=false,shut=false;
  var parts=A('.part',rig).map(function(n){return{n:n,k:/p-(\w+)/.exec(n.className)[1],d:n.dataset.d.split(',').map(Number),m:n.dataset.m.split(',').map(Number)}});
  var when={lid:[.1,.34],deck:[.12,.38],board:[.3,.52],fan:[.36,.58],memory:[.4,.62],wifi:[.54,.74],disk:[.58,.78],battery:[.62,.82],base:[.14,.42]};
  function measure(){var c=getComputedStyle(rig),v=function(n){return parseFloat(c.getPropertyValue(n))};L={uo:v('--uo'),uc:v('--uc'),xo:v('--cxo'),yo:v('--cyo'),xc:v('--cxc'),yc:v('--cyc'),ph:phone.matches};rig.style.setProperty('--k',L.uo/L.uc);cur=-1;aim();kick()}
  function aim(){var b=bench.offsetHeight,top=bench.parentElement.getBoundingClientRect().top,off=parseFloat(getComputedStyle(bench).top)||0,s=off-top,e=end.getBoundingClientRect();
    var open=clamp(s/(run.offsetHeight-b*.35)),close=clamp((b*.72-e.top)/(e.height-b*1.05));shut=close>.02;want=close>0?1-close:open;
    bench.style.visibility=(s>run.offsetHeight+b*1.1&&e.top>b+off+20)?'hidden':''}
  function draw(p){var move=span(p,.05,.4),k=mix(1,L.uo/L.uc,move),u=L.uc,amp=p*u;
    rig.style.transform='translate3d('+mix(L.xc,L.xo,move)+'px,'+mix(L.yc,L.yo,move)+'px,0) scale('+k+')';
    var deckY=0;parts.forEach(function(o){var c=L.ph?o.m:o.d,w=when[o.k],e=span(p,w[0],w[1]),s=mix(1,c[2],e);if(o.k==='deck')deckY=c[1]*e*u;
      if(o.k==='wifi'||o.k==='memory'||o.k==='fan'||o.k==='battery'||o.k==='disk'||o.k==='board')o.n.style.visibility=p<.13?'hidden':'';o.n.classList.toggle('named',!shut&&e>.82);if(o.k==='base')cast.style.transform='translate3d(0,'+(c[1]*e*u)+'px,0)';
      o.n.style.transform='translate3d('+(c[0]*e*u+mx*c[3]*14*amp)+'px,'+(c[1]*e*u+my*c[3]*9*amp)+'px,0) scale('+s+')'});
    var out=clamp(p/.17),lift=(shut?0:3)+out*(shut?64:61),turn=out*1080,h=scw.offsetHeight;
    scw.style.transform='translate3d('+(mx*.6*14*amp)+'px,'+(deckY-lift*u+my*.6*9*amp)+'px,0)';scw.style.clipPath=lift>56?'none':'inset(-20px -20px '+(h*(1-hole/100)-lift*u-5*u*Math.max(0,1-lift/7))+'px -20px)';
    slot.style.transform='rotate('+turn+'deg)';thr.forEach(function(t,i){t.style.transform='translateY('+((turn/360*5.2)%5.2+i*1.3)+'px)'});
    bolt.style.transform='translate3d('+(mx*.6*14*amp)+'px,'+(deckY+my*.6*9*amp)+'px,0)';bolt.style.clipPath='inset('+Math.max(0,(64-lift)*u)+'px -4px 0 -4px)';if(!shut){say.style.opacity=1-clamp((p-.05)/.1);say.style.visibility=p>.16?'hidden':''}
    var c=shut?(p<.3?-1:4):p<.18?-1:p<.42?0:p<.64?1:p<.85?2:3;var f=shut?1-clamp((p-.12)/.14):0;fin.style.opacity=f;fin.style.visibility=f?'':'hidden';caps.forEach(function(x,i){x.classList.toggle('on',i===c)});rig.classList.toggle('tags',p>.85&&!shut);rig.classList.toggle('lit-on',shut&&p<.12)}
  function step(){var d=want-cur;cur=cur<0?want:Math.abs(d)<.0006?want:cur+d*.16;mx+=(tx-mx)*.1;my+=(ty-my)*.1;draw(cur);if(cur!==want||Math.abs(tx-mx)+Math.abs(ty-my)>.004)requestAnimationFrame(step);else busy=false}
  function kick(){if(!busy){busy=true;requestAnimationFrame(step)}}
  addEventListener('scroll',function(){aim();kick()},{passive:true});addEventListener('resize',measure);measure();draw(cur=want);
  if(mouse)bench.addEventListener('pointermove',function(e){tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1;kick()});
  rig.addEventListener('focusin',function(e){if(want<.9&&e.target.matches(':focus-visible'))scrollTo({top:run.offsetHeight-bench.offsetHeight*.2,behavior:'instant'})});

  /* while it is closed the laptop is not a menu yet: its screen asks "what is wrong?" and takes you there */
  rig.addEventListener('click',function(e){if(want>.12)return;e.preventDefault();e.stopPropagation();if(!shut)$('#ajuda').scrollIntoView()});
}
/* the part you click goes with you to the next page */
D.addEventListener('click',function(e){var a=e.target.closest('.part,[data-carry]');if(!a||e.metaKey||e.ctrlKey)return;A('*').forEach(function(n){if(n.style&&n.style.viewTransitionName)n.style.viewTransitionName=''});var s=$('svg,img',a);if(s)s.style.viewTransitionName='part'});
/* ---- the shop plan: one choice lights one cable ---- */
A('.plan').forEach(function(pl){var bs=A('.ptabs button',pl),cam=$('.pcam',pl),v=$('.pview',pl),seen=false;
  function pick(b){bs.forEach(function(x){x.setAttribute('aria-pressed',x===b)});var r=b.dataset.w.split(' '),t=b.dataset.t.split(' ');
    A('.lit',pl).forEach(function(l){l.classList.remove('up');l.getBoundingClientRect();if(r.some(function(c){return l.classList.contains(c)}))l.classList.add('up')});A('.pt',pl).forEach(function(x){x.classList.toggle('up',t.indexOf(x.dataset.k)>=0)});
    pl.classList.toggle('wave',/rede|mesh|sem/.test(b.dataset.s));
    if(phone.matches){var xs=t.map(function(k){return parseFloat($('.pt[data-k='+k+']',pl).style.left)}),ys=t.map(function(k){return parseFloat($('.pt[data-k='+k+']',pl).style.top)}),c=(Math.min.apply(0,xs)+Math.max.apply(0,xs))/2/100*cam.offsetWidth,d=(Math.min.apply(0,ys)+Math.max.apply(0,ys))/2/100*cam.offsetHeight;
      cam.style.transform='translate('+Math.min(14,Math.max(v.offsetWidth-cam.offsetWidth-14,v.offsetWidth/2-c))+'px,'+Math.min(10,Math.max(v.offsetHeight-cam.offsetHeight-10,v.offsetHeight/2-d-20))+'px)'}else cam.style.transform=''}
  bs.forEach(function(b){b.addEventListener('click',function(){seen=true;pick(b)})});
  if(!go||!('IntersectionObserver' in window))pick(bs[0]);else new IntersectionObserver(function(es,o){if(es[0].isIntersecting){o.disconnect();if(!seen)pick(bs[0])}},{threshold:.35}).observe(v)});
/* ---- repair: the part on the tray follows the text ---- */
var job=$('.job');if(job){var arts=A('.jobs article'),pcs=A('.pc'),hd=$('.jobh'),nowk=null,put=function(k){if(k===nowk)return;nowk=k;pcs.forEach(function(x){var on=(x.dataset.k||'')===k;x.classList.toggle('gone',!on&&x.classList.contains('on'));if(on){x.classList.remove('gone')}x.classList.toggle('on',on)});arts.forEach(function(x){x.classList.toggle('now',x.id===k)})},
  read=function(){var line=phone.matches?innerHeight*.62:innerHeight*.56,k='';arts.forEach(function(x){if(x.getBoundingClientRect().top<line)k=x.id});put(k)};
  if(location.hash&&D.getElementById(location.hash.slice(1)))put(location.hash.slice(1));addEventListener('scroll',read,{passive:true});requestAnimationFrame(read)}
/* ---- what is wrong? ---- */
A('.tool').forEach(function(t){var f=$('.ask',t),data=JSON.parse($('.tdata',t).textContent),box=$('[data-sym]',t),ms=$('.ms',t),sj=$('.sj',t),mail=$('.mail',t),base=mail.getAttribute('href').split('?')[0],tail=ms.textContent.split('\n').slice(3).join('\n'),hi=ms.textContent.split('\n')[0];
  function say(){var d=f.d.value,s=data.sym[d][+f.s.value||0],sub=data.dev[d]+': '+s[0].charAt(0).toLowerCase()+s[0].slice(1),txt=hi+'\n\n'+s[1]+' '+data.who[f.w.value]+'\n'+tail;
    sj.textContent=sub;ms.textContent=txt;ms.classList.remove('new');ms.offsetWidth;ms.classList.add('new');mail.href=base+'?subject='+encodeURIComponent(sub)+'&body='+encodeURIComponent(txt.replace(/\n/g,'\r\n'))}
  f.addEventListener('change',function(e){if(e.target.name==='d'){box.textContent='';data.sym[f.d.value].forEach(function(s,i){var l=D.createElement('label'),r=D.createElement('input'),p=D.createElement('span');r.type='radio';r.name='s';r.value=i;r.checked=!i;p.textContent=s[0];l.appendChild(r);l.appendChild(p);box.appendChild(l)})}say()});
  f.addEventListener('submit',function(e){e.preventDefault()})});
A('form.demo').forEach(function(f){f.addEventListener('submit',function(e){e.preventDefault();var o=$('.ok',f);o.hidden=false;o.focus()})});
/* ---- page change where the browser can't do it by itself (older browsers and the sandboxed preview): the sheet passes ---- */
if(go&&(!('onpagereveal' in window)||self.origin==='null')){var cov=D.createElement('div');cov.className='cover off';D.body.appendChild(cov);
  D.addEventListener('click',function(e){var a=e.target.closest('a');if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||a.target||!/index\.html/.test(a.getAttribute('href')||'')||a.pathname===location.pathname)return;e.preventDefault();cov.className='cover in';setTimeout(function(){location.href=a.href},360)});
  addEventListener('pageshow',function(e){if(e.persisted)cov.className='cover off'})}
})();
