// ============================================================
// SHARED PARTICLES – Habesha Buna
// Lightweight canvas particle system
// ============================================================

(function initParticles() {
  // Check if we should run (respect reduced motion)
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const canvas = document.createElement('canvas');
  canvas.id = 'particles-canvas';
  canvas.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    z-index: -1;
    pointer-events: none;
  `;
  document.body.prepend(canvas);

  const ctx = canvas.getContext('2d');
  let w, h;
  const particles = [];
  const particleCount = window.innerWidth < 768 ? 14 : 30;

  // Ethiopian colours
  const colors = [
    'rgba(201, 168, 76, ',   // gold
    'rgba(139, 26, 26, ',    // red
    'rgba(26, 110, 58, ',    // green
    'rgba(240, 214, 138, '   // light gold
  ];

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  // Create particles
  for (let i = 0; i < particleCount; i++) {
    const colorIndex = Math.floor(Math.random() * colors.length);
    particles.push({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1 + Math.random() * 2.6,
      dx: (Math.random() - 0.5) * 0.18,
      dy: (Math.random() - 0.5) * 0.18,
      a: 0.04 + Math.random() * 0.13,
      color: colors[colorIndex],
      pulse: Math.random() * Math.PI * 2,
      pulseSpeed: 0.005 + Math.random() * 0.015
    });
  }

  let mouseX = -9999;
  let mouseY = -9999;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  window.addEventListener('touchmove', (e) => {
    if (e.touches[0]) {
      mouseX = e.touches[0].clientX;
      mouseY = e.touches[0].clientY;
    }
  });

  function draw() {
    ctx.clearRect(0, 0, w, h);

    particles.forEach(p => {
      // Move
      p.x += p.dx;
      p.y += p.dy;
      p.pulse += p.pulseSpeed;

      // Bounce off edges
      if (p.x < 0 || p.x > w) p.dx *= -1;
      if (p.y < 0 || p.y > h) p.dy *= -1;

      // Mouse interaction – gently push particles away
      const dx = p.x - mouseX;
      const dy = p.y - mouseY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 120) {
        const force = (120 - dist) / 120;
        p.x += (dx / dist) * force * 0.6;
        p.y += (dy / dist) * force * 0.6;
      }

      // Pulsing opacity
      const pulseOpacity = 0.6 + 0.4 * Math.sin(p.pulse);

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * (0.8 + 0.2 * Math.sin(p.pulse * 0.5)), 0, Math.PI * 2);
      ctx.fillStyle = p.color + (p.a * pulseOpacity) + ')';
      ctx.fill();

      // Glow for larger particles
      if (p.r > 2.5) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 3, 0, Math.PI * 2);
        ctx.fillStyle = p.color + (p.a * 0.15 * pulseOpacity) + ')';
        ctx.fill();
      }
    });

    requestAnimationFrame(draw);
  }

  draw();

  console.log('✨ Habesha Buna particles started.');
})();