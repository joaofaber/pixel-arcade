(() => {
  if (window.parent === window) return;
  const panel = document.querySelector('.phone');
  if (!panel) return;
  function reportSize() {
    const height = Math.ceil(panel.getBoundingClientRect().height + 40);
    window.parent.postMessage({type: 'pixel-arcade-size', height}, '*');
  }
  window.addEventListener('load', reportSize);
  window.addEventListener('resize', reportSize);
  if ('ResizeObserver' in window) new ResizeObserver(reportSize).observe(panel);
  reportSize();
})();
