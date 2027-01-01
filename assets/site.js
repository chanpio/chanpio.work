// Header: the frosted pill shows only once the page has scrolled under it
(() => {
  const header = document.querySelector('.site-header')
  if (!header) return
  const sync = () => header.toggleAttribute('data-scrolled', window.scrollY > 8)
  sync()
  window.addEventListener('scroll', sync, { passive: true })
})();

// Looping case-study videos: they start only when they come on screen (data-autoplay +
// IntersectionObserver, so off-screen videos are never fetched at page load), a pause/play
// control on each, and no automatic playback for people who asked for reduced motion
// (WCAG 2.2.2: moving content over 5 seconds can be paused).
(() => {
  const reduce = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches } catch { return false } })()
  const PAUSE = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><rect x="3.5" y="2.5" width="3" height="11" rx="1" fill="currentColor"/><rect x="9.5" y="2.5" width="3" height="11" rx="1" fill="currentColor"/></svg>'
  const PLAY = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M5 2.9v10.2a.9.9 0 0 0 1.37.77l8.2-5.1a.9.9 0 0 0 0-1.54l-8.2-5.1A.9.9 0 0 0 5 2.9Z" fill="currentColor"/></svg>'
  const videos = document.querySelectorAll('video[data-autoplay]')
  if (!videos.length) return
  const play = (v) => { const p = v.play(); if (p && p.catch) p.catch(() => {}) }
  // Auto-play only while on screen: skipped for reduced motion and for a video the visitor paused
  const start = (v) => { if (reduce || v.hasAttribute('data-paused')) return; play(v) }
  videos.forEach((v) => {
    const host = v.parentElement
    host.classList.add('has-vctl')
    const b = document.createElement('button')
    b.type = 'button'
    b.className = 'vctl'
    const sync = () => {
      const playing = !v.paused
      b.innerHTML = playing ? PAUSE : PLAY
      b.setAttribute('aria-label', playing ? 'Pause video' : 'Play video')
    }
    b.addEventListener('click', () => {
      if (v.paused) { v.removeAttribute('data-paused'); play(v) }
      else { v.setAttribute('data-paused', ''); v.pause() }
    })
    v.addEventListener('play', sync)
    v.addEventListener('pause', sync)
    if (reduce) v.pause()
    sync()
    host.appendChild(b)
  })
  if (!('IntersectionObserver' in window)) {
    if (!reduce) videos.forEach(play)
    return
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) start(e.target); else e.target.pause() })
  }, { threshold: 0.25, rootMargin: '200px 0px' })
  if (!reduce) videos.forEach((v) => io.observe(v))
})()
