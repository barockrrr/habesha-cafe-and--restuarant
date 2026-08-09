// ============================================================
// 🎬 3D SCROLL SHOWCASE — scrub the burger video with scroll
// ============================================================
(function () {
  const section = document.getElementById('showcase');
  const video = document.getElementById('scVideo');
  const hint = document.getElementById('scHint');
  const stages = document.querySelectorAll('.scroll-showcase .sc-stage');
  const rulerFill = document.getElementById('scRulerFill');
  const stageLabel = document.getElementById('scStageLabel');
  const pctLabel = document.getElementById('scPct');
  if (!section || !video) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let duration = 0;
  let ready = false;
  let targetTime = 0;   // where scroll wants us to be
  let currentTime = 0;  // where the video actually is (eased toward target)
  let activeStage = -1;

  video.addEventListener('loadedmetadata', () => {
    duration = video.duration || 0;
    ready = true;
    video.pause();
    video.currentTime = 0;
  });

  // Some browsers report duration as Infinity until a bit of data is read
  video.addEventListener('durationchange', () => {
    if (isFinite(video.duration)) duration = video.duration;
  });

  function getProgress() {
    const rect = section.getBoundingClientRect();
    const total = section.offsetHeight - window.innerHeight;
    if (total <= 0) return 0;
    const scrolled = -rect.top;
    return Math.min(1, Math.max(0, scrolled / total));
  }

  function setStage(progress) {
    // 3 stages across the scroll range
    let idx = 0;
    if (progress > 0.66) idx = 2;
    else if (progress > 0.3) idx = 1;

    if (idx !== activeStage) {
      stages.forEach((el) => el.classList.remove('active'));
      const el = stages[idx];
      if (el) el.classList.add('active');
      activeStage = idx;
    }

    if (hint) hint.style.opacity = progress > 0.05 ? '0' : '1';

    if (rulerFill) rulerFill.style.width = (progress * 100).toFixed(1) + '%';
    if (stageLabel) stageLabel.textContent = String(idx + 1).padStart(2, '0');
    if (pctLabel) pctLabel.textContent = Math.round(progress * 100) + '%';
  }

  function onScroll() {
    if (!ready || !duration) return;
    const progress = getProgress();
    targetTime = progress * duration;
    setStage(progress);
  }

  function tick() {
    if (ready && duration) {
      // ease toward target for a smooth "scrub" feel instead of jumpy seeks
      const diff = targetTime - currentTime;
      if (Math.abs(diff) > 0.004) {
        currentTime += diff * (reduceMotion ? 1 : 0.18);
        try { video.currentTime = currentTime; } catch (e) { /* seek not ready yet */ }
      }
    }
    requestAnimationFrame(tick);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  requestAnimationFrame(tick);
  onScroll();
})();

// ============================================================
// 🧭 HEADER STATE ON SCROLL
// ============================================================
(function () {
  const header = document.getElementById('siteHeader');
  if (!header) return;
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });
})();

// ============================================================
// 🎞️ AMBIENT BACKGROUND VIDEO — lazy start, gentle loop
// ============================================================
(function () {
  const bg = document.getElementById('bg-video');
  if (!bg) return;
  const start = () => {
    bg.play().catch(() => {
      // autoplay blocked — try again on first interaction
      const resume = () => { bg.play().catch(() => {}); window.removeEventListener('pointerdown', resume); };
      window.addEventListener('pointerdown', resume, { once: true });
    });
  };
  if (bg.readyState >= 2) start();
  else bg.addEventListener('loadeddata', start, { once: true });
})();
