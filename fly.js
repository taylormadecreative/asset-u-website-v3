/* The flywheel. She is the gold pin.
   She travels Build, Own, Amplify, Protect. Each stage lights when she reaches it, its words come up beside the wheel,
   and the line behind her turns gold. Back at Build the loop is closed: all four light, then the next turn begins.
   The diagram itself never moves or zooms. */
(function(){
var d=document,$=function(s,c){return (c||d).querySelector(s)},$$=function(s,c){return [].slice.call((c||d).querySelectorAll(s))};
var fly=$('.fly'),wheel=$('.wheel');if(!fly||!wheel)return;
var calm=matchMedia('(prefers-reduced-motion: reduce)'),pin=$('#pin'),trail=$('#trail'),core=$('#fwcore'),btn=$('.pause',fly),
    stages=$$('.stage',fly),rings=$$('.ring',fly),panels=$$('.fly-panel',fly);
var ORDER=['build','own','amplify','protect'],NAME={build:'Build',own:'Own',amplify:'Amplify',protect:'Protect'};
var T=34000,HOLD=1800,FADE=600,R=240,t=0,last=0,raf=0,phase='run',clock=0,vis=false,paused=false,picked=null,cur='';
fly.classList.add('fly-on');

function show(k,all){
  stages.forEach(function(s){var on=s.dataset.stage===k;s.classList.toggle('on',on);$('button',s).setAttribute('aria-pressed',on)});
  panels.forEach(function(p){p.classList.toggle('on',p.dataset.stage===k)});
  rings.forEach(function(r){r.classList.toggle('on',!!all||r.parentNode.dataset.ring===k)});
  if(core&&NAME[k])core.textContent=NAME[k];
}
function draw(){
  var u=Math.min(t,1),a=(u*360-90)*Math.PI/180;
  pin.setAttribute('transform','translate('+(300+R*Math.cos(a)).toFixed(1)+' '+(300+R*Math.sin(a)).toFixed(1)+')');
  trail.style.strokeDashoffset=(1-u).toFixed(4);
}
function place(){
  draw();if(picked)return;
  var k=ORDER[Math.min(3,Math.floor(t*4+.12))];            /* a stage lights just before she arrives and stays until the next */
  if(k!==cur){cur=k;show(k)}
}
function tick(now){
  raf=0;if(!vis||paused||calm.matches){last=0;return}
  var dt=last?Math.min(now-last,100):0;last=now;
  if(phase==='run'){t+=dt/T;if(t>=1){phase='hold';clock=HOLD;t=1;draw();cur='build';show('build',true)}else place()}
  else if(phase==='hold'){clock-=dt;if(clock<=0){phase='fade';clock=FADE;trail.style.opacity=0}}
  else{clock-=dt;if(clock<=0){phase='run';t=0;cur='';trail.style.strokeDashoffset=1;trail.style.opacity=1;place()}}
  raf=requestAnimationFrame(tick);
}
function sync(){if(vis&&!paused&&!calm.matches&&!raf){last=0;raf=requestAnimationFrame(tick)}}
function setPause(p){paused=p;btn.textContent=p?'Play the flywheel':'Pause the flywheel';btn.setAttribute('aria-pressed',p);sync()}

btn.addEventListener('click',function(){
  if(paused){picked=null;cur='';if(phase!=='run'||t>=1){phase='run';t=0;trail.style.opacity=1}}
  setPause(!paused);
});
stages.forEach(function(s){$('button',s).addEventListener('click',function(){
  var k=s.dataset.stage;picked=k;cur=k;phase='run';trail.style.opacity=1;t=ORDER.indexOf(k)/4;draw();show(k);setPause(true);
})});

if(calm.matches){pin.style.display='none';trail.style.display='none';show('build')}
else{pin.setAttribute('opacity',1);place()}
if('IntersectionObserver' in window)new IntersectionObserver(function(es){vis=es[0].isIntersecting;sync()},{threshold:.25}).observe(wheel);else{vis=true;sync()}
})();
