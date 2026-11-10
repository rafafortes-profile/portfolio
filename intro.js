/* Share timing and easing while preserving each page's original typesetting. */
let cancelActiveIntro = () => {};
let activeIntroCompletion = Promise.resolve();

window.portfolioIntro = {
  play(options) {
    activeIntroCompletion = playIntro(options);
    return activeIntroCompletion;
  },
  async finish(options) {
    cancelActiveIntro(options);
    await activeIntroCompletion;
  },
};

function waitForIntroImage(image, signal) {
  return new Promise(resolve => {
    const finish = () => {
      image.removeEventListener('load', finish);
      image.removeEventListener('error', finish);
      signal.removeEventListener('abort', finish);
      resolve();
    };
    if (signal.aborted) return resolve();
    signal.addEventListener('abort', finish, { once: true });
    if (typeof image.decode === 'function') {
      // Decode also waits for the download, so the first visible frame is ready.
      image.decode().then(finish, finish);
    } else if (image.complete) finish();
    else {
      image.addEventListener('load', finish, { once: true });
      image.addEventListener('error', finish, { once: true });
    }
  });
}

async function playIntro({ preserveHeaderDate = false } = {}) {
  const root = document.documentElement;
  const title = document.querySelector('h1');
  if (!title) {
    root.classList.remove('intro-pending', 'intro-menu-pending', 'intro-date-static');
    return;
  }
  const isMultiline = title.dataset.intro === 'lines';
  const isCollection = title.dataset.intro === 'cards';
  const isBlock = title.dataset.intro === 'block';
  const isHome = title.dataset.intro === 'home';
  const animateMenu = document.getElementById('app')?.dataset.page === 'home' && root.classList.contains('intro-menu-pending');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const originalText = title.textContent;
  const animations = [];
  const homeLines = new Map();
  const homeCards = isHome ? Array.from(document.querySelectorAll('[data-home-card]')) : [];
  const homeStack = isHome ? document.querySelector('[data-home-stack]') : null;
  const imageController = new AbortController();
  homeCards.forEach(card => { card.style.visibility = 'hidden'; });
  if (!reducedMotion.matches && Element.prototype.animate) homeStack?.setAttribute('data-home-entering', '');
  let stopped = false;
  let preserveVisual = false;
  let frozen = false;
  let homeImagesLoaded = false;
  const revealHomeCards = () => {
    if (!imageController.signal.aborted && !preserveVisual && homeImagesLoaded) {
      homeCards.forEach(card => card.style.removeProperty('visibility'));
    }
  };
  const homeImagesReady = Promise.all(homeCards.flatMap(card =>
    Array.from(card.querySelectorAll('img'), image => waitForIntroImage(image, imageController.signal)),
  )).then(() => {
    homeImagesLoaded = true;
    // Animated cards stay hidden until their opacity keyframes are installed.
    // Static fallbacks still wait for the files; navigation never reveals them.
    if (stopped || reducedMotion.matches || !Element.prototype.animate) revealHomeCards();
  });
  let homeCardsEntrance = Promise.resolve();
  const restoreTitle = () => {
    if (isHome) {
      homeLines.forEach((text, line) => {
        line.textContent = text;
        line.style.removeProperty('color');
      });
    } else title.textContent = originalText;
    title.style.removeProperty('color');
    title.removeAttribute('aria-label');
  };
  const reveal = () => root.classList.remove('intro-pending', 'intro-menu-pending', 'intro-date-static');
  const finishImmediately = (options = {}) => {
    preserveVisual ||= options.preserveVisual === true;
    stopped = true;
    if (preserveVisual) {
      imageController.abort();
      homeStack?.setAttribute('data-home-entering', '');
      if (!frozen) {
        // Navigation can interrupt the intro: freeze what is currently visible
        // instead of briefly revealing the complete page before fading it out.
        title.closest('#page-content')?.querySelectorAll('h1, [data-intro-reveal], [data-home-card], .expertise, .name, .contact a').forEach(element => {
          if (getComputedStyle(element).visibility === 'hidden') element.style.visibility = 'hidden';
        });
        animations.forEach(animation => {
          const element = animation.effect.target;
          const style = getComputedStyle(element);
          const opacity = style.opacity;
          const transform = style.transform;
          animation.cancel();
          if (!element.closest('.header')) {
            element.style.opacity = opacity;
            element.style.transform = transform;
          }
        });
        frozen = true;
      }
    } else {
      animations.forEach(animation => animation.cancel());
      restoreTitle();
      revealHomeCards();
      homeStack?.removeAttribute('data-home-entering');
    }
    reveal();
  };
  cancelActiveIntro = finishImmediately;

  if (reducedMotion.matches || !Element.prototype.animate) {
    reveal();
    await homeImagesReady;
    return;
  }

  try {
    await Promise.race([
      document.fonts.ready,
      new Promise(resolve => setTimeout(resolve, 1200)),
    ]);
    if (stopped || reducedMotion.matches) return;

    const ease = 'cubic-bezier(0.22, 1, 0.36, 1)';
    const introStart = performance.now();
    if (isHome) {
      let characterIndex = 0;
      title.querySelectorAll('[data-home-title-line]').forEach(line => {
        const text = line.firstChild;
        const word = line.textContent;
        const left = line.getBoundingClientRect().left;
        const range = document.createRange();
        homeLines.set(line, word);
        // Measure native glyph positions so kerning and right alignment stay intact.
        const letters = Array.from(word, (character, index) => {
          range.setStart(text, index);
          range.setEnd(text, index + 1);
          return { character, left: range.getBoundingClientRect().left - left };
        });
        line.style.color = 'transparent';
        letters.forEach(letter => {
          const piece = document.createElement('span');
          piece.className = 'home-intro-letter';
          piece.textContent = letter.character;
          piece.setAttribute('aria-hidden', 'true');
          piece.style.left = `${letter.left}px`;
          line.append(piece);
          animations.push(piece.animate([
            { opacity: 0 },
            { opacity: 1 },
          ], { duration: 1, delay: 100 + characterIndex++ * 40, easing: 'steps(1, end)', fill: 'both' }));
        });
      });
      homeCardsEntrance = homeImagesReady.then(async () => {
        if (stopped || reducedMotion.matches) return;
        const delay = Math.max(0, 550 - (performance.now() - introStart));
        const cardAnimations = homeCards.slice().reverse().flatMap((card, index) => {
          // Cursor, entrance and floating each own a different DOM layer.
          const entry = card.querySelector('.home-card-entry');
          if (!entry) return [];
          const timing = { delay: delay + index * 100, fill: 'both' };
          return [
            entry.animate([
              { transform: 'translate3d(0, 32px, 0)' },
              { transform: 'translate3d(0, 0, 0)' },
            ], { ...timing, duration: 650, easing: ease }),
            entry.animate([
              { opacity: 0 },
              { opacity: 1 },
            ], { ...timing, duration: 220, easing: 'cubic-bezier(0.2, 0, 0.2, 1)' }),
          ];
        });
        animations.push(...cardAnimations);
        revealHomeCards();
        await Promise.all(cardAnimations.map(animation => animation.finished));
      });
    }
    if (!isCollection && !isBlock && !isHome) {
      const text = title.firstChild;
      const range = document.createRange();
      const pieces = [];

      if (isMultiline) {
        // Detect the browser's actual line breaks, including on narrow screens.
        for (let index = 0; index < originalText.length; index++) {
          range.setStart(text, index);
          range.setEnd(text, index + 1);
          const top = range.getBoundingClientRect().top;
          const line = pieces.at(-1);
          if (!line || Math.abs(top - line.top) > 1) {
            pieces.push({ text: originalText[index], top });
          } else {
            line.text += originalText[index];
          }
        }
      } else {
        const titleLeft = title.getBoundingClientRect().left;
        Array.from(originalText).forEach((character, index) => {
          range.setStart(text, index);
          range.setEnd(text, index + 1);
          pieces.push({ text: character, left: range.getBoundingClientRect().left - titleLeft });
        });
      }

      title.setAttribute('aria-label', originalText);
      title.style.color = 'transparent';

      const lineHeight = parseFloat(getComputedStyle(title).lineHeight);
      const stagedTitle = pieces.map(piece => {
        const content = document.createElement('span');
        content.className = isMultiline ? 'intro-line' : 'intro-letter';
        content.setAttribute('aria-hidden', 'true');
        content.textContent = isMultiline ? piece.text.trim() : piece.text;
        if (isMultiline) {
          const mask = document.createElement('span');
          mask.className = 'intro-line-mask';
          mask.setAttribute('aria-hidden', 'true');
          mask.style.top = `${piece.top - pieces[0].top}px`;
          mask.style.height = `${lineHeight}px`;
          mask.append(content);
          title.append(mask);
        } else {
          content.style.left = `${piece.left}px`;
          title.append(content);
        }
        return content;
      });

      const stagger = isMultiline ? Math.min(56, 168 / Math.max(1, pieces.length - 1)) : 24;
      stagedTitle.forEach((piece, index) => {
        animations.push(piece.animate([
          { transform: `translate3d(0, -112%, 0) rotate(${isMultiline ? '0deg' : '-2deg'})` },
          { transform: 'translate3d(0, 0, 0) rotate(0deg)' },
        ], { duration: 1120, delay: 80 + index * stagger, easing: ease, fill: 'both' }));
      });
    }

    const elements = isMultiline || isCollection || isBlock || isHome ? [
      ...Array.from(document.querySelectorAll('[data-intro-reveal]'), element => [element, Number(element.dataset.introReveal)]),
    ] : [
      ['.expertise', 1500],
      ['.name', 1570],
      ['.phone', 1640],
      ['.email', 1690],
      ['.linkedin', 1740],
    ];
    if (!preserveHeaderDate) elements.push(['.date', 100]);
    if (isHome) {
      if (animateMenu) elements.unshift(['.navigation', 40]);
    } else if (animateMenu) elements.unshift(['.navigation', 1400]);
    elements.forEach(([target, delay]) => {
      const element = typeof target === 'string' ? document.querySelector(target) : target;
      if (!element) return;
      if (isHome && element.hasAttribute('data-home-title-line')) return;
      const isBlockTitle = isBlock && element === title;
      const isHeaderDate = !isHome && target === '.date';
      const isHomeFooter = isHome && Boolean(element.closest('.footer'));
      const isHomeContact = isHomeFooter && Boolean(element.closest('.contact'));
      const distance = isHomeFooter ? (isHomeContact ? '-4px' : '-8px') : isHeaderDate ? '10px' : isBlockTitle ? '-24px' : '-10px';
      animations.push(element.animate([
        { opacity: 0, transform: `translate3d(0, ${distance}, 0)` },
        { opacity: 1, transform: 'translate3d(0, 0, 0)' },
      ], { duration: isHomeFooter ? (isHomeContact ? 400 : 500) : isBlockTitle ? 900 : 650, delay, easing: ease, fill: 'both' }));
    });

    reveal();
    reducedMotion.addEventListener('change', finishImmediately, { once: true });
    // A resize changes measured positions and line breaks; restore native text.
    window.addEventListener('resize', finishImmediately, { once: true });
    await Promise.all([...animations.map(animation => animation.finished), homeCardsEntrance]);
  } catch {
    // Interrupted or unsupported motion must always leave a complete page.
  } finally {
    finishImmediately();
    reducedMotion.removeEventListener('change', finishImmediately);
    window.removeEventListener('resize', finishImmediately);
  }
}

const initialRoute = location.hash.slice(1);
if (!['home', 'sobre-mim', 'trabalhos', 'trabalho-01', 'trabalho-02', 'trabalho-03'].includes(initialRoute) || initialRoute === document.getElementById('app')?.dataset.page) {
  window.portfolioIntro.play();
}
