# 🎂 Ariba's 6th Birthday Website

A magical, animated birthday website for Ariba — built with pure HTML, CSS & JavaScript.

---

## 🚀 Getting Started

### Option 1 – Open directly
Simply open `index.html` in any modern browser. No server required.

### Option 2 – Local server (recommended for full features)
```bash
# Python
python -m http.server 8080

# Node.js
npx serve .
```

Then visit `http://localhost:8080`

---

## 📁 Folder Structure

```
/
├── index.html              ← Main website
├── css/
│   └── styles.css          ← All styles & animations
├── js/
│   ├── animations.js       ← Particles, confetti, fireworks, cursor, typing
│   ├── countdown.js        ← Birthday countdown timer + balloons + stars
│   ├── gallery.js          ← Memory lane gallery + lightbox
│   ├── admin.js            ← Admin panel logic
│   └── music.js            ← Web Audio birthday melody + controls
├── data/
│   └── gallery.json        ← Gallery data (years + image paths)
└── assets/
    ├── images/             ← Place your photos here
    └── music/              ← Optional: place birthday.mp3 here
```

---

## 🎵 Adding Real Music

Place an MP3 file at `assets/music/birthday.mp3`.
The site will use it automatically. If no file is found, it plays a
synthesized Happy Birthday melody via Web Audio API.

---

## 📸 Adding Photos via Admin Panel

1. Open the website
2. Click **⚙️ Admin** (top-right corner)
3. Password: `AribaNewaz2020@`
4. Click any year to expand it
5. Click the upload area or drag & drop photos
6. Photos are stored in **localStorage** (they persist on that browser)

> **Note:** Because this is a static site (GitHub Pages), photos are saved
> in the browser's localStorage as base64. For permanent photo storage across
> devices, replace localStorage with a backend (Firebase, Supabase, etc.)

---

## 🌐 Hosting on GitHub Pages

1. Push this folder to a GitHub repository
2. Go to **Settings → Pages**
3. Set source to **main branch / root**
4. Your site will be live at `https://yourusername.github.io/repo-name/`

---

## ⏰ How the Countdown Works

- Counts down to **June 21, 00:00:00** in the visitor's local timezone
- Automatically recycles to the next year after the birthday passes
- At exactly midnight: confetti explodes, fireworks fire, music plays, and
  the birthday reveal animation begins

---

## 🔧 Developer: Test Birthday Mode

In `index.html`, find this block at the bottom and **uncomment** it to skip
the countdown and go straight to the birthday celebration:

```javascript
/* ── DEV MODE ──
window.addEventListener('load', () => {
  setTimeout(() => {
    const cs = document.getElementById('countdown-section');
    if (cs) cs.style.display = 'none';
    window.triggerCelebration && window.triggerCelebration();
  }, 500);
});
*/
```

---

## ✨ Features

| Feature | Details |
|---------|---------|
| 🎂 Countdown | Live, auto-resetting yearly timer |
| 🎊 Confetti | Canvas-based burst + continuous shower |
| 🎆 Fireworks | Animated rocket + explosion particles |
| 🎵 Music | Web Audio API melody + real file support |
| 📸 Gallery | Timeline with lightbox + admin CRUD |
| ✨ Sparkle | Custom cursor trail + hover glow |
| 💖 Hearts | Floating hearts on click & celebration |
| 🔐 Admin | Password-protected panel (no username needed) |
| 📱 Responsive | Mobile-first, works on all screen sizes |

---

Made with ❤️ for Ariba — Happy 6th Birthday! 🎀
