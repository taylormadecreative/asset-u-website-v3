/* The two wheels, standing still (12/12 deck, 12/13): the flywheel, and Who we serve, which works the same way.
   Pointing at a stage or an audience, on the wheel or in the list, or tapping it, shows it: its circle fills teal and its words open.
   The gold line has one job on each wheel. On the flywheel it runs round from Build to the stage after it (the cycle).
   On Who we serve it slides round the ring to the audience you chose (ASSET-U at the centre, the audiences round it).
   Without this script every description shows, under its name. */
(function(){
[].forEach.call(document.querySelectorAll('[data-fw]'),function(s){
  var kind=s.getAttribute('data-fw'),rt,cur=0,off=null;
  var lis=[].slice.call(s.querySelectorAll('.fw-li')),nodes=[].slice.call(s.querySelectorAll('.fw-node')),arc=s.querySelector('.fw-arc'),n=lis.length;
  if(!n)return;
  function line(i){
    if(!arc)return;
    if(kind==='flywheel'){arc.style.strokeDashoffset=String(1-(i+1)/n);return}
    var t=1/8-i/n;                                 /* a quarter of the ring, centred on the audience; the short way round */
    if(off!==null){while(t-off>.5)t-=1;while(off-t>.5)t+=1}
    off=t;arc.style.strokeDashoffset=String(t);
  }
  function set(i,how){
    if(i===cur&&how!=='init')return;cur=i;
    lis.forEach(function(l,j){l.classList.toggle('on',j===i);l.querySelector('.fw-stage').setAttribute('aria-expanded',j===i?'true':'false')});
    nodes.forEach(function(x,j){x.classList.toggle('on',j===i)});
    line(i);
    if(how!=='init'){clearTimeout(rt);rt=setTimeout(function(){if(window.ScrollTrigger)ScrollTrigger.refresh()},520)}   /* the section's height may have changed */
    if(how&&how!=='init'&&window.AU&&AU.track)AU.track(kind==='flywheel'?'flywheel_stage':'audience_select',{stage:lis[i].querySelector('b').textContent.replace(':',''),how:how});
  }
  var fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
  lis.forEach(function(l,i){
    var b=l.querySelector('.fw-stage');
    b.addEventListener('click',function(){set(i,'tap')});
    b.addEventListener('focus',function(){set(i,'focus')});
    if(fine)l.addEventListener('mouseenter',function(){set(i,'hover')});
  });
  nodes.forEach(function(x,i){
    x.addEventListener('click',function(){set(i,'tap')});
    if(fine)x.addEventListener('mouseenter',function(){set(i,'hover')});
  });
  /* the closed ones close at once on arrival (so the page is measured at its real height), and slide only when someone points or taps */
  s.classList.add('fw-still','fw-on');set(0,'init');
  requestAnimationFrame(function(){requestAnimationFrame(function(){s.classList.remove('fw-still')})});
});
})();
