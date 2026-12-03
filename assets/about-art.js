for (const gallery of document.querySelectorAll('[data-art-gallery]')) {
  const track = gallery.querySelector('.art-track');
  const works = [...track.children];
  const controls = gallery.querySelector('.art-controls');
  const previous = gallery.querySelector('[data-art-prev]');
  const next = gallery.querySelector('[data-art-next]');
  const position = gallery.querySelector('[data-art-position]');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0;

  function updatePosition() {
    const left = track.scrollLeft;
    index = works.reduce((nearest, work, i) =>
      Math.abs(work.offsetLeft - left) < Math.abs(works[nearest].offsetLeft - left) ? i : nearest, 0);
    const text = (index + 1) + ' / ' + works.length;
    if (position.textContent !== text) position.textContent = text;
    previous.disabled = index === 0;
    next.disabled = index === works.length - 1;
  }

  function scrollToWork(target) {
    track.scrollTo({left: works[target].offsetLeft, behavior: reduceMotion.matches ? 'auto' : 'smooth'});
  }

  previous.addEventListener('click', () => scrollToWork(Math.max(0, index - 1)));
  next.addEventListener('click', () => scrollToWork(Math.min(works.length - 1, index + 1)));
  track.addEventListener('scroll', updatePosition, {passive: true});
  window.addEventListener('resize', updatePosition);
  controls.hidden = false;
  updatePosition();
}
