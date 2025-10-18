// Preloader: hide after 5 seconds or when page fully loaded
(function(){
  const pre = document.getElementById('preloader');
  function hide(){
    if(!pre) return;
    pre.style.transition = 'opacity .35s ease';
    pre.style.opacity = '0';
    setTimeout(()=>pre.remove(),400);
  }
  // Safety timeout
  window.addEventListener('load',()=>setTimeout(hide,200));
  setTimeout(hide,5000);
})();

// Simple hash navigation + focus management for accessibility
(function(){
  const navButtons = document.querySelectorAll('.nav-link');
  function activateHash(hash){
    if(!hash) hash = '#home';
    const target = document.querySelector(hash);
    if(target){
      // move focus for screen readers
      target.focus();
      history.replaceState(null,'',hash);
    }
  }

  navButtons.forEach(btn=>{
    btn.addEventListener('click',()=>{
      const h = btn.getAttribute('data-target');
      activateHash(h);
    });
  });

  window.addEventListener('hashchange',()=>activateHash(location.hash));
  // initial
  if(location.hash) activateHash(location.hash);
})();

// Helpers used by inline onclicks
function openPrograms(){
  const el = document.getElementById('programs');
  if(el) el.scrollIntoView({behavior:'smooth',block:'start'});
  // set hash for deep linking
  history.replaceState(null,'','#programs');
}

function scrollToSection(sel){
  try{document.querySelector(sel).scrollIntoView({behavior:'smooth'});}catch(e){}
}

// Mobile-only: remove primary nav buttons (Home, Programs, About, Contact) and restore on larger screens
(function(){
  const nav = document.querySelector('nav');
  if(!nav) return;

  const primaryTargets = ['#home','#programs','#about','#contact'];
  let originalLinks = Array.from(nav.querySelectorAll('.nav-link')).filter(btn => primaryTargets.includes(btn.getAttribute('data-target')));
  let clones = originalLinks.map(l => l.cloneNode(true));
  let removed = false;

  function attachNavBehavior(btn){
    btn.addEventListener('click', ()=>{
      const target = btn.getAttribute('data-target');
      if(target) location.hash = target;
    });
  }

  // attach behavior to any initial originals (helps when restoring from clone)
  originalLinks.forEach(attachNavBehavior);

  function updateNavForViewport(){
    const isMobile = window.matchMedia('(max-width:720px)').matches;
    const cta = nav.querySelector('.cta');

    if(isMobile && !removed){
      // delete original primary links from DOM
      originalLinks.forEach(l => l.remove());
      removed = true;
      return;
    }

    if(!isMobile && removed){
      // restore clones before CTA (or at end if CTA missing)
      const insertBefore = cta || null;
      clones.forEach(cl => {
        const newBtn = cl.cloneNode(true);
        attachNavBehavior(newBtn);
        if(insertBefore) nav.insertBefore(newBtn, insertBefore);
        else nav.appendChild(newBtn);
      });

      // refresh references for future removals
      originalLinks = Array.from(nav.querySelectorAll('.nav-link')).filter(btn => primaryTargets.includes(btn.getAttribute('data-target')));
      clones = originalLinks.map(l => l.cloneNode(true));
      removed = false;
    }
  }

  // run once and on resize/orientation change
  updateNavForViewport();
  window.addEventListener('resize', updateNavForViewport);
  window.addEventListener('orientationchange', updateNavForViewport);
})();

// Sync select and radio inputs for program choice depending on viewport
(function(){
  const select = document.getElementById('program');
  const radios = document.querySelectorAll('.program-radios input[type="radio"]');
  if(!select || radios.length===0) return;

  function setSelectFromRadio(){
    const checked = document.querySelector('.program-radios input[type="radio"]:checked');
    if(checked) select.value = checked.value;
  }

  function setRadioFromSelect(){
    const val = select.value;
    radios.forEach(r=> r.checked = (r.value === val));
  }

  // When radio changes, update select
  radios.forEach(r=> r.addEventListener('change', ()=>{
    setSelectFromRadio();
  }));

  // When select changes, update radios
  select.addEventListener('change', ()=>{
    setRadioFromSelect();
  });

  // Enable/disable controls based on viewport so form submits only the active control
  function updateEnabled(){
    const isMobile = window.matchMedia('(max-width:720px)').matches;
    if(isMobile){
      select.setAttribute('disabled','disabled');
      radios.forEach(r=> r.removeAttribute('disabled'));
    } else {
      select.removeAttribute('disabled');
      radios.forEach(r=> r.setAttribute('disabled','disabled'));
    }
  }

  // initial sync and setup
  setRadioFromSelect();
  updateEnabled();
  window.addEventListener('resize', updateEnabled);
  window.addEventListener('orientationchange', updateEnabled);
})();
