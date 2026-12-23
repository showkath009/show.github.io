/* ==========================================================================
   Showkath K — 3D Portfolio
   scene.js — Three.js background scene
   Floating geometry, particle field, pointer parallax and scroll drift.
   Degrades gracefully: if Three.js or WebGL is unavailable, the CSS
   gradient orbs behind the canvas still provide a rich background.
   ========================================================================== */
(function () {
  'use strict';

  var canvas = document.getElementById('bg-canvas');
  if (!canvas || !window.THREE) return;

  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
  } catch (err) {
    canvas.style.display = 'none';
    return;
  }

  renderer.setClearColor(0x000000, 0);

  var scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x060816, 14, 32);

  var camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 9);

  /* ---------------------------------------------------------------- lights */
  scene.add(new THREE.AmbientLight(0x8a96ff, 0.55));
  scene.add(new THREE.HemisphereLight(0x9aa7ff, 0x0b1226, 0.5));

  var keyLight = new THREE.DirectionalLight(0xffffff, 0.78);
  keyLight.position.set(5, 7, 8);
  scene.add(keyLight);

  var tealLight = new THREE.PointLight(0x5eead4, 1.8, 42, 2);
  tealLight.position.set(-7, 2.5, 5);
  scene.add(tealLight);

  var violetLight = new THREE.PointLight(0xa78bfa, 1.9, 44, 2);
  violetLight.position.set(7, -3, 4);
  scene.add(violetLight);

  var frontLight = new THREE.PointLight(0xffffff, 0.5, 30, 2);
  frontLight.position.set(0, 5, 7);
  scene.add(frontLight);

  /* ----------------------------------------------------------------- world */
  var world = new THREE.Group();
  scene.add(world);

  var objects = [];
  var layoutScale = 1;

  function addObject(object, opts) {
    opts = opts || {};
    var base = new THREE.Vector3(opts.x || 0, opts.y || 0, opts.z || 0);
    object.position.copy(base);
    object.rotation.set(opts.rx || 0, opts.ry || 0, opts.rz || 0);
    object.userData = {
      base: base,
      baseRx: opts.rx || 0,
      baseRy: opts.ry || 0,
      baseRz: opts.rz || 0,
      amp: opts.amp !== undefined ? opts.amp : 0.22,
      speed: opts.speed !== undefined ? opts.speed : 0.6,
      phase: opts.phase || 0,
      rotX: opts.rotX !== undefined ? opts.rotX : 0.14,
      rotY: opts.rotY !== undefined ? opts.rotY : 0.18,
      rotZ: opts.rotZ || 0,
      rotSpeed: opts.rotSpeed || 0.6
    };
    world.add(object);
    objects.push(object);
    return object;
  }

  /* -------------------------------------------------------------- materials */
  var indigoMat = new THREE.MeshStandardMaterial({
    color: 0x6b7bff,
    emissive: 0x161d5c,
    emissiveIntensity: 0.65,
    metalness: 0.65,
    roughness: 0.24
  });
  var tealMat = new THREE.MeshStandardMaterial({
    color: 0x3bcdbd,
    emissive: 0x0a4f49,
    emissiveIntensity: 0.45,
    metalness: 0.45,
    roughness: 0.3,
    flatShading: true
  });
  var violetMat = new THREE.MeshStandardMaterial({
    color: 0xa474ea,
    emissive: 0x3a1a66,
    emissiveIntensity: 0.55,
    metalness: 0.5,
    roughness: 0.27,
    flatShading: true
  });
  var pinkMat = new THREE.MeshStandardMaterial({
    color: 0xe08fe8,
    emissive: 0x5c1663,
    emissiveIntensity: 0.5,
    metalness: 0.45,
    roughness: 0.3,
    flatShading: true
  });
  var softIndigoMat = new THREE.MeshStandardMaterial({
    color: 0x7f8ff5,
    emissive: 0x232a85,
    emissiveIntensity: 0.5,
    metalness: 0.55,
    roughness: 0.22,
    flatShading: true
  });

  /* ---------------------------------------------------------- hero centrepiece
     Torus knot with a thin orbiting ring, grouped so the ring travels with it. */
  var knotPivot = new THREE.Group();
  var knot = new THREE.Mesh(new THREE.TorusKnotGeometry(1.02, 0.31, 190, 28, 2, 3), indigoMat);
  knot.rotation.x = 0.35;
  knotPivot.add(knot);

  var orbitRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.82, 0.016, 8, 150),
    new THREE.MeshBasicMaterial({ color: 0x5eead4, transparent: true, opacity: 0.55, depthWrite: false })
  );
  orbitRing.rotation.x = Math.PI / 2.25;
  orbitRing.rotation.y = 0.35;
  knotPivot.add(orbitRing);

  var orbitDot = new THREE.Mesh(
    new THREE.SphereGeometry(0.075, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0x9df7ea, transparent: true, opacity: 0.9 })
  );
  orbitDot.position.set(1.82, 0, 0);
  orbitRing.add(orbitDot);
  knotPivot.scale.setScalar(0.9);

  addObject(knotPivot, { x: 5.1, y: 2.45, z: -2.6, amp: 0.24, speed: 0.55, phase: 0.4, rotX: 0.09, rotY: 0.17, rotSpeed: 0.5 });

  /* ------------------------------------- wireframe accent (top-left corner) */
  addObject(
    new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.55, 1),
      new THREE.MeshBasicMaterial({ color: 0x8c9bff, wireframe: true, transparent: true, opacity: 0.3, depthWrite: false })
    ),
    { x: -9.0, y: 4.1, z: -4.0, rx: 0.25, ry: 0.4, amp: 0.2, speed: 0.5, phase: 1.1, rotX: 0.08, rotY: 0.13 }
  );

  /* ------------------------------------------ teal icosahedron (top-right) */
  addObject(
    new THREE.Mesh(new THREE.IcosahedronGeometry(0.5, 0), tealMat),
    { x: 7.4, y: 3.4, z: -3.6, rx: 0.6, ry: 0.2, amp: 0.2, speed: 0.62, phase: 1.7, rotX: 0.26, rotY: 0.3, rotSpeed: 0.6 }
  );

  /* --------------------------------------------------------- floating solids */
  addObject(
    new THREE.Mesh(new THREE.DodecahedronGeometry(0.76, 0), tealMat),
    { x: 7.9, y: -2.7, z: -3.0, rx: 0.3, ry: 0.6, amp: 0.26, speed: 0.62, phase: 2.2, rotX: 0.25, rotY: 0.34, rotSpeed: 0.55 }
  );
  addObject(
    new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 0), violetMat),
    { x: -6.4, y: -4.5, z: -3.2, rx: 0.2, ry: 0.5, amp: 0.24, speed: 0.68, phase: 3.1, rotX: 0.22, rotY: -0.3, rotSpeed: 0.6 }
  );

  /* tiny satellites */
  addObject(
    new THREE.Mesh(new THREE.IcosahedronGeometry(0.34, 0), pinkMat),
    { x: -2.6, y: 3.6, z: -3.2, rx: 0.4, ry: 0.1, amp: 0.2, speed: 0.78, phase: 0.7, rotX: 0.3, rotY: 0.42, rotSpeed: 0.8 }
  );
  addObject(
    new THREE.Mesh(new THREE.SphereGeometry(0.27, 26, 26), softIndigoMat),
    { x: 2.35, y: -3.35, z: -1.3, amp: 0.2, speed: 0.72, phase: 1.9, rotX: 0.1, rotY: 0.22 }
  );
  addObject(
    new THREE.Mesh(new THREE.OctahedronGeometry(0.27, 0), softIndigoMat),
    { x: 6.9, y: 1.0, z: -3.6, rx: 0.3, amp: 0.22, speed: 0.66, phase: 4.2, rotX: 0.28, rotY: 0.36, rotSpeed: 0.7 }
  );
  addObject(
    new THREE.Mesh(new THREE.SphereGeometry(0.19, 20, 20), tealMat),
    { x: -8.7, y: -0.5, z: -3.4, amp: 0.18, speed: 0.82, phase: 5.2, rotX: 0.12, rotY: 0.25 }
  );
  addObject(
    new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 0), pinkMat),
    { x: 3.4, y: 3.5, z: -3.8, rx: 0.2, amp: 0.24, speed: 0.7, phase: 2.9, rotX: 0.26, rotY: 0.38 }
  );

  /* -------------------------------------------------------------- thin rings */
  addObject(
    new THREE.Mesh(
      new THREE.TorusGeometry(2.45, 0.026, 10, 170),
      new THREE.MeshBasicMaterial({ color: 0x8c9bff, transparent: true, opacity: 0.24, depthWrite: false })
    ),
    { x: 2.3, y: 0.1, z: -5.2, rx: 1.18, ry: 0.22, rz: 0.3, amp: 0.16, speed: 0.32, phase: 0.6, rotX: 0.1, rotY: 0.04, rotZ: 0.06, rotSpeed: 0.3 }
  );
  addObject(
    new THREE.Mesh(
      new THREE.TorusGeometry(1.55, 0.022, 10, 150),
      new THREE.MeshBasicMaterial({ color: 0x5eead4, transparent: true, opacity: 0.26, depthWrite: false })
    ),
    { x: 2.2, y: 3.3, z: -5.2, rx: 1.0, ry: -0.42, rz: 0.2, amp: 0.16, speed: 0.36, phase: 2.4, rotX: 0.08, rotY: 0.05, rotZ: 0.04, rotSpeed: 0.3 }
  );

  /* --------------------------------------------------- distant wireframe dome */
  addObject(
    new THREE.Mesh(
      new THREE.IcosahedronGeometry(4.2, 1),
      new THREE.MeshBasicMaterial({ color: 0x8c9bff, wireframe: true, transparent: true, opacity: 0.06, depthWrite: false })
    ),
    { x: 4.2, y: 1.2, z: -7.8, rx: 0.2, ry: 0.3, amp: 0.08, speed: 0.25, phase: 0, rotX: 0.02, rotY: 0.028, rotSpeed: 0.2 }
  );

  /* ---------------------------------------------------------- particle field */
  function makeDotTexture() {
    var c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    var ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.28, 'rgba(214,222,255,0.9)');
    g.addColorStop(1, 'rgba(140,155,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  function createParticles() {
    var count = window.innerWidth < 768 ? 460 : 900;
    var positions = new Float32Array(count * 3);
    var colors = new Float32Array(count * 3);
    var palette = [
      new THREE.Color(0x9aa7ff),
      new THREE.Color(0x5eead4),
      new THREE.Color(0xc084fc),
      new THREE.Color(0xffffff)
    ];
    for (var i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 36;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 22;
      positions[i * 3 + 2] = -15 + Math.random() * 19;
      var col = palette[Math.floor(Math.random() * palette.length)];
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    var mat = new THREE.PointsMaterial({
      size: 0.085,
      map: makeDotTexture(),
      vertexColors: true,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
      fog: false
    });
    return new THREE.Points(geo, mat);
  }

  var particles = createParticles();
  world.add(particles);

  /* ------------------------------------------------------------- interaction */
  var pointerTarget = { x: 0, y: 0 };
  var pointer = { x: 0, y: 0 };
  var scrollTarget = 0;
  var scrollCurrent = 0;

  function getLayout() {
    var w = window.innerWidth;
    var h = window.innerHeight;
    var aspect = w / Math.max(h, 1);
    if (aspect < 0.72) return { scale: 0.5, fov: 68, dprCap: 1.6 };
    if (aspect < 1.05) return { scale: 0.6, fov: 60, dprCap: 1.8 };
    if (aspect < 1.4) return { scale: 0.68, fov: 56, dprCap: 2 };
    return { scale: 1, fov: 52, dprCap: 2 };
  }

  function readScroll() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    scrollTarget = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
  }

  function onResize() {
    var w = window.innerWidth;
    var h = window.innerHeight;
    var layout = getLayout();
    var dpr = Math.min(window.devicePixelRatio || 1, layout.dprCap);

    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(h, 1);
    camera.fov = layout.fov;
    camera.updateProjectionMatrix();

    layoutScale = layout.scale;
    world.scale.setScalar(layoutScale);

    readScroll();
    if (reducedMotion) {
      scrollCurrent = scrollTarget;
      applySceneState(0);
      renderer.render(scene, camera);
    }
  }

  function onPointerMove(e) {
    if (e.pointerType === 'touch') return;
    pointerTarget.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointerTarget.y = (e.clientY / window.innerHeight) * 2 - 1;
  }

  function resetPointer() {
    pointerTarget.x = 0;
    pointerTarget.y = 0;
  }

  /* ------------------------------------------------------------- scene state */
  function applySceneState(t) {
    for (var i = 0; i < objects.length; i++) {
      var o = objects[i];
      var d = o.userData;
      o.position.y = d.base.y + Math.sin(t * d.speed + d.phase) * d.amp;
      o.rotation.x = d.baseRx + Math.sin(t * d.rotSpeed + d.phase) * d.rotX;
      o.rotation.y = d.baseRy + t * d.rotY;
      o.rotation.z = d.baseRz + Math.cos(t * d.rotSpeed * 0.8 + d.phase) * d.rotZ;
    }

    particles.rotation.y = t * 0.012;
    particles.rotation.x = Math.sin(t * 0.05) * 0.03;

    world.rotation.y = scrollCurrent * 0.42 + pointer.x * 0.13;
    world.rotation.x = pointer.y * 0.055 - (scrollCurrent - 0.5) * 0.05;
    world.position.y = scrollCurrent * 2.0 * layoutScale;

    camera.position.x = pointer.x * 0.42;
    camera.position.y = -pointer.y * 0.28;
    camera.position.z = 9 - scrollCurrent * 0.55;
    camera.lookAt(0, 0, 0);

    /* light drift keeps highlights alive across the geometry */
    tealLight.position.x = -7 + Math.sin(t * 0.35) * 1.2;
    tealLight.position.y = 2.5 + Math.cos(t * 0.3) * 0.8;
    violetLight.position.x = 7 + Math.cos(t * 0.32) * 1.2;
    violetLight.position.y = -3 + Math.sin(t * 0.28) * 0.8;
  }

  /* ------------------------------------------------------------------- loop */
  var rafId = 0;
  var clock = new THREE.Clock();
  var contextLost = false;

  function frame() {
    rafId = window.requestAnimationFrame(frame);
    if (document.hidden || contextLost) return;

    var dt = Math.min(clock.getDelta(), 0.05);
    var t = clock.elapsedTime;

    var easePointer = Math.min(1, dt * 3.6);
    var easeScroll = Math.min(1, dt * 2.4);

    pointer.x += (pointerTarget.x - pointer.x) * easePointer;
    pointer.y += (pointerTarget.y - pointer.y) * easePointer;
    scrollCurrent += (scrollTarget - scrollCurrent) * easeScroll;

    applySceneState(t);
    renderer.render(scene, camera);
  }

  /* ------------------------------------------------------------------ start */
  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('orientationchange', onResize, { passive: true });

  if (!reducedMotion) {
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', readScroll, { passive: true });
    document.addEventListener('mouseleave', resetPointer);
    window.addEventListener('blur', resetPointer);
  }

  canvas.addEventListener('webglcontextlost', function (e) {
    e.preventDefault();
    contextLost = true;
    window.cancelAnimationFrame(rafId);
  }, false);

  onResize();

  if (reducedMotion) {
    renderer.render(scene, camera);
    return;
  }

  clock.start();
  rafId = window.requestAnimationFrame(frame);
})();
