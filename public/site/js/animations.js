/* ============ LENIS SMOOTH SCROLL + REVEALS + WORK + STATS + 3D CARD TILT + LIGHTBOX + SERVICES 3D + CONTACT ============ */
(function () {
  // ---------- LENIS ----------
  let lenis;
  function initLenis() {
    if (!window.Lenis) return;
    lenis = new Lenis({ duration: 1.2, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
    requestAnimationFrame(raf);
    document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length > 1) {
        const target = document.querySelector(id);
        if (target) { e.preventDefault(); lenis.scrollTo(target, { duration: 1.2 }); }
      }
    }));
  }

  // ---------- REVEALS ----------
  function initReveals() {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          // staggered lines
          en.target.querySelectorAll('.reveal-line').forEach((l, i) => {
            setTimeout(() => l.classList.add('in'), i * 150);
          });
          en.target.querySelectorAll('.reveal').forEach((r, i) => {
            setTimeout(() => r.classList.add('in'), 120 + i * 100);
          });
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.1 });
    document.querySelectorAll('.hero, .photo, .about, .services, .work, .stats, .contact, .reveal-line, .reveal').forEach(el => io.observe(el));
  }

  function fireHero() {
    const hero = document.querySelector('.hero');
    if (!hero) return;
    hero.classList.add('in');
    hero.querySelectorAll('.reveal-line').forEach((l, i) => setTimeout(() => l.classList.add('in'), 200 + i * 150));
    hero.querySelectorAll('.reveal').forEach((r, i) => setTimeout(() => r.classList.add('in'), 250 + i * 120));
  }

  // ---------- SKILLS ----------
  function initSkills() {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          const v = en.target.dataset.value;
          en.target.querySelector('.skill__bar i').style.width = v + '%';
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.3 });
    document.querySelectorAll('.skill').forEach(s => io.observe(s));
  }

  // ---------- WORK CARDS ----------
  const PROJECTS = [
    { name: 'Echoes of Orion', tag: 'Short Film', grad: 'linear-gradient(135deg,#1a1a1f,#2a1f24)' },
    { name: 'Vega Launch Spot', tag: 'Commercial', grad: 'linear-gradient(135deg,#0e1a22,#1f2d36)' },
    { name: 'Lunar Reel 04', tag: 'Reel', grad: 'linear-gradient(135deg,#1c1c1c,#3a2e2a)' },
    { name: 'Nebula Sessions', tag: 'YouTube', grad: 'linear-gradient(135deg,#11141d,#28202e)' },
    { name: 'Black Hole Brief', tag: 'Short Film', grad: 'linear-gradient(135deg,#0a0a0a,#1f1f1f)' },
    { name: 'Pulse Drop', tag: 'Reel', grad: 'linear-gradient(135deg,#1a1e22,#2c2a30)' },
  ];
  function initWork() {
    const grid = document.getElementById('work-grid');
    if (!grid) return;
    grid.innerHTML = PROJECTS.map((p, i) => `
      <div class="card" data-cursor="card" data-i="${i}">
        <div class="card__inner">
          <div class="card__thumb">
            <div class="card__bg" style="background:${p.grad}"></div>
            <div class="card__scan"></div>
            <div class="card__shine"></div>
            <div class="card__play">▶</div>
          </div>
          <div class="card__meta">
            <div class="card__title">${p.name}</div>
            <div class="card__tag">${p.tag.toUpperCase()}</div>
          </div>
        </div>
      </div>
    `).join('');

    grid.querySelectorAll('.card').forEach((card) => {
      const inner = card.querySelector('.card__inner');
      const shine = card.querySelector('.card__shine');
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        const ry = (x - 0.5) * 30;
        const rx = -(y - 0.5) * 30;
        inner.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(20px)`;
        inner.style.boxShadow = '0 30px 80px -20px rgba(0,0,0,.8)';
        shine.style.background = `radial-gradient(circle at ${x*100}% ${y*100}%, rgba(255,255,255,.18), transparent 55%)`;
      });
      card.addEventListener('mouseleave', () => {
        inner.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateZ(0)';
        inner.style.boxShadow = '';
      });
      card.addEventListener('click', () => openLightbox(PROJECTS[parseInt(card.dataset.i)]));
    });

    document.dispatchEvent(new Event('content:ready'));
  }

  // ---------- LIGHTBOX ----------
  function openLightbox(p) {
    const lb = document.getElementById('lightbox');
    document.getElementById('lightbox-title').textContent = p.name + ' · ' + p.tag.toUpperCase();
    lb.classList.add('is-open');
    if (lenis) lenis.stop();
    initLightboxShader();
  }
  function closeLightbox() {
    const lb = document.getElementById('lightbox');
    lb.classList.remove('is-open');
    if (lenis) lenis.start();
  }
  document.getElementById('lightbox-close')?.addEventListener('click', closeLightbox);
  document.getElementById('lightbox')?.addEventListener('click', (e) => { if (e.target.id === 'lightbox') closeLightbox(); });

  let lbRenderer;
  function initLightboxShader() {
    if (lbRenderer || !window.THREE) return;
    const canvas = document.getElementById('lightbox-canvas');
    lbRenderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 16/9, 0.1, 100);
    camera.position.z = 2.5;
    const mat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: `varying vec2 vUv; uniform float uTime;
        void main(){ vUv=uv; vec3 p=position; p.z+=sin(p.x*6.0+uTime)*0.04; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0); }`,
      fragmentShader: `varying vec2 vUv; uniform float uTime;
        void main(){ float g=mix(0.05,0.18,vUv.y+0.2*sin(vUv.x*8.0+uTime*0.5));
          gl_FragColor=vec4(vec3(g),1.0); }`,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.8, 60, 40), mat);
    scene.add(mesh);
    function resize(){ const r=canvas.getBoundingClientRect(); lbRenderer.setSize(r.width, r.height, false); }
    resize(); window.addEventListener('resize', resize);
    const clock = new THREE.Clock();
    (function tick(){ requestAnimationFrame(tick); mat.uniforms.uTime.value = clock.getElapsedTime(); lbRenderer.render(scene, camera); })();
  }

  // ---------- STATS ----------
  function easeOutExpo(t){ return t === 1 ? 1 : 1 - Math.pow(2, -10 * t); }
  function initStats() {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          const target = parseInt(en.target.dataset.target);
          const span = en.target.querySelector('.stat__num span');
          const dur = 2200;
          const t0 = performance.now();
          function step(now){
            const t = Math.min((now - t0) / dur, 1);
            span.textContent = Math.floor(easeOutExpo(t) * target);
            if (t < 1) requestAnimationFrame(step);
          }
          requestAnimationFrame(step);
          initStatCanvas(en.target.querySelector('.stat__canvas'));
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.3 });
    document.querySelectorAll('.stat').forEach(s => io.observe(s));
  }

  function initStatCanvas(canvas) {
    if (!window.THREE || !canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100); camera.position.z = 4;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.02, 16, 100), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.12 }));
    scene.add(ring);
    function resize(){ const r = canvas.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); camera.aspect = r.width/r.height; camera.updateProjectionMatrix(); }
    resize(); window.addEventListener('resize', resize);
    (function tick(){ requestAnimationFrame(tick); ring.rotation.x += 0.003; ring.rotation.y += 0.005; renderer.render(scene, camera); })();
  }

  // ---------- SERVICES 3D ICONS ----------
  function initServices() {
    document.querySelectorAll('.srv').forEach((row) => {
      const canvas = row.querySelector('.srv__canvas');
      if (!canvas || !window.THREE) return;
      let started = false;
      row.addEventListener('mouseenter', () => {
        if (started) return; started = true;
        buildServiceIcon(canvas, row.dataset.icon);
      });
    });
  }
  function buildServiceIcon(canvas, type) {
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 2, 0.1, 100); camera.position.z = 3;
    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const dl = new THREE.DirectionalLight(0xffffff, 1.2); dl.position.set(2,2,3); scene.add(dl);
    let mesh;
    const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, metalness: 0.9 });
    if (type === 'play') {
      const shape = new THREE.Shape();
      shape.moveTo(-0.5,-0.6); shape.lineTo(0.7,0); shape.lineTo(-0.5,0.6); shape.lineTo(-0.5,-0.6);
      mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.2, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04 }), mat);
    } else if (type === 'color') {
      mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.1, 32), mat);
      mesh.rotation.x = Math.PI/2;
    } else if (type === 'bolt') {
      const shape = new THREE.Shape();
      shape.moveTo(0.2,0.8); shape.lineTo(-0.3,0.0); shape.lineTo(0.1,0.0); shape.lineTo(-0.2,-0.8); shape.lineTo(0.4,0.1); shape.lineTo(0.0,0.1); shape.lineTo(0.2,0.8);
      mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.15, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03 }), mat);
    } else {
      mesh = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.9, 0.08), mat);
    }
    scene.add(mesh);
    function resize(){ const r = canvas.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); camera.aspect = r.width/r.height; camera.updateProjectionMatrix(); }
    resize(); window.addEventListener('resize', resize);
    (function tick(){ requestAnimationFrame(tick); mesh.rotation.y += 0.025; mesh.rotation.x += 0.01; renderer.render(scene, camera); })();
  }

  // ---------- CONTACT FORM ----------
  function initContact() {
    const form = document.getElementById('contact-form');
    if (!form) return;
    const btn = form.querySelector('.form__submit');
    const txt = document.getElementById('submit-text');
    const canvas = document.getElementById('form-particles');
    const ctx = canvas.getContext('2d');
    let particles = [];
    function resize() { const r = btn.getBoundingClientRect(); canvas.width = r.width; canvas.height = r.height; }
    resize(); window.addEventListener('resize', resize);
    function burst() {
      const cx = canvas.width/2, cy = canvas.height/2;
      particles = Array.from({length:20}, () => {
        const a = Math.random() * Math.PI * 2;
        const s = 2 + Math.random() * 3;
        return { x:cx, y:cy, vx: Math.cos(a)*s, vy: Math.sin(a)*s, life: 1 };
      });
      requestAnimationFrame(animate);
    }
    function animate() {
      ctx.clearRect(0,0,canvas.width,canvas.height);
      let alive = false;
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.life -= 0.02;
        if (p.life > 0) { alive = true; ctx.fillStyle = `rgba(255,255,255,${p.life})`; ctx.beginPath(); ctx.arc(p.x,p.y,2,0,Math.PI*2); ctx.fill(); }
      });
      if (alive) requestAnimationFrame(animate);
    }
    btn.addEventListener('mouseenter', burst);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      burst();
      txt.textContent = 'Sending...';
      setTimeout(() => { txt.textContent = 'Sent ✓'; setTimeout(() => { txt.textContent = 'Send →'; form.reset(); }, 2000); }, 1200);
    });
  }

  // ---------- BOOT ----------
  function boot() {
    initLenis();
    initReveals();
    initSkills();
    initWork();
    initStats();
    initServices();
    initContact();
  }

  document.addEventListener('loader:done', () => {
    boot();
    fireHero();
  });
})();
