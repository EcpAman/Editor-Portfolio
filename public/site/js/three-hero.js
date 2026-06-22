/* ============ HERO 3D SCENE ============ */
(function () {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas || !window.THREE) return;
  const isMobile = window.innerWidth < 768;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
  camera.position.z = 5;

  // env map (simple gradient cube)
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  const grad = new THREE.Mesh(
    new THREE.SphereGeometry(50, 32, 32),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      vertexShader: `varying vec3 v; void main(){ v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `varying vec3 v; void main(){
        float t = normalize(v).y*0.5+0.5;
        vec3 c = mix(vec3(0.05), vec3(0.25,0.27,0.32), t);
        c += vec3(0.4,0.45,0.55) * pow(max(dot(normalize(v),vec3(0.5,0.7,0.3)),0.0), 6.0);
        gl_FragColor = vec4(c,1.0);
      }`,
    })
  );
  envScene.add(grad);
  const envTex = pmrem.fromScene(envScene).texture;
  scene.environment = envTex;

  // Lights
  scene.add(new THREE.AmbientLight(0xffffff, 0.3));
  const dl1 = new THREE.DirectionalLight(0xffffff, 1.5); dl1.position.set(4,6,4); scene.add(dl1);
  const dl2 = new THREE.DirectionalLight(0xaaccff, 0.4); dl2.position.set(-4,-2,-3); scene.add(dl2);
  const pl = new THREE.PointLight(0xffffff, 2, 20); pl.position.set(0,2,3); scene.add(pl);

  // Objects
  const objs = [];
  // 1. Big sphere
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(1.1, 64, 64), new THREE.MeshStandardMaterial({ color:0xffffff, roughness:0.0, metalness:1.0, envMap: envTex }));
  sphere.position.set(1.6, -0.1, 0);
  scene.add(sphere); objs.push({ m: sphere, home: sphere.position.clone(), mx: -0.3, my: -0.2 });

  // 2. Torus
  const torus = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.06, 32, 128), new THREE.MeshStandardMaterial({ color:0xffffff, roughness:0.0, metalness:1.0, envMap: envTex }));
  torus.position.set(-2.2, 1.4, 0.5);
  scene.add(torus); objs.push({ m: torus, home: torus.position.clone(), mx: 0.5, my: 0.3, rx: 0.008, rz: 0.011 });

  // 3. Icosahedron
  const ico = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5, 0), new THREE.MeshStandardMaterial({ color:0xffffff, roughness:0.1, metalness:0.8, envMap: envTex }));
  ico.position.set(2.4, -1.6, 0.8);
  scene.add(ico); objs.push({ m: ico, home: ico.position.clone(), mx: -0.8, my: 0.5, rx: 0.007, ry: 0.009 });

  // 4. Slab
  const slab = new THREE.Mesh(new THREE.BoxGeometry(2, 1.2, 0.05), new THREE.MeshStandardMaterial({ color:0x111111, roughness:0.2, metalness:0.5, envMap: envTex }));
  slab.position.set(-1.0, -1.2, -0.5);
  slab.rotation.z = -0.35;
  scene.add(slab); objs.push({ m: slab, home: slab.position.clone(), homeRot: slab.rotation.clone(), mx: -0.1, my: -0.05, slab: true });

  // 5. Big wireframe torus
  const ring = new THREE.Mesh(new THREE.TorusGeometry(6, 0.02, 16, 200), new THREE.MeshBasicMaterial({ color:0xffffff, wireframe:true, transparent:true, opacity:0.06 }));
  ring.position.set(0,0,-6); ring.rotation.x = Math.PI/3;
  scene.add(ring); objs.push({ m: ring, home: ring.position.clone(), mx: 0, my: 0, rz: 0.0006 });

  if (isMobile) { objs.slice(0, 3).forEach(o => o.m.scale.set(0.7,0.7,0.7)); }

  // Mouse
  let mx = 0, my = 0, tmx = 0, tmy = 0;
  window.addEventListener('mousemove', (e) => {
    tmx = (e.clientX / window.innerWidth) * 2 - 1;
    tmy = -((e.clientY / window.innerHeight) * 2 - 1);
  });
  // Mobile gyro
  if (isMobile && window.DeviceOrientationEvent) {
    window.addEventListener('deviceorientation', (e) => {
      tmx = Math.max(-1, Math.min(1, (e.gamma || 0) / 30));
      tmy = Math.max(-1, Math.min(1, (e.beta || 0) / 30));
    });
  }

  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w/h; camera.updateProjectionMatrix();
  }
  resize(); window.addEventListener('resize', resize);

  const clock = new THREE.Clock();
  function tick() {
    requestAnimationFrame(tick);
    const t = clock.getElapsedTime();
    mx += (tmx - mx) * 0.04; my += (tmy - my) * 0.04;

    objs.forEach((o) => {
      o.m.position.x = o.home.x + mx * o.mx;
      o.m.position.y = o.home.y + my * o.my;
      if (o.slab) {
        o.m.position.y = o.home.y + Math.sin(t*0.6)*0.05 + my * o.my;
        o.m.rotation.y = (o.homeRot ? o.homeRot.y : 0) + mx * 0.2;
        o.m.rotation.x = (o.homeRot ? o.homeRot.x : 0) + my * 0.1;
      } else {
        if (o.rx !== undefined) o.m.rotation.x += o.rx;
        if (o.ry !== undefined) o.m.rotation.y += o.ry;
        if (o.rz !== undefined) o.m.rotation.z += o.rz;
        if (!o.rx && !o.ry && !o.rz) { o.m.rotation.y += 0.003; o.m.rotation.x += 0.002; }
      }
    });
    // sphere bob
    sphere.position.y = objs[0].home.y + Math.sin(t*0.7)*0.15 + my * objs[0].my;

    renderer.render(scene, camera);
  }
  tick();
})();
