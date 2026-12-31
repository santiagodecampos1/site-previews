(function(){
// The site can be read and used without this file. It adds the menus, the walk through the door, the bedspreads and the request.
var D=document,R=D.documentElement,$=function(s,r){return (r||D).querySelector(s)},A=function(s,r){return [].slice.call((r||D).querySelectorAll(s))},en=R.lang==='en',go=R.classList.contains('go'),phone=matchMedia('(max-width:900px)');
if(!go)R.classList.add('calm');
var clamp=function(x){return x<0?0:x>1?1:x},smooth=function(x){x=clamp(x);return x*x*(3-2*x)};
/* menus */
var head=$('header.site'),btn=$('.mbtn'),shade=$('.shade'),bar=$('.actbar'),mb=$('.mb');
function menu(on,back){head.classList.toggle('open',on);btn.setAttribute('aria-expanded',on);shade.classList.toggle('on',on||bar.classList.contains('open'));if(back)btn.focus()}
function sheet(on,back){bar.classList.toggle('open',on);mb.setAttribute('aria-expanded',on);shade.classList.toggle('on',on);if(back)mb.focus()}
btn.addEventListener('click',function(){menu(!head.classList.contains('open'))});mb.addEventListener('click',function(){sheet(!bar.classList.contains('open'))});
shade.addEventListener('click',function(){menu(false);sheet(false)});
D.addEventListener('keydown',function(e){if(e.key!=='Escape')return;if(head.classList.contains('open'))menu(false,true);if(bar.classList.contains('open'))sheet(false,true)});
head.addEventListener('focusout',function(e){if(e.relatedTarget&&!head.contains(e.relatedTarget))menu(false)});bar.addEventListener('focusout',function(e){if(e.relatedTarget&&!bar.contains(e.relatedTarget))sheet(false)});
var fr=$('.gin .fr');A('.gin a').forEach(function(a){var f=function(){var c=$('img:last-child',fr);if(c.getAttribute('src')===a.dataset.pic)return;var n=new Image();n.alt='';n.style.opacity=0;n.src=a.dataset.pic;fr.appendChild(n);n.getBoundingClientRect();n.style.opacity=1;setTimeout(function(){while(fr.children.length>1&&fr.lastElementChild===n)fr.removeChild(fr.firstElementChild)},450)};a.addEventListener('pointerenter',f);a.addEventListener('focus',f)});
/* walking through the door: the real opening in the photo becomes the window into the breakfast room */
var front=$('.front');if(front&&go){
  var stick=$('.stick'),fac=$('.facade'),door=$('.door'),ins=$('.inside'),im=$('.inside>img'),txt=$('.inside div'),hello=$('.hello'),G,cur=-1,want=0,busy=false;
  var measure=function(){fac.style.transform='';var s=stick.getBoundingClientRect(),d=door.getBoundingClientRect();G={w:s.width,h:s.height,x:d.left-s.left+d.width*.127,y:d.top-s.top+d.height*.094,ow:d.width*.72,oh:d.height*.765,run:front.offsetHeight-s.height,off:parseFloat(getComputedStyle(stick).top)||0};cur=-1;aim();kick()};
  var aim=function(){want=clamp((G.off-front.getBoundingClientRect().top)/(G.run*.8))};
  var draw=function(p){var z=smooth(p/.82),cx=G.x+G.ow/2,cy=G.y+G.oh/2,S=Math.max(G.w/G.ow,G.h/G.oh)*1.04,k=Math.pow(S,z),mx=cx+(G.w/2-cx)*z,my=cy+(G.h/2-cy)*z;
    fac.style.transformOrigin='0 0';fac.style.transform='translate3d('+(mx-cx*k)+'px,'+(my-cy*k)+'px,0) scale('+k+')';hello.style.opacity=1-clamp(p/.16);hello.style.visibility=p>.17?'hidden':'';
    var a=clamp((p-.03)/.14);ins.style.visibility=a?'visible':'hidden';ins.style.opacity=a;var l=mx-G.ow*k/2,t=my-G.oh*k/2;
    ins.style.clipPath=p>=.82?'none':'inset('+Math.max(0,t)+'px '+Math.max(0,G.w-l-G.ow*k)+'px '+Math.max(0,G.h-t-G.oh*k)+'px '+Math.max(0,l)+'px)';im.style.transform='scale('+(1.22-.22*z)+')';
    var q=smooth((p-.74)/.2);txt.style.opacity=q;txt.style.translate='0 '+(24*(1-q))+'px'};
  var step=function(){var d=want-cur;cur=cur<0?want:Math.abs(d)<.0008?want:cur+d*.2;draw(cur);if(cur!==want)requestAnimationFrame(step);else busy=false},kick=function(){if(!busy){busy=true;requestAnimationFrame(step)}};
  addEventListener('scroll',function(){aim();kick()},{passive:true});addEventListener('resize',measure);addEventListener('load',measure);measure();draw(cur=want);
}
/* the page takes the colour of the bedspread you are looking at */
var q=$('.quilts');if(q){var ps=A('.panes button',q),row=$('.panes',q),hold=0,on=function(i){ps.forEach(function(b,k){b.setAttribute('aria-pressed',k===i)});q.style.setProperty('--q',ps[i].dataset.q)};
  var span=function(){return q.offsetHeight-$('.qs',q).offsetHeight},top0=function(){return q.getBoundingClientRect().top+scrollY-head.offsetHeight};
  ps.forEach(function(b,i){b.addEventListener('click',function(){if(phone.matches){row.scrollTo({left:b.offsetLeft-(row.offsetWidth-b.offsetWidth)/2,behavior:go?'smooth':'auto'});on(i);return}on(i);if(go&&span()>50){hold=Date.now()+900;scrollTo({top:top0()+span()*(i+.5)/ps.length,behavior:'smooth'})}})});
  if(go)addEventListener('scroll',function(){if(phone.matches||Date.now()<hold||span()<50)return;var p=clamp((scrollY-top0())/span());on(Math.min(ps.length-1,Math.floor(p*ps.length)))},{passive:true});
  row.addEventListener('scroll',function(){if(!phone.matches)return;var c=row.scrollLeft+row.offsetWidth/2,m=0,best=1e9;ps.forEach(function(b,i){var d=Math.abs(b.offsetLeft+b.offsetWidth/2-c);if(d<best){best=d;m=i}});on(m)},{passive:true})}
/* dates: never in the past, never leaving before arriving; the home page hands them over */
var iso=function(d){return new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)},plus=function(v){var d=new Date(v+'T12:00');d.setDate(d.getDate()+1);return iso(d)};
A('form').forEach(function(f){var a=f.elements.de,b=f.elements.ate;if(!a)return;a.min=iso(new Date());b.min=plus(a.min);a.addEventListener('change',function(){if(a.value){b.min=plus(a.value);if(b.value&&b.value<b.min)b.value=b.min}})});
var f=$('#pedido');if(f){var u=new URLSearchParams(location.search),el=f.elements,sum=$('.sum');['de','ate'].forEach(function(k){if(/^\d{4}-\d\d-\d\d$/.test(u.get(k)||''))el[k].value=u.get(k)});
  var day=function(v){return new Date(v+'T12:00').toLocaleDateString(en?'en-GB':'pt-PT',{day:'numeric',month:'long'})},nights=function(){return el.de.value&&el.ate.value?Math.round((new Date(el.ate.value+'T12:00')-new Date(el.de.value+'T12:00'))/864e5):0};
  var show=function(){var n=nights(),k=$('input[name=quarto]:checked',f).value,c=$('input[name=cor]:checked',f);var nm=k==='casal'?(en?'Double room':'Quarto de casal'):(en?'Single room':'Quarto individual');
    $('[data-t]').textContent=n>0?nm:(en?'Choose your dates':'Escolha as datas');$('[data-n]').textContent=(n>0?n*70:70).toLocaleString('pt-PT')+' €';$('[data-d]').textContent=n>0?day(el.de.value)+(en?' to ':' a ')+day(el.ate.value)+', '+n+(en?(n>1?' nights':' night'):(n>1?' noites':' noite')):(en?'per night':'por noite');sum.style.backgroundColor=c.dataset.q||''};
  f.addEventListener('input',show);f.addEventListener('change',show);show();
  f.addEventListener('submit',function(e){e.preventDefault();var er=$('.err',f),ok=$('.sent',f),bad=nights()<1?[el.de.value&&!el.ate.value?el.ate:el.de,en?'Choose the arrival and departure dates.':'Escolha a data de chegada e a de partida.']:!el.nome.value.trim()?[el.nome,en?'Write your name.':'Escreva o seu nome.']:!el.contacto.value.trim()?[el.contacto,en?'Leave an email or a phone number so the house can reply.':'Deixe um email ou um telefone para a casa poder responder.']:null;
    ok.hidden=true;er.textContent=bad?bad[1]:'';if(bad){bad[0].focus();return}ok.hidden=false;ok.textContent=en?'This is a sketch, so nothing was sent. On the finished site, this request would reach info@casahospedesceleste.com.':'Isto é um esboço, por isso nada foi enviado. No site final, este pedido chegaria a info@casahospedesceleste.com.'})}
})();
