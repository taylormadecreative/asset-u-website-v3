/* The flywheel (12/12 deck): the Target-style wheel in the V2 colours, standing still. Pointing at a stage, on the wheel or in the
   list, or tapping it, shows what that stage does: its point fills teal and the gold line runs round from Build to the stage after it.
   Without this script every description shows, under its stage. */
(function(){
var s=document.querySelector('.fly');if(!s)return;
var rt,lis=[].slice.call(s.querySelectorAll('.fw-li')),nodes=[].slice.call(s.querySelectorAll('.fw-node')),arc=s.querySelector('.fw-arc'),cur=0;
function set(i,how){
  if(i===cur&&how!=='init')return;cur=i;
  lis.forEach(function(l,j){l.classList.toggle('on',j===i);l.querySelector('.fw-stage').setAttribute('aria-expanded',j===i?'true':'false')});
  nodes.forEach(function(n,j){n.classList.toggle('on',j===i)});
  if(arc)arc.style.strokeDashoffset=String(1-(i+1)/4);
  if(how!=='init'){clearTimeout(rt);rt=setTimeout(function(){if(window.ScrollTrigger)ScrollTrigger.refresh()},520)}   /* the section's height changed */
  if(how&&how!=='init'&&window.AU&&AU.track)AU.track('flywheel_stage',{stage:lis[i].querySelector('b').textContent.replace(':',''),how:how});
}
var fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
lis.forEach(function(l,i){
  var b=l.querySelector('.fw-stage');
  b.addEventListener('click',function(){set(i,'tap')});
  b.addEventListener('focus',function(){set(i,'focus')});
  if(fine)l.addEventListener('mouseenter',function(){set(i,'hover')});
});
nodes.forEach(function(n,i){
  n.addEventListener('click',function(){set(i,'tap')});
  if(fine)n.addEventListener('mouseenter',function(){set(i,'hover')});
});
/* the closed stages close at once on arrival (so the page is measured at its real height), and slide only when someone points or taps */
s.classList.add('fw-still','fw-on');set(0,'init');
requestAnimationFrame(function(){requestAnimationFrame(function(){s.classList.remove('fw-still')})});
})();
