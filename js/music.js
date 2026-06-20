/* ================================================
   MUSIC MODULE
   Uses Web Audio API to synthesize a gentle
   Happy Birthday melody (no external file needed).
   Also supports an <audio> element if a file is
   placed at assets/music/birthday.mp3
   ================================================ */

(function () {
  'use strict';

  let audioCtx      = null;
  let gainNode      = null;
  let currentSource = null;
  let isPlaying     = false;
  let volume        = 0.5;

  /* ── Happy Birthday melody (note, duration) ─────
     Notes: C4=261.6 D4=293.7 E4=329.6 F4=349.2
            G4=392   A4=440   B4=493.9 C5=523.3
  ──────────────────────────────────────────────── */
  const NOTES = {
    C4:261.63, D4:293.66, E4:329.63, F4:349.23,
    G4:392.00, A4:440.00, B4:493.88, C5:523.25,
    D5:587.33, E5:659.25, F5:698.46, G5:783.99, A5:880,
    R: 0,
  };

  // Happy Birthday in C major
  const MELODY = [
    // "Hap-py birth-day to you"
    ['C4',0.35],['C4',0.15],['D4',0.5],['C4',0.5],['F4',0.5],['E4',1.0],['R',0.2],
    // "Hap-py birth-day to you"
    ['C4',0.35],['C4',0.15],['D4',0.5],['C4',0.5],['G4',0.5],['F4',1.0],['R',0.2],
    // "Hap-py birth-day dear A-ri-ba"
    ['C4',0.35],['C4',0.15],['C5',0.5],['A4',0.5],['F4',0.5],['E4',0.5],['D4',1.0],['R',0.1],
    // "Hap-py birth-day to you"
    ['A4',0.35],['A4',0.15],['G4',0.5],['F4',0.5],['G4',0.5],['F4',1.2],
  ];

  function initAudio() {
    if (audioCtx) return;
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    gainNode = audioCtx.createGain();
    gainNode.gain.value = volume;
    gainNode.connect(audioCtx.destination);
  }

  function playNote(freq, startTime, duration) {
    if (!freq) return; // rest
    const osc  = audioCtx.createOscillator();
    const env  = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    // Attack / decay / release envelope
    env.gain.setValueAtTime(0, startTime);
    env.gain.linearRampToValueAtTime(0.8, startTime + 0.02);
    env.gain.exponentialRampToValueAtTime(0.5, startTime + duration * 0.6);
    env.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc.connect(env);
    env.connect(gainNode);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.01);
  }

  function playMelody() {
    if (!audioCtx) return;
    initAudio();

    let time = audioCtx.currentTime + 0.1;
    const schedule = [...MELODY];

    schedule.forEach(([note, dur]) => {
      playNote(NOTES[note] || 0, time, dur * 0.85);
      time += dur;
    });

    // Loop after melody finishes
    const totalDur = schedule.reduce((s, [, d]) => s + d, 0) * 1000 + 600;
    if (isPlaying) {
      setTimeout(() => { if (isPlaying) playMelody(); }, totalDur);
    }
  }

  /* ── Also try loading an actual audio file ─── */
  const audioEl = document.getElementById('bg-audio');

  function tryPlayAudioFile() {
    if (!audioEl) return Promise.reject();
    audioEl.volume = volume;
    return audioEl.play();
  }

  function stopAudioFile() {
    if (!audioEl) return;
    audioEl.pause();
    audioEl.currentTime = 0;
  }

  /* ── Public controls ─── */
  function tryAutoplay() {
    initAudio();
    // Try real file first
    tryPlayAudioFile()
      .then(() => { isPlaying = true; updateUI(true); })
      .catch(() => {
        // Fall back to synthesized melody
        if (audioCtx && audioCtx.state === 'suspended') {
          // Browser blocked — show notice
          const notice = document.getElementById('autoplay-notice');
          if (notice) {
            notice.style.display = 'block';
            notice.addEventListener('click', () => {
              audioCtx.resume().then(() => {
                isPlaying = true;
                playMelody();
                updateUI(true);
                notice.style.display = 'none';
              });
            }, { once: true });
          }
        } else {
          isPlaying = true;
          playMelody();
          updateUI(true);
        }
      });
  }

  function togglePlay() {
    initAudio();
    if (isPlaying) {
      isPlaying = false;
      stopAudioFile();
      // AudioContext notes will naturally finish
      if (gainNode) gainNode.gain.setTargetAtTime(0, audioCtx.currentTime, 0.1);
      setTimeout(() => { if (gainNode) gainNode.gain.value = volume; }, 500);
      updateUI(false);
    } else {
      isPlaying = true;
      if (gainNode) gainNode.gain.value = volume;
      const fileOk = audioEl && !audioEl.paused;
      if (!fileOk) {
        tryPlayAudioFile().catch(() => playMelody());
      }
      updateUI(true);

      if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume().then(() => { if (isPlaying) playMelody(); });
      } else if (!fileOk) {
        playMelody();
      }
    }
  }

  function setVolume(val) {
    volume = Math.max(0, Math.min(1, val));
    if (gainNode) gainNode.gain.value = volume;
    if (audioEl)  audioEl.volume = volume;
    updateVolumeSlider();
  }

  function updateUI(playing) {
    const playIcon = document.getElementById('music-play-icon');
    const panel    = document.getElementById('music-toggle');
    if (playIcon) playIcon.textContent = playing ? '⏸' : '▶';
    if (panel) panel.setAttribute('aria-label', playing ? 'Pause music' : 'Play music');
  }

  function updateVolumeSlider() {
    const slider = document.getElementById('volume-slider');
    if (!slider) return;
    slider.value = volume;
    slider.style.background = `linear-gradient(to right,
      var(--pink) 0%, var(--pink) ${volume*100}%,
      rgba(255,255,255,0.2) ${volume*100}%, rgba(255,255,255,0.2) 100%)`;
  }

  /* ── UI listeners ─── */
  document.addEventListener('DOMContentLoaded', () => {
    const toggleBtn  = document.getElementById('music-toggle');
    const playBtn    = document.getElementById('music-play-btn');
    const muteBtn    = document.getElementById('music-mute-btn');
    const volSlider  = document.getElementById('volume-slider');
    const panel      = document.getElementById('music-panel');
    const notice     = document.getElementById('autoplay-notice');

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        if (panel) panel.classList.toggle('open');
        if (!isPlaying) {
          initAudio();
          if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
        }
      });
    }

    if (playBtn) playBtn.addEventListener('click', togglePlay);

    if (muteBtn) {
      let prevVol = volume;
      muteBtn.addEventListener('click', () => {
        if (volume > 0) {
          prevVol = volume;
          setVolume(0);
          muteBtn.textContent = '🔇';
        } else {
          setVolume(prevVol || 0.5);
          muteBtn.textContent = '🔊';
        }
      });
    }

    if (volSlider) {
      volSlider.value = volume;
      volSlider.addEventListener('input', () => setVolume(parseFloat(volSlider.value)));
    }

    if (notice) {
      notice.addEventListener('click', () => {
        initAudio();
        if (audioCtx && audioCtx.state === 'suspended') {
          audioCtx.resume().then(() => {
            isPlaying = true;
            playMelody();
            updateUI(true);
          });
        }
        notice.style.opacity = '0';
        setTimeout(() => notice.style.display = 'none', 500);
      });
    }
  });

  window.MusicModule = { tryAutoplay, togglePlay, setVolume };

})();
