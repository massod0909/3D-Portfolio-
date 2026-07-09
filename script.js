/* =========================================================
   Footer year
========================================================= */
document.getElementById('year').textContent = new Date().getFullYear();

/* =========================================================
   Nav scroll state + mobile toggle
========================================================= */
const nav = document.getElementById('nav');
const navToggle = document.getElementById('navToggle');
const navMobile = document.getElementById('navMobile');

window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 10);
}, { passive: true });

navToggle.addEventListener('click', () => {
  const open = navToggle.classList.toggle('open');
  navMobile.classList.toggle('open', open);
  navToggle.setAttribute('aria-expanded', open);
});

navMobile.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => {
    navToggle.classList.remove('open');
    navMobile.classList.remove('open');
    navToggle.setAttribute('aria-expanded', false);
  });
});

/* =========================================================
   Custom cursor dot (desktop only)
========================================================= */
const cursorDot = document.getElementById('cursorDot');
const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
if (isFinePointer) {
  window.addEventListener('mousemove', (e) => {
    cursorDot.style.left = e.clientX + 'px';
    cursorDot.style.top = e.clientY + 'px';
  }, { passive: true });
}

/* =========================================================
   Scroll-reveal for sections
========================================================= */
const revealTargets = document.querySelectorAll(
  '.about-copy, .about-stats, .skill-group, .work-card, .contact-title, .contact-email'
);
revealTargets.forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(24px)';
  el.style.transition = 'opacity .7s ease, transform .7s ease';
});

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (reduceMotion) {
  revealTargets.forEach(el => { el.style.opacity = '1'; el.style.transform = 'none'; });
} else {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }, i * 60 % 300);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealTargets.forEach(el => observer.observe(el));
}

/* =========================================================
   Three.js hero scene — low-poly wireframe icosahedron
   with drifting satellite shapes, mouse parallax.
   Kept intentionally light: one main mesh, a few small ones,
   no postprocessing, capped pixel ratio.
========================================================= */
(function initHeroScene() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const hero = document.querySelector('.hero');
  let width = hero.clientWidth;
  let height = hero.clientHeight;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
  camera.position.set(0, 0, 9);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.setSize(width, height);

  // Colors matched to the CSS token palette
  const accent = new THREE.Color(0x4e5bff);
  const teal   = new THREE.Color(0x00b39b);
  const coral  = new THREE.Color(0xff6f59);
  const ink    = new THREE.Color(0x14161c);

  const group = new THREE.Group();
  scene.add(group);

  // Main wireframe icosahedron
  const mainGeo = new THREE.IcosahedronGeometry(2.4, 1);
  const mainMat = new THREE.MeshBasicMaterial({ color: accent, wireframe: true, transparent: true, opacity: 0.55 });
  const mainMesh = new THREE.Mesh(mainGeo, mainMat);
  group.add(mainMesh);

  // Inner solid-ish faint shape for depth
  const innerGeo = new THREE.IcosahedronGeometry(1.5, 0);
  const innerMat = new THREE.MeshBasicMaterial({ color: ink, wireframe: true, transparent: true, opacity: 0.12 });
  const innerMesh = new THREE.Mesh(innerGeo, innerMat);
  group.add(innerMesh);

  // Satellite shapes
  const satellites = [];
  const satGeoSmall = new THREE.OctahedronGeometry(0.32, 0);
  const satGeoTorus = new THREE.TorusGeometry(0.35, 0.1, 8, 24);

  const satConfigs = [
    { geo: satGeoSmall, color: teal,   radius: 3.6, speed: 0.35, offset: 0 },
    { geo: satGeoTorus, color: coral,  radius: 4.1, speed: 0.22, offset: 2.1 },
    { geo: satGeoSmall, color: accent, radius: 3.1, speed: 0.5,  offset: 4.2 },
  ];

  satConfigs.forEach(cfg => {
    const mat = new THREE.MeshBasicMaterial({ color: cfg.color, wireframe: true, transparent: true, opacity: 0.75 });
    const mesh = new THREE.Mesh(cfg.geo, mat);
    scene.add(mesh);
    satellites.push({ mesh, ...cfg });
  });

  // Position the whole group to the right side on wide screens, centered on mobile
  function positionGroup() {
    const isNarrow = width < 860;
    group.position.x = isNarrow ? 0 : width * 0.0013 + 1.6;
    group.position.y = isNarrow ? -0.6 : 0;
    satellites.forEach(s => {
      s.centerX = group.position.x;
      s.centerY = group.position.y;
    });
  }
  positionGroup();

  // Mouse parallax target
  let targetRotX = 0, targetRotY = 0;
  window.addEventListener('mousemove', (e) => {
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = (e.clientY / window.innerHeight) * 2 - 1;
    targetRotY = nx * 0.4;
    targetRotX = ny * 0.25;
  }, { passive: true });

  function onResize() {
    width = hero.clientWidth;
    height = hero.clientHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    positionGroup();
  }
  window.addEventListener('resize', onResize, { passive: true });

  const clock = new THREE.Clock();
  let rafId;

  function animate() {
    rafId = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    mainMesh.rotation.x = t * 0.08;
    mainMesh.rotation.y = t * 0.12;
    innerMesh.rotation.x = -t * 0.06;
    innerMesh.rotation.y = t * 0.05;

    group.rotation.x += (targetRotX - group.rotation.x) * 0.04;
    group.rotation.y += (targetRotY - group.rotation.y) * 0.04;

    satellites.forEach(s => {
      const angle = t * s.speed + s.offset;
      s.mesh.position.x = s.centerX + Math.cos(angle) * s.radius;
      s.mesh.position.y = s.centerY + Math.sin(angle) * s.radius * 0.55;
      s.mesh.position.z = Math.sin(angle * 1.3) * 1.2;
      s.mesh.rotation.x = t * 0.6;
      s.mesh.rotation.y = t * 0.4;
    });

    renderer.render(scene, camera);
  }

  // Respect reduced motion: render a single static frame, skip the RAF loop
  if (reduceMotion) {
    renderer.render(scene, camera);
  } else {
    animate();
  }

  // Pause rendering when hero is off-screen to save cycles
  const heroObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!reduceMotion) {
        if (entry.isIntersecting && !rafId) animate();
        if (!entry.isIntersecting && rafId) { cancelAnimationFrame(rafId); rafId = null; }
      }
    });
  }, { threshold: 0 });
  heroObserver.observe(hero);
})();

/* =========================================================
   Subtle tilt on project cards (desktop only)
========================================================= */
if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduceMotion) {
  document.querySelectorAll('.work-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(800px) rotateY(${x * 4}deg) rotateX(${-y * 4}deg) translateY(-4px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}
