/* ASSET-U Enterprise Holdings: everything that moves or answers on the page.
   The page itself is plain WordPress blocks; each part below only adds to a section if that section is there,
   so ASSET-U can edit, reorder or remove blocks without breaking anything.
   Rule from the 12/1 brief: nothing moves on its own. Movement answers the visitor's scroll, hover or click. */
(function(){
'use strict';
var d=document,root=d.documentElement,$=function(s,c){return (c||d).querySelector(s)},$$=function(s,c){return [].slice.call((c||d).querySelectorAll(s))};
var AU=window.AU=window.AU||{},cfg=window.AU_CONFIG||{};
var calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
window.dataLayer=window.dataLayer||[];
function navH(){var n=$('.nav');return n?n.offsetHeight:0}
function goTo(el,smooth){var r=el.getBoundingClientRect();scrollTo({top:scrollY+r.top-navH()-12,behavior:smooth&&!calm?'smooth':'auto'})}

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

/* ------------------------------------------------ menu: the same order as the page */
var btn=$('.menu-btn'),menu=$('#menu');
function setMenu(o){if(!btn||!menu)return;var was=menu.classList.contains('open');btn.setAttribute('aria-expanded',o);menu.classList.toggle('open',o);
  [$('main'),$('footer')].forEach(function(n){if(n)n.inert=o});d.body.classList.toggle('locked',o);
  if(o&&!was){var a=$('a',menu);if(a)a.focus()}}
if(btn&&menu){
  btn.addEventListener('click',function(){setMenu(btn.getAttribute('aria-expanded')!=='true')});
  /* after a menu link, keyboard focus goes to the section it opened, not back to the top of the page */
  menu.addEventListener('click',function(e){var a=e.target.closest('a');if(!a)return;setMenu(false);
    var id=(a.getAttribute('href')||'').split('#')[1],to=id&&d.getElementById(id);
    if(to){if(!to.hasAttribute('tabindex'))to.setAttribute('tabindex','-1');to.focus({preventScroll:true})}});
  d.addEventListener('keydown',function(e){
    if(!menu.classList.contains('open'))return;
    if(e.key==='Escape'){setMenu(false);btn.focus();return}
    if(e.key!=='Tab')return;
    var ring=[btn].concat($$('a',menu)),i=ring.indexOf(d.activeElement);
    e.preventDefault();ring[(i+(e.shiftKey?-1:1)+ring.length)%ring.length].focus();
  });
  matchMedia('(min-width:1241px)').addEventListener('change',function(e){if(e.matches)setMenu(false)});
}
/* the menu marks the section being read: the one crossing the line 45% down the screen. While the doorway is open past halfway,
   the visitor is reading Who We Are, so About is marked */
var links=$$('.links a'),secs=$$('main section[id]'),spyF=0;
function spy(){
  if(!links.length)return;
  var y=innerHeight*.45,cur=null;
  secs.forEach(function(s){var r=s.getBoundingClientRect();if(r.height&&r.top<=y&&r.bottom>y)cur=s});
  if(cur&&cur.classList.contains('au-hero')&&AU.door>.5)cur=$('.au-about')||cur;
  if(!cur)return;
  links.forEach(function(a){if(a.hash==='#'+cur.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
}
addEventListener('scroll',function(){if(!spyF)spyF=requestAnimationFrame(function(){spyF=0;spy()})},{passive:true});
addEventListener('resize',spy);

/* ------------------------------------------------ the movement runs on GSAP + ScrollTrigger (Copy Doc v2: "Build the motion exactly as specified,
   with GSAP + ScrollTrigger. Every animation respects prefers-reduced-motion and has a static fallback"). Without them, nothing moves
   and every word is in place. */
var G=!!(window.gsap&&window.ScrollTrigger);
if(G){gsap.registerPlugin(ScrollTrigger);ScrollTrigger.config({ignoreMobileResize:true});
  addEventListener('load',function(){ScrollTrigger.refresh()});if(d.fonts&&d.fonts.ready)d.fonts.ready.then(function(){ScrollTrigger.refresh()});
  /* when the page grows or shrinks (a dropdown opens, a division is chosen, a form opens), every scroll position is measured again,
     once the page has stopped scrolling, so a scroll in progress (a menu link, say) always arrives where it was going */
  if(window.ResizeObserver){var rH=0,rT=0,lastY=0;addEventListener('scroll',function(){lastY=Date.now()},{passive:true});
    var later=function(){if(Date.now()-lastY<250){rT=setTimeout(later,150);return}ScrollTrigger.refresh()};
    new ResizeObserver(function(){var h=d.documentElement.scrollHeight;if(h===rH)return;rH=h;clearTimeout(rT);rT=setTimeout(later,150)}).observe(d.body)}}

/* ------------------------------------------------ 1 home: the doorway, the Option 1 movement as shown 11/30 ("the doorway opens onto the words").
   The U draws once. Then, only as the visitor scrolls, the U's opening becomes a door onto Who We Are. It is tied to the scroll:
   it moves while the visitor scrolls and stops when they stop (12/1 item 2). With reduced motion or on a very short screen it is off,
   and the page is simply the hero, then About. */
AU.door=null;
(function(){
  var hero=$('.au-hero'),about=$('.au-about'),head=about&&$('.au-about-head',about),copy=hero&&$('.au-hero-copy',hero),hole=hero&&$('.au-mark .u-hole',hero);
  if(!G||!hero||!head||!copy||!hole)return;
  var wrap=d.createElement('div'),door=d.createElement('div'),inner=d.createElement('div');
  wrap.className='au-opening';hero.parentNode.insertBefore(wrap,hero);wrap.appendChild(hero);
  door.className='au-door';door.setAttribute('aria-hidden','true');inner.className='au-door-in';inner.inert=true;
  /* the words behind the door are a copy of About's own heading, so an edit to About in WordPress shows here too */
  var c=head.cloneNode(true);c.removeAttribute('id');$$('[id]',c).forEach(function(n){n.removeAttribute('id')});
  inner.appendChild(c);door.appendChild(inner);hero.appendChild(door);
  /* the statement settles in two beats, one per sentence, word by word (as on 11/30) */
  var beats=[[],[]],stmt=$('.au-statement',c),b=0;
  if(stmt)(function walk(n){[].slice.call(n.childNodes).forEach(function(x){
    if(x.nodeType===3){var f=d.createDocumentFragment();x.textContent.split(/(\s+)/).forEach(function(t){
      if(!t)return;if(/^\s+$/.test(t)){f.appendChild(d.createTextNode(' '));return}
      var w=d.createElement('span'),i=d.createElement('i');w.className='w';i.textContent=t;w.appendChild(i);f.appendChild(w);beats[b].push(i);if(/[.!?]$/.test(t))b=1});
      n.replaceChild(f,x)}
    else if(x.nodeType===1&&x.tagName!=='SUP')walk(x)})})(stmt);
  var st=null;
  gsap.matchMedia().add('(min-height:541px) and (prefers-reduced-motion:no-preference)',function(){
    root.classList.add('au-doorway');
    var k=null,q={crack:0,open:0};
    function box(){var a=hole.getBoundingClientRect(),o=hero.getBoundingClientRect();
      k={t:Math.max(0,a.top-o.top),l:a.left-o.left,r:o.right-a.right,b:Math.max(0,o.bottom-a.bottom),w:a.width};return k}
    /* the door is the U's opening: it cracks along the middle, then widens to the whole screen, its rounded foot easing out as it goes */
    function paint(){var c=k||box(),e=q.open,n=1-e,half=c.w/2*(1-q.crack),r=c.w*.2*n*q.crack+innerWidth*.12*Math.sin(Math.PI*e);
      var clip=e>=.999?'none':'inset('+(c.t*n)+'px '+((c.r+half)*n)+'px '+(c.b*n)+'px '+((c.l+half)*n)+'px round 0px 0px '+r+'px '+r+'px)';
      door.style.clipPath=clip;door.style.webkitClipPath=clip}
    function vis(s){door.style.visibility=s.progress>.001?'visible':'hidden';AU.door=s.progress;spy()}
    var tl=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:hero,pin:true,pinSpacer:wrap,start:'bottom bottom',
      end:function(){return '+='+innerHeight*.8},scrub:true,anticipatePin:1,invalidateOnRefresh:true,
      onToggle:vis,onUpdate:vis,onRefresh:function(s){k=null;box();paint();vis(s)}}});
    tl.to(q,{crack:1,duration:.12,ease:'power2.inOut',onUpdate:paint},0)
      .to(q,{open:1,duration:.5,ease:'power2.inOut',onUpdate:paint},.1)
      .to(copy,{opacity:0,duration:.1,onUpdate:function(){copy.style.pointerEvents=+gsap.getProperty(copy,'opacity')<.05?'none':''}},.18)
      .fromTo(inner,{opacity:0},{opacity:1,duration:.1},.4);
    if(beats[0].length)tl.fromTo(beats[0],{yPercent:60},{yPercent:0,duration:.16,stagger:.01,ease:'power3.out'},.42);
    if(beats[1].length)tl.fromTo(beats[1],{yPercent:60},{yPercent:0,duration:.16,stagger:.01,ease:'power3.out'},.48);
    tl.to({},{duration:.1});
    st=tl.scrollTrigger;
    return function(){st=null;root.classList.remove('au-doorway');door.style.cssText='';copy.style.pointerEvents='';AU.door=null;spy()};
  });
  /* About is the open door: links to it land with the door open and its words in view. Home is the closed door */
  function toAbout(smooth){if(st)scrollTo({top:st.start+(st.end-st.start)*.97,behavior:smooth&&!calm?'smooth':'auto'})}
  d.addEventListener('click',function(e){
    if(!st)return;var a=e.target.closest('a[href*="#about"],a[href*="#home"]');if(!a||a.pathname!==location.pathname||(a.hash!=='#about'&&a.hash!=='#home'))return;
    e.preventDefault();setMenu(false);history.pushState(null,'',a.hash);
    if(a.hash==='#about')toAbout(true);else scrollTo({top:0,behavior:calm?'auto':'smooth'});
  });
  function fromHash(){if(location.hash==='#about')toAbout(false)}
  addEventListener('hashchange',fromHash);addEventListener('load',function(){setTimeout(fromHash,80)});
  /* a keyboard user going back to the hero's buttons finds the door closed again, so the focus ring is never on faded words */
  copy.addEventListener('focusin',function(){if(st&&st.progress>.15)scrollTo(0,st.start)});
})();
spy();

/* ------------------------------------------------ 1 home: "She Builds. She Owns...", each phrase with its own gold underline */
$$('.au-she-line').forEach(function(p){
  if(p.children.length)return;
  var parts=p.textContent.match(/[^.]+\./g);if(!parts||parts.length<2)return;
  p.innerHTML=parts.map(function(t,i){return '<span class="ph" style="--i:'+i+'">'+t.trim()+'</span>'}).join(' ');
});

/* ------------------------------------------------ 2 About: one gold line joins the five focus areas as you scroll past */
$$('.au-focus').forEach(function(box){
  var items=$$('.au-focus-item',box);if(items.length<2)return;
  var line=d.createElement('span');line.className='au-join';line.setAttribute('aria-hidden','true');line.innerHTML='<i></i>';box.appendChild(line);
  var tall=matchMedia('(max-width:1100px)'),stops=[];
  function dot(it){var r=it.getBoundingClientRect(),n=$('.au-num',it).getBoundingClientRect();
    return tall.matches?{x:r.left-34+4.5,y:r.top+4+4.5}:{x:n.left+4.5,y:n.top+n.height/2}}
  function place(){
    var b=box.getBoundingClientRect(),a=dot(items[0]),z=dot(items[items.length-1]);
    if(tall.matches){
      line.style.left=(a.x-b.left)+'px';line.style.top=(a.y-b.top)+'px';line.style.height=(z.y-a.y)+'px';line.style.right='';
      stops=items.map(function(it){return (dot(it).y-a.y)/Math.max(1,z.y-a.y)});
    }else{
      line.style.top=(a.y-b.top)+'px';line.style.left=(a.x-b.left)+'px';line.style.right=(b.right-z.x)+'px';line.style.height='';
      stops=items.map(function(it,i){return i/(items.length-1)});
    }
  }
  function set(p){line.style.setProperty('--p',p.toFixed(3));items.forEach(function(it,i){it.classList.toggle('on',p>=stops[i]-.001)})}
  place();
  if(calm||!G){set(1);addEventListener('resize',place);addEventListener('load',place);tall.addEventListener('change',place);return}
  /* wide: it draws as the row rises from 85% to 30% of the screen; one column: it fills down the left as each dot passes 60% */
  function top(){return parseFloat(line.style.top||0)}
  ScrollTrigger.addEventListener('refreshInit',place);
  ScrollTrigger.create({trigger:box,invalidateOnRefresh:true,
    start:function(){return tall.matches?'top+='+top()+' 60%':'top 85%'},
    end:function(){return tall.matches?'top+='+(top()+parseFloat(line.style.height||0))+' 60%':'top 30%'},
    onUpdate:function(t){set(t.progress)},onRefresh:function(t){set(t.progress)}});
  tall.addEventListener('change',function(){ScrollTrigger.refresh()});
});

/* ------------------------------------------------ data cards: the number counts up on a hidden twin; the real figure and its source never change */
var nums=$$('.au-stat-fig').filter(function(f){return /\d/.test(f.textContent)});
nums.forEach(function(f){
  var t=f.textContent.trim(),m=t.match(/^(\D*)([\d.,]+)(.*)$/);if(!m||calm||!G)return;
  f.innerHTML='<span class="real">'+f.innerHTML+'</span><span class="twin" aria-hidden="true"></span>';
  f._c={pre:m[1],n:parseFloat(m[2].replace(/,/g,'')),dec:(m[2].split('.')[1]||'').length,post:m[3]};
});
if(nums.length&&G)nums.forEach(function(f){var c=f._c;if(!c)return;
  ScrollTrigger.create({trigger:f,start:'center bottom',once:true,onEnter:function(){
    var tw=$('.twin',f),o={v:0};f.classList.add('counting');
    gsap.to(o,{v:c.n,duration:1.2,ease:'power2.out',onUpdate:function(){tw.textContent=c.pre+o.v.toFixed(c.dec)+c.post},
      onComplete:function(){f.classList.remove('counting');tw.textContent=''}});
  }});
});

/* ------------------------------------------------ 3 Our Divisions: one large card, the four cards beneath it to choose from */
$$('.au-divisions').forEach(function(box){
  var cards=$$('.au-division',box);if(cards.length<2)return;
  var wrap=d.createElement('div');wrap.className='au-tabs-wrap';box.parentNode.insertBefore(wrap,box);wrap.appendChild(box);
  var tabs=d.createElement('div');tabs.className='au-tabs';tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Our Divisions');wrap.appendChild(tabs);
  box.classList.add('is-marquee');
  var bs=cards.map(function(c,i){
    if(!c.id)c.id='division-'+i;
    var img=$('img',c),h=$('.au-div-title',c),she=$('.au-she',c),b=d.createElement('button');
    b.type='button';b.className='au-tab';b.id='tab-'+c.id;b.setAttribute('role','tab');b.setAttribute('aria-controls',c.id);
    b.innerHTML=(img?'<img src="'+(img.getAttribute('src')||img.currentSrc)+'" alt="" loading="lazy">':'')+'<b>'+(h?h.innerHTML:'')+'</b>'+(she?'<small>'+she.textContent+'</small>':'');
    c.setAttribute('role','tabpanel');c.setAttribute('aria-labelledby',b.id);c.tabIndex=-1;
    tabs.appendChild(b);return b;
  });
  function show(i,how){
    cards.forEach(function(c,k){c.classList.toggle('is-on',k===i)});
    bs.forEach(function(b,k){b.setAttribute('aria-selected',k===i?'true':'false');b.tabIndex=k===i?0:-1});
    if(how)AU.track('division_card_click',{division:cards[i].id.replace('division-',''),how:how});
  }
  bs.forEach(function(b,i){
    b.addEventListener('click',function(){show(i,'click');var r=cards[i].getBoundingClientRect();if(r.top<navH()||r.top>innerHeight*.6)goTo(cards[i],true)});
    b.addEventListener('keydown',function(e){var k={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key],n;
      if(e.key==='Home')n=0;else if(e.key==='End')n=bs.length-1;else if(k)n=(i+k+bs.length)%bs.length;else return;
      e.preventDefault();show(n,'key');bs[n].focus()});
  });
  function route(){var c=cards.filter(function(c){return '#'+c.id===location.hash})[0];if(!c)return false;show(cards.indexOf(c),'link');
    var more=$('details',c);if(more)more.open=true;goTo(c,false);return true}
  show(0);route();
  addEventListener('hashchange',route);
  d.addEventListener('click',function(e){var a=e.target.closest('a[href*="#division-"]');if(!a||a.pathname!==location.pathname)return;
    e.preventDefault();history.pushState(null,'',a.hash);setMenu(false);route()});
});

/* ------------------------------------------------ 4 What We Do: the flywheel. The Economic Engine for Women in the centre;
   Build, Own, Amplify, Protect around it, lit one by one as the visitor scrolls through the stages (Target-deck style). */
$$('.au-wheel').forEach(function(wheel){
  var stages=$$('.au-stage',wheel);if(stages.length<2)return;
  var centre=$('.au-wheel-center',wheel),words=(centre?centre.textContent:'').trim().split(/\s+/);
  var lines=words.length>3?[words.slice(0,2).join(' '),words.slice(2,words.length-2).join(' '),words.slice(-2).join(' ')]:[words.join(' ')];
  var C=200,R=148,n=stages.length,NS='http://www.w3.org/2000/svg';
  var svg='<svg viewBox="0 0 400 400" role="group" aria-label="The ASSET-U Flywheel"><defs><marker id="ah0" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#0F8B8D"/></marker><marker id="ah1" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#C99425"/></marker></defs>'+
    '<circle class="ring" cx="200" cy="200" r="'+R+'"/><circle class="hub" cx="200" cy="200" r="76"/><text class="hub-t">'+lines.map(function(l,i){return '<tspan x="200" y="'+(200+(i-(lines.length-1)/2)*20+5)+'">'+l+(i<lines.length-1?' ':'')+'</tspan>'}).join('')+'</text>';
  function at(deg){var r=deg*Math.PI/180;return (C+R*Math.cos(r)).toFixed(1)+' '+(C+R*Math.sin(r)).toFixed(1)}
  stages.forEach(function(s,i){var a0=-90+i*360/n+19,a1=-90+(i+1)*360/n-22;svg+='<path class="sweep s'+(i%2)+'" data-i="'+i+'" pathLength="1" d="M'+at(a0)+'A'+R+' '+R+' 0 0 1 '+at(a1)+'" marker-end="url(#ah'+(i%2)+')"/>'});
  stages.forEach(function(s,i){
    var a=-Math.PI/2+i*2*Math.PI/n,x=C+R*Math.cos(a),y=C+R*Math.sin(a),name=($('.au-stage-name',s)||s).textContent.trim();
    svg+='<g class="node" data-i="'+i+'" data-s="'+name.toLowerCase()+'" role="button" tabindex="0" aria-label="'+name+'"><circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="44"/><text x="'+x.toFixed(1)+'" y="'+(y+4.5).toFixed(1)+'">'+name+'</text></g>';
  });
  var dial=d.createElement('div');dial.className='au-dial';dial.innerHTML=svg+'</svg>';wheel.insertBefore(dial,wheel.firstChild);
  wheel.closest('section').classList.add('js-wheel');
  var nodes=$$('.node',dial),sweeps=$$('.sweep',dial),cur=-1,seen=false;
  function light(i){if(i===cur)return;cur=i;
    stages.forEach(function(s,k){s.classList.toggle('on',k===i)});
    nodes.forEach(function(g,k){g.classList.toggle('on',k===i);if(k===i)g.setAttribute('aria-current','step');else g.removeAttribute('aria-current')});
    sweeps.forEach(function(p,k){p.classList.toggle('on',k<=i)});
    if(!seen){seen=true;AU.track('flywheel_view',{})}
  }
  light(0);
  if(G)stages.forEach(function(s,i){ScrollTrigger.create({trigger:s,start:'top center',end:'bottom center',onToggle:function(t){if(t.isActive)light(i)}})});
  function pick(g){var i=+g.dataset.i;light(i);goTo(stages[i],true);AU.track('flywheel_click',{stage:g.getAttribute('aria-label')})}
  nodes.forEach(function(g){g.addEventListener('click',function(){pick(g)});g.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(g)}})});
});

/* ------------------------------------------------ 5 Who We Serve: pointing at a persona lights her picture inside the U */
$$('.au-serve').forEach(function(sec){
  var col=$('.au-collage',sec),tiles=col?$$('figure',col):[],cards=$$('.au-persona',sec);if(!tiles.length)return;
  cards.forEach(function(c,i){
    function on(){if(!tiles[i])return;col.classList.add('focus');tiles.forEach(function(t,k){t.classList.toggle('lit',k===i)})}
    function off(){col.classList.remove('focus');tiles.forEach(function(t){t.classList.remove('lit')})}
    c.addEventListener('mouseenter',on);c.addEventListener('mouseleave',off);c.addEventListener('focusin',on);c.addEventListener('focusout',off);
  });
});

/* ------------------------------------------------ 6 Micro Masterclasses: each class, once, as it comes into view (wireframe TRACK: mml_class_view) */
if('IntersectionObserver' in window){var cio=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;cio.unobserve(e.target);
  AU.track('mml_class_view',{class:((($('.au-course-h',e.target)||{}).textContent)||'').trim().slice(0,80)})})},{rootMargin:'0px 0px -30% 0px'});
  $$('.au-course').forEach(function(c){cio.observe(c)})}

/* ------------------------------------------------ 6 Micro Masterclasses: Questions (wireframe TRACK: faq_expand) */
$$('details.au-faq').forEach(function(q){q.addEventListener('toggle',function(){
  if(q.open)AU.track('faq_expand',{question:((($('summary',q)||{}).textContent)||'').trim().slice(0,80)})})});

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

/* ------------------------------------------------ scroll reveal (Copy Doc v2 motion): section headers, cards and tiles fade in and rise 16px as they
   come into view, 80ms apart, and the gold hairline under each label draws. Only what is still below the screen when the page opens;
   once shown, it stays. Off with reduced motion. */
(function(){
  if(calm||!G)return;
  var sel='.au-fig,.au-women,.au-team,.au-houses,.au-impact,.au-eyebrow,.au-section-h,.au-statement,.au-lead,.au-intro,.au-band-h,.au-focus-item,.au-stat,.au-persona,.au-course,.au-leader,.au-tabs,.au-quote';
  var vh=innerHeight,items=$$(sel,$('main')||d).filter(function(n){
    if(n.closest('.au-door,.au-hero,details,dialog'))return false;var r=n.getBoundingClientRect();return r.height>0&&r.top>vh});
  if(!items.length)return;
  items.forEach(function(n){n.setAttribute('data-rv','')});root.classList.add('rv-on');
  ScrollTrigger.batch(items,{start:'top 92%',once:true,onEnter:function(batch){batch.forEach(function(n,i){n.style.setProperty('--rv-d',Math.min(i,5)*80+'ms');n.classList.add('in')})}});
})();

if(G&&!calm)$$('.au-gap,.au-org').forEach(function(n){n.classList.add('wait');ScrollTrigger.create({trigger:n,start:'top 72%',once:true,onEnter:function(){n.classList.add('go')}})});
addEventListener('beforeprint',function(){$$('img[loading=lazy]').forEach(function(i){i.loading='eager'})});
})();

/* ------------------------------------------------ The numbers, V1's movement: the balls count what the words say, tied to the scroll.
   30 balls = $30 trillion. Then 100 balls = 100%: 39.2 turn turquoise, then only 6.2 stay. Without motion the words simply sit on the page. */
(function(){
var d=document,sec=d.querySelector('.au-balls');
if(!sec||matchMedia('(prefers-reduced-motion:reduce)').matches||!window.IntersectionObserver)return;
var stage=sec.querySelector('.au-balls-stage'),cv=d.createElement('canvas'),key=d.createElement('p'),cx=cv.getContext('2d');if(!cx)return;
cv.setAttribute('aria-hidden','true');key.className='au-ball-key';key.setAttribute('aria-hidden','true');stage.appendChild(cv);stage.appendChild(key);sec.classList.add('on');
var N=100,W=0,H=0,dpr=1,small=false,seed=5;function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
var far=[];for(var i=0;i<N;i++)far.push({x:(rnd()<.5?-1:1)*(1.1+rnd()*1.3),z:rnd()*14-2});
function sprite(stops,rim){var c=d.createElement('canvas');c.width=c.height=160;var g=c.getContext('2d'),r=g.createRadialGradient(58,48,6,80,80,78);
  stops.forEach(function(s){r.addColorStop(s[0],s[1])});g.fillStyle=r;g.beginPath();g.arc(80,80,78,0,6.2832);g.fill();
  g.strokeStyle=rim;g.lineWidth=1.5;g.stroke();
  var b=g.createRadialGradient(80,150,4,80,150,60);b.addColorStop(0,'rgba(255,255,255,.35)');b.addColorStop(1,'rgba(255,255,255,0)');g.globalCompositeOperation='source-atop';g.fillStyle=b;g.fillRect(0,0,160,160);return c}
var pearl=sprite([[0,'#fff'],[.4,'#F3ECE2'],[.8,'#D9CCBB'],[1,'#B9A996']],'rgba(165,148,128,.6)'),teal=sprite([[0,'#BDF0EE'],[.28,'#2FB3B5'],[.72,'#0F8B8D'],[1,'#075F61']],'rgba(7,95,97,.5)');
function size(){W=stage.clientWidth;H=stage.clientHeight;small=W<760;dpr=Math.min(2,devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr}
function cl(v){return v<0?0:v>1?1:v}function ez(u){return u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2}
function lay(i,cols,rows,n){var c=Math.floor(i/rows),r=i%rows;return {x:(c-(cols-1)/2)*1.2,z:r*1.25,on:i<n}}
var D=14,CH=14,wA,wB;
function scale(cols,rows){var depth=(rows-1)*1.25;return Math.min(.88*W/(cols*1.2),(small?.44:.5)*H/(CH*(1-D/(D+depth))+1.4),small?58:66)}
function paint(){
  var r=sec.getBoundingClientRect(),top=parseFloat(getComputedStyle(stage).top)||0,span=sec.offsetHeight-stage.offsetHeight,t=span>0?cl((top-r.top)/span):0;
  var a=small?[6,5]:[10,3],b=small?[10,10]:[20,5],sA=scale(a[0],a[1]),sB=scale(b[0],b[1]);
  var gather=cl((t+.06)/.2),fill=cl((t-.17)/.14),re=cl((t-.42)/.18),up=cl((t-.6)/.06),down=cl((t-.76)/.12);
  cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,H);
  var s=sA+(sB-sA)*ez(re),F=s*D,y0=H*.9-CH*s,list=[],lit=30+(39.2-30)*up-(39.2-6.2)*ez(down);
  for(var i=0;i<N;i++){
    var A=lay(i,a[0],a[1],30),B=lay(i,b[0],b[1],N),edge=W/2/s,x,z,al;
    if(i<30){var g=ez(cl((gather-(i%7)*.03)/.82)),fx=far[i].x*edge*1.4;x=fx+(A.x-fx)*g;z=far[i].z+(A.z-far[i].z)*g}
    else{x=far[i].x*edge*1.6;z=B.z}
    var q=ez(cl((re-(i%9)*.02)/.84));x+=(B.x-x)*q;z+=(B.z-z)*q;z=Math.max(-3,z);
    al=t<.6?(i<30?cl(fill*30-i):0):cl(lit-i);
    list.push({x:x,z:z,al:al});
  }
  list.sort(function(p,q){return q.z-p.z});
  list.forEach(function(p){var k=F/(D+p.z),X=W/2+p.x*k,Y=y0+CH*k-.5*k,R=.5*k;if(X<-R||X>W+R)return;
    var gr=cx.createRadialGradient(0,0,0,0,0,R);gr.addColorStop(0,'rgba(60,45,35,.26)');gr.addColorStop(1,'rgba(60,45,35,0)');
    cx.save();cx.translate(X+R*.12,Y+R*.95);cx.scale(1.15,.34);cx.fillStyle=gr;cx.beginPath();cx.arc(0,0,R,0,6.2832);cx.fill();cx.restore();
    cx.drawImage(pearl,X-R,Y-R,R*2,R*2);if(p.al>0){cx.globalAlpha=p.al;cx.drawImage(teal,X-R,Y-R,R*2,R*2);cx.globalAlpha=1}});
  sec.classList.toggle('a',t<.46);sec.classList.toggle('b',t>=.5);sec.classList.toggle('b1',t>=.6&&t<.8);sec.classList.toggle('b2',t>=.8);
  var kt=t<.48?'1 ball = $1 trillion':t<.78?'1 ball = 1% of U.S. firms':'1 ball = 1% of the revenue';if(key.textContent!==kt)key.textContent=kt;
}
var busy=false,live=false;function ask(){if(live&&!busy){busy=true;requestAnimationFrame(function(){busy=false;paint()})}}
size();paint();
new IntersectionObserver(function(e){live=e[0].isIntersecting;ask()},{rootMargin:'20% 0px'}).observe(sec);
addEventListener('scroll',ask,{passive:true});addEventListener('resize',function(){size();paint()});addEventListener('load',function(){size();paint()});
})();
/* Micro Masterclasses page: choose a skill */
(function(){var b=[].slice.call(document.querySelectorAll('.m-filter button')),rows=[].slice.call(document.querySelectorAll('.m-rows li')),none=document.querySelector('.m-none');
b.forEach(function(x){x.addEventListener('click',function(){var f=x.dataset.f,n=0;b.forEach(function(y){y.setAttribute('aria-pressed',y===x)});rows.forEach(function(r){r.hidden=!!f&&r.dataset.skill!==f;if(!r.hidden)n++});none.hidden=n>0})})})();
