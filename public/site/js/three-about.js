/* ============ ABOUT 3D SCENE + PHOTO SHADER ============ */
(function () {
  if (!window.THREE) return;

  // ---------- ABOUT GLOBE ----------
  const canvas = document.getElementById('about-canvas');
  if (canvas) {
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.z = 4.2;

    const globeMat = new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.15 });
    const globe = new THREE.Mesh(new THREE.SphereGeometry(1.6, 24, 18), globeMat);
    scene.add(globe);

    const inside = new THREE.Group(); scene.add(inside);
    const rings = [];
    for (let i = 0; i < 5; i++) {
      const r = new THREE.Mesh(
        new THREE.TorusGeometry(0.5 + Math.random()*0.6, 0.01, 12, 64),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.3, wireframe: true })
      );
      r.rotation.set(Math.random()*Math.PI, Math.random()*Math.PI, Math.random()*Math.PI);
      r.userData = { sx: 0.002 + Math.random()*0.005, sy: 0.002 + Math.random()*0.005 };
      inside.add(r); rings.push(r);
    }

    // paper planes
    const planes = [];
    function makePlane() {
      const shape = new THREE.Shape();
      shape.moveTo(0, 0.2); shape.lineTo(-0.18, -0.12); shape.lineTo(0, -0.04); shape.lineTo(0.18, -0.12); shape.lineTo(0, 0.2);
      const g = new THREE.ExtrudeGeometry(shape, { depth: 0.02, bevelEnabled: false });
      return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7, side: THREE.DoubleSide }));
    }
    for (let i = 0; i < 3; i++) {
      const p = makePlane();
      p.userData = { radius: 2.0 + i*0.4, speed: 0.4 + i*0.3, angle: Math.random()*Math.PI*2, yOff: (i-1)*0.4 };
      scene.add(p); planes.push(p);
    }

    let speedMul = 1, targetOpacity = 0.15;
    canvas.parentElement.addEventListener('mouseenter', () => { speedMul = 2; targetOpacity = 0.4; });
    canvas.parentElement.addEventListener('mouseleave', () => { speedMul = 1; targetOpacity = 0.15; });

    function resize() {
      const r = canvas.getBoundingClientRect();
      renderer.setSize(r.width, r.height, false);
      camera.aspect = r.width / r.height; camera.updateProjectionMatrix();
    }
    resize(); window.addEventListener('resize', resize);

    const clock = new THREE.Clock();
    function tick() {
      requestAnimationFrame(tick);
      const dt = clock.getDelta();
      globe.rotation.y += 0.002 * speedMul;
      globe.rotation.x += 0.0008 * speedMul;
      globeMat.opacity += (targetOpacity - globeMat.opacity) * 0.1;
      rings.forEach(r => { r.rotation.x += r.userData.sx * speedMul; r.rotation.y += r.userData.sy * speedMul; });
      planes.forEach(p => {
        p.userData.angle += dt * p.userData.speed * speedMul;
        p.position.x = Math.cos(p.userData.angle) * p.userData.radius;
        p.position.z = Math.sin(p.userData.angle) * p.userData.radius;
        p.position.y = p.userData.yOff + Math.sin(p.userData.angle*2)*0.15;
        p.rotation.y = -p.userData.angle + Math.PI/2;
      });
      renderer.render(scene, camera);
    }
    tick();
  }

  // ---------- PHOTO SHADER ----------
  const pcanvas = document.getElementById('photo-canvas');
  if (pcanvas) {
    const renderer = new THREE.WebGLRenderer({ canvas: pcanvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.z = 3;

    // procedural fallback texture (dark vertical gradient with subtle figure silhouette feel)
    const cv = document.createElement('canvas');
    cv.width = 512; cv.height = 700;
    const cx = cv.getContext('2d');
    const g = cx.createLinearGradient(0, 0, 0, cv.height);
    g.addColorStop(0, '#1a1a1d'); g.addColorStop(0.5, '#0e0e10'); g.addColorStop(1, '#050505');
    cx.fillStyle = g; cx.fillRect(0,0,cv.width,cv.height);
    const rg = cx.createRadialGradient(cv.width/2, cv.height*0.45, 30, cv.width/2, cv.height*0.45, 260);
    rg.addColorStop(0,'rgba(255,255,255,.1)'); rg.addColorStop(1,'rgba(255,255,255,0)');
    cx.fillStyle = rg; cx.fillRect(0,0,cv.width,cv.height);
    // grain
    const img = cx.getImageData(0,0,cv.width,cv.height);
    for (let i=0; i<img.data.length; i+=4) { const n = (Math.random()-0.5)*18; img.data[i]+=n; img.data[i+1]+=n; img.data[i+2]+=n; }
    cx.putImageData(img,0,0);
    const tex = new THREE.CanvasTexture(cv);

    // try real image first
    const loader = new THREE.TextureLoader();
    loader.load('https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=900&q=80',
      (t) => { t.colorSpace = THREE.SRGBColorSpace; mat.uniforms.uTex.value = t; },
      undefined,
      () => {}
    );

    const isMobile = window.innerWidth < 768;
    const mat = new THREE.ShaderMaterial({
      uniforms: { uTex: { value: tex }, uTime: { value: 0 }, uMouse: { value: new THREE.Vector2(0,0) }, uAmp: { value: isMobile ? 0.0 : 0.003 } },
      vertexShader: `varying vec2 vUv; uniform float uTime; uniform vec2 uMouse; uniform float uAmp;
        void main(){
          vUv = uv;
          vec3 p = position;
          float w = sin(p.x*8.0 + uTime*1.2 + uMouse.x*3.0) * uAmp
                  + cos(p.y*8.0 + uTime*0.8 + uMouse.y*3.0) * uAmp;
          p.z += w * 40.0;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.0);
        }`,
      fragmentShader: `varying vec2 vUv; uniform sampler2D uTex;
        void main(){
          vec4 c = texture2D(uTex, vUv);
          gl_FragColor = c;
        }`,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.2, 60, 80), mat);
    scene.add(mesh);

    let mx = 0, my = 0;
    window.addEventListener('mousemove', (e) => {
      mx = (e.clientX / innerWidth) * 2 - 1; my = -((e.clientY / innerHeight) * 2 - 1);
    });

    // scroll parallax + amplitude on scroll speed
    let lastScroll = window.scrollY, vel = 0;
    window.addEventListener('scroll', () => { vel = Math.abs(window.scrollY - lastScroll); lastScroll = window.scrollY; }, { passive: true });

    function resize() {
      const r = pcanvas.getBoundingClientRect();
      renderer.setSize(r.width, r.height, false);
      camera.aspect = r.width / r.height; camera.updateProjectionMatrix();
      // fit plane
      const dist = camera.position.z;
      const h = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov/2)) * dist;
      const w = h * camera.aspect;
      const s = Math.min(w / 1.6, h / 2.2) * 0.95;
      mesh.scale.set(s, s, 1);
    }
    resize(); window.addEventListener('resize', resize);

    const clock = new THREE.Clock();
    function tick() {
      requestAnimationFrame(tick);
      mat.uniforms.uTime.value = clock.getElapsedTime();
      mat.uniforms.uMouse.value.set(mx, my);
      // parallax on photo section
      const section = document.getElementById('photo');
      if (section) {
        const r = section.getBoundingClientRect();
        const progress = (window.innerHeight - r.top) / (window.innerHeight + r.height);
        mesh.position.y = (0.5 - progress) * 0.8 * -1; // 0.4x parallax feel
      }
      // increase amp with scroll velocity
      const targetAmp = isMobile ? 0 : Math.min(0.012, 0.003 + vel * 0.0005);
      mat.uniforms.uAmp.value += (targetAmp - mat.uniforms.uAmp.value) * 0.1;
      vel *= 0.85;
      renderer.render(scene, camera);
    }
    tick();
  }
})();
