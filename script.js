/* ============================================================
   HOGWARTS LEGADOS — script.js
   Motion, Interactivity, Animations
   ============================================================ */

'use strict';

/* ── UTILS ── */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const lerp = (a, b, t) => a + (b - a) * t;

/* ── 1. NAV: scroll effect & mobile toggle ── */
function initNav() {
  const nav = $('#main-nav');
  const toggle = $('#nav-toggle');
  const menu = $('#nav-menu');

  // Scroll
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        nav.classList.toggle('scrolled', window.scrollY > 40);
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  // Mobile toggle
  toggle.addEventListener('click', () => {
    const isOpen = toggle.classList.toggle('open');
    toggle.setAttribute('aria-expanded', isOpen);
    menu.classList.toggle('mobile-open', isOpen);
  });

  // Close on link click
  $$('.nav__link', menu).forEach(link => {
    link.addEventListener('click', () => {
      toggle.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      menu.classList.remove('mobile-open');
    });
  });
}

/* ── 2. HERO PARTICLES ── */
function initParticles() {
  const container = $('#particles');
  if (!container) return;

  const count = window.innerWidth < 768 ? 40 : 80;
  const fragment = document.createDocumentFragment();

  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';

    const x = Math.random() * 100;
    const y = Math.random() * 100;
    const dur = 3 + Math.random() * 6;
    const del = Math.random() * 8;
    const bright = 0.4 + Math.random() * 0.6;
    const size = Math.random() > 0.85 ? 3 : 2;

    p.style.cssText = `
      left: ${x}%;
      top: ${y}%;
      --dur: ${dur}s;
      --del: ${del}s;
      --bright: ${bright};
      width: ${size}px;
      height: ${size}px;
    `;

    fragment.appendChild(p);
  }

  container.appendChild(fragment);
}

/* ── 3. JORNADA PARTICLES ── */
function initJornadaParticles() {
  const container = $('.jornada__particles');
  if (!container) return;

  const count = 20;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.style.cssText = `
      left: ${Math.random() * 100}%;
      top: ${Math.random() * 100}%;
      --dur: ${4 + Math.random() * 6}s;
      --del: ${Math.random() * 8}s;
      --bright: ${0.3 + Math.random() * 0.5};
    `;
    container.appendChild(p);
  }
}

/* ── 4. SCROLL REVEAL ── */
function initScrollReveal() {
  const targets = $$('.reveal-up, .reveal-fade, .reveal-left, .reveal-right');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  targets.forEach(el => observer.observe(el));
}

/* ── 5. SPELL FILTER ── */
function initSpellFilter() {
  const filterBtns = $$('.filter-btn');
  const spellCards = $$('.spell-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      // Update active state
      filterBtns.forEach(b => b.classList.remove('filter-btn--active'));
      btn.classList.add('filter-btn--active');

      // Filter cards with animation
      spellCards.forEach(card => {
        const match = filter === 'all' || card.dataset.category === filter;
        if (match) {
          card.removeAttribute('data-hidden');
          card.style.animation = 'cardReveal 0.4s ease forwards';
        } else {
          card.setAttribute('data-hidden', 'true');
        }
      });
    });
  });

  // Inject animation
  const style = document.createElement('style');
  style.textContent = `
    @keyframes cardReveal {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `;
  document.head.appendChild(style);
}

/* ── 6. SORTING HAT QUIZ ── */
function initSortingQuiz() {
  const opts = $$('.sorting__opt');
  const resultEl = $('#sorting-result');
  const resultInner = resultEl?.querySelector('.sorting__result-inner');
  const retryBtn = $('#quiz-retry');
  const optContainer = $('#quiz-options');
  const questionEl = $('#quiz-question');

  const houseData = {
    gryffindor: {
      crest: '🦁',
      name: 'Grifinória',
      desc: 'Sua coragem é incomparável. Você enfrenta o perigo de frente e defende o que é certo mesmo quando é difícil. Bem-vindo à casa dos bravos!',
      class: 'sorting-result--gryffindor'
    },
    slytherin: {
      crest: '🐍',
      name: 'Sonserina',
      desc: 'Sua ambição não tem limites. Você sabe exatamente o que quer e como consegui-lo. A serpente prateada te saúda!',
      class: 'sorting-result--slytherin'
    },
    hufflepuff: {
      crest: '🦡',
      name: 'Lufa-Lufa',
      desc: 'Sua lealdade é sua maior força. Você valoriza os laços humanos e trabalha duro por aqueles que ama. O texugo te acolhe!',
      class: 'sorting-result--hufflepuff'
    },
    ravenclaw: {
      crest: '🦅',
      name: 'Corvinal',
      desc: 'Sua sede de conhecimento é insaciável. Você vê o mundo como um enigma fascinante a ser desvendado. A águia azul te eleva!',
      class: 'sorting-result--ravenclaw'
    }
  };

  opts.forEach(opt => {
    opt.addEventListener('click', () => {
      const house = opt.dataset.house;
      const data = houseData[house];
      if (!data || !resultEl) return;

      // Hat animation
      const hat = $('#sorting-hat');
      if (hat) {
        hat.style.animation = 'hatShake 0.6s ease';
        setTimeout(() => { hat.style.animation = ''; }, 600);
      }

      // Show result after brief delay
      setTimeout(() => {
        optContainer.style.display = 'none';
        questionEl.style.display = 'none';

        $('#result-crest').textContent = data.crest;
        $('#result-title').textContent = data.name;
        $('#result-desc').textContent = data.desc;

        resultInner.className = 'sorting__result-inner ' + data.class;
        resultEl.hidden = false;
      }, 700);
    });
  });

  retryBtn?.addEventListener('click', () => {
    optContainer.style.display = '';
    questionEl.style.display = '';
    resultEl.hidden = true;
    resultInner.className = 'sorting__result-inner';
  });

  // Hat shake animation
  const hatStyle = document.createElement('style');
  hatStyle.textContent = `
    @keyframes hatShake {
      0%, 100% { transform: rotate(0deg); }
      15% { transform: rotate(-8deg); }
      30% { transform: rotate(8deg); }
      45% { transform: rotate(-6deg); }
      60% { transform: rotate(6deg); }
      75% { transform: rotate(-3deg); }
      90% { transform: rotate(3deg); }
    }
  `;
  document.head.appendChild(hatStyle);
}

/* ── 7. SMOOTH PARALLAX on hero title ── */
function initParallax() {
  const hero = $('.hero__content');
  if (!hero || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let lastY = 0;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y < window.innerHeight) {
      requestAnimationFrame(() => {
        hero.style.transform = `translateY(${y * 0.25}px)`;
        hero.style.opacity = 1 - (y / (window.innerHeight * 0.7));
      });
    }
  }, { passive: true });
}

/* ── 8. CURSOR GLOW (desktop) ── */
function initCursorGlow() {
  if (window.innerWidth < 900) return;

  const glow = document.createElement('div');
  glow.style.cssText = `
    position: fixed;
    width: 400px;
    height: 400px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(212,175,55,0.04) 0%, transparent 70%);
    pointer-events: none;
    z-index: 0;
    transform: translate(-50%, -50%);
    transition: opacity 0.3s;
  `;
  document.body.appendChild(glow);

  let mx = 0, my = 0;
  let cx = 0, cy = 0;

  document.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
    glow.style.opacity = '1';
  });

  document.addEventListener('mouseleave', () => { glow.style.opacity = '0'; });

  function animate() {
    cx = lerp(cx, mx, 0.08);
    cy = lerp(cy, my, 0.08);
    glow.style.left = cx + 'px';
    glow.style.top = cy + 'px';
    requestAnimationFrame(animate);
  }
  animate();
}

/* ── 9. CREATURES SCROLL DRAG ── */
function initCreaturesDrag() {
  const container = $('.criaturas__scroll-container');
  if (!container) return;

  let isDown = false;
  let startX;
  let scrollLeft;

  container.addEventListener('mousedown', e => {
    isDown = true;
    container.style.cursor = 'grabbing';
    startX = e.pageX - container.offsetLeft;
    scrollLeft = container.scrollLeft;
  });

  container.addEventListener('mouseleave', () => {
    isDown = false;
    container.style.cursor = '';
  });

  container.addEventListener('mouseup', () => {
    isDown = false;
    container.style.cursor = '';
  });

  container.addEventListener('mousemove', e => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - container.offsetLeft;
    const walk = (x - startX) * 1.5;
    container.scrollLeft = scrollLeft - walk;
  });
}

/* ── 10. ACTIVE NAV LINK on scroll ── */
function initActiveNavLink() {
  const sections = $$('section[id]');
  const navLinks = $$('.nav__link:not(.nav__link--cta)');

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach(link => {
          link.classList.toggle('nav__link--active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => observer.observe(s));

  // Add active style
  const style = document.createElement('style');
  style.textContent = `.nav__link--active { color: #fff !important; }`;
  document.head.appendChild(style);
}

/* ── 11. CARD TILT EFFECT (desktop) ── */
function initCardTilt() {
  if (window.innerWidth < 900 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const cards = $$('.casa-card, .personagem-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const rx = ((y - cy) / cy) * 5;
      const ry = ((x - cx) / cx) * -5;
      card.style.transform = `translateY(-6px) perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

/* ── INIT ALL ── */
document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initParticles();
  initJornadaParticles();
  initScrollReveal();
  initSpellFilter();
  initSortingQuiz();
  initParallax();
  initCursorGlow();
  initCreaturesDrag();
  initActiveNavLink();

  // Slight delay for tilt (after layout)
  setTimeout(initCardTilt, 100);

  // Initial reveal for elements in viewport
  $$('.reveal-up, .reveal-fade, .reveal-left, .reveal-right').forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.9) {
      el.classList.add('revealed');
    }
  });
});

/* ── PERFORMANCE: resize debounce ── */
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    // Re-init cursor if needed
    if (window.innerWidth >= 900) initCursorGlow();
  }, 250);
});
