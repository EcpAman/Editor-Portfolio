/* ============ LOADING SCREEN — sutera.ch inspired ============ */
(function () {
  const loader = document.getElementById('loader');
  const numEl = document.getElementById('loader-num');
  const canvas = document.getElementById('loader-canvas');
  const main = document.getElementById('main');

  // 3D wireframe icosahedron
  let renderer, scene, camera, mesh;
  function initThree() {
    if (!window.THREE) return;
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(canvas.clientWidth || window.innerWidth, canvas.clientHeight || window.innerHeight, false);
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.z = 4;
    const geo = new THREE.IcosahedronGeometry(1.4, 1);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.15 });
    mesh = new THREE.Mesh(geo, mat);
    scene.add(mesh);
    resize();
    window.addEventListener('resize', resize);
    tick();
  }
  function resize() {
    if (!renderer) return;
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  function tick() {
    if (!renderer) return;
    requestAnimationFrame(tick);
    mesh.rotation.x += 0.004;
    mesh.rotation.y += 0.006;
    renderer.render(scene, camera);
  }

  // easeInOut curve
  function easeInOut(t) { return t < 0.5 ? 2*t*t : 1 - Math.pow(-2*t + 2, 2)/2; }

  // Counter
  let pct = 0;
  const duration = 2600; // ms total
  const start = performance.now();
  function step(now) {
    const elapsed = now - start;
    const t = Math.min(elapsed / duration, 1);
    pct = Math.floor(easeInOut(t) * 100);
    numEl.textContent = pct;
    if (mesh) {
      const s = 1 + (pct / 100) * 0.4;
      mesh.scale.set(s, s, s);
      mesh.material.opacity = 0.15 + (pct / 100) * 0.25;
    }
    if (t < 1) requestAnimationFrame(step);
    else finish();
  }

  function finish() {
    setTimeout(() => {
      // reverse flash 100 → 0 in 400ms
      const t0 = performance.now();
      const dur = 400;
      function rev(now) {
        const t = Math.min((now - t0) / dur, 1);
        numEl.textContent = Math.floor(100 - t * 100);
        if (t < 1) requestAnimationFrame(rev);
        else exit();
      }
      requestAnimationFrame(rev);
    }, 300);
  }

  function exit() {
    loader.classList.add('is-fade');
    setTimeout(() => {
      loader.classList.add('is-out');
      main.classList.add('is-in');
      document.dispatchEvent(new CustomEvent('loader:done'));
    }, 80);
    setTimeout(() => {
      loader.style.display = 'none';
    }, 1400);
  }

  function boot() {
    initThree();
    requestAnimationFrame(step);
  }

  if (document.readyState === 'complete') boot();
  else window.addEventListener('load', boot);
})();
