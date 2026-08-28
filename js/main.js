(function () {
  'use strict';

  const root = document.querySelector('#peek-carousel');

  if (!root || typeof Swiper === 'undefined') {
    return;
  }

  const tabButtons = Array.from(root.querySelectorAll('[role="tab"]'));
  const panels = Array.from(root.querySelectorAll('[role="tabpanel"]'));
  const prevButton = root.querySelector('.nav-prev');
  const nextButton = root.querySelector('.nav-next');
  const swiperInstances = new Map();

  let activePanel = root.querySelector('.carousel-panel.is-active');

  function updateNav(swiper) {
    if (!swiper || swiper.destroyed) {
      prevButton.disabled = true;
      nextButton.disabled = true;
      return;
    }

    prevButton.disabled = swiper.isBeginning;
    nextButton.disabled = swiper.isEnd;
  }

  function createSwiper(panel) {
    const swiperEl = panel.querySelector('.model-swiper');
    const key = swiperEl.dataset.swiperPanel;

    if (swiperInstances.has(key)) {
      const existing = swiperInstances.get(key);
      existing.update();
      return existing;
    }

    const instance = new Swiper(swiperEl, {
      slidesPerView: 'auto',
      spaceBetween: 24,
      speed: 650,
      grabCursor: true,
      watchOverflow: true,
      keyboard: {
        enabled: true,
        onlyInViewport: true
      },
      a11y: {
        enabled: true
      },
      on: {
        init(swiper) {
          if (panel === activePanel) {
            updateNav(swiper);
          }
        },
        slideChange(swiper) {
          if (panel === activePanel) {
            updateNav(swiper);
          }
        },
        reachBeginning(swiper) {
          if (panel === activePanel) {
            updateNav(swiper);
          }
        },
        reachEnd(swiper) {
          if (panel === activePanel) {
            updateNav(swiper);
          }
        },
        fromEdge(swiper) {
          if (panel === activePanel) {
            updateNav(swiper);
          }
        },
        resize(swiper) {
          if (panel === activePanel) {
            updateNav(swiper);
          }
        }
      }
    });

    swiperInstances.set(key, instance);
    return instance;
  }

  function getActiveSwiper() {
    if (!activePanel) {
      return null;
    }

    const key = activePanel.querySelector('.model-swiper').dataset.swiperPanel;
    return swiperInstances.get(key) || createSwiper(activePanel);
  }

  function activateTab(button) {
    const targetId = button.getAttribute('aria-controls');
    const targetPanel = document.getElementById(targetId);

    if (!targetPanel || targetPanel === activePanel) {
      return;
    }

    tabButtons.forEach((tab) => {
      const isCurrent = tab === button;
      tab.classList.toggle('is-active', isCurrent);
      tab.setAttribute('aria-selected', String(isCurrent));
      tab.tabIndex = isCurrent ? 0 : -1;
    });

    panels.forEach((panel) => {
      const isCurrent = panel === targetPanel;
      panel.hidden = !isCurrent;
      panel.classList.toggle('is-active', isCurrent);
    });

    activePanel = targetPanel;

    button.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'center'
    });

    requestAnimationFrame(() => {
      const swiper = createSwiper(targetPanel);
      swiper.update();
      updateNav(swiper);
    });
  }

  tabButtons.forEach((button, index) => {
    button.addEventListener('click', () => activateTab(button));

    button.addEventListener('keydown', (event) => {
      let nextIndex = index;

      if (event.key === 'ArrowRight') {
        nextIndex = (index + 1) % tabButtons.length;
      } else if (event.key === 'ArrowLeft') {
        nextIndex = (index - 1 + tabButtons.length) % tabButtons.length;
      } else if (event.key === 'Home') {
        nextIndex = 0;
      } else if (event.key === 'End') {
        nextIndex = tabButtons.length - 1;
      } else {
        return;
      }

      event.preventDefault();
      tabButtons[nextIndex].focus();
      activateTab(tabButtons[nextIndex]);
    });
  });

  prevButton.addEventListener('click', () => {
    const swiper = getActiveSwiper();
    if (swiper) {
      swiper.slidePrev();
    }
  });

  nextButton.addEventListener('click', () => {
    const swiper = getActiveSwiper();
    if (swiper) {
      swiper.slideNext();
    }
  });

  createSwiper(activePanel);
})();
