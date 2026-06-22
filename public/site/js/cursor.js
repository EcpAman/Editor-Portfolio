/* ============ CUSTOM CURSOR + MAGNETIC BUTTONS ============ */
(function () {
  const isCoarse = window.matchMedia('(pointer:coarse)').matches || window.innerWidth < 768;
  if (isCoarse) return;

  const dot = document.getElementById('cursor-dot');
  const ring = document.getElementById('cursor-ring');
  let mx = window.innerWidth / 2, my = window.innerHeight / 2;
  let rx = mx, ry = my;
  let rafFlag = false;

  window.addEventListener('mousemove', (e) => {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = `translate(${mx}px, ${my}px)`;
    if (!rafFlag) { rafFlag = true; requestAnimationFrame(syncMouse); }
  });
  function syncMouse() { rafFlag = false; }

  function loop() {
    rx += (mx - rx) * 0.12;
    ry += (my - ry) * 0.12;
    ring.style.transform = `translate(${rx}px, ${ry}px)` + (ring.classList.contains('is-down') ? ' scale(.7)' : '');
    requestAnimationFrame(loop);
  }
  loop();

  // hover states
  function bind() {
    document.querySelectorAll('a, button, [data-cursor]').forEach((el) => {
      if (el.__cursorBound) return;
      el.__cursorBound = true;
      const isCard = el.dataset.cursor === 'card';
      el.addEventListener('mouseenter', () => {
        ring.classList.add('is-link');
        dot.classList.add('is-hide');
        if (isCard) ring.classList.add('is-card');
      });
      el.addEventListener('mouseleave', () => {
        ring.classList.remove('is-link','is-card');
        dot.classList.remove('is-hide');
      });
    });
  }
  bind();
  // re-bind after dynamic injection
  document.addEventListener('content:ready', bind);

  window.addEventListener('mousedown', () => { dot.classList.add('is-down'); ring.classList.add('is-down'); });
  window.addEventListener('mouseup', () => { dot.classList.remove('is-down'); ring.classList.remove('is-down'); });

  // Magnetic buttons
  document.querySelectorAll('[data-magnet]').forEach((el) => {
    const strength = 0.35;
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width/2)) * strength;
      const y = (e.clientY - (r.top + r.height/2)) * strength;
      el.style.transform = `translate(${x}px, ${y}px)`;
    });
    el.addEventListener('mouseleave', () => { el.style.transform = ''; });
  });
})();
