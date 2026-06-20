/* ================================================
   GALLERY JAVASCRIPT
   ================================================ */

(function () {
  'use strict';

  const STORAGE_KEY = 'ariba_gallery_data';

  // ── Load gallery data from localStorage or JSON ──
  async function loadGalleryData() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try { return JSON.parse(stored); } catch (e) { /* fall through */ }
    }
    // Fetch from data/gallery.json
    try {
      const res = await fetch('data/gallery.json');
      const data = await res.json();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return data;
    } catch (e) {
      return { years: [] };
    }
  }

  // ── Save to localStorage ──
  function saveGalleryData(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    window._galleryData = data;
  }

  // ── Lightbox ──
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const btnClose = document.getElementById('lightbox-close');
  const btnPrev = document.getElementById('lightbox-prev');
  const btnNext = document.getElementById('lightbox-next');

  let currentLightboxImages = [];
  let currentLightboxIndex = 0;

  function openLightbox(images, startIndex) {
    if (!lightbox || !lightboxImg) return;
    currentLightboxImages = images;
    currentLightboxIndex = startIndex;
    updateLightboxImg();
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';

    // Show/hide nav buttons if there's only 1 image
    const showNav = images.length > 1;
    if (btnPrev) btnPrev.style.display = showNav ? '' : 'none';
    if (btnNext) btnNext.style.display = showNav ? '' : 'none';
  }

  function updateLightboxImg() {
    if (!currentLightboxImages || currentLightboxImages.length === 0) return;
    lightboxImg.src = currentLightboxImages[currentLightboxIndex].src;
  }

  function nextLightboxImg() {
    if (!currentLightboxImages || currentLightboxImages.length === 0) return;
    currentLightboxIndex = (currentLightboxIndex + 1) % currentLightboxImages.length;
    updateLightboxImg();
  }

  function prevLightboxImg() {
    if (!currentLightboxImages || currentLightboxImages.length === 0) return;
    currentLightboxIndex = (currentLightboxIndex - 1 + currentLightboxImages.length) % currentLightboxImages.length;
    updateLightboxImg();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    lightboxImg.src = '';
    document.body.style.overflow = '';
  }

  // ── Render public gallery ──
  function renderGallery(data) {
    const container = document.getElementById('timeline-container');
    if (!container) return;
    container.innerHTML = '';

    data.years.forEach((entry, index) => {
      const isRight = index % 2 !== 0;
      const item = document.createElement('div');
      item.className = `timeline-item${isRight ? ' right' : ''} reveal`;
      item.dataset.yearId = entry.id;

      const dotEmojis = ['✨','👣','🌸','🌈','🦋','☀️','🎂'];
      const dotEmoji = dotEmojis[index % dotEmojis.length];

      let galleryHTML = '';
      if (entry.images && entry.images.length > 0) {
        galleryHTML = `<div class="gallery-grid">
          ${entry.images.map((img, i) => `
            <div class="gallery-thumb" data-src="${img.src}" data-index="${i}" data-year="${entry.id}">
              <img src="${img.src}" alt="${img.alt || entry.title}" loading="lazy"
                   onerror="this.parentElement.style.display='none'">
              <div class="overlay">🔍</div>
            </div>`).join('')}
        </div>`;
      } else {
        galleryHTML = `<div class="gallery-grid">
          <div class="gallery-empty">
            <span class="empty-icon">📷</span>
            Photos coming soon...
          </div>
        </div>`;
      }

      item.innerHTML = `
        <div class="timeline-dot">${dotEmoji}</div>
        <div class="year-card">
          <span class="year-tag">${entry.year}</span>
          <h3 class="year-title">${entry.title}</h3>
          <p class="year-subtitle">${entry.subtitle}</p>
          ${galleryHTML}
        </div>`;
      container.appendChild(item);
    });

    // Attach lightbox listeners
    container.querySelectorAll('.timeline-item').forEach(item => {
      const yearId = item.dataset.yearId;
      const entry = data.years.find(y => y.id === yearId);
      if (!entry || !entry.images) return;
      
      item.querySelectorAll('.gallery-thumb').forEach(thumb => {
        thumb.addEventListener('click', () => {
          const idx = parseInt(thumb.dataset.index, 10);
          openLightbox(entry.images, idx);
        });
      });
    });

    // Intersection observer for reveal
    observeReveal();
  }

  // ── Scroll reveal observer ──
  function observeReveal() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
  }

  // ── Public API for admin ──
  window.GalleryModule = {
    load: loadGalleryData,
    save: saveGalleryData,
    render: renderGallery,
    openLightbox,
    closeLightbox,
  };

  // ── Init ──
  document.addEventListener('DOMContentLoaded', async () => {
    // Lightbox events
    if (btnClose) btnClose.addEventListener('click', closeLightbox);
    if (btnPrev) btnPrev.addEventListener('click', prevLightboxImg);
    if (btnNext) btnNext.addEventListener('click', nextLightboxImg);
    
    if (lightbox) {
      lightbox.addEventListener('click', e => {
        if (e.target === lightbox || e.target.classList.contains('lightbox-inner')) {
          closeLightbox();
        }
      });
      document.addEventListener('keydown', e => {
        if (!lightbox.classList.contains('open')) return;
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') prevLightboxImg();
        if (e.key === 'ArrowRight') nextLightboxImg();
      });
    }

    const data = await loadGalleryData();
    window._galleryData = data;
    renderGallery(data);
  });

})();
