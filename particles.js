/* =========================
   THEWILDREADER
   BACKGROUND PARTICLES
   Subtle motion, clean look
========================= */

(() => {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { alpha: true });

  if (!ctx) return;

  canvas.setAttribute("aria-hidden", "true");
  canvas.style.position = "fixed";
  canvas.style.inset = "0";
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  canvas.style.pointerEvents = "none";
  canvas.style.zIndex = "0";
  canvas.style.opacity = "0.6";

  document.body.appendChild(canvas);

  let width = 0;
  let height = 0;
  let dpr = 1;
  const particles = [];

  const config = {
    count: 72,
    linkDistance: 140,
    maxSpeed: 0.24
  };

  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function random(min, max) {
    return Math.random() * (max - min) + min;
  }

  function createParticle() {
    return {
      x: random(0, width),
      y: random(0, height),
      vx: random(-config.maxSpeed, config.maxSpeed),
      vy: random(-config.maxSpeed, config.maxSpeed),
      size: random(1, 2.2),
      alpha: random(0.14, 0.5),
      pulse: random(0, Math.PI * 2)
    };
  }

  function initParticles() {
    particles.length = 0;
    const count = Math.min(
      config.count,
      Math.max(42, Math.floor((width * height) / 22000))
    );

    for (let i = 0; i < count; i++) {
      particles.push(createParticle());
    }
  }

  function wrapParticle(p) {
    if (p.x < -10) p.x = width + 10;
    if (p.x > width + 10) p.x = -10;
    if (p.y < -10) p.y = height + 10;
    if (p.y > height + 10) p.y = -10;
  }

  function drawParticle(p) {
    const glow = 0.12 + Math.sin(p.pulse) * 0.04;

    ctx.beginPath();
    ctx.fillStyle = `rgba(0, 229, 255, ${p.alpha})`;
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.fillStyle = `rgba(124, 77, 255, ${glow})`;
    ctx.arc(p.x, p.y, p.size * 2.1, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawConnection(a, b) {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist > config.linkDistance) return;

    const opacity = (1 - dist / config.linkDistance) * 0.16;

    ctx.beginPath();
    ctx.strokeStyle = `rgba(0, 229, 255, ${opacity})`;
    ctx.lineWidth = 1;
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }

  function step() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      p.x += p.vx;
      p.y += p.vy;
      p.pulse += 0.02;

      wrapParticle(p);
      drawParticle(p);

      for (let j = i + 1; j < particles.length; j++) {
        drawConnection(p, particles[j]);
      }
    }

    requestAnimationFrame(step);
  }

  function handleVisibility() {
    if (document.hidden) {
      ctx.clearRect(0, 0, width, height);
    }
  }

  window.addEventListener("resize", () => {
    resizeCanvas();
    initParticles();
  });

  document.addEventListener("visibilitychange", handleVisibility);

  resizeCanvas();
  initParticles();
  step();
})();
