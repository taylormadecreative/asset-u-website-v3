/* The flywheel, as in the Target deck: the wheel turns so the step being read sits at the top, its point fills,
   the gold line travels the ring, and the step's name and words come up beside it.
   Wide screens: the page holds still and the scroll moves through the four steps. Elsewhere, or with motion off: tap a step. */
(function(){
var d=document,$=function(s,c){return (c||d).querySelector(s)},$$=function(s,c){return [].slice.call((c||d).querySelectorAll(s))};
var fly=$('.fly'),wheel=fly&&$('.wheel',fly);if(!fly||!wheel)return;
var calm=matchMedia('(prefers-reduced-motion: reduce)'),wide=matchMedia('(min-width:1101px) and (min-height:700px)');
var run=$('.fly-run',fly),stage=$('.fly-stage',fly),nodes=$$('.fw-node',fly),arc=$('#fwarc'),core=$('#fwcore'),ghost=$('.fly-ghost',fly),
    panels=$$('.fly-panel',fly),steps=$$('.fly-step',fly);
var NAMES=['Build','Own','Amplify','Protect'],R=240,DUR=1100,idx=-1,rot=0,from=0,to=0,t0=0,raf=0,pinned=false,tick=false;
fly.classList.add('fly-on');
function cl(v){return v<0?0:v>1?1:v}
function ease(x){return 1-Math.pow(1-x,4)}
/* r: how far the wheel has turned, in degrees. Labels sit above the top point and below the other three, as in the deck. */
function place(r,show){
  nodes.forEach(function(n,k){
    var a=(k*90+r)*Math.PI/180,x=300+R*Math.sin(a),y=300-R*Math.cos(a),c=Math.max(0,Math.cos(a)),ci=n.firstChild,tx=n.lastChild;
    ci.setAttribute('cx',x.toFixed(1));ci.setAttribute('cy',y.toFixed(1));
    tx.setAttribute('x',x.toFixed(1));tx.setAttribute('y',(y+56-94*c*c).toFixed(1));tx.style.opacity=show;
  });
}
function frame(now){
  raf=0;var p=cl((now-t0)/DUR);rot=from+(to-from)*ease(p);
  place(rot,p<1?cl(1-Math.sin(Math.PI*Math.min(1,p*1.5))*2):1);       /* the labels step aside while the wheel turns */
  if(p<1)raf=requestAnimationFrame(frame);
}
function turn(r){
  if(calm.matches){rot=to=r;place(r,1);return}
  if(r===to&&!raf&&rot===r)return;
  from=rot;to=r;t0=performance.now();if(!raf)raf=requestAnimationFrame(frame);
}
function set(i){
  if(i===idx)return;idx=i;
  nodes.forEach(function(n,k){n.classList.toggle('on',k<=i)});
  panels.forEach(function(p,k){p.classList.toggle('on',k===i)});
  steps.forEach(function(s,k){s.classList.toggle('on',k===i);s.classList.toggle('done',k<i);s.setAttribute('aria-pressed',k===i)});
  core.textContent=NAMES[i];if(ghost)ghost.textContent=NAMES[i];
  turn(-i*90);
}
function span(){return run.offsetHeight-stage.offsetHeight}
function onScroll(){
  tick=false;if(!pinned)return;
  var top=parseFloat(getComputedStyle(stage).top)||0,p=cl((top-run.getBoundingClientRect().top)/Math.max(1,span())),raw=p*4,i=Math.min(3,Math.floor(raw));
  arc.style.strokeDashoffset=(1-p).toFixed(4);
  steps.forEach(function(s,j){s.style.setProperty('--f',cl(raw-j).toFixed(3))});
  set(i);
}
function tap(i){
  if(pinned){
    var top=parseFloat(getComputedStyle(stage).top)||0,y=run.getBoundingClientRect().top+scrollY-top+span()*(i+.5)/4;
    scrollTo({top:y,behavior:calm.matches?'auto':'smooth'});return;
  }
  set(i);arc.style.strokeDashoffset=(1-(i+1)/4).toFixed(4);
  steps.forEach(function(s,j){s.style.setProperty('--f',j<=i?1:0)});
}
function mode(){
  pinned=wide.matches&&!calm.matches;fly.classList.toggle('fly-pin',pinned);
  if(pinned)onScroll();else{var i=idx<0?0:idx;idx=-1;tap(i)}
}
steps.forEach(function(s,i){s.addEventListener('click',function(){tap(i)})});
nodes.forEach(function(n,i){n.addEventListener('click',function(){tap(i)})});
addEventListener('scroll',function(){if(pinned&&!tick){tick=true;requestAnimationFrame(onScroll)}},{passive:true});
addEventListener('resize',function(){if(pinned)onScroll()});
[wide,calm].forEach(function(m){m.addEventListener?m.addEventListener('change',mode):m.addListener(mode)});
place(0,1);mode();
})();
