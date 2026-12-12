/* 12/12 deck: the divisions drop down to their blurbs; every brand is clickable (live sites open, the rest open the holding panel);
   the closing's Partner With Us opens V1's partner form. Without this script every blurb shows and the panels stay shut. */
(function(){
'use strict';
var d=document,$=function(s,c){return (c||d).querySelector(s)},$$=function(s,c){return [].slice.call((c||d).querySelectorAll(s))};
function track(e,p){if(window.AU&&AU.track)AU.track(e,p||{})}

/* a dialog that locks the page while open and gives focus back to what opened it */
function modal(dlg){
  var opener=null;
  dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()});
  $$('.x',dlg).forEach(function(x){x.addEventListener('click',function(){dlg.close()})});
  dlg.addEventListener('close',function(){d.body.classList.remove('locked');if(opener&&opener.focus&&d.contains(opener))opener.focus({preventScroll:true})});
  return function(from){opener=from||d.activeElement;if(!dlg.open){dlg.showModal();d.body.classList.add('locked')}};
}

/* ---------------- What we do: one flywheel, four divisions */
/* anything that opens or closes changes the page's height: measure the scroll positions again once it has settled */
var rt;function remeasure(){clearTimeout(rt);rt=setTimeout(function(){if(window.ScrollTrigger)ScrollTrigger.refresh()},520)}
d.addEventListener('toggle',remeasure,true);

var sec=$('.dv-sec');
if(sec){
  sec.classList.add('dv-still','dv-on');      /* closed at once on arrival; they slide only when tapped */
  requestAnimationFrame(function(){requestAnimationFrame(function(){sec.classList.remove('dv-still')})});
  $$('.dv-btn',sec).forEach(function(b){
    b.addEventListener('click',function(){
      var dv=b.closest('.dv'),open=b.getAttribute('aria-expanded')!=='true';
      b.setAttribute('aria-expanded',open?'true':'false');dv.classList.toggle('open',open);remeasure();
      if(open)track('division_open',{division:b.textContent.replace('▾','').trim()});
    });
  });
  /* a link to one division (the footer's) opens it */
  function fromHash(){var m=/^#division-([\w-]+)$/.exec(location.hash);if(!m)return;var dv=d.getElementById('division-'+m[1]),b=dv&&$('.dv-btn',dv);
    if(b&&b.getAttribute('aria-expanded')!=='true')b.click()}
  fromHash();addEventListener('hashchange',fromHash);
}

/* ---------------- the holding panel, for every brand whose site is still being built */
var hold=$('#hold');
if(hold&&window.HTMLDialogElement){
  var openHold=modal(hold),title=$('#hold-t'),from=null;
  d.addEventListener('click',function(e){
    var b=e.target.closest('[data-hold]');if(!b)return;
    from=b;title.textContent=b.getAttribute('data-hold');openHold(b);
    track('hold_open',{name:b.getAttribute('data-hold')});
  });
  /* Join the community: the panel closes, then the newsletter opens; closing that returns to the brand */
  $('a[href="#subscribe"]',hold).addEventListener('click',function(e){
    if(!window.AU||!AU.openNewsletter)return;
    e.preventDefault();e.stopPropagation();
    var back=from;hold.close();track('subscribe_click',{label:'Join the community',location:'hold'});AU.openNewsletter(back);
  });
}

/* ---------------- Connect: Partner With Us opens V1's partner form (the fields the deck lists) */
var dlg=$('#partner'),opener=$('#openPartner');
if(dlg&&opener&&window.HTMLDialogElement){
  var openPartner=modal(dlg);
  opener.addEventListener('click',function(){openPartner(opener);var f=$('#partner-0',dlg);if(f)f.focus()});
  var form=$('form[data-au-form]',dlg);if(form&&window.AU&&AU.bindForm)AU.bindForm(form);
}
})();
