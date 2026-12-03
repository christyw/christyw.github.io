const looking = document.querySelector('[data-looking-controls]');
const reveal = looking.querySelector('[data-reveal]');
const labels = document.getElementById('art-labels');
const lookArtwork = document.getElementById('look-artwork');
looking.hidden = false;

function showLabel(show) {
  labels.hidden = !show;
  lookArtwork.querySelector('figcaption').hidden = !show;
  reveal.setAttribute('aria-expanded', String(show));
  reveal.textContent = show ? 'Hide the labels' : 'Reveal the labels';
}

reveal.addEventListener('click', () => showLabel(labels.hidden));

const minute = document.querySelector('[data-minute-controls]');
const clock = minute.querySelector('[data-timer]');
const prompt = minute.querySelector('[data-prompt]');
const toggle = minute.querySelector('[data-timer-toggle]');
const reset = minute.querySelector('[data-timer-reset]');
const prompts = [
  'Notice a color. See where else it appears.',
  'Follow the edge of a shape. See where it takes you.',
  'Look at a part of the painting you’ve passed over.'
];
const duration = 60_000;
let remaining = duration;
let deadline = 0;
let ticker = null;
minute.hidden = false;

function renderMinute() {
  const seconds = Math.ceil(remaining / 1000);
  clock.textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  const stage = Math.min(2, Math.floor((duration - remaining) / 20_000));
  const message = remaining ? prompts[stage] : 'That’s a minute. What did you notice near the end?';
  if (prompt.textContent !== message) prompt.textContent = message;
  toggle.textContent = ticker !== null ? 'Pause' : remaining === duration ? 'Start' : remaining ? 'Resume' : 'Start again';
  reset.disabled = ticker === null && remaining === duration;
}

function updateMinute() {
  remaining = Math.max(0, deadline - performance.now());
  if (!remaining) stopMinute();
  renderMinute();
}

function stopMinute() {
  window.clearInterval(ticker);
  ticker = null;
}

toggle.addEventListener('click', () => {
  if (ticker !== null) {
    updateMinute();
    stopMinute();
  } else {
    if (!remaining) remaining = duration;
    deadline = performance.now() + remaining;
    ticker = window.setInterval(updateMinute, 200);
  }
  renderMinute();
});

reset.addEventListener('click', () => {
  stopMinute();
  remaining = duration;
  renderMinute();
  toggle.focus();
});
renderMinute();

const taskForm = document.querySelector('[data-small-task]');
const taskInput = taskForm.elements.task;
const stepInput = taskForm.elements.step;
const result = taskForm.querySelector('[data-task-result]');
const storageKey = 'cw-playground-next-step';
taskForm.hidden = false;

function showStep(saved) {
  taskInput.value = saved.task;
  stepInput.value = saved.step;
  result.hidden = false;
  result.textContent = 'First step: ' + saved.step;
}

try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (typeof saved?.task === 'string' && typeof saved.step === 'string') showStep(saved);
} catch {
  // The exercise can still work when browser storage is unavailable.
}

taskForm.addEventListener('submit', event => {
  event.preventDefault();
  const saved = {task: taskInput.value.trim(), step: stepInput.value.trim()};
  if (!saved.task || !saved.step) {
    result.hidden = false;
    result.textContent = 'Enter a task and one small step.';
    return;
  }
  showStep(saved);
  try {
    localStorage.setItem(storageKey, JSON.stringify(saved));
  } catch {
    result.textContent += ' (Shown for this visit.)';
  }
});

taskForm.querySelector('[data-task-clear]').addEventListener('click', () => {
  try { localStorage.removeItem(storageKey); } catch {}
  taskForm.reset();
  result.textContent = '';
  result.hidden = true;
  taskInput.focus();
});

const advice = document.querySelector('[data-advice]');
const cards = [...advice.querySelectorAll('[data-advice-card]')];
const next = advice.querySelector('[data-next-advice]');
const adviceStatus = advice.querySelector('[data-advice-status]');
let card = 0;
next.hidden = false;
adviceStatus.hidden = false;
next.addEventListener('click', () => {
  cards[card].hidden = true;
  cards[card].querySelector('details').open = false;
  card = (card + 1) % cards.length;
  cards[card].hidden = false;
  adviceStatus.textContent = cards[card].querySelector('.play-quote').textContent;
});
const artworks = [...document.querySelectorAll('[data-art-details]')];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

for (const carousel of document.querySelectorAll('[data-art-carousel]')) {
  const picker = carousel.querySelector('[data-art-picker]');
  const previous = picker.querySelector('[data-art-prev]');
  const nextArtwork = picker.querySelector('[data-art-next]');
  const roll = picker.querySelector('[data-art-roll]');
  const figure = carousel.querySelector('figure');
  const stage = figure.querySelector('.art-stage');
  const status = picker.querySelector('[data-art-status]');
  let selected = Number(carousel.dataset.initial);
  let swipeStart;

  function selectArtwork(index, direction = 0) {
    selected = index;
    const [image, caption] = artworks[index].content.cloneNode(true).children;
    stage.replaceChildren(image);
    figure.querySelector('figcaption').replaceWith(caption);
    if (figure === lookArtwork) {
      showLabel(false);
      for (const note of labels.querySelectorAll('details')) note.open = false;
    } else {
      stopMinute();
      remaining = duration;
      renderMinute();
    }
    status.textContent = (selected + 1) + ' / ' + artworks.length;
    if (!reduceMotion.matches) {
      image.animate([
        {transform: `translateX(${direction * 14}%)`, opacity: 0},
        {transform: 'translateX(0)', opacity: 1}
      ], {duration: 260, easing: 'cubic-bezier(.2,.75,.25,1)'});
    }
  }

  function step(direction) {
    selectArtwork((selected + direction + artworks.length) % artworks.length, direction);
  }

  previous.addEventListener('click', () => step(-1));
  nextArtwork.addEventListener('click', () => step(1));
  roll.addEventListener('click', () => {
    const draw = Math.floor(Math.random() * (artworks.length - 1));
    selectArtwork(draw >= selected ? draw + 1 : draw);
  });
  picker.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    step(event.key === 'ArrowLeft' ? -1 : 1);
  });

  stage.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'touch' || !event.isPrimary) return;
    swipeStart = {id: event.pointerId, x: event.clientX, y: event.clientY};
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener('pointerup', event => {
    if (swipeStart?.id !== event.pointerId) return;
    const x = event.clientX - swipeStart.x;
    const y = event.clientY - swipeStart.y;
    swipeStart = null;
    if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.4) step(x < 0 ? 1 : -1);
  });
  stage.addEventListener('pointercancel', () => { swipeStart = null; });
  picker.hidden = artworks.length < 2;
}
