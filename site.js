(function(){
'use strict';
var d=document,root=d.documentElement,$=function(s,c){return (c||d).querySelector(s)},$$=function(s,c){return [].slice.call((c||d).querySelectorAll(s))};
var AU=window.AU=window.AU||{},cfg=window.AU_CONFIG||{};
var calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
window.dataLayer=window.dataLayer||[];
function navH(){var n=$('.nav');return n?n.offsetHeight:0}
function goTo(el,smooth){var r=el.getBoundingClientRect();scrollTo({top:scrollY+r.top-navH()-12,behavior:smooth&&!calm?'smooth':'auto'})}

/* menu */
var burger=$('.burger'),menu=$('#menu');
function setMenu(o){if(!burger)return;burger.setAttribute('aria-expanded',o);menu.classList.toggle('open',o);$('main').inert=o;$('footer').inert=o;d.body.classList.toggle('locked',o)}
burger.addEventListener('click',function(){setMenu(burger.getAttribute('aria-expanded')!=='true')});
menu.addEventListener('click',function(e){if(e.target.closest('a'))setMenu(false)});
d.addEventListener('keydown',function(e){if(e.key==='Escape'&&menu.classList.contains('open')){setMenu(false);burger.focus()}});
matchMedia('(min-width:1181px)').addEventListener('change',function(){setMenu(false)});

/* gold lines draw once; portraits and tiles open once; the nav marks the section on screen */
if('IntersectionObserver' in window){
  $$('.team,.groups').forEach(function(x){x.classList.add('rv')});
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.15});$$('[data-in]').forEach(function(n){io.observe(n)});
  var links=$$('.links a[href^="#"]:not(.btn)');var sp=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)links.forEach(function(a){if(a.getAttribute('href').split('/')[0]==='#'+e.target.id)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')})})},{rootMargin:'-45% 0px -50% 0px'});$$('main section[id],.door').forEach(function(s){sp.observe(s)})}
else $$('[data-in]').forEach(function(n){n.classList.add('in')});
addEventListener('beforeprint',function(){$$('img[loading=lazy]').forEach(function(i){i.loading='eager'})});

/* ------------------------------------------------ visit source + tracking (GA4 only when ASSET-U's id is set) */
AU.source=function(){
  var s=null;try{s=JSON.parse(sessionStorage.getItem('au-src')||'null')}catch(e){}
  if(!s){var q=new URLSearchParams(location.search);
    s={utm_source:q.get('utm_source')||'',utm_medium:q.get('utm_medium')||'',utm_campaign:q.get('utm_campaign')||'',referrer:d.referrer||'',landing:location.pathname+location.search};
    try{sessionStorage.setItem('au-src',JSON.stringify(s))}catch(e){}}
  return s;
};
AU.source();
AU.track=function(event,params){var o={event:event},k,s=AU.source();for(k in params)o[k]=params[k];for(k in s)o[k]=s[k];dataLayer.push(o);
  if(window.gtag){var g={};for(k in o)if(k!=='event')g[k]=o[k];gtag('event',event,g)}};
if(cfg.ga4){var g=d.createElement('script');g.async=true;g.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(cfg.ga4);d.head.appendChild(g);
  window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config',cfg.ga4)}
/* event names from the wireframe's TRACK list (Copy Doc v2: "GA4 events from the wireframe TRACK list") */
d.addEventListener('click',function(e){
  var t=e.target.closest('[data-track],a[href]');if(!t)return;
  var sec=t.closest('section[id],header,footer'),loc=sec?(sec.id||sec.tagName.toLowerCase()):'',ev=t.dataset.track||'';
  if(!ev&&t.classList.contains('wp-block-button__link'))
    ev={home:'hero_cta_click','who-we-serve':'who_we_serve_click',
      /* wireframe, Micro Masterclasses header: "TRACK mml_reserve_click mml_replays_click"; a class's button reserves too */
      'micro-masterclasses':/replay/i.test(t.textContent)?'mml_replays_click':(/reserve/i.test(t.textContent)||t.closest('.au-course'))?'mml_reserve_click':'mml_card_click'}[loc]||'cta_click';
  if(!ev&&loc==='footer')ev='footer_click';
  var h=t.getAttribute('href')||'';
  if(ev)AU.track(ev,{label:t.textContent.trim().replace(/\s+/g,' ').slice(0,80),location:loc,href:h});
  if(/^https?:/.test(h)&&h.indexOf(location.host)<0)AU.track('outbound_click',{href:h,location:loc});
});

/* ------------------------------------------------ forms: checked in the browser, sent to WordPress, answered on the page (no redirect) */
/* messages word for word from the Copy Docs' shared microcopy */
function check(n){
  if(n.type==='hidden'||n.name==='au_hp'||n.type==='checkbox')return true;
  var m='';
  if(n.required&&!n.value.trim())m='Please complete this field.';
  else if(n.value.trim()&&n.type==='email'&&!n.validity.valid)m='Please enter a valid email address.';
  var e=d.getElementById(n.id+'-e');if(e){e.textContent=m;n.setAttribute('aria-describedby',e.id)}
  if(m)n.setAttribute('aria-invalid','true');else n.removeAttribute('aria-invalid');
  return !m;
}
/* a group of boxes (Categories): at least one ticked when the group is required */
function checkGroup(g){
  var boxes=$$('input[type=checkbox]',g),m=g.hasAttribute('data-required')&&!boxes.some(function(b){return b.checked})?'Please complete this field.':'';
  var e=d.getElementById(g.id+'-e');if(e)e.textContent=m;
  boxes.forEach(function(b){if(e)b.setAttribute('aria-describedby',e.id);if(m)b.setAttribute('aria-invalid','true');else b.removeAttribute('aria-invalid')});
  return !m;
}
AU.bindForm=function(f,done){
  var name=f.dataset.auForm,fields=$$('input,select,textarea',f),started=false,busy=false,btn=$('button[type=submit]',f);
  fields.forEach(function(n){
    n.addEventListener('focus',function(){if(!started){started=true;AU.track('form_start',{form:name})}});
    n.addEventListener('blur',function(){if(n.hasAttribute('aria-invalid')||n.value)check(n)});
    n.addEventListener('input',function(){if(n.hasAttribute('aria-invalid'))check(n)});
    if(n.type==='checkbox')n.addEventListener('change',function(){var g=n.closest('fieldset');if(g&&$('[aria-invalid]',g))checkGroup(g)});
  });
  function invalid(){var out=[],seen=[];fields.forEach(function(n){
    if(n.type==='checkbox'){var g=n.closest('fieldset');if(g&&seen.indexOf(g)<0){seen.push(g);if(!checkGroup(g))out.push(n)}}
    else if(!check(n))out.push(n)});return out}
  f.addEventListener('submit',function(e){
    e.preventDefault();if(busy)return;
    var bad=invalid();if(bad.length){bad[0].focus();return}
    busy=true;btn.disabled=true;$('.f-fail',f).hidden=true;
    /* one id per send: if this send is retried as a plain form below, WordPress saves it once */
    var sid=$('input[name="au_id"]',f);if(!sid){sid=d.createElement('input');sid.type='hidden';sid.name='au_id';f.appendChild(sid)}
    sid.value=(Date.now().toString(36)+Math.random().toString(36).slice(2,12)).replace(/[^a-z0-9]/g,'');
    var data={form:name,page:location.pathname,source:AU.source(),fields:{},hp:'',t:'',id:sid.value};
    fields.forEach(function(n){if(n.name==='au_hp')data.hp=n.value;else if(n.name==='au_t')data.t=n.value;
      /* ticked boxes travel as one line, e.g. Categories: Beauty, Sports */
      else if(n.type==='checkbox'){var key=n.name.replace(/\[\]$/,'');if(!(key in data.fields))data.fields[key]='';if(n.checked)data.fields[key]+=(data.fields[key]?', ':'')+n.value}
      else if(n.name&&n.name!=='action'&&n.name!=='au_form'&&n.name!=='au_id')data.fields[n.name]=n.value.trim()});
    var finish=function(live){
      busy=false;btn.disabled=false;f.classList.add('sent');
      var ok=$('.f-done',f),rv=$('.f-review',f);ok.hidden=false;if(rv)rv.hidden=!!live;ok.focus();
      AU.track('form_complete',{form:name,connected:!!live});
      if(/newsletter/.test(name)){AU.track('subscribe_submit',{form:name});try{localStorage.setItem('au-nl-done','1')}catch(x){}}
      if(done)done();
    };
    var plain=f.getAttribute('action');plain=plain&&plain!=='#'?plain:'';
    /* the review copy has no WordPress behind it: it shows the thank-you and says nothing was sent */
    if(!cfg.formsEndpoint){if(plain){HTMLFormElement.prototype.submit.call(f);return}setTimeout(function(){finish(false)},250);return}
    /* Our route always answers {ok:...}. {ok:true} is a send; {ok:false} is our own refusal (missing field, too many tries) and shows
       the error line. Anything else (a security plugin blocking the REST API, a missing route, a server error, no answer at all) sends
       the same form the ordinary way to admin-post.php, and the page comes back with its thank-you shown. */
    var fallback=function(why){var x=new Error(why);x.fallback=true;return x};
    fetch(cfg.formsEndpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),credentials:'same-origin'})
      .then(function(r){
        return r.json().catch(function(){throw fallback(r.status)}).then(function(j){
          if(!j||typeof j.ok!=='boolean')throw fallback(r.status);
          if(!j.ok){if(r.status>=500)throw fallback(r.status);throw new Error(j.message||r.status)}
          finish(true);
        });
      })
      .catch(function(err){
        AU.track('form_error',{form:name,fallback:!!(err&&err.fallback)||err instanceof TypeError});
        if(((err&&err.fallback)||err instanceof TypeError)&&plain){HTMLFormElement.prototype.submit.call(f);return}
        busy=false;btn.disabled=false;$('.f-fail',f).hidden=false;
      });
  });
};
/* a form sent without JavaScript comes back here with ?au_sent=<form>: show its thank-you line */
(function(){var q=new URLSearchParams(location.search).get('au_sent');if(!q)return;
  var f=$('form[data-au-form="'+q.replace(/[^\w-]/g,'')+'"]');if(!f)return;f.classList.add('sent');var ok=$('.f-done',f),rv=$('.f-review',f);ok.hidden=false;if(rv)rv.hidden=true;
  var p=f.closest('.cn-panel');if(p){p.classList.add('open');var b=d.querySelector('[aria-controls="'+p.id+'"]');if(b)b.setAttribute('aria-expanded','true')}
  history.replaceState(null,'',location.pathname+location.hash);
})();

/* ------------------------------------------------ 9 Connect: one form, two routes: partner or investor */
AU.way=function(w){$$('.cn-way').forEach(function(x){x.hidden=x.dataset.way!==w});$$('.cn-route input').forEach(function(r){r.checked=r.value===w})};
$$('.cn-route input').forEach(function(r){r.addEventListener('change',function(){AU.way(r.value)})});
d.addEventListener('click',function(e){var a=e.target.closest('a[href$="#partner-with-us"]');if(!a)return;e.preventDefault();setMenu(false);location.hash='#connect/partner'});
/* ------------------------------------------------ 9 Connect: five paths; any #connect/<path>?topic= link opens one with the choice made */
$$('.cn-paths').forEach(function(box){
  box.classList.add('js-cn');
  var btns=$$('.cn-btn',box);
  function open(b,on,how){
    btns.forEach(function(x){var yes=x===b&&on;x.setAttribute('aria-expanded',yes?'true':'false');d.getElementById(x.getAttribute('aria-controls')).classList.toggle('open',yes)});
    if(on)AU.track('form_open',{path:b.dataset.path,how:how});
  }
  btns.forEach(function(b){
    if(d.getElementById(b.getAttribute('aria-controls')).querySelector('.au-form.sent'))open(b,true);
    b.addEventListener('click',function(){var on=b.getAttribute('aria-expanded')!=='true';open(b,on,'click');if(on){var r=b.getBoundingClientRect();if(r.top<navH()||r.top>innerHeight-200)goTo(b,false)}})
  });
  $$('form[data-au-form]',box).forEach(function(f){AU.bindForm(f)});
  function route(how){
    var m=/^#connect\/([\w-]+)(?:\?(.*))?$/.exec(location.hash);if(!m)return false;if(m[1]==='investor'||m[1]==='partner'){AU.way(m[1]);m[1]='partner'}
    var b=btns.filter(function(x){return x.dataset.path===m[1]})[0];if(!b)return false;
    open(b,true,how);
    var q=new URLSearchParams(m[2]||''),f=d.getElementById(b.getAttribute('aria-controls')),pre=cfg.prefill||{};
    $$('[data-pre]',f).forEach(function(s){s.value='';s.removeAttribute('data-pre')});
    $$('.f-topic',f).forEach(function(t){t.hidden=true});
    Object.keys(pre).forEach(function(k){var v=q.get(k);if(!v||!pre[k][v])return;
      $$('select',f).forEach(function(s){[].forEach.call(s.options,function(o){if(o.text===pre[k][v]){s.value=o.value;s.setAttribute('data-pre','1')}})});
      $$('input[data-key="'+k+'"]',f).forEach(function(h){h.value=pre[k][v];h.setAttribute('data-pre','1');var w=h.closest('.f-topic');if(w)w.hidden=false});
    });
    requestAnimationFrame(function(){goTo(b,how!=='load')});
    if(how==='load')addEventListener('load',function(){setTimeout(function(){goTo(b,false)},150)});
    return true;
  }
  route('load');
  addEventListener('hashchange',function(){route('link')});
  d.addEventListener('click',function(e){
    var a=e.target.closest('a[href*="#connect/"]');if(!a||a.pathname!==location.pathname)return;
    e.preventDefault();setMenu(false);history.pushState(null,'',a.hash);route('link');
  });
});

/* ------------------------------------------------ newsletter pop-up (12/1 item 10): it comes first, early in the visit; then the journey; and it asks
   once more when the visitor reaches the end of the page. Each ask happens once per visit. It never asks someone who has subscribed,
   and it waits rather than open over the menu or another dialog, or while someone is typing in a form. ?newsletter opens it (for review). */
(function(){
  var x=$('dialog.nlp');if(!x||!window.HTMLDialogElement)return;
  var force=/[?&]newsletter\b/.test(location.search),was=null,y=0,firstDone=false;
  function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}}
  function ss(k,v){try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v)}catch(e){}}
  function done(){return ls('au-nl-done')==='1'}
  function busy(){if(d.querySelector('dialog[open]')||(menu&&menu.classList.contains('open')))return 3000;
    var a=d.activeElement;return a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)?6000:0}
  function show(trigger,how){
    if(x.open)return;was=trigger||d.activeElement;y=scrollY;
    x.showModal();d.body.classList.add('locked');$('h2',x).focus({preventScroll:true});AU.track('newsletter_popup_view',{how:how});
  }
  x.addEventListener('close',function(){d.body.classList.remove('locked');AU.track('newsletter_popup_close',{});firstDone=true;
    if(was&&was.focus&&was!==d.body)was.focus({preventScroll:true});if(Math.abs(scrollY-y)>2)scrollTo(0,y)});
  $('.nlp-x',x).addEventListener('click',function(){x.close()});
  x.addEventListener('click',function(e){if(e.target===x)x.close()});
  AU.bindForm($('form',x));
  AU.openNewsletter=function(t){show(t,'click')};
  d.addEventListener('click',function(e){var a=e.target.closest('a[href$="#subscribe"]');if(!a)return;e.preventDefault();setMenu(false);show(a,'click')});
  if(location.hash==='#subscribe')setTimeout(function(){show(null,'link')},300);
  function auto(how){
    if(!force&&(done()||cfg.popupAuto===false)){firstDone=true;return}
    var w=busy();if(w){setTimeout(function(){auto(how)},w);return}
    if(d.hidden){d.addEventListener('visibilitychange',function v(){if(d.hidden)return;d.removeEventListener('visibilitychange',v);auto(how)});return}
    show(null,how);
  }
  /* first ask: shortly after the visit begins */
  if(force||!ss('au-nl-1')){ss('au-nl-1','1');setTimeout(function(){auto('timer')},force?600:2500)}else firstDone=true;
  /* second ask: when the visitor reaches the footer, after the first ask has been answered */
  var end=$('.foot');
  if(end&&'IntersectionObserver' in window){var eio=new IntersectionObserver(function(es){es.forEach(function(e){
    if(!e.isIntersecting||!firstDone||x.open||ss('au-nl-2'))return;ss('au-nl-2','1');eio.disconnect();auto('end')})},{threshold:.25});eio.observe(end)}
})();

/* ------------------------------------------------ Micro Masterclasses: the line at the top fills as the page is read; one skill at a time */
(function(){
  var bar=$('.m-prog');if(bar){var tk=false;var set=function(){tk=false;var h=root.scrollHeight-innerHeight;bar.style.transform='scaleX('+(h>0?Math.min(1,scrollY/h):0)+')'};
    addEventListener('scroll',function(){if(!tk){tk=true;requestAnimationFrame(set)}},{passive:true});set()}
  var fb=$$('.m-filter button'),rows=$$('.m-rows li'),none=$('.m-none');
  fb.forEach(function(b){b.addEventListener('click',function(){
    var k=b.dataset.f,n=0;fb.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
    rows.forEach(function(r){var on=!k||r.dataset.skill===k;r.hidden=!on;if(on){n++;r.classList.add('in')}});
    if(none)none.hidden=n>0;AU.track('mml_skill_filter',{skill:k||'all'});
  })});
})();
})();
/* a light passes over the gold U every 5.5 seconds while it is on screen */
(function(){var g=document.getElementById('lnshine');if(!g||!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
var v=false,t0=0,raf=0;function f(n){raf=0;if(!v)return;var p=Math.min(1,((n-t0)%5500)/3000),e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;g.setAttribute('gradientTransform','translate('+(-190+440*e).toFixed(1)+' '+(-110+255*e).toFixed(1)+')');raf=requestAnimationFrame(f)}
g.setAttribute('gradientTransform','translate(-190 -110)');
new IntersectionObserver(function(es){v=es[0].isIntersecting;if(v&&!raf){t0=performance.now();raf=requestAnimationFrame(f)}}).observe(document.querySelector('.connect'))})();
/* The U in the header logo lets go into dots and comes back when the page is scrolled. At rest it is the plain vector logo. */
(function(){
var lg=document.querySelector('.lg');if(!lg||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
var cv=lg.querySelector('canvas'),up=lg.querySelector('.lu'),cx=cv.getContext('2d');if(!up||!cx||!window.Path2D)return;
var X=1109,Y=294,W=240,H=310,path=new Path2D(up.getAttribute('d')),COL=getComputedStyle(up).fill||'#A69581',TEAL='#17a3a5';
var G=[],D=[],seed=7;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
function build(){
  var st=5,pts=[],x,y,i;
  for(y=Y;y<Y+H;y+=st)for(x=X;x<X+W;x+=st){var px=x+(rnd()-.5)*st*.8,py=y+(rnd()-.5)*st*.8;if(cx.isPointInPath(path,px,py))pts.push([px,py])}
  var y0=324.24,y1=573.24;pts.forEach(function(p){p[2]=(y1-p[1])/(y1-y0)+(rnd()-.5)*.16});pts.sort(function(a,b){return a[2]-b[2]});
  i=0;while(i<pts.length){var k=[3,5,8,13,20][Math.floor(Math.pow(rnd(),1.5)*5)],m=pts.slice(i,i+k),a=m[Math.floor(rnd()*m.length)],d={r:Math.sqrt(m.length)*2.15,n:m.length,acc:rnd()<.3,ph:rnd()*6.28,ph2:rnd()*6.28};
    for(var t=0;t<60;t++){d.x=a[0]+(rnd()-.5)*30*(1+t/30);d.y=a[1]+(rnd()-.5)*26*(1+t/30);if(d.x-d.r>X+2&&d.x+d.r<X+W-2&&d.y-d.r>Y+2&&d.y+d.r<Y+H-2&&D.every(function(o){var q=d.r+o.r+1.5;return (d.x-o.x)*(d.x-o.x)+(d.y-o.y)*(d.y-o.y)>q*q}))break}
    D.push(d);m.forEach(function(p,j){var lev=Math.max(0,Math.min(1,(y1-p[1])/(y1-y0))),an=j*2.4,rr=Math.sqrt(j/m.length)*d.r*.6;
      G.push({x:p[0],y:p[1],d:d,ox:Math.cos(an)*rr,oy:Math.sin(an)*rr,go:.05+.6*(1-lev)+rnd()*.1,bl:.5+rnd()*.25,dep:1.5+.95*Math.pow(lev,.92)+rnd()*.1,fl:.5+rnd()*.25,sw:(.08+rnd()*.12)*(p[0]<1229?-1:1)})});i+=k}
}
function ease(u){return u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2}
var T=3.35,t0=0,last=-1e9,on=false;
function draw(now){
  var t=(now-t0)/1000,k=cv.width/W;cx.setTransform(k,0,0,k,-X*k,-Y*k);cx.clearRect(X,Y,W,H);
  if(t>=T){on=false;last=now;lg.classList.remove('fx');return}
  var line=t<1.2?573.24-249*Math.max(0,1-(t-.05)/.6):573.24-249*Math.max(0,Math.min(1,Math.pow(Math.max(0,(t-1.5)/.95),1/.92))); /* above this line the U is loose */
  if(t<.05)line=324;
  cx.save();cx.beginPath();cx.rect(X,line,W,Y+H-line);cx.clip();cx.fillStyle=COL;cx.fill(path);cx.restore();
  D.forEach(function(d){d.h=0;d.cx=d.x+Math.sin(t*1.9+d.ph)*2.2;d.cy=d.y+Math.sin(t*1.6+d.ph2)*2.2});
  cx.fillStyle=COL;var away=[],i,g,x,y,e;
  for(i=0;i<G.length;i++){g=G[i];
    var v=Math.max(0,Math.min(1,(t-g.go)/g.bl)),u=Math.max(0,Math.min(1,(t-g.dep)/g.fl)),hx=g.d.cx+g.ox,hy=g.d.cy+g.oy;
    if(u>0){e=ease(u);x=hx+(g.x-hx)*e;y=hy+(g.y-hy)*e;x+=-(g.y-hy)*Math.sin(Math.PI*e)*g.sw;y+=(g.x-hx)*Math.sin(Math.PI*e)*g.sw}
    else{e=1-Math.pow(1-v,2.6);x=g.x+(hx-g.x)*e;y=g.y+(hy-g.y)*e;x+=-(hy-g.y)*Math.sin(Math.PI*e)*g.sw*.6;y+=(hx-g.x)*Math.sin(Math.PI*e)*g.sw*.6}
    if(u<=0&&v>=.98){g.d.h++;continue}
    if((u>=1||v<=0)&&g.y>=line)continue;
    if(g.d.acc&&u<.7&&v>.25){away.push(x,y);continue}
    cx.beginPath();cx.arc(x,y,2.5,0,6.3);cx.fill()}
  cx.fillStyle=TEAL;for(i=0;i<away.length;i+=2){cx.beginPath();cx.arc(away[i],away[i+1],2.5,0,6.3);cx.fill()}
  D.forEach(function(d){if(!d.h)return;cx.fillStyle=d.acc?TEAL:COL;cx.beginPath();cx.arc(d.cx,d.cy,d.r*Math.sqrt(d.h/d.n),0,6.3);cx.fill()});
  requestAnimationFrame(draw);
}
function play(){
  if(on||document.hidden||performance.now()-last<9000)return;on=true;
  var r=cv.getBoundingClientRect(),dpr=Math.max(2,Math.min(3,devicePixelRatio||1));cv.width=Math.round(r.width*dpr);cv.height=Math.round(r.height*dpr);
  if(!G.length)build();t0=performance.now();draw(t0);lg.classList.add('fx');
}
addEventListener('scroll',play,{passive:true});
})();
