/* ========================================
   PORTFOLIO SCRIPT
   - Custom cursor
   - Nav scroll state
   - Three.js animated 3D object (hero)
   - Particle canvas background
   - Scroll reveal
   - Counter animation
======================================== */

/* ── Custom Cursor ─────────────────────── */
const cursor = document.getElementById('cursor');
const cursorDot = document.getElementById('cursorDot');

let mx = -200, my = -200;
let cx = -200, cy = -200;

document.addEventListener('mousemove', e => {
  mx = e.clientX;
  my = e.clientY;
  cursorDot.style.left = mx + 'px';
  cursorDot.style.top  = my + 'px';
});

function animateCursor() {
  cx += (mx - cx) * 0.12;
  cy += (my - cy) * 0.12;
  cursor.style.left = cx + 'px';
  cursor.style.top  = cy + 'px';
  requestAnimationFrame(animateCursor);
}
animateCursor();

/* ── Nav Scroll State ──────────────────── */
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 40);
});

/* ── Particle Canvas Background ────────── */
(function initParticles() {
  const canvas = document.getElementById('heroCanvas');
  const ctx = canvas.getContext('2d');

  let W, H;
  const PARTICLE_COUNT = 90;
  const particles = [];

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    particles.push({
      x: Math.random() * 1920,
      y: Math.random() * 1080,
      r: Math.random() * 1.5 + 0.3,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      alpha: Math.random() * 0.5 + 0.1,
    });
  }

  let mouseX = -9999, mouseY = -9999;
  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function drawParticles() {
    ctx.clearRect(0, 0, W, H);

    // Background gradient
    const grad = ctx.createRadialGradient(W * 0.3, H * 0.4, 0, W * 0.3, H * 0.4, W * 0.7);
    grad.addColorStop(0, 'rgba(0,245,160,0.04)');
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    particles.forEach(p => {
      // Drift toward mouse slightly
      const dx = mouseX - p.x;
      const dy = mouseY - p.y;
      const dist = Math.sqrt(dx*dx + dy*dy);
      if (dist < 200) {
        p.vx += dx * 0.00005;
        p.vy += dy * 0.00005;
      }

      p.vx *= 0.995;
      p.vy *= 0.995;
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0) p.x = W;
      if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H;
      if (p.y > H) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0,245,160,${p.alpha})`;
      ctx.fill();
    });

    // Draw connections
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const d  = Math.sqrt(dx*dx + dy*dy);
        if (d < 120) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(0,245,160,${0.06 * (1 - d/120)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(drawParticles);
  }
  drawParticles();
})();

/* ── Three.js 3D Object ─────────────────── */
(function init3D() {
  if (typeof THREE === 'undefined') return;

  const container = document.getElementById('hero3d');
  if (!container) return;

  // Style the container
  Object.assign(container.style, {
    position: 'absolute',
    right: '80px',
    top: '50%',
    transform: 'translateY(-50%)',
    width: '480px',
    height: '480px',
    zIndex: '1',
    pointerEvents: 'none',
  });

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(480, 480);
  renderer.setClearColor(0x000000, 0);
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 0, 5);

  // Lights
  const ambLight = new THREE.AmbientLight(0x00f5a0, 0.3);
  scene.add(ambLight);

  const pointLight1 = new THREE.PointLight(0x00f5a0, 3, 20);
  pointLight1.position.set(3, 3, 3);
  scene.add(pointLight1);

  const pointLight2 = new THREE.PointLight(0xff6b35, 2, 20);
  pointLight2.position.set(-3, -2, 2);
  scene.add(pointLight2);

  const dirLight = new THREE.DirectionalLight(0xffffff, 0.5);
  dirLight.position.set(0, 5, 5);
  scene.add(dirLight);

  // Main geometric shape — icosahedron for that techy/geometric look
  const geo = new THREE.IcosahedronGeometry(1.4, 1);
  const mat = new THREE.MeshStandardMaterial({
    color: 0x080808,
    metalness: 0.9,
    roughness: 0.1,
    wireframe: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  scene.add(mesh);

  // Wireframe overlay
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0x00f5a0,
    wireframe: true,
    transparent: true,
    opacity: 0.15,
  });
  const wireMesh = new THREE.Mesh(geo, wireMat);
  wireMesh.scale.setScalar(1.02);
  scene.add(wireMesh);

  // Outer ring
  const ringGeo = new THREE.TorusGeometry(2.1, 0.008, 8, 80);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x00f5a0, transparent: true, opacity: 0.2 });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.PI / 2.5;
  scene.add(ring);

  const ring2Geo = new THREE.TorusGeometry(2.4, 0.005, 8, 80);
  const ring2Mat = new THREE.MeshBasicMaterial({ color: 0xff6b35, transparent: true, opacity: 0.12 });
  const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
  ring2.rotation.x = -Math.PI / 3;
  ring2.rotation.y = Math.PI / 4;
  scene.add(ring2);

  // Floating dots
  const dotCount = 60;
  const dotGeo = new THREE.BufferGeometry();
  const positions = new Float32Array(dotCount * 3);
  for (let i = 0; i < dotCount; i++) {
    const phi   = Math.acos(-1 + (2 * i) / dotCount);
    const theta = Math.sqrt(dotCount * Math.PI) * phi;
    const r = 2.8 + Math.random() * 0.4;
    positions[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);
  }
  dotGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const dotMat = new THREE.PointsMaterial({ color: 0x00f5a0, size: 0.025, transparent: true, opacity: 0.6 });
  const dots = new THREE.Points(dotGeo, dotMat);
  scene.add(dots);

  // Scroll + mouse influence
  let scrollY = 0;
  let targetRotX = 0, targetRotY = 0;
  let curRotX = 0, curRotY = 0;

  window.addEventListener('scroll', () => {
    scrollY = window.scrollY;
  });

  document.addEventListener('mousemove', e => {
    const nx = (e.clientX / window.innerWidth  - 0.5) * 2;
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;
    targetRotX = ny * 0.4;
    targetRotY = nx * 0.4;
  });

  function animate3D(t) {
    requestAnimationFrame(animate3D);

    curRotX += (targetRotX - curRotX) * 0.05;
    curRotY += (targetRotY - curRotY) * 0.05;

    const time = t * 0.0005;
    mesh.rotation.y    = time * 0.4 + curRotY;
    mesh.rotation.x    = time * 0.2 + curRotX;
    wireMesh.rotation.y = time * 0.4 + curRotY;
    wireMesh.rotation.x = time * 0.2 + curRotX;

    ring.rotation.z  = time * 0.3;
    ring2.rotation.z = -time * 0.2;
    dots.rotation.y  = time * 0.15;
    dots.rotation.x  = time * 0.08;

    // Breathe
    const breathe = 1 + Math.sin(time * 1.5) * 0.03;
    mesh.scale.setScalar(breathe);
    wireMesh.scale.setScalar(breathe * 1.02);

    // Scroll: move the object upward as user scrolls
    const scrollRatio = Math.min(scrollY / window.innerHeight, 1);
    camera.position.y = scrollRatio * 3;

    pointLight1.position.x = Math.sin(time) * 4;
    pointLight1.position.y = Math.cos(time * 0.7) * 3;
    pointLight2.position.x = -Math.sin(time * 0.8) * 4;

    renderer.render(scene, camera);
  }
  animate3D(0);

  // Responsive
  window.addEventListener('resize', () => {
    const w = Math.min(480, window.innerWidth * 0.4);
    renderer.setSize(w, w);
    container.style.width  = w + 'px';
    container.style.height = w + 'px';
    if (window.innerWidth < 900) {
      container.style.display = 'none';
    } else {
      container.style.display = 'block';
    }
  });

  if (window.innerWidth < 900) container.style.display = 'none';
})();

/* ── Scroll Reveal ──────────────────────── */
(function initScrollReveal() {
  const els = document.querySelectorAll('.scroll-reveal');

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

  els.forEach((el, i) => {
    el.style.transitionDelay = (i % 4) * 0.08 + 's';
    observer.observe(el);
  });
})();

/* ── Animated Counters ──────────────────── */
(function initCounters() {
  const counters = document.querySelectorAll('.counter');

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = el.getAttribute('data-target');
      observer.unobserve(el);

      if (target === '∞') {
        let count = 0;
        const interval = setInterval(() => {
          count += 7;
          el.textContent = count;
          if (count >= 200) {
            el.textContent = '∞';
            clearInterval(interval);
          }
        }, 16);
        return;
      }

      const end = parseInt(target);
      const duration = 1600;
      const start = performance.now();

      function update(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.floor(eased * end);
        if (progress < 1) requestAnimationFrame(update);
        else el.textContent = end;
      }
      requestAnimationFrame(update);
    });
  }, { threshold: 0.5 });

  counters.forEach(c => observer.observe(c));
})();

/* ── Smooth active nav highlight ────────── */
(function initNavHighlight() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a');

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(a => {
          a.style.color = '';
          if (a.getAttribute('href') === '#' + entry.target.id) {
            a.style.color = 'var(--accent)';
          }
        });
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => observer.observe(s));
})();

/* ── Page load entrance ─────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  document.body.style.opacity = '0';
  document.body.style.transition = 'opacity 0.6s ease';
  setTimeout(() => {
    document.body.style.opacity = '1';
  }, 50);
});
