/* The numbers film: the picture follows the scroll. Three transitions on one screen (12/12 deck): the first two keep the spheres
   as their picture (their figures are pending); the third is the FY2031 plan target, built up in nine steps.
   The counter shows each running total and nothing in between: it moves one whole step at a time, as its bar rises.
   Without this script, with motion turned off, or on a data-saving connection, the page keeps its stills and the whole chart. */
(function(){
var film=document.querySelector('.film');if(!film)return;
var ver=(document.currentScript&&(document.currentScript.src.split('?')[1]||''));ver=ver?'?'+ver:'';   /* the page version, so a new set of pictures is never served from an old cache */
var conn=navigator.connection;
if(matchMedia('(prefers-reduced-motion:reduce)').matches||(conn&&conn.saveData)||!window.CSS||!CSS.supports('width','1cqw')||!('IntersectionObserver' in window))return;
var $=function(s){return film.querySelector(s)};
var stage=$('.film-stage'),cv=$('canvas'),cx=cv&&cv.getContext('2d');if(!stage||!cx)return;

/* the scroll, in hundredths of a screen: a clip plays across its length, a hold rests on the last picture, the count raises the bars */
var CLIPS=['gather','fill','reform','own','earn'];
var SEG=[['gather',80],['hold',15],['fill',60],['hold',35],['reform',80],['hold',10],['own',55],['hold',30],['earn',55],['hold',35],['count',150],['hold',45]];
var small=matchMedia('(max-width:760px)').matches,pre=small?'m-':'d-';
var counts=(film.getAttribute(small?'data-m':'data-d')||'').split(',').map(Number),N={},ok=true;
CLIPS.forEach(function(k,i){N[k]=counts[i];if(!(N[k]>1))ok=false});if(!ok)return;
var STEPS=(film.getAttribute('data-steps')||'').split(',').map(Number).filter(function(v){return v>0});
if(small){cv.width=960;cv.height=540}
var at=0,start={},len={};
SEG.forEach(function(s){s[2]=at;if(s[0]!=='hold'){start[s[0]]=at;len[s[0]]=s[1]}at+=s[1]});
var TOTAL=at;

/* pictures: nothing loads until the section is near; then in scroll order, with the frame on screen first */
var imgs={},queue=[],active=0,begun=false;
CLIPS.forEach(function(k){imgs[k]=[]});
function load(k,i){active++;var im=new Image();im.decoding='async';
  im.onload=im.onerror=function(){active--;if(im.naturalWidth){imgs[k][i]=im;if(live)ask()}pump()};
  im.src='img/film/'+k+'/'+pre+('00'+(i+1)).slice(-3)+'.webp'+ver}
function pump(){while(active<6&&queue.length){var q=queue.shift();load(q[0],q[1])}}
function begin(){if(begun)return;begun=true;CLIPS.forEach(function(k){for(var i=0;i<N[k];i++)queue.push([k,i])});pump()}
function first(k,i){for(var j=0;j<queue.length;j++)if(queue[j][0]===k&&queue[j][1]===i){queue.unshift(queue.splice(j,1)[0]);pump();return}}
function best(k,i){                               /* the frame asked for, or the nearest earlier one that has arrived */
  for(var c=CLIPS.indexOf(k);c>=0;c--){var a=imgs[CLIPS[c]];for(var j=c===CLIPS.indexOf(k)?i:N[CLIPS[c]]-1;j>=0;j--)if(a[j])return a[j]}
  return null}

var el={s1:$('.film-s1'),s2:$('.film-s2'),s3:$('.film-s3'),f1:$('.film-f1'),f2:$('.film-f2'),count:$('.film-count')};
var bars=[].slice.call(film.querySelectorAll('.film-bars li'));
function on(e,v){if(e)e.classList.toggle('on',!!v)}
function cl(v){return v<0?0:v>1?1:v}
var topOff=0,shown=null,step=-1;
function measure(){topOff=parseFloat(getComputedStyle(stage).top)||0}
function paint(){
  var span=film.offsetHeight-stage.offsetHeight,t=span>0?cl((topOff-film.getBoundingClientRect().top)/span)*TOTAL:0;
  var clip=CLIPS[0],f=0,last=CLIPS[0];
  for(var i=0;i<SEG.length;i++){var s=SEG[i],isClip=CLIPS.indexOf(s[0])>=0;if(isClip)last=s[0];
    if(t>=s[2]&&(t<s[2]+s[1]||i===SEG.length-1)){clip=last;f=isClip?Math.min(N[clip]-1,Math.round((t-s[2])/s[1]*(N[clip]-1))):N[clip]-1;break}}
  if(begun&&!imgs[clip][f])first(clip,f);
  var im=best(clip,f);if(im&&im!==shown){cx.drawImage(im,0,0,cv.width,cv.height);shown=im}

  function p(k){return cl((t-start[k])/len[k])}
  var g=p('gather'),rf=p('reform'),ow=p('own'),ct=(t-start.count)/len.count;
  on(el.s1,rf<.2);on(el.f1,g>.5);
  on(el.s2,rf>=.2&&ct<=0);on(el.f2,ow>.5);
  on(el.s3,ct>.02);film.classList.toggle('film-s3-on',ct>0);
  /* one step for each eighth of the count, so the ninth bar lands with a little scroll to spare */
  var n=ct<=.02?0:Math.min(STEPS.length,1+Math.floor((ct-.02)/.085));
  if(n!==step){step=n;bars.forEach(function(b,j){b.classList.toggle('up',j<n);b.classList.toggle('now',j===n-1)});
    if(el.count&&n)el.count.textContent='$'+STEPS[n-1]+'M'}
}
var tick=false,live=false;
function ask(){if(!tick){tick=true;requestAnimationFrame(function(){tick=false;paint()})}}

film.style.setProperty('--film-len',TOTAL);film.classList.add('film-on');measure();paint();
new IntersectionObserver(function(es,o){if(es[0].isIntersecting){begin();o.disconnect()}},{rootMargin:'150% 0px'}).observe(film);
new IntersectionObserver(function(es){live=es[0].isIntersecting;if(live)ask()}).observe(film);
addEventListener('scroll',function(){if(live)ask()},{passive:true});
addEventListener('resize',function(){measure();shown=null;ask()});
addEventListener('pageshow',ask);
})();
