// Carrousel des projets à images (print, event, record) : un seul script pour
// les trois types, chargé une fois par Work.astro.
// - clic ou Entrée / Espace sur le titre : ouvre et ferme le projet ;
// - flèches et compteur (1/2…) ;
// - clic sur l'image, ou Entrée / Espace : agrandissement.

document.querySelectorAll<HTMLElement>('.work').forEach((work) => {
  const slidesEl = work.querySelector<HTMLElement>('[data-slides]');
  const frame = work.querySelector<HTMLElement>('[data-frame]');
  if (!slidesEl || !frame) return;

  const slides = [...slidesEl.children] as HTMLElement[];
  const total = slides.length;

  work.querySelector('.work-line')?.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('a')) return;
    work.classList.toggle('expanded');
    work.querySelector('.work-toggle')?.setAttribute('aria-expanded', String(work.classList.contains('expanded')));
  });
  // Clavier : Entrée ou Espace sur le titre ouvre et ferme le projet.
  work.querySelector('.work-toggle')?.addEventListener('keydown', (e) => {
    const key = (e as KeyboardEvent).key;
    if (key !== 'Enter' && key !== ' ') return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).click();
  });

  // Reveals the arrows: without JS they would render but do nothing.
  work.dataset.ready = '';

  const still = window.matchMedia('(prefers-reduced-motion: reduce)');

  // A clone of slide 0, appended after the real last slide, so stepping
  // "next" off the end scrolls one more slide-width forward — like the
  // real first slide is already right there — instead of smooth-scrolling
  // all the way back across every slide in between. Once that scroll
  // settles, an untransitioned jump swaps it for the real slide 0 as
  // domIndex 0; because the clone is pixel-identical, nothing visibly
  // changes. (Only this direction: the ask was specifically about running
  // off the end, not the symmetric case going backward off the start.)
  let hasClone = false;
  if (total > 1) {
    slidesEl.append(slides[0].cloneNode(true));
    hasClone = true;
  }

  const domIndex = () => Math.round(slidesEl.scrollLeft / slidesEl.clientWidth);
  // Wraps the clone (domIndex === total) back to real slide 0 for anything
  // that indexes into `slides` (the lightbox's "active" slide).
  const current = () => domIndex() % total;

  const goToIndex = (i: number) => {
    const next = (i + total) % total;
    slidesEl.scrollTo({ left: next * slidesEl.clientWidth, behavior: still.matches ? 'auto' : 'smooth' });
  };

  // Unlike goToIndex, steps by one DOM position at a time without
  // pre-wrapping — so stepping forward from the real last slide can land
  // on the trailing clone rather than jumping straight back to domIndex 0.
  const step = (direction: 1 | -1) => {
    const target = domIndex() + direction;
    const wrapped = hasClone && direction < 0 && target < 0 ? total - 1 : target;
    slidesEl.scrollTo({ left: wrapped * slidesEl.clientWidth, behavior: still.matches ? 'auto' : 'smooth' });
  };

  if (hasClone) {
    slidesEl.addEventListener('scrollend', () => {
      if (domIndex() === total) slidesEl.scrollLeft = 0;
    });
  }

  // Compteur (1/2…) mis à jour au défilement.
  if (total > 1) {
    const count = work.querySelector<HTMLElement>('[data-count]');
    if (count) count.textContent = `1/${total}`;
    slidesEl.addEventListener('scroll', () => {
      if (count) count.textContent = `${current() + 1}/${total}`;
    });
  }

  work.querySelector('[data-prev]')?.addEventListener('click', () => step(-1));
  work.querySelector('[data-next]')?.addEventListener('click', () => step(1));

  // Clic sur l'image (ou Entrée / Espace au clavier) : agrandissement.
  // Tracked locally rather than re-derived from current() each time:
  // goToIndex's scroll is animated, so scrollLeft hasn't caught up yet.
  const openFull = () => {
    let i = current();
    (window as any).openLightbox(
      () => slides[i],
      (direction: 1 | -1) => {
        i = (i + direction + total) % total;
        goToIndex(i);
      }
    );
  };
  frame.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('.nav')) return;
    openFull();
  });
  slidesEl.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    openFull();
  });
});