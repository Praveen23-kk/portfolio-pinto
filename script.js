// Some browsers open local PDFs in the viewer instead of saving the file.
const download = document.querySelector('.download');
if (download.protocol === 'file:') {
  const label = 'Open the PDF in a new tab to save a copy';
  download.title = label;
  download.setAttribute('aria-label', label);
}

// The sound switch is opt-in. Navigation and dragging do not depend on audio.
const sound = document.querySelector('.sound');
const paperFlick = document.querySelector('#paper-flick');
const pinTap = document.querySelector('#pin-tap');
const soundKey = 'portfolio.deskSound';
let currentCue;
let soundOn = false;

function setSound(enabled) {
  soundOn = enabled;
  sound.setAttribute('aria-pressed', String(enabled));
  sound.querySelector('.sound-state').textContent = enabled ? 'on' : 'off';
  if (!enabled) currentCue?.pause();
  try { sessionStorage.setItem(soundKey, enabled ? 'on' : 'off'); } catch {}
}

function playCue(cue) {
  if (!soundOn || document.hidden) return;
  currentCue?.pause();
  currentCue = cue;
  cue.currentTime = 0;
  cue.play().catch(error => {
    // Changing tracks or muting can interrupt a pending play request.
    if (error.name !== 'AbortError' && currentCue === cue) setSound(false);
  });
}

try {
  if (sessionStorage.getItem(soundKey) === 'on') setSound(true);
} catch {
  // Private browsing and local files can restrict storage.
}
sound.hidden = false;
sound.addEventListener('click', () => {
  setSound(!soundOn);
  if (soundOn) playCue(pinTap);
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) currentCue?.pause();
});

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('.section-nav a').forEach(link => {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    playCue(paperFlick);
    const heading = document.getElementById(link.hash.slice(1));
    if (!reducedMotion.matches) {
      heading?.animate?.([{ translate: '0 3px', opacity: .75 }, { translate: '0 0', opacity: 1 }],
        { duration: 150, easing: 'ease-out' });
    }
  });
});

const pins = [...document.querySelectorAll('[data-pin]')];
const reset = document.querySelector('.reset');
const desk = document.querySelector('.desk');
const protectedAreas = [...document.querySelectorAll('.paper, .note, .coffee-pin, .desk-controls')];
const desktop = matchMedia('(min-width:1100px)');
const positions = new Map();
const home = { x: 0, y: 0 };
const gap = 6;
let active;

document.documentElement.classList.add('enhanced');

function showOffset(pin, offset) {
  pin.style.setProperty('--dx', offset.x + 'px');
  pin.style.setProperty('--dy', offset.y + 'px');
}

// Ignore a pin's original position when checking its new, rotated outline.
function validPosition(pin) {
  const rect = pin.getBoundingClientRect();
  if (rect.left < gap || rect.right > document.documentElement.clientWidth - gap ||
      rect.top < desk.getBoundingClientRect().top ||
      rect.bottom > desk.getBoundingClientRect().bottom) return false;
  return [...protectedAreas, ...pins].every(other => {
    if (other === pin) return true;
    const area = other.getBoundingClientRect();
    return rect.right + gap <= area.left || rect.left >= area.right + gap ||
           rect.bottom + gap <= area.top || rect.top >= area.bottom + gap;
  });
}

function settle(pin) {
  if (reducedMotion.matches) return;
  pin.firstElementChild.animate?.([
    { transform: 'translateY(-4px) scale(1.05)' },
    { transform: 'translateY(0) scale(1)' }
  ], { duration: 120, easing: 'ease-out' });
}

function finishDrag(drop = false) {
  if (!active) return;
  const { pin, id, start, moved, offset, outside } = active;
  active = undefined;
  pin.classList.remove('dragging', 'invalid');
  if (pin.hasPointerCapture(id)) pin.releasePointerCapture(id);
  if (!moved) return;

  if (!drop || outside || !validPosition(pin)) {
    showOffset(pin, start);
    return;
  }
  if (offset.x || offset.y) positions.set(pin, offset);
  else positions.delete(pin);
  reset.hidden = !positions.size;
  settle(pin);
  playCue(pinTap);
}

function resetPins() {
  finishDrag();
  for (const pin of positions.keys()) showOffset(pin, home);
  positions.clear();
  reset.hidden = true;
}

function movePin(event) {
  if (!active || active.id !== event.pointerId) return;
  const { pin, start, pageX, pageY } = active;
  const dx = event.pageX - pageX, dy = event.pageY - pageY;
  if (!active.moved && Math.hypot(dx, dy) < 4) return;
  active.moved = true;
  pin.classList.add('dragging');
  // Keep the preview inside the page even when the pointer leaves the window.
  const b = active.bounds;
  const x = Math.max(b.left, Math.min(dx, b.right));
  const y = Math.max(b.top, Math.min(dy, b.bottom));
  active.outside = x !== dx || y !== dy;
  active.offset = { x: start.x + x, y: start.y + y };
  showOffset(pin, active.offset);
  pin.classList.toggle('invalid', active.outside || !validPosition(pin));
}

pins.forEach(pin => {
  pin.addEventListener('pointerdown', event => {
    if (!desktop.matches || active || event.button !== 0 || !event.isPrimary ||
        !['mouse', 'pen'].includes(event.pointerType)) return;
    pin.setPointerCapture(event.pointerId);
    const rect = pin.getBoundingClientRect();
    const mat = desk.getBoundingClientRect();
    const bounds = {
      left: gap - rect.left,
      right: document.documentElement.clientWidth - gap - rect.right,
      top: mat.top - rect.top,
      bottom: mat.bottom - rect.bottom
    };
    active = { pin, id: event.pointerId, bounds, start: positions.get(pin) || home,
      pageX: event.pageX, pageY: event.pageY, moved: false };
  });
  pin.addEventListener('pointermove', movePin);
  pin.addEventListener('pointerup', event => {
    if (active?.id !== event.pointerId) return;
    movePin(event);
    finishDrag(true);
  });
  for (const type of ['pointercancel', 'lostpointercapture']) {
    pin.addEventListener(type, event => {
      if (active?.id === event.pointerId) finishDrag();
    });
  }
});
reset.addEventListener('click', () => {
  resetPins();
  sound.focus({ preventScroll: true });
});
window.addEventListener('blur', () => finishDrag());
window.addEventListener('keydown', event => {
  if (event.key === 'Escape') finishDrag();
});

// A changed layout can put a previously safe pin over a link or another pin.
function recheckPins() {
  finishDrag();
  if (!desktop.matches || [...positions.keys()].some(pin => !validPosition(pin))) resetPins();
}
window.addEventListener('resize', recheckPins);
if ('ResizeObserver' in window) {
  const observer = new ResizeObserver(recheckPins);
  observer.observe(desk);
  observer.observe(document.querySelector('.note'));
}

// Keep the mail link usable on its own, including when clipboard access is blocked.
const copyEmail = document.querySelector('.copy-email');
const address = document.querySelector('.address');
const copyStatus = document.querySelector('.copy-status');
const copyLabel = copyEmail.querySelector('span');
let copyTimeout;

copyEmail.hidden = false;
copyEmail.addEventListener('click', async () => {
  clearTimeout(copyTimeout);
  copyStatus.textContent = '';
  copyEmail.classList.remove('copied');
  try {
    await navigator.clipboard.writeText(address.textContent.trim());
    copyEmail.classList.add('copied');
    copyLabel.textContent = 'Copied';
    copyStatus.textContent = 'Email address copied.';
    copyTimeout = setTimeout(() => {
      copyStatus.textContent = '';
      copyEmail.classList.remove('copied');
      copyLabel.textContent = 'Copy email';
    }, 2500);
  } catch {
    copyLabel.textContent = 'Copy email';
    const selection = window.getSelection();
    if (selection) selection.selectAllChildren(address);
    copyStatus.textContent = 'Copy the address above manually.';
  }
});
