const pins = [...document.querySelectorAll('[data-pin]')];
const reset = document.querySelector('.reset');
const desktop = matchMedia('(min-width:1100px)');
document.documentElement.classList.add('enhanced');
const positions = new Map();
let active;

function setPosition(pin, x, y) {
  positions.set(pin, { x, y });
  pin.style.setProperty('--dx', x + 'px');
  pin.style.setProperty('--dy', y + 'px');
}
function clamp(pin, x, y) {
  const rect = pin.getBoundingClientRect();
  const current = positions.get(pin) || { x: 0, y: 0 };
  const left = rect.left + scrollX - current.x;
  const top = rect.top + scrollY - current.y;
  const limit = (value, min, max) => Math.min(Math.max(value, min), max);
  setPosition(pin, limit(x, 6-left, document.documentElement.clientWidth-left-rect.width-6),
    limit(y, 6-top, document.body.scrollHeight-top-rect.height-6));
}
function resetPins() {
  pins.forEach(pin => setPosition(pin, 0, 0));
  reset.hidden = true;
}
function finish(event) {
  if (!active || event.pointerId !== active.id) return;
  const { pin, id } = active;
  active = undefined;
  pin.classList.remove('dragging');
  if (pin.hasPointerCapture(id)) pin.releasePointerCapture(id);
}
pins.forEach(pin => {
  pin.addEventListener('pointerdown', event => {
    if (!desktop.matches || active || event.button !== 0) return;
    const start = positions.get(pin) || { x: 0, y: 0 };
    active = { pin, id: event.pointerId, start, pageX: event.pageX, pageY: event.pageY, moved: false };
    pin.setPointerCapture(event.pointerId);
  });
  pin.addEventListener('pointermove', event => {
    if (!active || active.pin !== pin || active.id !== event.pointerId) return;
    const x = event.pageX - active.pageX, y = event.pageY - active.pageY;
    if (!active.moved && Math.hypot(x, y) < 4) return;
    active.moved = true;
    pin.classList.add('dragging');
    clamp(pin, active.start.x + x, active.start.y + y);
    reset.hidden = false;
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => pin.addEventListener(type, finish));
});
reset.addEventListener('click', resetPins);
window.addEventListener('resize', () => {
  if (!desktop.matches) {
    if (active) finish({ pointerId: active.id });
    resetPins();
  } else {
    positions.forEach(({x,y}, pin) => clamp(pin,x,y));
  }
});
