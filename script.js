(function () {
  'use strict';

  const track = document.getElementById('dive-track');
  const stage = document.getElementById('dive-stage');
  const depthNum = document.getElementById('depth-num');
  const closing = document.getElementById('closing');
  const oceanVideo = document.getElementById('ocean-video');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Keep the background ocean footage in continuous, seamless motion
  if (oceanVideo) {
    oceanVideo.muted = true;
    const playOcean = () => {
      const result = oceanVideo.play();
      if (result && typeof result.catch === 'function') result.catch(() => {});
    };
    playOcean();
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) playOcean();
    });
  }

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, x) => {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };

  let ticking = false;

  function render() {
    ticking = false;
    if (reduced.matches) {
      closing.classList.add('is-active');
      depthNum.textContent = '0';
      return;
    }

    const rect = track.getBoundingClientRect();
    const distance = Math.max(1, track.offsetHeight - window.innerHeight);
    const p = clamp(-rect.top / distance, 0, 1);

    const fade = smooth(0.14, 0.76, p);       // animated Ocean -> still image
    const emerge = smooth(0.1, 0.78, p);      // still image rising into place
    const midDive = Math.sin(Math.PI * p);    // depth wash / light band peak mid-scroll
    const band = Math.sin(Math.PI * clamp((p - 0.08) / 0.74, 0, 1));
    const closingIn = smooth(0.66, 0.95, p);

    const s = stage.style;
    s.setProperty('--ocean-op', (1 - fade * 0.98).toFixed(3));
    s.setProperty('--ocean-scale', (1 + p * 0.16).toFixed(3));
    s.setProperty('--ocean-blur', (p * 7).toFixed(2) + 'px');
    s.setProperty('--ocean-bright', (1 - p * 0.3).toFixed(3));
    s.setProperty('--ocean-y', (-p * 7).toFixed(2) + 'vh');

    s.setProperty('--img-op', emerge.toFixed(3));
    s.setProperty('--img-scale', lerp(1.16, 1, emerge).toFixed(3));
    s.setProperty('--img-y', lerp(12, 0, emerge).toFixed(2) + 'vh');
    s.setProperty('--img-bright', lerp(0.52, 1, emerge).toFixed(3));

    s.setProperty('--tint-op', (midDive * 0.52).toFixed(3));
    s.setProperty('--band-op', (band * 0.75).toFixed(3));
    s.setProperty('--band-y', lerp(115, -45, p).toFixed(1) + '%');

    s.setProperty('--cue-op', (1 - smooth(0, 0.16, p)).toFixed(3));
    s.setProperty('--hero-y', lerp(0, -28, smooth(0, 0.35, p)).toFixed(1) + 'px');
    const headerBrandOp = smooth(0.35, 0.72, p);
    const headerBrand = document.getElementById('header-brand');
    if (headerBrand) {
      headerBrand.style.opacity = headerBrandOp.toFixed(3);
      headerBrand.classList.toggle('is-visible', headerBrandOp > 0.05);
    }
    s.setProperty('--closing-op', closingIn.toFixed(3));
    s.setProperty('--closing-y', lerp(22, 0, closingIn).toFixed(1) + 'px');
    closing.classList.toggle('is-active', closingIn > 0.6);

    depthNum.textContent = String(Math.round(p * 24));
  }

  function requestRender() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(render);
    }
  }

  window.addEventListener('scroll', requestRender, { passive: true });
  window.addEventListener('resize', requestRender, { passive: true });
  reduced.addEventListener('change', requestRender);
  render();
})();
