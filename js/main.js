document.querySelectorAll('a[href="#top"]').forEach(a=>a.addEventListener('click',e=>{
  e.preventDefault();
  window.scrollTo({top:0,behavior:'smooth'});
}));
const burger = document.getElementById('navBurger');
const navLinks = document.getElementById('navLinks');
burger.addEventListener('click',()=>{
  const o = navLinks.classList.toggle('is-open');
  burger.setAttribute('aria-expanded',o);
});
navLinks.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>navLinks.classList.remove('is-open')));
document.getElementById('year').textContent = new Date().getFullYear();
const reveals = document.querySelectorAll('.about__grid,.services__grid,.projects__grid,.testimonials__grid,.cta__inner');
reveals.forEach(el=>el.classList.add('reveal'));
const obs = new IntersectionObserver(entries=>{
  entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-visible');obs.unobserve(e.target);}}); 
},{threshold:0,rootMargin:"0px 0px -40px 0px"});
reveals.forEach(el=>obs.observe(el));

// Filtros por sector y "Ver más" (solo existen en proyectos.html)
const filters = document.getElementById('filters');
if (filters) {
  const PAGE = 9;
  const cards = [...document.querySelectorAll('#projectsGrid .project-card')];
  const more = document.getElementById('projectsMore');
  let cat = 'todos', limit = PAGE;
  const matching = () => cards.filter(c => cat === 'todos' || c.dataset.cat === cat);
  const render = () => {
    const list = matching();
    const shown = new Set(list.slice(0, limit));
    cards.forEach(c => { c.hidden = !shown.has(c); });
    more.hidden = list.length <= limit;
    more.textContent = `Ver más proyectos (${list.length - limit})`;
  };
  filters.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    cat = b.dataset.filter; limit = PAGE;
    filters.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    render();
  });
  more.addEventListener('click', () => {
    const next = matching()[limit];
    limit += PAGE;
    render();
    // El foco pasa a la primera tarjeta nueva para quien navega con teclado
    if (next) { next.tabIndex = -1; next.focus({ preventScroll: true }); }
  });
  filters.hidden = false;
  render();
}

// Visor de imagenes de proyecto (solo existe en proyectos.html)
const lb = document.getElementById('lightbox');
if (lb) {
  const lbImg = document.getElementById('lightboxImg');
  const lbCap = document.getElementById('lightboxCaption');
  const lbClose = document.getElementById('lightboxClose');
  const lbPrev = document.getElementById('lightboxPrev');
  const lbNext = document.getElementById('lightboxNext');
  let items = [], pos = 0, title = '', opener = null;
  const show = i => {
    pos = (i + items.length) % items.length;
    const [src, caption] = items[pos];
    lbImg.src = src;
    lbImg.alt = caption ? `${title}: ${caption}` : title;
    lbCap.textContent = items.length > 1 ? `${title} · ${caption} (${pos + 1}/${items.length})` : title;
  };
  const openLb = card => {
    const img = card.querySelector('.project-card__header img');
    opener = document.activeElement;
    title = card.querySelector('h3').textContent;
    items = card.dataset.gallery ? JSON.parse(card.dataset.gallery) : [[img.getAttribute('src'), '']];
    lbPrev.hidden = lbNext.hidden = items.length < 2;
    show(0);
    lb.hidden = false; document.body.style.overflow = 'hidden';
    lbClose.focus();
  };
  const closeLb = () => {
    lb.hidden = true; document.body.style.overflow = '';
    if (opener) opener.focus({ preventScroll: true });
  };
  document.querySelectorAll('.project-card').forEach(card => {
    card.querySelectorAll('.project-card__header--img,.project-card__more').forEach(el =>
      el.addEventListener('click', () => openLb(card)));
  });
  lbPrev.addEventListener('click', () => show(pos - 1));
  lbNext.addEventListener('click', () => show(pos + 1));
  lbClose.addEventListener('click', closeLb);
  lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLb();
    else if (e.key === 'ArrowLeft') show(pos - 1);
    else if (e.key === 'ArrowRight') show(pos + 1);
    else if (e.key === 'Tab') {
      const f = [lbClose, lbPrev, lbNext].filter(b => !b.hidden);
      e.preventDefault();
      f[(f.indexOf(document.activeElement) + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });
}
