(() => {
  let dispose = () => {};

  function initializeHomeMotion() {
    dispose();
    dispose = () => {};
    const stack = document.querySelector('[data-home-stack]');
    if (!stack) return;
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const controller = new AbortController();
    const options = { signal: controller.signal };
    let visible = !window.IntersectionObserver;
    let frame = 0;
    let pointer = null;

    function update() {
      const active = visible && !document.hidden && !reducedMotion.matches;
      stack.classList.toggle('is-motion-active', active);
      if (!active) resetPointer();
    }
    const canRespond = () => visible && !document.hidden && !reducedMotion.matches && !stack.hasAttribute('data-home-entering');
    function resetPointer() {
      cancelAnimationFrame(frame);
      frame = 0;
      pointer = null;
      ['--deck-x', '--deck-y', '--deck-tilt'].forEach(name => stack.style.removeProperty(name));
    }
    stack.addEventListener('pointermove', event => {
      if (event.pointerType === 'touch' || !canRespond()) return;
      pointer = { x: event.clientX, y: event.clientY };
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (!pointer || !canRespond()) return;
        const bounds = stack.getBoundingClientRect();
        const x = Math.max(-1, Math.min(1, (pointer.x - bounds.left) / bounds.width * 2 - 1));
        const y = Math.max(-1, Math.min(1, (pointer.y - bounds.top) / bounds.height * 2 - 1));
        stack.style.setProperty('--deck-x', `${x * 10}px`);
        stack.style.setProperty('--deck-y', `${y * 7}px`);
        stack.style.setProperty('--deck-tilt', `${x * .8}deg`);
      });
    }, options);
    stack.addEventListener('pointerleave', resetPointer, options);
    stack.addEventListener('pointercancel', resetPointer, options);
    window.addEventListener('resize', resetPointer, options);
    reducedMotion.addEventListener('change', () => { resetPointer(); update(); }, options);
    document.addEventListener('visibilitychange', update, options);
    const observer = window.IntersectionObserver ? new IntersectionObserver(entries => {
      visible = entries.some(entry => entry.isIntersecting);
      update();
    }, { threshold: .1 }) : null;
    observer?.observe(stack);
    update();
    dispose = () => {
      controller.abort();
      observer?.disconnect();
      resetPointer();
      stack.classList.remove('is-motion-active');
    };
  }

  window.addEventListener('portfolio:pagechange', initializeHomeMotion);
  initializeHomeMotion();
})();
