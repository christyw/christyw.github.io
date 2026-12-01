if (location.pathname === '/') {
  const previousSections = new Map([
    ['#writing', '/writing/'], ['#sunrise-card', '/writing/a-sunrise-hike/'],
    ['#reading', '/bookshelf/'], ['#playground', '/playground/'],
    ['#now', '/now/'], ['#about', '/about/'], ['#interests', '/about/#interests']
  ]);
  function openPreviousSection() {
    const destination = previousSections.get(location.hash);
    if (destination) location.replace(destination);
  }
  openPreviousSection();
  window.addEventListener('hashchange', openPreviousSection);
}

const theme = document.querySelector('.theme');
const root = document.documentElement;
theme.hidden = false;
theme.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
theme.addEventListener('click', () => {
  const mode = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = mode;
  theme.setAttribute('aria-pressed', String(mode === 'dark'));
  try { localStorage.setItem('cw-theme', mode); } catch {}
});

const writingPoint = document.querySelector('.headline-period');
if (writingPoint && typeof Element.prototype.animate === 'function') {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let zoom;
  writingPoint.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || motion.matches) return;
    event.preventDefault();
    if (zoom) return;

    const {left, top, width, height} = writingPoint.getBoundingClientRect();
    const x = left + width / 2;
    const y = top + height / 2;
    const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    zoom = document.createElement('div');
    zoom.className = 'point-zoom';
    zoom.setAttribute('aria-hidden', 'true');
    Object.assign(zoom.style, {left: left + 'px', top: top + 'px', width: width + 'px', height: height + 'px'});
    document.body.append(zoom);
    const animation = zoom.animate([
      {transform: 'scale(1)'},
      {transform: 'scale(' + Math.max(1, (reach * 2 + 4) / width) + ')'}
    ], {duration: 520, easing: 'cubic-bezier(.65, 0, .35, 1)', fill: 'forwards'});
    animation.finished.then(
      () => location.assign(writingPoint.href),
      () => { if (zoom?.isConnected) location.assign(writingPoint.href); }
    );
  });
  window.addEventListener('pageshow', () => {
    zoom?.remove();
    zoom = undefined;
  });
}

const filters = document.querySelector('.filters');
if (filters) {
  const search = document.querySelector('#writing-query');
  const category = document.querySelector('#writing-category');
  const entries = [...document.querySelectorAll('[data-entry]')];
  const count = document.querySelector('.archive-count');
  const empty = document.querySelector('.archive-empty');
  function filterWriting() {
    const words = search.value.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
    let visible = 0;
    for (const entry of entries) {
      entry.hidden = Boolean(category.value && entry.dataset.category !== category.value) ||
        !words.every(word => entry.dataset.search.toLocaleLowerCase().includes(word));
      if (!entry.hidden) visible++;
    }
    count.textContent = visible === 1 ? '1 piece' : visible + ' pieces';
    empty.hidden = visible > 0;
  }
  filters.hidden = false;
  filters.addEventListener('input', filterWriting);
  filters.addEventListener('submit', event => {
    event.preventDefault();
    filterWriting();
  });
  filterWriting();
}

const progress = document.querySelector('.reading-progress span');
if (progress) {
  const essay = document.querySelector('.essay');
  function updateProgress() {
    const distance = essay.getBoundingClientRect().bottom + window.scrollY - window.innerHeight;
    const ratio = distance > 0 ? Math.min(1, Math.max(0, window.scrollY / distance)) : 1;
    progress.style.transform = 'scaleX(' + ratio + ')';
  }
  window.addEventListener('scroll', updateProgress, {passive:true});
  window.addEventListener('resize', updateProgress);
  window.addEventListener('load', updateProgress, {once:true});
  updateProgress();
}

function openLinkedBook() {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.matches('details.book')) target.open = true;
}
openLinkedBook();
window.addEventListener('hashchange', openLinkedBook);

for (const image of document.querySelectorAll('.book-cover img')) {
  const showFallback = () => { image.hidden = true; };
  if (image.complete && !image.naturalWidth) showFallback();
  image.addEventListener('error', showFallback, {once:true});
}
