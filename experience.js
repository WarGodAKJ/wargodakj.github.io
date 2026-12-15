const list = document.querySelector('#roles');
const controls = document.querySelector('.experience-controls');
const [previous, next] = controls.querySelectorAll('button');
const slider = controls.querySelector('input');
const status = controls.querySelector('span');
const cards = [...list.children];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let step, visible, current;

function update() {
  current = Math.round(list.scrollLeft / step);
  previous.disabled = current === 0;
  next.disabled = current + visible >= cards.length;
  slider.value = current + 1;
  const label = visible === 1 ? String(current + 1) : (current + 1) + '–' + (current + visible);
  const position = label + ' of ' + cards.length;
  if (status.textContent !== position) status.textContent = position;
  slider.setAttribute('aria-valuetext', position);
}
function measure() {
  step = cards[1].offsetLeft - cards[0].offsetLeft;
  visible = Math.round((list.clientWidth - cards[0].offsetWidth) / step) + 1;
  controls.hidden = visible >= cards.length;
  slider.max = cards.length - visible + 1;
  update();
}
function move(index, animate = true) {
  list.scrollTo({left:index * step, behavior:animate && !reduced.matches ? 'smooth' : 'instant'});
}
previous.onclick = () => move(current - 1);
next.onclick = () => move(current + 1);
slider.oninput = () => move(Number(slider.value) - 1, false);
list.addEventListener('scroll', update, {passive:true});
list.addEventListener('keydown', event => {
  if (event.target !== list || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  move(current + (event.key === 'ArrowRight' ? 1 : -1));
});
measure();
new ResizeObserver(measure).observe(list);
