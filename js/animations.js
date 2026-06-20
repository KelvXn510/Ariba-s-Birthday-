/* ================================================
   ANIMATIONS JAVASCRIPT
   Handles: particles, confetti, fireworks,
            cursor sparkle, typing effect,
            scroll reveal, birthday reveal
   ================================================ */

(function () {
  'use strict';

  /* ──────────────────────────────────────────────
     1. CUSTOM CURSOR
  ────────────────────────────────────────────── */
  const dot  = document.getElementById('cursor-dot');
  const ring = document.getElementById('cursor-ring');
  let mx = -100, my = -100, rx = -100, ry = -100;

  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });

  // Ring follows with lag
  (function animateCursor() {
    if (dot)  { dot.style.left  = mx + 'px'; dot.style.top  = my + 'px'; }
    if (ring) {
      rx += (mx - rx) * 0.15;
      ry += (my - ry) * 0.15;
      ring.style.left = rx + 'px'; ring.style.top = ry + 'px';
    }
    requestAnimationFrame(animateCursor);
  })();

  // Hover effect
  document.addEventListener('mouseover', e => {
    if (e.target.matches('button, a, input, .gallery-thumb, .timeline-dot, .year-card, .admin-year-header')) {
      ring && ring.classList.add('hovered');
    }
  });
  document.addEventListener('mouseout', e => {
    if (e.target.matches('button, a, input, .gallery-thumb, .timeline-dot, .year-card, .admin-year-header')) {
      ring && ring.classList.remove('hovered');
    }
  });

  /* ──────────────────────────────────────────────
     2. SPARKLE TRAIL
  ────────────────────────────────────────────── */
  const SPARKLE_COLORS = ['#FF6BB5','#C084FC','#FBBF24','#6EE7B7','#BAE6FD','#FDA4AF','#FDE68A'];
  let lastSparkle = 0;

  document.addEventListener('mousemove', e => {
    const now = Date.now();
    if (now - lastSparkle < 40) return;
    lastSparkle = now;

    const s = document.createElement('div');
    s.className = 'cursor-sparkle';
    const size = 4 + Math.random() * 8;
    const color = SPARKLE_COLORS[Math.floor(Math.random() * SPARKLE_COLORS.length)];
    s.style.cssText = `
      left:${e.clientX}px; top:${e.clientY}px;
      width:${size}px; height:${size}px;
      background:${color};
      box-shadow:0 0 ${size*2}px ${color};
    `;
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 800);
  });

  /* ──────────────────────────────────────────────
     3. PARTICLE CANVAS (background)
  ────────────────────────────────────────────── */
  const pCanvas = document.getElementById('particle-canvas');
  if (pCanvas) {
    const pCtx    = pCanvas.getContext('2d');
    let particles = [];
    let pW, pH;

    function resizeParticle() {
      pW = pCanvas.width  = window.innerWidth;
      pH = pCanvas.height = window.innerHeight;
    }
    resizeParticle();
    window.addEventListener('resize', resizeParticle);

    function createParticle() {
      return {
        x: Math.random() * pW,
        y: Math.random() * pH,
        r: 0.5 + Math.random() * 2,
        vx: (Math.random() - 0.5) * 0.4,
        vy: -0.2 - Math.random() * 0.5,
        alpha: Math.random(),
        color: SPARKLE_COLORS[Math.floor(Math.random() * SPARKLE_COLORS.length)],
      };
    }

    for (let i = 0; i < 80; i++) particles.push(createParticle());

    function animateParticles() {
      pCtx.clearRect(0, 0, pW, pH);
      particles.forEach((p, i) => {
        p.x  += p.vx;
        p.y  += p.vy;
        p.alpha += (Math.random() - 0.5) * 0.02;
        p.alpha  = Math.max(0.1, Math.min(0.8, p.alpha));
        if (p.y < -10) { particles[i] = createParticle(); particles[i].y = pH + 5; return; }
        pCtx.beginPath();
        pCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        pCtx.fillStyle = p.color;
        pCtx.globalAlpha = p.alpha;
        pCtx.fill();
        pCtx.globalAlpha = 1;
      });
      requestAnimationFrame(animateParticles);
    }
    animateParticles();
  }

  /* ──────────────────────────────────────────────
     4. CONFETTI
  ────────────────────────────────────────────── */
  const confettiCanvas = document.getElementById('confetti-canvas');
  let confettiCtx, cW, cH;
  let confettiPieces = [];
  let confettiActive = false;
  let confettiTimer  = null;

  if (confettiCanvas) {
    confettiCtx = confettiCanvas.getContext('2d');

    function resizeConfetti() {
      cW = confettiCanvas.width  = window.innerWidth;
      cH = confettiCanvas.height = window.innerHeight;
    }
    resizeConfetti();
    window.addEventListener('resize', resizeConfetti);
  }

  const CONFETTI_COLORS = [
    '#FF6BB5','#C084FC','#FBBF24','#6EE7B7','#BAE6FD',
    '#FDA4AF','#FDE68A','#F9A8D4','#A5F3FC','#D8B4FE'
  ];

  function spawnConfettiBurst(x, y, count = 60) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 10;
      confettiPieces.push({
        x: x || Math.random() * cW,
        y: y || Math.random() * cH * 0.5,
        vx: Math.cos(angle) * speed * (x ? 1 : 0.5),
        vy: Math.sin(angle) * speed * (y ? 1 : 0.5) - (y ? 0 : 5),
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        w: 6 + Math.random() * 8,
        h: 3 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        rotV: (Math.random() - 0.5) * 0.2,
        gravity: 0.15 + Math.random() * 0.1,
        alpha: 1,
        shape: Math.random() > 0.5 ? 'rect' : 'circle',
      });
    }
  }

  function drawConfetti() {
    if (!confettiCtx) return;
    confettiCtx.clearRect(0, 0, cW, cH);
    confettiPieces = confettiPieces.filter(p => p.alpha > 0.01);

    confettiPieces.forEach(p => {
      p.x   += p.vx;
      p.y   += p.vy;
      p.vy  += p.gravity;
      p.vx  *= 0.99;
      p.rot += p.rotV;

      if (p.y > cH + 20) { p.alpha = 0; return; }
      if (p.y < 0 && p.vy < 0) p.vy *= -0.4;

      confettiCtx.save();
      confettiCtx.globalAlpha = p.alpha;
      confettiCtx.translate(p.x, p.y);
      confettiCtx.rotate(p.rot);
      confettiCtx.fillStyle = p.color;
      if (p.shape === 'circle') {
        confettiCtx.beginPath();
        confettiCtx.arc(0, 0, p.w / 2, 0, Math.PI * 2);
        confettiCtx.fill();
      } else {
        confettiCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
      confettiCtx.restore();

      if (p.y > cH * 0.8) p.alpha *= 0.97;
    });

    if (confettiActive || confettiPieces.length > 0) requestAnimationFrame(drawConfetti);
    else confettiCtx.clearRect(0, 0, cW, cH);
  }

  function startContinuousConfetti(duration = 6000) {
    confettiActive = true;
    const interval = setInterval(() => spawnConfettiBurst(null, null, 40), 300);
    spawnConfettiBurst(null, null, 100);
    drawConfetti();
    setTimeout(() => {
      confettiActive = false;
      clearInterval(interval);
    }, duration);
  }

  /* ──────────────────────────────────────────────
     5. FIREWORKS
  ────────────────────────────────────────────── */
  const fwCanvas = document.getElementById('fireworks-canvas');
  let fwCtx, fwW, fwH;
  let rockets = [], fwActive = false;

  if (fwCanvas) {
    fwCtx = fwCanvas.getContext('2d');
    function resizeFw() {
      fwW = fwCanvas.width  = window.innerWidth;
      fwH = fwCanvas.height = window.innerHeight;
    }
    resizeFw();
    window.addEventListener('resize', resizeFw);
  }

  const FW_COLORS = [
    '#FF6BB5','#C084FC','#FBBF24','#6EE7B7',
    '#BAE6FD','#FDA4AF','#FDE68A','#FFFFFF'
  ];

  function launchRocket() {
    rockets.push({
      x: fwW * (0.2 + Math.random() * 0.6),
      y: fwH,
      vy: -(10 + Math.random() * 8),
      targetY: fwH * (0.1 + Math.random() * 0.4),
      color: FW_COLORS[Math.floor(Math.random() * FW_COLORS.length)],
      trail: [],
      exploded: false,
      particles: [],
    });
  }

  function explodeRocket(r) {
    r.exploded = true;
    const count = 60 + Math.floor(Math.random() * 40);
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const speed = 2 + Math.random() * 5;
      r.particles.push({
        x: r.x, y: r.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        color: r.color,
        size: 1.5 + Math.random() * 2,
      });
    }
  }

  function animateFireworks() {
    if (!fwCtx) return;
    fwCtx.fillStyle = 'rgba(0,0,0,0.12)';
    fwCtx.fillRect(0, 0, fwW, fwH);

    rockets.forEach((r, ri) => {
      if (!r.exploded) {
        r.y += r.vy;
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 12) r.trail.shift();

        // Draw trail
        r.trail.forEach((t, ti) => {
          fwCtx.beginPath();
          fwCtx.arc(t.x, t.y, 1.5, 0, Math.PI * 2);
          fwCtx.fillStyle = r.color;
          fwCtx.globalAlpha = (ti / r.trail.length) * 0.7;
          fwCtx.fill();
          fwCtx.globalAlpha = 1;
        });

        if (r.y <= r.targetY) explodeRocket(r);
      } else {
        let alive = false;
        r.particles.forEach(p => {
          if (p.alpha <= 0.01) return;
          alive = true;
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.06;
          p.vx *= 0.98;
          p.alpha *= 0.94;
          fwCtx.beginPath();
          fwCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          fwCtx.fillStyle = p.color;
          fwCtx.globalAlpha = p.alpha;
          fwCtx.fill();
          fwCtx.globalAlpha = 1;
        });
        if (!alive) rockets.splice(ri, 1);
      }
    });

    if (fwActive) requestAnimationFrame(animateFireworks);
    else {
      // Fade out remaining
      if (rockets.length > 0) requestAnimationFrame(animateFireworks);
      else fwCtx.clearRect(0, 0, fwW, fwH);
    }
  }

  function startFireworks(duration = 8000) {
    fwActive = true;
    animateFireworks();
    // Launch rockets at intervals
    let launched = 0;
    const maxRockets = 20;
    const interval = setInterval(() => {
      launchRocket();
      launched++;
      if (launched >= maxRockets) clearInterval(interval);
    }, 400);

    setTimeout(() => {
      fwActive = false;
      clearInterval(interval);
    }, duration);
  }

  /* ──────────────────────────────────────────────
     6. TYPING ANIMATION
  ────────────────────────────────────────────── */
  function typeText(el, html, speed = 28, onDone) {
    // Strip tags and type plain text, then inject HTML
    // We'll type HTML directly into innerHTML char by char
    let index = 0;
    const cursor = el.querySelector('.typing-cursor');
    const target = el.querySelector('.message-typed');
    if (!target) { if (onDone) onDone(); return; }

    target.innerHTML = '';
    let buffer = '';

    function type() {
      if (index >= html.length) {
        if (cursor) cursor.style.display = 'none';
        if (onDone) onDone();
        return;
      }
      // If we hit a tag, consume the whole tag instantly
      if (html[index] === '<') {
        const end = html.indexOf('>', index);
        if (end !== -1) {
          buffer += html.slice(index, end + 1);
          index = end + 1;
          target.innerHTML = buffer;
          setTimeout(type, speed / 3);
          return;
        }
      }
      buffer += html[index++];
      target.innerHTML = buffer;
      // Scroll into view
      target.scrollIntoView && target.scrollIntoView({ block: 'nearest' });
      setTimeout(type, speed);
    }
    type();
  }

  /* ──────────────────────────────────────────────
     7. FLOATING HEARTS
  ────────────────────────────────────────────── */
  function spawnHeart() {
    const heart = document.createElement('div');
    heart.className = 'floating-heart';
    heart.textContent = ['❤️','💕','💖','💗','💝','🌸','✨'][Math.floor(Math.random() * 7)];
    heart.style.cssText = `
      left:${10 + Math.random() * 80}%;
      bottom:${10 + Math.random() * 30}%;
      font-size:${1 + Math.random() * 1.5}rem;
      animation-duration:${2 + Math.random() * 2}s;
    `;
    document.body.appendChild(heart);
    setTimeout(() => heart.remove(), 4000);
  }

  /* ──────────────────────────────────────────────
     8. BIRTHDAY REVEAL
  ────────────────────────────────────────────── */
  const BIRTHDAY_MESSAGE_HTML = `
<span class="large">Today is all about you.</span>
Six years ago, you came into our lives and filled every day with
<span class="pink">happiness</span>, <span class="highlight">laughter</span>
and sometimes being annoyed. 😄
<br><br>
May your smile always <span class="highlight">shine bright</span>,
may you become an <span class="pink">intelligent intellectual</span>
with extraordinary understanding of the world,
and may this birthday be filled with
<span class="highlight">magic</span>, <span class="pink">joy</span>,
and wonderful memories.
<br><br>
<span class="large">Happy Birthday, the troublemaker of our family ❤️</span>`;

  function revealBirthdaySection() {
    const section = document.getElementById('birthday-section');
    if (!section) return;

    section.style.display = 'flex';
    section.style.opacity = '0';
    section.style.transition = 'opacity 1.5s ease';

    requestAnimationFrame(() => {
      requestAnimationFrame(() => { section.style.opacity = '1'; });
    });

    // Animate heading
    const heading = document.getElementById('birthday-heading');
    if (heading) {
      heading.style.animation = 'fade-in-up 1.2s ease 0.3s forwards';
      heading.style.opacity = '0';
    }

    // Start typing animation after heading appears
    setTimeout(() => {
      const msgEl = document.getElementById('birthday-message');
      if (msgEl) {
        typeText(msgEl, BIRTHDAY_MESSAGE_HTML, 22, () => {
          // Start floating hearts
          const heartInterval = setInterval(spawnHeart, 800);
          setTimeout(() => clearInterval(heartInterval), 12000);
        });
      }
    }, 1800);

    // Scroll into view smoothly
    setTimeout(() => {
      section.scrollIntoView({ behavior: 'smooth' });
    }, 800);
  }

  /* ──────────────────────────────────────────────
     8b. SILENT REVEAL (page reload after birthday)
         Shows birthday instantly — no confetti or
         fireworks since those already played
  ────────────────────────────────────────────── */
  function revealBirthdaySilently() {
    const section = document.getElementById('birthday-section');
    if (!section) return;

    section.style.display = 'flex';
    section.style.opacity = '1';

    const heading = document.getElementById('birthday-heading');
    if (heading) { heading.style.opacity = '1'; heading.style.animation = 'none'; }

    const msgEl = document.getElementById('birthday-message');
    if (msgEl) {
      const typed  = msgEl.querySelector('.message-typed');
      const cursor = msgEl.querySelector('.typing-cursor');
      if (typed)  typed.innerHTML = BIRTHDAY_MESSAGE_HTML;
      if (cursor) cursor.style.display = 'none';
    }

    document.body.classList.add('celebrated');
  }

  /* ──────────────────────────────────────────────
     9. MAIN CELEBRATION TRIGGER
     silent=true  → page reload, quiet reveal
     silent=false → actual midnight, full show
  ────────────────────────────────────────────── */
  window.triggerCelebration = function (silent) {
    if (silent) {
      revealBirthdaySilently();
      if (window.MusicModule) window.MusicModule.tryAutoplay();
      return;
    }

    // ── Full midnight celebration ──
    const overlay = document.getElementById('celebration-overlay');
    if (overlay) {
      overlay.style.display = 'block';
      setTimeout(() => { overlay.style.display = 'none'; }, 2000);
    }

    revealBirthdaySection();

    setTimeout(() => startContinuousConfetti(8000), 300);
    setTimeout(() => startFireworks(10000), 600);
    for (let i = 0; i < 15; i++) setTimeout(spawnHeart, i * 150);

    if (window.MusicModule) window.MusicModule.tryAutoplay();
    document.body.classList.add('celebrated');
  };

  /* ──────────────────────────────────────────────
     10. SCROLL REVEAL (general)
  ────────────────────────────────────────────── */
  function initScrollReveal() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
  }

  /* ──────────────────────────────────────────────
     11. CLOUD ELEMENTS
  ────────────────────────────────────────────── */
  function buildClouds() {
    const section = document.getElementById('countdown-section');
    if (!section) return;
    for (let i = 0; i < 4; i++) {
      const cloud = document.createElement('div');
      cloud.className = 'cloud';
      const size = 80 + Math.random() * 120;
      const top  = 10 + Math.random() * 60;
      const dur  = 30 + Math.random() * 40;
      const delay= Math.random() * -dur;
      cloud.style.cssText = `
        top:${top}%;
        font-size:${size}px;
        animation-duration:${dur}s;
        animation-delay:${delay}s;
      `;
      cloud.textContent = '☁️';
      section.appendChild(cloud);
    }
  }

  /* ──────────────────────────────────────────────
     INIT
  ────────────────────────────────────────────── */
  document.addEventListener('DOMContentLoaded', () => {
    initScrollReveal();
    buildClouds();

    // Expose confetti for external use
    window.spawnConfettiBurst = spawnConfettiBurst;
    window.startContinuousConfetti = startContinuousConfetti;
    window.startFireworks = startFireworks;
    window.spawnHeart = spawnHeart;

    // Birthday section starts hidden
    const birthdaySection = document.getElementById('birthday-section');
    if (birthdaySection) birthdaySection.style.display = 'none';

    // Floating hearts on click in birthday section
    document.addEventListener('click', e => {
      if (document.body.classList.contains('celebrated')) {
        spawnHeart();
        spawnConfettiBurst(e.clientX, e.clientY, 15);
      }
    });
  });

})();
