/* ================================================
   ADMIN PANEL JAVASCRIPT
   ================================================ */

(function () {
  'use strict';

  const CORRECT_PASSWORD = 'AribaNewaz2020@';

  // ── DOM references ──
  const adminBtn       = document.getElementById('admin-btn');
  const passwordOverlay= document.getElementById('password-overlay');
  const dashboardOverlay= document.getElementById('dashboard-overlay');
  const passwordInput  = document.getElementById('admin-password');
  const submitBtn      = document.getElementById('admin-submit');
  const errorMsg       = document.getElementById('admin-error');
  const togglePwBtn    = document.getElementById('toggle-pw');
  const closePasswordBtn= document.getElementById('close-password-modal');
  const closeDashboardBtn= document.getElementById('close-dashboard');
  const addYearBtn     = document.getElementById('add-year-btn');
  const addYearForm    = document.getElementById('add-year-form');
  const saveYearBtn    = document.getElementById('save-year-btn');
  const cancelYearBtn  = document.getElementById('cancel-year-btn');
  const yearsContainer = document.getElementById('admin-years-container');
  const exportBtn      = document.getElementById('export-json-btn');

  // ── Show toast ──
  function showToast(msg, color) {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();
    const toast = document.createElement('div');
    toast.className = 'toast';
    if (color) toast.style.color = color;
    toast.textContent = msg;
    document.body.appendChild(toast);
    requestAnimationFrame(() => {
      toast.classList.add('show');
      setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
      }, 2500);
    });
  }

  // ── Open / close modals ──
  function openPasswordModal() {
    if (passwordOverlay) {
      passwordOverlay.classList.add('open');
      setTimeout(() => passwordInput && passwordInput.focus(), 100);
    }
  }

  function closePasswordModal() {
    if (passwordOverlay) {
      passwordOverlay.classList.remove('open');
      if (passwordInput) passwordInput.value = '';
      if (errorMsg) errorMsg.classList.remove('show');
    }
  }

  function openDashboard() {
    if (dashboardOverlay) {
      dashboardOverlay.classList.add('open');
      renderAdminYears();
    }
  }

  function closeDashboard() {
    if (dashboardOverlay) dashboardOverlay.classList.remove('open');
  }

  // ── Password submit ──
  function handlePasswordSubmit() {
    if (!passwordInput) return;
    const val = passwordInput.value;
    if (val === CORRECT_PASSWORD) {
      closePasswordModal();
      openDashboard();
    } else {
      if (errorMsg) {
        errorMsg.textContent = '❌ Wrong password. Try again.';
        errorMsg.classList.add('show');
        if (passwordInput) {
          passwordInput.style.borderColor = '#EF4444';
          setTimeout(() => { passwordInput.style.borderColor = ''; }, 1500);
        }
      }
    }
  }

  // ── Render admin years ──
  function renderAdminYears() {
    if (!yearsContainer) return;
    const data = window._galleryData || { years: [] };
    yearsContainer.innerHTML = '';

    data.years.forEach((entry, index) => {
      const panel = document.createElement('div');
      panel.className = 'admin-year-panel';
      panel.dataset.yearId = entry.id;
      panel.dataset.yearIndex = index;

      let thumbsHTML = '';
      if (entry.images && entry.images.length > 0) {
        thumbsHTML = entry.images.map((img, i) => `
          <div class="admin-thumb" draggable="true" data-year="${entry.id}" data-img-index="${i}">
            <img src="${img.src}" alt="${img.alt || ''}">
            <div class="admin-thumb-actions">
              <button class="admin-thumb-btn" data-action="delete" data-year="${entry.id}" data-img="${i}" title="Delete">🗑️</button>
              <button class="admin-thumb-btn move" data-action="move-left" data-year="${entry.id}" data-img="${i}" title="Move left">←</button>
              <button class="admin-thumb-btn move" data-action="move-right" data-year="${entry.id}" data-img="${i}" title="Move right">→</button>
            </div>
          </div>`).join('');
      }

      panel.innerHTML = `
        <div class="admin-year-header">
          <div class="admin-year-header-left">
            <span style="font-size:1.2rem">📅</span>
            <input class="admin-year-title-input" type="text" value="${entry.year} – ${entry.title}"
              data-year="${entry.id}" placeholder="Year title">
          </div>
          <div class="admin-year-header-right">
            <button class="btn-sm danger" data-action="delete-year" data-year="${entry.id}">Delete Year</button>
            <button class="btn-sm secondary" data-action="toggle-panel" data-year="${entry.id}">▾</button>
          </div>
        </div>
        <div class="admin-year-body" id="panel-${entry.id}">
          <div class="admin-gallery-grid" id="admin-grid-${entry.id}">
            ${thumbsHTML}
          </div>
          <div class="upload-area" id="upload-area-${entry.id}">
            <input type="file" multiple accept="image/*" style="display:none" id="file-input-${entry.id}">
            <span class="upload-area-icon">📸</span>
            <p class="upload-area-text">Click to upload or <b>drag & drop</b> images</p>
          </div>
        </div>`;

      yearsContainer.appendChild(panel);

      // Upload area click → trigger file input
      const uploadArea = panel.querySelector(`#upload-area-${entry.id}`);
      const fileInput  = panel.querySelector(`#file-input-${entry.id}`);
      if (uploadArea && fileInput) {
        uploadArea.addEventListener('click', () => fileInput.click());
        uploadArea.addEventListener('dragover', e => { e.preventDefault(); uploadArea.classList.add('drag-over'); });
        uploadArea.addEventListener('dragleave', () => uploadArea.classList.remove('drag-over'));
        uploadArea.addEventListener('drop', e => {
          e.preventDefault();
          uploadArea.classList.remove('drag-over');
          handleFiles(Array.from(e.dataTransfer.files), entry.id);
        });
        fileInput.addEventListener('change', () => {
          handleFiles(Array.from(fileInput.files), entry.id);
        });
      }
    });

    // Delegate actions
    yearsContainer.addEventListener('click', handleAdminClick, { once: true });
    yearsContainer.addEventListener('click', handleAdminClick);
  }

  let _delegateAttached = false;
  function handleAdminClick(e) {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;

    const action  = btn.dataset.action;
    const yearId  = btn.dataset.year;
    const imgIdx  = parseInt(btn.dataset.img, 10);
    const data    = window._galleryData;
    const entry   = data && data.years.find(y => y.id === yearId);

    if (action === 'toggle-panel') {
      const body = document.getElementById(`panel-${yearId}`);
      if (body) body.classList.toggle('open');
      btn.textContent = (btn.textContent === '▾') ? '▴' : '▾';

    } else if (action === 'delete') {
      if (!entry) return;
      entry.images.splice(imgIdx, 1);
      GalleryModule.save(data);
      GalleryModule.render(data);
      renderAdminYears();
      showToast('Image deleted', '#EF4444');

    } else if (action === 'move-left' || action === 'move-right') {
      if (!entry || !entry.images) return;
      const newIdx = action === 'move-left' ? imgIdx - 1 : imgIdx + 1;
      if (newIdx < 0 || newIdx >= entry.images.length) return;
      [entry.images[imgIdx], entry.images[newIdx]] = [entry.images[newIdx], entry.images[imgIdx]];
      GalleryModule.save(data);
      GalleryModule.render(data);
      renderAdminYears();
      showToast('Image reordered ↔️');

    } else if (action === 'delete-year') {
      if (!data || !confirm(`Delete the year "${yearId}"? This cannot be undone.`)) return;
      data.years = data.years.filter(y => y.id !== yearId);
      GalleryModule.save(data);
      GalleryModule.render(data);
      renderAdminYears();
      showToast('Year deleted', '#EF4444');
    }
  }

  // ── Title edit ──
  document.addEventListener('change', e => {
    if (!e.target.classList.contains('admin-year-title-input')) return;
    const yearId = e.target.dataset.year;
    const val    = e.target.value;
    const data   = window._galleryData;
    const entry  = data && data.years.find(y => y.id === yearId);
    if (!entry) return;
    const parts = val.split('–').map(s => s.trim());
    if (parts.length >= 2) {
      entry.year  = parseInt(parts[0], 10) || entry.year;
      entry.title = parts.slice(1).join('–').trim();
    } else {
      entry.title = val;
    }
    GalleryModule.save(data);
    GalleryModule.render(data);
    showToast('Title updated ✏️');
  });

  // ── Handle file uploads (base64) ──
  function handleFiles(files, yearId) {
    const data  = window._galleryData;
    const entry = data && data.years.find(y => y.id === yearId);
    if (!entry) return;
    if (!entry.images) entry.images = [];

    let loaded = 0;
    files.forEach(file => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = ev => {
        entry.images.push({ src: ev.target.result, alt: file.name.replace(/\.[^/.]+$/, '') });
        loaded++;
        if (loaded === files.length) {
          GalleryModule.save(data);
          GalleryModule.render(data);
          renderAdminYears();
          // Re-open the panel
          const body = document.getElementById(`panel-${yearId}`);
          if (body) body.classList.add('open');
          showToast(`${loaded} photo(s) added 📸`);
        }
      };
      reader.readAsDataURL(file);
    });
  }

  // ── Add new year ──
  if (addYearBtn) {
    addYearBtn.addEventListener('click', () => {
      if (addYearForm) addYearForm.classList.toggle('open');
    });
  }
  if (cancelYearBtn) {
    cancelYearBtn.addEventListener('click', () => {
      if (addYearForm) addYearForm.classList.remove('open');
    });
  }
  if (saveYearBtn) {
    saveYearBtn.addEventListener('click', () => {
      const yearInput     = document.getElementById('new-year-num');
      const titleInput    = document.getElementById('new-year-title');
      const subtitleInput = document.getElementById('new-year-subtitle');
      if (!yearInput || !titleInput) return;
      const year  = parseInt(yearInput.value, 10);
      const title = titleInput.value.trim();
      if (!year || !title) { showToast('Please fill in Year and Title', '#EF4444'); return; }
      const data = window._galleryData || { years: [] };
      const id = String(year);
      if (data.years.find(y => y.id === id)) { showToast('Year already exists', '#EF4444'); return; }
      data.years.push({
        id, year, title,
        subtitle: subtitleInput ? subtitleInput.value.trim() : '',
        images: []
      });
      // Sort by year
      data.years.sort((a, b) => a.year - b.year);
      GalleryModule.save(data);
      GalleryModule.render(data);
      renderAdminYears();
      addYearForm.classList.remove('open');
      yearInput.value = ''; titleInput.value = '';
      if (subtitleInput) subtitleInput.value = '';
      showToast('Year added ✨');
    });
  }

  // ── Export JSON ──
  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      const data = window._galleryData;
      // Strip base64 to keep it manageable – warn user
      const exportData = JSON.parse(JSON.stringify(data));
      exportData.years.forEach(y => {
        if (y.images) y.images = y.images.map(img => {
          if (img.src.startsWith('data:')) return { ...img, src: '[base64 image]' };
          return img;
        });
      });
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
      const a    = document.createElement('a');
      a.href     = URL.createObjectURL(blob);
      a.download = 'gallery.json';
      a.click();
      showToast('JSON exported 📁');
    });
  }

  // ── Listeners ──
  if (adminBtn)         adminBtn.addEventListener('click', openPasswordModal);
  if (closePasswordBtn) closePasswordBtn.addEventListener('click', closePasswordModal);
  if (closeDashboardBtn)closeDashboardBtn.addEventListener('click', closeDashboard);
  if (submitBtn)        submitBtn.addEventListener('click', handlePasswordSubmit);
  if (passwordInput) {
    passwordInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') handlePasswordSubmit();
    });
  }
  // Toggle password visibility
  if (togglePwBtn && passwordInput) {
    togglePwBtn.addEventListener('click', () => {
      const isHidden = passwordInput.type === 'password';
      passwordInput.type = isHidden ? 'text' : 'password';
      togglePwBtn.textContent = isHidden ? '🙈' : '👁️';
    });
  }
  // Close on backdrop click
  [passwordOverlay, dashboardOverlay].forEach(overlay => {
    if (!overlay) return;
    overlay.addEventListener('click', e => {
      if (e.target === overlay) {
        overlay === passwordOverlay ? closePasswordModal() : closeDashboard();
      }
    });
  });

})();
