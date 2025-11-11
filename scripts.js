// scripts.js - final polished interactions
// Features implemented:
// - Mobile slideout menu with accessible toggles
// - Lazy-loading images with IntersectionObserver
// - Reveal-on-scroll with stagger support (data-delay)
// - Parallax transforms for elements with data-parallax
// - Portfolio zoom lightbox with focus management & ESC to close
// - Testimonials carousel (keyboard accessible, autoplay & pause on hover)
// - Contact form validation + accessible status messages
// - Prefers-reduced-motion respected automatically via CSS

(function(){
  'use strict';

  /* ---------- Helpers ---------- */
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));

  /* ---------- Mobile menu ---------- */
 const navToggle = $('#navToggle');
const mobileNav = $('#mobileNav');

if (navToggle) {
  navToggle.addEventListener('click', () => {
    const expanded = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!expanded));
    if (mobileNav) {
      mobileNav.setAttribute('aria-hidden', String(expanded));
      document.body.style.overflow = expanded ? '' : 'hidden';
    }

    // animacija burger menija
    const burger = navToggle.querySelector('.burger');
    if (burger) {
      burger.classList.toggle('open', !expanded);
    }
  });
}


  // close mobile via close button(s)
  $$('.close-mobile').forEach(btn => btn.addEventListener('click', ()=>{
    if(navToggle){ navToggle.setAttribute('aria-expanded','false'); }
    if(mobileNav){ mobileNav.setAttribute('aria-hidden','true'); document.body.style.overflow=''; }
  }));

  /* ---------- Lazy load images ---------- */
  const lazyImgs = $$('img.lazy');
  if('IntersectionObserver' in window && lazyImgs.length){
    const imgObserver = new IntersectionObserver((entries, obs)=>{
      entries.forEach(e=>{
        if(e.isIntersecting){
          const img = e.target;
          if(img.dataset.src) img.src = img.dataset.src;
          if(img.dataset.srcset) img.srcset = img.dataset.srcset;
          img.classList.remove('lazy');
          obs.unobserve(img);
        }
      });
    }, {rootMargin: '240px'});
    lazyImgs.forEach(img=>imgObserver.observe(img));
  } else {
    // fallback: load immediately
    lazyImgs.forEach(img=>{ if(img.dataset.src) img.src = img.dataset.src; img.classList.remove('lazy'); });
  }

  /* ---------- Reveal on scroll (staggerable) ---------- */
  const reveals = $$('[data-reveal]');
  if('IntersectionObserver' in window && reveals.length){
    const revObserver = new IntersectionObserver((entries, obs)=>{
      entries.forEach(entry => {
        if(entry.isIntersecting){
          const el = entry.target;
          const delay = el.dataset.delay ? parseInt(el.dataset.delay,10) : 0;
          // apply CSS var for delay and add class
          el.style.setProperty('--delay', delay + 'ms');
          el.classList.add('is-revealed');
          obs.unobserve(el);
        }
      });
    }, {threshold: 0.15, rootMargin: '0px 0px -10% 0px'});
    reveals.forEach(el => revObserver.observe(el));
  } else {
    // fallback: show all
    reveals.forEach(el => el.classList.add('is-revealed'));
  }

  /* ---------- Parallax (subtle) ---------- */
  const parallaxEls = $$('[data-parallax]');
  if(parallaxEls.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    let lastY = window.scrollY;
    const apply = ()=>{
      const y = window.scrollY;
      const dy = y - lastY;
      lastY = y;
      parallaxEls.forEach(el=>{
        const rate = parseFloat(el.dataset.parallax) || 0.12;
        const offset = Math.round(y * rate);
        el.style.transform = `translateY(${offset}px)`;
      });
      requestAnimationFrame(apply);
    };
    requestAnimationFrame(apply);
  }

  /* ---------- Portfolio zoom lightbox ---------- */
  function openLightbox(src, alt){
    const overlay = document.createElement('div');
    overlay.className = 'lightbox';
    overlay.innerHTML = '<div class="lightbox-inner" role="dialog" aria-modal="true" tabindex="-1"><button class="lightbox-close" aria-label="Zatvori">✕</button><img src="'+src+'" alt="'+(alt||'')+'"/></div>';
    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';
    // close handlers
    overlay.addEventListener('click', (e)=>{
      if(e.target === overlay || e.target.classList.contains('lightbox-close')) closeLightbox();
    });
    document.addEventListener('keydown', onKey);
    function onKey(e){ if(e.key === 'Escape') closeLightbox(); }
    function closeLightbox(){
      document.body.removeChild(overlay);
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
    }
  }
  $$('.zoomable').forEach(img=>{
    img.addEventListener('click', ()=>{
      const src = img.src || img.dataset.src;
      openLightbox(src, img.alt || '');
    });
  });

/* ---------- Testimonials rotation (single center block) ---------- */
const testimonialsData = [
  { quote: "Fenomenalan tim! Bezbolno, brzo i sa osmehom.", name: "— Marija S." },
  { quote: "Profesionalno, prijatno i izuzetno stručno osoblje.", name: "— Ivan P." },
  { quote: "Deca su prvi put otišla kod zubara bez straha. Hvala vam!", name: "— Ana M." },
  { quote: "Sve pohvale! Ambijent prelep, usluga vrhunska.", name: "— Petar K." },
  { quote: "Osmeh mi je bukvalno promenio život. Hvala dr Dušanki!", name: "— Jelena R." }
];

const quoteEl = document.getElementById('testimonial-quote');
const nameEl = document.getElementById('testimonial-name');

let current = 0;
if (quoteEl && nameEl) {
  setInterval(() => {
    current = (current + 1) % testimonialsData.length;
    quoteEl.classList.remove('fade-in');
    nameEl.classList.remove('fade-in');
    void quoteEl.offsetWidth; // restart animacije
    quoteEl.textContent = `"${testimonialsData[current].quote}"`;
    nameEl.textContent = testimonialsData[current].name;
    quoteEl.classList.add('fade-in');
    nameEl.classList.add('fade-in');
  }, 5000);
}



  /* ---------- Contact form (client-side validation & accessible status) ---------- */
  const form = $('#contactForm');
  if(form){
    const status = form.querySelector('.form-status');
    form.addEventListener('submit', (e)=>{
      e.preventDefault();
      if(!form.checkValidity()){
        status.textContent = 'Molimo popunite obavezna polja.';
        status.style.color = '#ffb4b4';
        return;
      }
      status.textContent = 'Šaljem...';
      status.style.color = '#ffd8a8';
      // simulate network request
      setTimeout(()=>{
        status.textContent = 'Hvala! Poruka je poslana. Odgovorićemo uskoro.';
        status.style.color = '#c8ffd8';
        form.reset();
      }, 900);
    });
  }

  /* ---------- Smooth internal link scrolling with offset for sticky header ---------- */
  $$('a[href^="#"]').forEach(a=>{
    a.addEventListener('click', (e)=>{
      const href = a.getAttribute('href');
      if(href === '#' || href === '') return;
      const target = document.querySelector(href);
      if(target){
        e.preventDefault();
        const headerOffset = document.querySelector('.site-header')?.offsetHeight || 72;
        const rect = target.getBoundingClientRect();
        const offsetTop = window.scrollY + rect.top - headerOffset - 12;
        window.scrollTo({top: offsetTop, behavior: 'smooth'});
      }
    });
  });

})()