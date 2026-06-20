/* ================================================
   COUNTDOWN JAVASCRIPT
   ================================================ */

(function () {
  'use strict';

  // ── Target: Next June 21 00:00:00 local time ──
  function getNextBirthday() {
    const now = new Date();
    let target = new Date(now.getFullYear(), 5, 21, 0, 0, 0, 0); // June = month 5
    if (now >= target) {
      target = new Date(now.getFullYear() + 1, 5, 21, 0, 0, 0, 0);
    }
    return target;
  }

  function pad(n) { return String(n).padStart(2, '0'); }

  function getRemainingTime(target) {
    const diff = target - Date.now();
    if (diff <= 0) return null;
    const totalSeconds = Math.floor(diff / 1000);
    const days    = Math.floor(totalSeconds / 86400);
    const hours   = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return { days, hours, minutes, seconds };
  }

  // ── DOM references ──
  const els = {
    days:    document.getElementById('cd-days'),
    hours:   document.getElementById('cd-hours'),
    minutes: document.getElementById('cd-minutes'),
    seconds: document.getElementById('cd-seconds'),
  };

  const prevValues = { days: -1, hours: -1, minutes: -1, seconds: -1 };

  function animateNumber(el, newVal) {
    if (!el) return;
    el.classList.remove('flip');
    void el.offsetWidth; // reflow
    el.textContent = pad(newVal);
    el.classList.add('flip');
  }

  function updateDisplay(t) {
    if (t.days    !== prevValues.days)    animateNumber(els.days,    t.days);
    if (t.hours   !== prevValues.hours)   animateNumber(els.hours,   t.hours);
    if (t.minutes !== prevValues.minutes) animateNumber(els.minutes, t.minutes);
    if (t.seconds !== prevValues.seconds) animateNumber(els.seconds, t.seconds);
    Object.assign(prevValues, t);
  }

  // ── Check if birthday has already happened this year ──
  // Returns true if local time is on or after June 21 00:00 of the current year
  function birthdayAlreadyHappenedThisYear() {
    const now   = new Date();
    const month = now.getMonth(); // 0-indexed; June = 5
    const day   = now.getDate();
    if (month > 5)  return true;               // July – December
    if (month === 5 && day >= 21) return true; // June 21+
    return false;
  }

  // ── localStorage: remember which year we celebrated ──
  const STORAGE_KEY = 'ariba_birthday_celebrated_year';

  function markCelebrated() {
    localStorage.setItem(STORAGE_KEY, String(new Date().getFullYear()));
  }

  function wasCelebratedThisYear() {
    return localStorage.getItem(STORAGE_KEY) === String(new Date().getFullYear());
  }

  // ── Hide countdown with a smooth fade-out, then callback ──
  function hideCountdown(cb) {
    const section = document.getElementById('countdown-section');
    if (!section) { cb && cb(); return; }
    section.style.transition = 'opacity 0.8s ease';
    section.style.opacity = '0';
    setTimeout(() => {
      section.style.display = 'none';
      cb && cb();
    }, 800);
  }

  function startCountdown() {
    // ── Birthday already happened this year OR was cached ──
    if (birthdayAlreadyHappenedThisYear() || wasCelebratedThisYear()) {
      const section = document.getElementById('countdown-section');
      if (section) section.style.display = 'none';
      // Reveal birthday section silently (no fireworks / confetti on reload)
      window.triggerCelebration && window.triggerCelebration(true /* silent */);
      return;
    }

    // ── Live countdown running ──
    const target = getNextBirthday();

    function onZero() {
      markCelebrated();
      hideCountdown(() => {
        window.triggerCelebration && window.triggerCelebration(false /* full celebration! */);
      });
    }

    // Initial tick
    const t0 = getRemainingTime(target);
    if (!t0) { onZero(); return; }
    updateDisplay(t0);

    const interval = setInterval(() => {
      const t = getRemainingTime(target);
      if (!t) { clearInterval(interval); onZero(); return; }
      updateDisplay(t);
    }, 1000);
  }

  // ── Build star field ──
  function buildStars() {
    const container = document.querySelector('.star-field');
    if (!container) return;
    for (let i = 0; i < 120; i++) {
      const star = document.createElement('div');
      star.className = 'star';
      const size = Math.random() * 3 + 1;
      star.style.cssText = `
        width:${size}px; height:${size}px;
        top:${Math.random()*100}%;
        left:${Math.random()*100}%;
        animation-duration:${2 + Math.random() * 4}s;
        animation-delay:${Math.random() * 4}s;
      `;
      container.appendChild(star);
    }
  }

  // ── Build balloons ──
  const BALLOON_COLORS = [
    '#FF6BB5','#C084FC','#FBBF24','#6EE7B7','#BAE6FD','#FDA4AF','#FCA5A5','#E9D5FF'
  ];

  function createBalloon(container) {
    const balloon = document.createElement('div');
    balloon.className = 'balloon';
    const color = BALLOON_COLORS[Math.floor(Math.random() * BALLOON_COLORS.length)];
    const size  = 50 + Math.random() * 40;
    const left  = Math.random() * 100;
    const duration = 8 + Math.random() * 10;
    const delay    = Math.random() * duration;

    balloon.style.cssText = `left:${left}%;animation-duration:${duration}s;animation-delay:-${delay}s;`;
    balloon.innerHTML = `
      <svg width="${size}" height="${size*1.3}" viewBox="0 0 100 130" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="50" cy="50" rx="40" ry="50" fill="${color}" opacity="0.9"/>
        <ellipse cx="38" cy="35" rx="10" ry="14" fill="rgba(255,255,255,0.25)"/>
        <polygon points="50,100 46,115 54,115" fill="${color}" opacity="0.7"/>
        <path d="M50 100 Q55 110 50 120 Q45 128 50 130" stroke="${color}" stroke-width="1.5" fill="none" opacity="0.6"/>
      </svg>`;
    container.appendChild(balloon);
  }

  function buildBalloons() {
    const container = document.querySelector('.balloon-container');
    if (!container) return;
    for (let i = 0; i < 16; i++) createBalloon(container);
  }

  // ── Public API ──
  window.CountdownModule = { start: startCountdown };

  // ── Init on DOM ready ──
  document.addEventListener('DOMContentLoaded', () => {
    buildStars();
    buildBalloons();
    startCountdown();
  });

})();
