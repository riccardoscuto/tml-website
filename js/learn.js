'use strict';
// A single video plays at a time. Never start an instructional clip without a click.
(() => {
  const films = Array.from(document.querySelectorAll('video'));
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  for (const film of films) {
    film.addEventListener('play', () => {
      for (const other of films) if (film !== other && !other.paused) other.pause();
    });
  }
  for (const strip of document.querySelectorAll('.lessons')) {
    const choices = Array.from(strip.querySelectorAll('[data-lesson]'));
    const articles = Array.from(strip.querySelectorAll('[data-part]'));
    const isLibrary = document.querySelectorAll('[data-lesson="overview"]').length > 0;
    function select(key) {
      if (!choices.some(button => button.dataset.lesson === key)) return;
      for (const button of choices) {
        button.setAttribute('aria-pressed', String(button.dataset.lesson === key));
      }
      for (const part of articles) {
        part.hidden = part.dataset.part !== key;
        if (part.hidden) part.querySelector('video').pause();
      }
    }
    for (const button of choices) {
      button.addEventListener('click', () => {
        select(button.dataset.lesson);
        if (isLibrary) history.replaceState(null, '', '#clip-' + button.dataset.lesson);
      });
    }
    if (isLibrary) {
      const followHash = () => {
        if (location.hash.startsWith('#clip-')) select(location.hash.slice(6));
      };
      followHash();
      window.addEventListener('hashchange', followHash);
    }
  }
  for (const jumps of document.querySelectorAll('.clip-jumps')) {
    const video = jumps.closest('figure').querySelector('video');
    if (!video) continue;
    jumps.hidden = false;
    for (const button of jumps.querySelectorAll('[data-seek]')) {
      button.addEventListener('click', () => {
        video.currentTime = Number(button.dataset.seek);
        video.play().catch(() => { /* Keep native controls available. */ });
      });
    }
  }
  for (const study of document.querySelectorAll('[data-comparison]')) {
    const buttons = study.querySelectorAll('[data-view]');
    const frames = study.querySelectorAll('[data-frame]');
    for (const button of buttons) {
      button.addEventListener('click', () => {
        for (const choice of buttons) choice.setAttribute('aria-pressed', String(choice === button));
        for (const frame of frames) frame.hidden = frame.dataset.frame !== button.dataset.view;
      });
    }
    study.querySelector('.choose').hidden = false;
  }
  if ('IntersectionObserver' in window) {
    const visible = new IntersectionObserver(records => {
      for (const item of records) {
        const film = item.target;
        if (item.intersectionRatio < 0.3) {
          film.pause();
        } else if (item.intersectionRatio >= 0.65 && !motion.matches &&
                   !film.dataset.seen && films.every(other => other.paused)) {
          film.dataset.seen = 'true';
          film.play().catch(() => { /* Keep native controls and poster. */ });
        }
      }
    }, { threshold: [0, 0.3, 0.65] });
    for (const film of films) if (film.classList.contains('foil')) visible.observe(film);
  }
  motion.addEventListener('change', () => {
    if (motion.matches) for (const film of films) if (film.classList.contains('foil')) film.pause();
  });
})();