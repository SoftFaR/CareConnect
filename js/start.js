/* Boot */
(function () {
  CC.S();
  const boot = () => {
    const scene = document.getElementById('boot-scene');
    window.setTimeout(() => {
      CC.render();
      if (!scene) return;
      scene.classList.add('is-leaving');
      window.setTimeout(() => scene.remove(), 420);
    }, 780);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true }); else boot();
})();
