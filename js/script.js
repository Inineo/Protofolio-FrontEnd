/* ══════════════════════════════════════════
   ININEO PORTFOLIO — script.js
   ══════════════════════════════════════════ */

'use strict';

/* ── 0. SPLASH PARALLAX ────────────────── */
const splashBgText = document.querySelector('.splash__bg-text');
const splashPhoto = document.querySelector('.splash__photo-wrap');

if (splashBgText) {
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    const vh = window.innerHeight;
    if (scrollY < vh) {
      const progress = scrollY / vh;
      // Background text moves up slowly
      splashBgText.style.transform =
        `translate(-50%, calc(-50% - ${progress * 40}px))`;
      // Photo fades out slightly as you scroll
      if (splashPhoto) {
        splashPhoto.style.opacity = 1 - progress * 0.6;
        splashPhoto.style.transform = `translateY(${progress * -20}px)`;
      }
    }
  }, { passive: true });
}

/* ── 1. CUSTOM CURSOR ───────────────────── */
const cursor = document.getElementById('cursor');
const cursorTrail = document.getElementById('cursorTrail');

let mouseX = 0, mouseY = 0;
let trailX = 0, trailY = 0;
let cursorScale = 1;
const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

if (cursor && cursorTrail) {
  if (isTouchDevice) {
    cursor.style.display = 'none';
    cursorTrail.style.display = 'none';
  } else {
    document.addEventListener('mousemove', e => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursor.style.opacity = '1';
      cursorTrail.style.opacity = cursorScale > 1 ? '0.2' : '0.6';
      cursor.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%) scale(${cursorScale})`;
    });

    document.addEventListener('mouseleave', () => {
      cursor.style.opacity = '0';
      cursorTrail.style.opacity = '0';
    });

    window.addEventListener('blur', () => {
      cursor.style.opacity = '0';
      cursorTrail.style.opacity = '0';
    });

    // Smooth trail
    (function animateTrail() {
      const dx = mouseX - trailX;
      const dy = mouseY - trailY;

      // Idle sleep: Only update if the difference is noticeable
      if (Math.abs(dx) > 0.1 || Math.abs(dy) > 0.1) {
        trailX += dx * 0.12;
        trailY += dy * 0.12;
        cursorTrail.style.transform = `translate3d(${trailX}px, ${trailY}px, 0) translate(-50%, -50%)`;
      }

      requestAnimationFrame(animateTrail);
    })();

    // Cursor grow on interactive elements (Event Delegation)
    document.addEventListener('mouseover', e => {
      const el = e.target.closest('a, button, .proj-card, .service-card');
      if (el) {
        cursorScale = 2;
        cursor.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%) scale(${cursorScale})`;
        cursor.style.background = 'var(--clr-blue)';
        cursorTrail.style.opacity = '0.2';
      }
    });

    document.addEventListener('mouseout', e => {
      const el = e.target.closest('a, button, .proj-card, .service-card');
      if (el) {
        cursorScale = 1;
        cursor.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%) scale(${cursorScale})`;
        cursor.style.background = 'var(--clr-yellow)';
        cursorTrail.style.opacity = '0.6';
      }
    });
  }
}

/* ── 2. HEADER SCROLL STATE ─────────────── */
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

/* ── 2b. ACTIVE NAV LINK (section tracking) ─ */
const navLinks = document.querySelectorAll('.nav__link, .mobile-bottom-nav__link');
const sections = document.querySelectorAll('section[id], footer[id]');

const navObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.id;
      navLinks.forEach(link => {
        const href = link.getAttribute('href');
        link.classList.toggle('active', href === `#${id}`);
      });
      if (typeof window.setGuideSection === 'function') {
        window.setGuideSection(id);
      }
    }
  });
}, { rootMargin: '-40% 0px -40% 0px', threshold: 0 });

sections.forEach(sec => navObserver.observe(sec));

/* ── 3. HAMBURGER MENU ──────────────────── */
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');

hamburger.addEventListener('click', () => {
  const isOpen = mobileMenu.classList.toggle('open');
  hamburger.classList.toggle('open', isOpen);
  document.body.style.overflow = isOpen ? 'hidden' : '';
});

// Close on link click
mobileMenu.querySelectorAll('.mobile-menu__link').forEach(link => {
  link.addEventListener('click', () => {
    mobileMenu.classList.remove('open');
    hamburger.classList.remove('open');
    document.body.style.overflow = '';
  });
});

/* ── 4. INTERSECTION OBSERVER (fade-in) ── */
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));

/* ── 5. COUNTER ANIMATION ───────────────── */
function animateCounter(el) {
  const target = parseInt(el.dataset.target, 10);
  if (isNaN(target)) return;
  const duration = 1400;
  const start = performance.now();

  function tick(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    el.textContent = Math.floor(ease * target);
    if (progress < 1) requestAnimationFrame(tick);
    else el.textContent = target;
  }
  requestAnimationFrame(tick);
}

const statObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('.stat__num').forEach(animateCounter);
      statObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

const heroStats = document.querySelector('.hero__stats');
if (heroStats) statObserver.observe(heroStats);

/* ── 6. TERMINAL TYPEWRITER ─────────────── */
const terminalBody = document.getElementById('terminalBody');

const terminalLines = [
  { type: 'prompt', text: '$ whoami' },
  { type: 'out', text: 'Figriaone — Fullstack Dev, AI Engineer, System Analyst' },
  { type: 'prompt', text: '$ ls skills/' },
  { type: 'highlight', text: 'React  Next.js  Node.js  Python  LLM/RAG  SQL  Git' },
  { type: 'prompt', text: '$ cat mission.txt' },
  { type: 'out', text: 'Architecting scalable systems with AI-powered intelligence.' },
  { type: 'out', text: 'Solid logic. Clean code. End-to-end execution.' },
  { type: 'prompt', text: '$ ./start_project.sh' },
  { type: 'success', text: '✓ System online. Ready to build.' },
  { type: 'cursor', text: '' },
];

async function runTerminal() {
  for (let i = 0; i < terminalLines.length; i++) {
    const { type, text } = terminalLines[i];
    await sleep(i === 0 ? 800 : 420);

    const line = document.createElement('span');
    line.className = 'line';
    terminalBody.appendChild(line);

    if (type === 'cursor') {
      const c = document.createElement('span');
      c.className = 't-cursor';
      line.appendChild(c);
    } else if (type === 'prompt') {
      line.innerHTML = `<span class="prompt">$ </span><span class="cmd"></span>`;
      await typeText(line.querySelector('.cmd'), text.replace('$ ', ''));
    } else {
      line.className = `line ${type}`;
      await typeText(line, text, 18);
    }
  }
}

function typeText(el, text, speed = 35) {
  return new Promise(resolve => {
    let i = 0;
    const interval = setInterval(() => {
      el.textContent += text[i++];
      if (i >= text.length) { clearInterval(interval); resolve(); }
    }, speed);
  });
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

// Start terminal after short delay
setTimeout(runTerminal, 600);

/* ── 7. PIXEL AVATAR ────────────────────── */
const pixelGrid = document.getElementById('pixelAvatar');
if (pixelGrid) {
  const palette = ['#080c10', '#1e6fff', '#0d1117', '#f5c518', '#111822'];
  // Hand-crafted 8x8 pattern (face-ish silhouette)
  const pattern = [
    0, 1, 1, 1, 1, 1, 1, 0,
    1, 2, 3, 2, 2, 3, 2, 1,
    1, 2, 0, 2, 2, 0, 2, 1,
    1, 2, 2, 2, 2, 2, 2, 1,
    1, 2, 0, 2, 2, 0, 2, 1,
    1, 2, 2, 0, 0, 2, 2, 1,
    1, 2, 2, 2, 2, 2, 2, 1,
    0, 1, 1, 1, 1, 1, 1, 0,
  ];
  pattern.forEach(c => {
    const pixel = document.createElement('div');
    pixel.className = 'pa__pixel';
    pixel.style.background = palette[c];
    pixelGrid.appendChild(pixel);
  });
}

/* ── 8. PROJECT CANVAS DECORATIONS ─────── */
function initCanvasDecorations(container = document) {
  container.querySelectorAll('.proj-canvas').forEach(canvas => {
    const ctx = canvas.getContext('2d');
    const shape = canvas.dataset.shape;
    const size = 6; // pixel size
    const cols = Math.floor(canvas.width / size);
    const rows = Math.floor(canvas.height / size);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'rgba(30,111,255,0.25)';

    if (shape === 'grid') {
      for (let r = 0; r < rows; r += 2) {
        for (let c = 0; c < cols; c += 2) {
          if ((r + c) % 4 === 0) ctx.fillRect(c * size, r * size, size, size);
        }
      }
    } else if (shape === 'wave') {
      for (let c = 0; c < cols; c++) {
        const r = Math.round((Math.sin(c * 0.4) + 1) * (rows / 2));
        for (let i = 0; i < 3; i++) {
          if ((r + i) < rows) ctx.fillRect(c * size, (r + i) * size, size, size);
        }
      }
    } else if (shape === 'cross') {
      const mx = Math.floor(cols / 2), my = Math.floor(rows / 2);
      for (let c = 0; c < cols; c++) ctx.fillRect(c * size, my * size, size, size);
      for (let r = 0; r < rows; r++) ctx.fillRect(mx * size, r * size, size, size);
    } else if (shape === 'diamond') {
      const cx = Math.floor(cols / 2), cy = Math.floor(rows / 2);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (Math.abs(c - cx) + Math.abs(r - cy) < 8) {
            ctx.fillRect(c * size, r * size, size, size);
          }
        }
      }
    }
  });
}

/* ── 9. CAROUSEL (Auto-scroll + Drag) ────── */
function initCarousel() {
  const carousel = document.getElementById('carousel');
  const track = document.getElementById('carouselTrack');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const progressBar = document.getElementById('progressBar');

  if (!carousel || !track || track.children.length === 0) return;

  const originalCards = Array.from(track.children);
  const shouldLoop = originalCards.length >= 2;

  if (shouldLoop) {
    // Clone cards for both sides to ensure seamless drag in both directions
    originalCards.forEach(card => {
      const clone = card.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      track.appendChild(clone);
    });
    [...originalCards].reverse().forEach(card => {
      const clone = card.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      track.insertBefore(clone, track.firstChild);
    });
  } else {
    track.style.justifyContent = 'center';
  }

  initCanvasDecorations(track);

  // ── DIMENSION CACHING ───────────────────
  let cachedCardWidth = 340;
  let cachedTotalWidth = 0;

  function calculateDimensions() {
    const cards = Array.from(track.children);
    if (cards.length >= 2) {
      const step = cards[1].offsetLeft - cards[0].offsetLeft;
      if (step > 0) cachedCardWidth = step;
    } else if (cards[0]) {
      const rect = cards[0].getBoundingClientRect();
      cachedCardWidth = (rect.width > 0 ? rect.width : 340) + 24;
    }

    if (shouldLoop) {
      const firstOrig = cards.find(c => c.getAttribute('aria-hidden') !== 'true');
      const firstCloneAfter = cards.find((c, i) => i > cards.indexOf(firstOrig) && c.getAttribute('aria-hidden') === 'true');
      cachedTotalWidth = firstCloneAfter ? (firstCloneAfter.offsetLeft - firstOrig.offsetLeft) : (cachedCardWidth * originalCards.length);
    } else {
      cachedTotalWidth = 0;
    }
  }

  calculateDimensions();

  // State
  let currentX = shouldLoop ? -cachedTotalWidth : 0;
  let autoX = currentX;
  let velocity = 0.6; // px per frame at 60fps
  let isDragging = false;
  let dragStartX = 0;
  let dragStartScroll = 0;
  let dragStartTime = 0;
  let lastDragDelta = 0;
  let snapTimeout = null;
  let idleTimer = null;
  let autoRunning = shouldLoop;
  let rafId = null;
  let lastTime = performance.now();

  // Recalculate once window is fully loaded to handle deferred styles/images layout
  window.addEventListener('load', () => {
    calculateDimensions();
    currentX = shouldLoop ? -cachedTotalWidth : 0;
    autoX = currentX;
    setTranslate(currentX);
  });

  // Handle Resize
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      calculateDimensions();
      updateProgress();
    }, 150);
  });

  // Set Initial Position
  track.style.transform = `translateX(${currentX}px)`;

  function setTranslate(x) {
    currentX = x;
    track.style.transform = `translateX(${x}px)`;
    updateProgress();
  }

  function normalizeX(x) {
    const total = cachedTotalWidth;
    if (total <= 0) return x;
    while (x > -total * 0.5) x -= total;
    while (x <= -total * 1.5) x += total;
    return x;
  }

  function autoScroll(now) {
    const delta = Math.min((now - lastTime) / 16.666, 3); // Normalize to 60fps, cap at 3 frames to prevent huge jumps
    lastTime = now;

    if (!isDragging && autoRunning) {
      autoX -= velocity * delta;
      autoX = normalizeX(autoX);
      setTranslate(autoX);
    }
    rafId = requestAnimationFrame(autoScroll);
  }

  requestAnimationFrame((now) => {
    lastTime = now;
    autoScroll(now);
  });

  function pauseAuto() {
    autoRunning = false;
    clearTimeout(idleTimer);
  }

  function scheduleResume() {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      autoX = currentX;
      lastTime = performance.now(); // Reset time before resuming
      autoRunning = true;
    }, 2000);
  }

  function updateProgress() {
    const total = cachedTotalWidth;
    if (total <= 0) return;
    const basePos = shouldLoop ? -total : 0;
    const relativeX = (currentX - basePos);
    const scrolled = ((-relativeX) % total + total) % total;
    const pct = (scrolled / total) * 100;
    if (progressBar) progressBar.style.width = Math.min(pct, 100) + '%';
  }

  function getClosestCardIndex() {
    const cards = Array.from(track.children);
    if (!cards.length) return 0;
    const viewportCenter = carousel.clientWidth / 2;
    let closestIdx = 0;
    let minDist = Infinity;
    cards.forEach((c, i) => {
      const cardCenter = currentX + c.offsetLeft + c.offsetWidth / 2;
      const dist = Math.abs(cardCenter - viewportCenter);
      if (dist < minDist) {
        minDist = dist;
        closestIdx = i;
      }
    });
    return closestIdx;
  }

  let startCardIdx = 0;

  function wrapIntoMiddle(idx) {
    if (!shouldLoop || cachedTotalWidth <= 0) return idx;
    const n = originalCards.length;
    let wrapped = idx;
    let shift = 0;
    while (wrapped < n) {
      wrapped += n;
      shift -= cachedTotalWidth;
    }
    while (wrapped >= n * 2) {
      wrapped -= n;
      shift += cachedTotalWidth;
    }
    if (shift !== 0) {
      track.style.transition = 'none';
      setTranslate(currentX + shift);
      track.offsetHeight; // force reflow before transition
    }
    return wrapped;
  }

  function animateToCardIndex(targetIdx, durationMs = 360) {
    const cards = Array.from(track.children);
    if (!cards.length) return;
    const clampedIdx = Math.max(0, Math.min(cards.length - 1, targetIdx));
    const targetCard = cards[clampedIdx];
    const centeredX = (carousel.clientWidth / 2) - (targetCard.offsetLeft + targetCard.offsetWidth / 2);

    autoX = centeredX;
    clearTimeout(snapTimeout);
    track.style.transition = `transform ${durationMs}ms cubic-bezier(0.25, 0.8, 0.25, 1)`;
    setTranslate(centeredX);
    snapTimeout = setTimeout(() => {
      track.style.transition = 'none';
      const nx = normalizeX(currentX);
      if (nx !== currentX) {
        autoX = nx;
        setTranslate(nx);
      }
    }, durationMs + 15);
  }

  function snapByDirection(dragDelta) {
    if (Math.abs(dragDelta) < 10) return;
    const baseIdx = wrapIntoMiddle(startCardIdx);
    const dir = dragDelta < 0 ? 1 : -1;
    animateToCardIndex(baseIdx + dir, 360);
  }

  // ── DRAG (mouse) ────────────────────────
  carousel.addEventListener('mousedown', e => {
    isDragging = true;
    dragStartX = e.clientX;
    dragStartScroll = currentX;
    lastDragDelta = 0;
    clearTimeout(snapTimeout);
    track.style.transition = 'none';
    startCardIdx = getClosestCardIndex();
    carousel.classList.add('is-dragging');
    pauseAuto();
    e.preventDefault();
  });

  window.addEventListener('mousemove', e => {
    if (!isDragging) return;
    const total = cachedTotalWidth;
    let dx = e.clientX - dragStartX;
    lastDragDelta = dx;
    let tx = dragStartScroll + dx;

    if (total > 0) {
      if (tx > -total * 0.5) {
        tx -= total;
        dragStartScroll -= total;
        if (shouldLoop) startCardIdx += originalCards.length;
      } else if (tx < -total * 1.5) {
        tx += total;
        dragStartScroll += total;
        if (shouldLoop) startCardIdx -= originalCards.length;
      }
    }

    autoX = tx;
    setTranslate(tx);
  });

  window.addEventListener('mouseup', e => {
    if (!isDragging) return;
    isDragging = false;
    carousel.classList.remove('is-dragging');
    if (window.innerWidth > 900 && Math.abs(lastDragDelta) < 6 && !e.target.closest('a')) {
      const clickedCard = e.target.closest('.proj-card');
      if (clickedCard) {
        const idx = Array.from(track.children).indexOf(clickedCard);
        if (idx !== -1) animateToCardIndex(wrapIntoMiddle(idx), 380);
      }
    }
    scheduleResume();
  });

  // ── DRAG (touch) ─────────────────────────
  let touchInitialX = 0;
  let touchDragStartY = 0;
  let touchTotalDx = 0;
  let touchMode = null; // 'h' | 'v' | null

  carousel.addEventListener('touchstart', e => {
    if (e.touches.length !== 1) return;
    isDragging = true;
    touchMode = null;
    touchInitialX = e.touches[0].clientX;
    dragStartX = touchInitialX;
    touchDragStartY = e.touches[0].clientY;
    dragStartScroll = currentX;
    lastDragDelta = 0;
    touchTotalDx = 0;
    clearTimeout(snapTimeout);
    track.style.transition = 'none';
    startCardIdx = getClosestCardIndex();
    pauseAuto();
  }, { passive: true });

  carousel.addEventListener('touchmove', e => {
    if (!isDragging || e.touches.length !== 1) return;
    const rawDx = e.touches[0].clientX - touchInitialX;
    const rawDy = e.touches[0].clientY - touchDragStartY;
    touchTotalDx = rawDx;

    if (!touchMode && (Math.abs(rawDx) > 6 || Math.abs(rawDy) > 6)) {
      if (Math.abs(rawDx) >= Math.abs(rawDy)) {
        touchMode = 'h';
        dragStartX = e.touches[0].clientX;
      } else {
        touchMode = 'v';
      }
    }
    if (touchMode !== 'h') return;
    e.preventDefault();

    const dx = e.touches[0].clientX - dragStartX;
    const total = cachedTotalWidth;
    lastDragDelta = dx;
    let tx = dragStartScroll + dx;

    if (total > 0) {
      if (tx > -total * 0.5) {
        tx -= total;
        dragStartScroll -= total;
        if (shouldLoop) startCardIdx += originalCards.length;
      } else if (tx < -total * 1.5) {
        tx += total;
        dragStartScroll += total;
        if (shouldLoop) startCardIdx -= originalCards.length;
      }
    }

    autoX = tx;
    setTranslate(tx);
  }, { passive: false });

  function finishTouchDrag(e) {
    if (!isDragging) return;
    isDragging = false;
    let dx = touchTotalDx;
    if (e && e.changedTouches && e.changedTouches.length) {
      const endDx = e.changedTouches[0].clientX - touchInitialX;
      const endDy = e.changedTouches[0].clientY - touchDragStartY;
      if (Math.abs(endDx) > Math.abs(dx)) dx = endDx;
      if (touchMode === 'h' || (touchMode === null && Math.abs(dx) >= 10 && Math.abs(dx) >= Math.abs(endDy))) {
        snapByDirection(dx);
      }
    } else if (touchMode === 'h') {
      snapByDirection(dx);
    }
    touchMode = null;
    scheduleResume();
  }

  window.addEventListener('touchend', finishTouchDrag, { passive: true });
  window.addEventListener('touchcancel', finishTouchDrag, { passive: true });

  // ── ARROW BUTTONS ────────────────────────
  function scrollBy(dir) {
    const cards = Array.from(track.children);
    if (!cards.length) return;
    pauseAuto();
    const baseIdx = wrapIntoMiddle(getClosestCardIndex());
    animateToCardIndex(baseIdx + dir, 400);
    scheduleResume();
  }

  if (prevBtn) prevBtn.addEventListener('click', () => scrollBy(-1));
  if (nextBtn) nextBtn.addEventListener('click', () => scrollBy(1));

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(rafId);
    } else {
      lastTime = performance.now();
      rafId = requestAnimationFrame(autoScroll);
    }
  });
}

/* ── 9.5. FETCH AND RENDER PORTFOLIO ────── */
// Helper function to convert newlines to <br> tags
function nl2br(str) {
  if (!str) return '';
  return str.replace(/\n/g, '<br>');
}

(async function loadPortfolioCarousel() {
  const track = document.getElementById('carouselTrack');
  if (!track) return;

  try {
    const res = await fetch('../neonly/api/projects.php');
    if (!res.ok) throw new Error('Network response was not ok');
    const data = await res.json();

    // Ambil project yang diberi bintang (isFeatured)
    let featuredProjects = data.projects.filter(p => p.isFeatured);

    // Fallback: jika belum ada project yang dibintangi, tampilkan project terbaru
    if (featuredProjects.length === 0) {
      featuredProjects = data.projects;
    }

    const projects = featuredProjects.slice(0, 9);

    if (projects.length === 0) {
      track.innerHTML = '<p style="color:var(--clr-gray); padding: 2rem;">No projects found.</p>';
      return;
    }

    const shapes = ['grid', 'wave', 'cross', 'diamond'];

    projects.forEach((p, index) => {
      const shape = shapes[index % shapes.length];
      const color = p.accentColor || '#1e6fff';

      let coverImgHtml = '';
      if (p.coverImage) {
        coverImgHtml = `<img src="../neonly/uploads/${p.coverImage}" alt="${p.title}" loading="lazy" style="width: 100%; height: 100%; object-fit: cover; position: absolute; inset: 0; z-index: 1;" />`;
      }

      const article = document.createElement('article');
      article.className = 'proj-card';
      article.innerHTML = `
        <div class="proj-card__img" style="--c:${color}">
          ${coverImgHtml}
          <div class="proj-card__pixel-deco" style="position: relative; z-index: 2;">
            <canvas class="proj-canvas" data-shape="${shape}" width="120" height="120"></canvas>
          </div>
          <span class="proj-card__year" style="position: relative; z-index: 2;">${p.year || ''}</span>
        </div>
        <div class="proj-card__body">
          <span class="proj-card__tag">${p.category || 'Project'}</span>
          <h3 class="proj-card__title">${p.title}</h3>
          <p class="proj-card__desc">${nl2br(p.tagline || '')}</p>
          <a href="/project/${p.id}" class="proj-card__link">View Project →</a>
        </div>
      `;
      track.appendChild(article);
    });

    // Initialize canvas decorations on original elements
    initCanvasDecorations(track);

    // Wait a tick for DOM to render dimensions properly before carousel init
    setTimeout(() => {
      initCarousel();
    }, 50);

  } catch (err) {
    console.error('Error fetching projects:', err);
  }
})();

const contactForm = document.getElementById('contactForm');
const formSuccess = document.getElementById('formSuccess');

if (contactForm) {
  contactForm.addEventListener('submit', async e => {
    e.preventDefault();

    const nameVal = (document.getElementById('contactName')?.value || '').trim();
    const emailVal = document.getElementById('email').value.trim();
    const messageVal = document.getElementById('message').value.trim();
    const btn = document.getElementById('submitBtn');
    const btnText = btn.querySelector('.btn__text');

    // ── Validasi client-side ──────────────────────────────────
    if (!nameVal || !emailVal || !messageVal) {
      formSuccess.style.color = '#ff5f56';
      formSuccess.textContent = '⚠ Mohon isi semua field yang diperlukan.';
      return;
    }

    // ── State: loading ────────────────────────────────────────
    btn.disabled = true;
    btnText.textContent = 'Mengirim...';
    formSuccess.textContent = '';

    // ── Kirim ke server; kredensial SMTP tetap di PHP ─────────
    try {
      const response = await fetch('../contact.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          name: nameVal,
          email: emailVal,
          message: messageVal,
        }),
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.msg || 'Gagal mengirim pesan.');
      }

      // ── Sukses ────────────────────────────────────────────
      formSuccess.style.color = '#27c93f';
      formSuccess.textContent = '✓ Pesan terkirim! Saya akan membalas dalam 24 jam.';
      contactForm.reset();

    } catch (err) {
      // ── Gagal ─────────────────────────────────────────────
      console.error('Contact form error:', err);
      formSuccess.style.color = '#ff5f56';
      formSuccess.textContent = '✕ Gagal mengirim pesan. Coba lagi nanti.';
    }

    // ── Reset tombol ─────────────────────────────────────────
    btn.disabled = false;
    btnText.textContent = 'Kirim Pesan';
  });
}

/* ── 10. SMART SECTION SNAP SCROLL ──────── */
(() => {
  const snapSections = ['#splash', '#hero', '#about', '#services', '#portfolio', '#contact']
    .map(sel => document.querySelector(sel))
    .filter(Boolean);

  if (snapSections.length < 2) return;

  let isSnapping = false;
  let snapTimer = null;
  let touchStartY = 0;
  let touchStartX = 0;
  let touchStartTime = 0;
  let ignoreTouch = false;

  function getCurrentSectionIndex() {
    const marker = window.scrollY + window.innerHeight * 0.35;
    let idx = 0;
    for (let i = 0; i < snapSections.length; i++) {
      if (snapSections[i].offsetTop <= marker) idx = i;
    }
    return idx;
  }

  function trySnap(dir) {
    if (isSnapping) return true;

    const currentIdx = getCurrentSectionIndex();
    const currentEl = snapSections[currentIdx];
    const rect = currentEl.getBoundingClientRect();
    const bottomNavH = window.innerWidth <= 900 ? 64 : 0;

    // Biarkan scroll normal jika bagian bawah/atas section masih di luar layar
    if (dir > 0 && rect.bottom > (window.innerHeight - bottomNavH) + 16) return false;
    if (dir < 0 && rect.top < -24) return false;

    const targetIdx = currentIdx + dir;
    if (targetIdx < 0 || targetIdx >= snapSections.length) return false;

    isSnapping = true;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const targetTop = Math.min(snapSections[targetIdx].offsetTop, maxScroll);

    window.scrollTo({ top: targetTop, behavior: 'smooth' });

    clearTimeout(snapTimer);
    snapTimer = setTimeout(() => {
      isSnapping = false;
    }, 450);
    return true;
  }

  window.addEventListener('wheel', e => {
    if (e.ctrlKey || e.metaKey) return;
    if (mobileMenu && mobileMenu.classList.contains('open')) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    if (Math.abs(e.deltaY) < 8) return;

    const dir = e.deltaY > 0 ? 1 : -1;
    if (trySnap(dir)) e.preventDefault();
  }, { passive: false });

  window.addEventListener('touchstart', e => {
    if (e.touches.length !== 1) { ignoreTouch = true; return; }
    if (mobileMenu && mobileMenu.classList.contains('open')) { ignoreTouch = true; return; }
    // Jangan ganggu swipe horizontal pada carousel / grafik GitHub / services
    if (e.target.closest('.carousel, .github-tracker__graph-wrap, .services__grid')) {
      ignoreTouch = true;
      return;
    }
    ignoreTouch = false;
    touchStartY = e.touches[0].clientY;
    touchStartX = e.touches[0].clientX;
    touchStartTime = performance.now();
  }, { passive: true });

  window.addEventListener('touchend', e => {
    if (ignoreTouch || !e.changedTouches.length) return;
    const dy = touchStartY - e.changedTouches[0].clientY;
    const dx = touchStartX - e.changedTouches[0].clientX;
    const dt = performance.now() - touchStartTime;
    const velocity = Math.abs(dy) / Math.max(dt, 1);

    // Snap hanya jika swipe cepat (bukan tahan & tarik pelan)
    if (dt > 280 || Math.abs(dy) < 45 || velocity < 0.35 || Math.abs(dx) > Math.abs(dy)) return;

    trySnap(dy > 0 ? 1 : -1);
  }, { passive: true });
})();

/* ── 11. GITHUB ACTIVITY TRACKER ────────── */
(() => {
  const tracker = document.getElementById('githubTracker');
  const graph = document.getElementById('githubGraph');
  if (!tracker || !graph) return;

  const username = tracker.dataset.username || 'Inineo';
  const totalEl = document.getElementById('ghTotalContribs');
  const totalWrap = totalEl ? totalEl.parentElement : null;
  const reposEl = document.getElementById('ghPublicRepos');
  const statusEl = document.getElementById('ghStatus');

  let allDays = [];
  let totalYear = 0;
  let lastIsMobile = null;

  function renderGraph() {
    if (!allDays.length) return;
    const isMobile = window.innerWidth <= 640;
    if (lastIsMobile === isMobile) return;
    lastIsMobile = isMobile;

    const visibleDays = isMobile ? allDays.slice(-182) : allDays;
    const visibleTotal = isMobile
      ? visibleDays.reduce((sum, d) => sum + (d.count || 0), 0)
      : totalYear;

    if (totalWrap) {
      totalWrap.innerHTML = `<strong id="ghTotalContribs">${visibleTotal}</strong> contributions (${isMobile ? '6m' : '1y'})`;
    } else if (totalEl) {
      totalEl.textContent = visibleTotal;
    }

    const frag = document.createDocumentFragment();
    visibleDays.forEach(d => {
      const cell = document.createElement('span');
      cell.className = 'gh-day';
      cell.dataset.level = String(d.level ?? 0);
      cell.title = `${d.date}: ${d.count} contribution${d.count === 1 ? '' : 's'}`;
      frag.appendChild(cell);
    });
    graph.innerHTML = '';
    graph.appendChild(frag);
    if (statusEl) {
      statusEl.textContent = isMobile
        ? 'Live synced from GitHub · Last 6 months'
        : 'Live synced from GitHub · Last 12 months';
    }
  }

  window.addEventListener('resize', renderGraph, { passive: true });

  (async () => {
    const [contribRes, profileRes] = await Promise.allSettled([
      fetch(`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`),
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}`)
    ]);

    if (profileRes.status === 'fulfilled' && profileRes.value.ok) {
      const profile = await profileRes.value.json();
      if (reposEl && typeof profile.public_repos === 'number') {
        reposEl.textContent = profile.public_repos;
      }
    }

    if (contribRes.status === 'fulfilled' && contribRes.value.ok) {
      const data = await contribRes.value.json();
      allDays = Array.isArray(data.contributions) ? data.contributions : [];
      totalYear = data.total && typeof data.total.lastYear === 'number'
        ? data.total.lastYear
        : allDays.reduce((sum, d) => sum + (d.count || 0), 0);
      renderGraph();
    } else if (statusEl) {
      statusEl.textContent = `Unable to load graph — visit github.com/${username}`;
    }
  })();
})();

/* ── 12. GUIDE AVATAR EXPRESSIONS ───────── */
(() => {
  const wrap = document.getElementById('guideAvatar');
  const img = document.getElementById('guideAvatarImg');
  const bubble = document.getElementById('guideBubble');
  const bubbleText = document.getElementById('guideBubbleText');
  if (!wrap || !img) return;

  const EXPRESSIONS = [
    'idle', 'happy', 'surprised', 'cool', 'angry',
    'sad', 'thumbsup', 'talking', 'thinking', 'research',
    'curious', 'ponder', 'wonder', 'idea', 'confused',
    'focused', 'zen', 'bored', 'question', 'excited',
    'shocked', 'grumpy', 'stressed', 'chill', 'peace', 'meh', 'afk'
  ];

  const IDLE_SEQUENCE = [
    { frame: 'idle_1', ms: 1600 },
    { frame: 'idle_2', ms: 180 },
    { frame: 'idle_3', ms: 160 },
    { frame: 'idle_6', ms: 1100 },
    { frame: 'idle_4', ms: 180 },
    { frame: 'idle_5', ms: 180 },
    { frame: 'idle_3', ms: 150 }
  ];

  // Preload only core sprites after page load to save InfinityFree hits & bandwidth
  const CORE_SPRITES = [
    'idle_1', 'idle_2', 'idle_3', 'idle_4', 'idle_5', 'idle_6',
    'talking', 'cool', 'happy', 'thumbsup', 'grumpy',
    'afk_1', 'afk_2', 'afk_3', 'afk_4', 'afk_5'
  ];
  const preloadCoreSprites = () => {
    CORE_SPRITES.forEach(name => {
      const pre = new Image();
      pre.src = `images/guide/${name}.webp`;
    });
  };
  const schedulePreload = () => {
    if ('requestIdleCallback' in window) {
      requestIdleCallback(preloadCoreSprites, { timeout: 3000 });
    } else {
      setTimeout(preloadCoreSprites, 1500);
    }
  };
  if (document.readyState === 'complete') {
    schedulePreload();
  } else {
    window.addEventListener('load', schedulePreload, { once: true });
  }

  const SECTION_MAP = {
    splash: 'idle',
    hero: 'cool',
    about: 'talking',
    services: 'thumbsup',
    portfolio: 'cool',
    contact: 'happy'
  };

  const NAV_HINTS = {
    '#splash': { expr: 'happy', text: 'Balik ke beranda awal portofolio saya.' },
    '#hero': { expr: 'cool', text: 'Ini ringkasan cara kerja dan statistik saya.' },
    '#about': { expr: 'talking', text: 'Kenalan lebih dekat sama saya dan aktivitas GitHub saya.' },
    '#services': { expr: 'thumbsup', text: 'Ini layanan yang bisa saya bantu kerjakan buat kamu.' },
    '#portfolio': { expr: 'cool', text: 'Yuk lihat karya-karya yang sudah saya bangun!' },
    '#contact': { expr: 'happy', text: 'Punya ide seru? Kirim pesan langsung ke saya!' }
  };

  const ELEMENT_HINTS = [
    { selector: '.splash__photo', expr: 'cool', text: 'Keren kan vector saya?' },
    { selector: '.pas-foto', expr: 'cool', text: 'Ganteng kan saya?' },
    { selector: '#githubTracker', expr: 'thumbsup', text: 'Ini log kontribusi GitHub saya — aktif ngoding!' },
    { selector: '.github-tracker__user', expr: 'happy', text: 'Klik ini buat langsung ke profil GitHub saya!' },
    { selector: '#hero .terminal', expr: 'cool', text: 'Ini terminal saya — lagi cek stack dan status sistem.' },
    { selector: '#hero .hero__actions .btn--primary', expr: 'thumbsup', text: 'Klik aja kalau mau langsung lihat karya saya!' },
    { selector: '#hero .hero__actions .btn--ghost', expr: 'happy', text: 'Yuk ngobrol! Ceritain aja ide proyek kamu.' },
    { selector: '#services .services-acc__item:nth-child(1)', expr: 'cool', text: 'Bangun web dari tampilan sampai API & database!' },
    { selector: '#services .services-acc__item:nth-child(2)', expr: 'research', text: 'Integrasi AI, chatbot, RAG, sampai AI agent!' },
    { selector: '#services .services-acc__item:nth-child(3)', expr: 'happy', text: 'Desain antarmuka yang estetik dan nyaman dipakai.' },
    { selector: '#services .services-acc__item:nth-child(4)', expr: 'thumbsup', text: 'Rancang blueprint sistem, ERD, sampai alur agile!' },
    { selector: '.portfolio__more-link', expr: 'excited', text: 'Masih banyak proyek lain di halaman ini — yuk cek!' },
    { selector: '#contactName', expr: 'happy', text: 'Boleh kenalan? Tulis nama lengkap kamu di sini!' },
    { selector: '#email', expr: 'talking', text: 'Masukkan email aktif kamu biar saya bisa balas!' },
    { selector: '#message', expr: 'idea', text: 'Ceritain aja ide atau proyek yang mau kita bahas!' },
    { selector: '#contact .form-field--checkbox', expr: 'peace', text: 'Centang kalau mau dapat update proyek terbaru saya!' },
    { selector: '#contact #submitBtn', expr: 'thumbsup', text: 'Klik ini buat langsung kirim pesan ke saya!' },
    { selector: '#contact .footer__socials a[href*="github"]', expr: 'cool', text: 'Cek juga repo dan kode saya di GitHub!' },
    { selector: '#contact .footer__socials a[href*="linkedin"]', expr: 'peace', text: 'Yuk terhubung di LinkedIn juga!' }
  ];

  const SECTION_INTROS = {
    hero: [
      { expr: 'talking', text: 'Ini bagian overview saya.', holdMs: 1300 },
      { expr: 'cool', text: 'Ada statistik dan terminal mini di sini.', holdMs: 1500 },
      { expr: 'thumbsup', text: 'Arahkan kursor buat cek detailnya!', holdMs: 2000 }
    ],
    about: [
      { expr: 'talking', text: 'Ini bagian tentang saya dan latar belakang saya.', holdMs: 1400 },
      { expr: 'thumbsup', text: 'Di bawah ada aktivitas GitHub saya!', holdMs: 1800 }
    ],
    services: [
      { expr: 'talking', text: 'Ini daftar layanan yang saya kerjakan.', holdMs: 1300 },
      { expr: 'thumbsup', text: 'Arahkan kursor ke tiap kartu buat detailnya!', holdMs: 1800 }
    ],
    portfolio: [
      { expr: 'talking', text: 'Ini bagian creation — karya-karya pilihan saya.', holdMs: 1400 },
      { expr: 'cool', text: 'Geser atau klik kartunya buat lihat detailnya!', holdMs: 1800 },
      { expr: 'peace', text: 'Ada proyek lainnya juga di tombol atas!', holdMs: 1800 }
    ],
    contact: [
      { expr: 'talking', text: 'Ini bagian contact — tempat kita mulai ngobrol.', holdMs: 1400 },
      { expr: 'happy', text: 'Kirim pesan aja, biasanya saya balas dalam 24 jam!', holdMs: 2000 }
    ]
  };

  let currentSection = 'splash';
  let isHovering = false;
  let isHoveringTarget = false;
  let targetLeaveTimer = null;
  let clickIndex = -1;
  let resetClickTimer = null;
  let idleTimer = null;
  let idleStep = 0;
  let afkAnimTimer = null;
  let afkStep = 0;
  let lastExpression = 'idle';
  let introActive = false;
  let sectionIntroActive = false;
  const seenSections = new Set(['splash']);
  const sectionStepProgress = {};
  let typeTimer = null;
  let hideBubbleTimer = null;
  let introTimers = [];
  let afkTimer = null;
  let wakeTimer = null;
  let isAfk = false;
  let wakeActive = false;

  function activateAfk() {
    if (introActive || sectionIntroActive || wakeActive) return false;
    if (isAfk) return true;
    isHoveringTarget = false;
    isHovering = false;
    hideBubble();
    isAfk = true;
    applyExpression('afk');
    return true;
  }

  function scheduleAfk(delay = 8000) {
    clearTimeout(afkTimer);
    afkTimer = setTimeout(() => {
      if (!activateAfk()) {
        scheduleAfk(2000);
      }
    }, delay);
  }

  function resetAfkTimer() {
    if (isAfk) {
      isAfk = false;
      if (!isHoveringTarget) {
        wakeActive = true;
        applyExpression('grumpy');
        clearTimeout(wakeTimer);
        wakeTimer = setTimeout(() => {
          wakeActive = false;
          syncExpression();
        }, 2200);
        showBubble('DARI MANA WOI!!', 2200);
      }
    }
    scheduleAfk(8000);
  }

  ['mousemove', 'mouseenter', 'scroll', 'keydown', 'touchstart', 'click'].forEach(evt => {
    window.addEventListener(evt, resetAfkTimer, { passive: true });
  });
  document.addEventListener('mouseleave', () => {
    clearTimeout(afkTimer);
    if (!activateAfk()) {
      scheduleAfk(2000);
    }
  });
  window.addEventListener('blur', () => {
    clearTimeout(afkTimer);
    if (!activateAfk()) {
      scheduleAfk(2000);
    }
  });
  resetAfkTimer();

  function clearIntroTimers() {
    introTimers.forEach(id => clearTimeout(id));
    introTimers = [];
  }

  function triggerShake() {
    wrap.classList.remove('is-shaking');
    void wrap.offsetWidth;
    wrap.classList.add('is-shaking');
  }

  wrap.addEventListener('animationend', () => {
    wrap.classList.remove('is-shaking');
  });

  function setSprite(name) {
    const nextSrc = `images/guide/${name}.webp`;
    if (img.getAttribute('src') !== nextSrc) {
      img.setAttribute('src', nextSrc);
    }
  }

  function stopIdleLoop() {
    clearTimeout(idleTimer);
    idleTimer = null;
  }

  function runIdleLoop() {
    stopIdleLoop();
    const step = IDLE_SEQUENCE[idleStep % IDLE_SEQUENCE.length];
    setSprite(step.frame);
    idleStep = (idleStep + 1) % IDLE_SEQUENCE.length;
    idleTimer = setTimeout(runIdleLoop, step.ms);
  }

  function stopAfkLoop() {
    clearTimeout(afkAnimTimer);
    afkAnimTimer = null;
  }

  function runAfkLoop() {
    stopAfkLoop();
    const introFrames = ['afk_1', 'afk_2', 'afk_3'];
    const loopFrames = ['afk_4', 'afk_5'];
    if (afkStep < introFrames.length) {
      setSprite(introFrames[afkStep]);
      afkStep += 1;
      afkAnimTimer = setTimeout(runAfkLoop, 420);
    } else {
      const idx = (afkStep - introFrames.length) % loopFrames.length;
      setSprite(loopFrames[idx]);
      afkStep += 1;
      afkAnimTimer = setTimeout(runAfkLoop, 850);
    }
  }

  function applyExpression(name) {
    const changed = name !== lastExpression;
    lastExpression = name;

    if (name === 'idle') {
      stopAfkLoop();
      wrap.classList.remove('is-shaking', 'is-afk');
      wrap.classList.add('is-idle');
      if (!idleTimer) {
        idleStep = 0;
        runIdleLoop();
      }
      return;
    }
    stopIdleLoop();
    wrap.classList.remove('is-idle');
    if (name === 'afk') {
      wrap.classList.add('is-afk');
      if (!afkAnimTimer) {
        afkStep = 0;
        runAfkLoop();
      }
      return;
    }
    stopAfkLoop();
    wrap.classList.remove('is-afk');
    setSprite(name);
    if (changed) {
      triggerShake();
    }
  }

  function hideBubble() {
    clearInterval(typeTimer);
    clearTimeout(hideBubbleTimer);
    typeTimer = null;
    hideBubbleTimer = null;
    if (bubble) {
      bubble.classList.remove('is-visible');
      bubble.setAttribute('aria-hidden', 'true');
    }
  }

  function showBubble(message, durationMs = 4500, onDone, onProgress) {
    if (!bubble || !bubbleText) return;
    clearInterval(typeTimer);
    clearTimeout(hideBubbleTimer);
    bubbleText.textContent = '';
    bubble.classList.add('is-visible');
    bubble.setAttribute('aria-hidden', 'false');

    let i = 0;
    typeTimer = setInterval(() => {
      i += 1;
      const typed = message.slice(0, i);
      bubbleText.textContent = typed;
      if (typeof onProgress === 'function') onProgress(typed);
      if (i >= message.length) {
        clearInterval(typeTimer);
        typeTimer = null;
        if (durationMs > 0) {
          hideBubbleTimer = setTimeout(() => {
            hideBubble();
            if (typeof onDone === 'function') onDone();
          }, durationMs);
        }
      }
    }, 28);
  }

  function syncExpression() {
    if (introActive || sectionIntroActive || isHoveringTarget) return;
    if (clickIndex >= 0) {
      applyExpression(EXPRESSIONS[clickIndex]);
      return;
    }
    if (isHovering) {
      applyExpression('happy');
      return;
    }
    applyExpression('idle');
  }

  function bindHoverHint(el, expr, text) {
    if (!el) return;
    el.addEventListener('mouseenter', () => {
      if (introActive || sectionIntroActive) return;
      clearTimeout(targetLeaveTimer);
      isHoveringTarget = true;
      applyExpression(expr);
      showBubble(text, 0);
    });

    el.addEventListener('mouseleave', () => {
      if (introActive || sectionIntroActive) return;
      clearTimeout(targetLeaveTimer);
      targetLeaveTimer = setTimeout(() => {
        isHoveringTarget = false;
        hideBubble();
        syncExpression();
      }, 140);
    });
  }

  document.querySelectorAll('#nav .nav__link').forEach(link => {
    const hint = NAV_HINTS[link.getAttribute('href')];
    if (hint) bindHoverHint(link, hint.expr, hint.text);
  });

  ELEMENT_HINTS.forEach(({ selector, expr, text }) => {
    bindHoverHint(document.querySelector(selector), expr, text);
  });

  // Random expression + response when hovering or clicking project cards
  const track = document.getElementById('carouselTrack');
  if (track) {
    const CARD_REACTIONS = [
      { expr: 'cool', text: 'Yang ini salah satu favorit saya!' },
      { expr: 'thumbsup', text: 'Proyek ini seru banget pas dikerjain!' },
      { expr: 'happy', text: 'Klik aja kalau mau lihat detailnya!' },
      { expr: 'excited', text: 'Ini hasilnya mantap — cek deh!' },
      { expr: 'idea', text: 'Ada banyak solusi teknis menarik di sini.' },
      { expr: 'peace', text: 'Dibangun dengan rapi dari nol!' },
      { expr: 'curious', text: 'Penasaran sama arsitekturnya? Klik aja!' }
    ];
    let activeCard = null;
    let lastCardIdx = -1;

    function triggerCardReaction() {
      if (introActive || sectionIntroActive) return;
      let idx = Math.floor(Math.random() * CARD_REACTIONS.length);
      if (idx === lastCardIdx) idx = (idx + 1) % CARD_REACTIONS.length;
      lastCardIdx = idx;
      const pick = CARD_REACTIONS[idx];

      clearTimeout(targetLeaveTimer);
      isHoveringTarget = true;
      applyExpression(pick.expr);
      showBubble(pick.text, 0);
    }

    track.addEventListener('mouseover', (e) => {
      const card = e.target.closest('.proj-card');
      if (!card || card === activeCard) return;
      activeCard = card;
      triggerCardReaction();
    });

    track.addEventListener('mouseout', (e) => {
      if (introActive || sectionIntroActive) return;
      const card = e.target.closest('.proj-card');
      if (!card) return;
      const toCard = e.relatedTarget && e.relatedTarget.closest ? e.relatedTarget.closest('.proj-card') : null;
      if (toCard === card) return;
      activeCard = null;
      clearTimeout(targetLeaveTimer);
      targetLeaveTimer = setTimeout(() => {
        isHoveringTarget = false;
        hideBubble();
        syncExpression();
      }, 140);
    });

    track.addEventListener('click', (e) => {
      if (e.target.closest('.proj-card')) {
        triggerCardReaction();
      }
    });
  }

  function playSequence(steps, onDone, startIndex = 0, onStepStart) {
    clearIntroTimers();
    let idx = startIndex;

    function nextStep() {
      if (idx >= steps.length) {
        hideBubble();
        if (typeof onDone === 'function') onDone();
        return;
      }
      const currentIdx = idx;
      if (typeof onStepStart === 'function') onStepStart(currentIdx);
      const step = steps[idx++];
      applyExpression(step.expr);
      showBubble(step.text, step.holdMs ?? 1600, nextStep);
    }

    nextStep();
  }

  window.setGuideSection = (sectionId) => {
    currentSection = sectionId;
    clickIndex = -1;
    if (introActive && sectionId !== 'splash') {
      introActive = false;
      clearIntroTimers();
      hideBubble();
    }
    if (sectionIntroActive) {
      sectionIntroActive = false;
      clearIntroTimers();
      hideBubble();
    }
    const steps = SECTION_INTROS[sectionId];
    if (steps && !seenSections.has(sectionId)) {
      const startIndex = sectionStepProgress[sectionId] || 0;
      isHoveringTarget = false;
      sectionIntroActive = true;
      playSequence(
        steps,
        () => {
          seenSections.add(sectionId);
          sectionIntroActive = false;
          syncExpression();
        },
        startIndex,
        (stepIdx) => {
          sectionStepProgress[sectionId] = stepIdx;
        }
      );
      return;
    }
    syncExpression();
  };

  window.setGuideExpression = (name) => {
    if (!EXPRESSIONS.includes(name)) return;
    applyExpression(name);
  };

  window.showGuideMessage = showBubble;

  wrap.addEventListener('mouseenter', () => {
    isHovering = true;
    if (introActive || sectionIntroActive) return;
    syncExpression();
  });

  wrap.addEventListener('mouseleave', () => {
    isHovering = false;
    clickIndex = -1;
    if (introActive || sectionIntroActive) return;
    syncExpression();
  });

  wrap.addEventListener('click', () => {
    if (sectionIntroActive) return;
    if (introActive) {
      introActive = false;
      clearIntroTimers();
      hideBubble();
    }
    clickIndex = (clickIndex + 1) % EXPRESSIONS.length;
    syncExpression();
    clearTimeout(resetClickTimer);
    resetClickTimer = setTimeout(() => {
      clickIndex = -1;
      syncExpression();
    }, 2500);
  });

  // Start idle frame, then 2-step Neo intro (entrance handled by CSS animation)
  if (window.location.hash) {
    const target = document.querySelector(window.location.hash);
    if (target) {
      setTimeout(() => {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 350);
    }
  }

  applyExpression('idle');
  introTimers.push(setTimeout(() => {
    if (currentSection !== 'splash') return;
    introActive = true;
    applyExpression('happy');
    showBubble('Hi, saya Neo!', 0);

    introTimers.push(setTimeout(() => {
      if (!introActive) return;
      let laughedOnPortfolio = false;
      applyExpression('talking');
      showBubble(
        'Akan menemani anda menelusuri portofolio ini.',
        3200,
        () => {
          introActive = false;
          syncExpression();
        },
        (typed) => {
          if (!laughedOnPortfolio && typed.endsWith('portofolio')) {
            laughedOnPortfolio = true;
            applyExpression('thumbsup');
          }
        }
      );
    }, 1500));
  }, 850));
})();


/* ── SERVICES EXPANDABLE ACCORDION ROWS ── */
(() => {
  const accordion = document.getElementById('servicesAccordion');
  if (!accordion) return;
  const items = accordion.querySelectorAll('.services-acc__item');

  function openItem(target) {
    items.forEach(el => {
      const isTarget = el === target;
      el.classList.toggle('is-open', isTarget);
      const btn = el.querySelector('.services-acc__trigger');
      if (btn) btn.setAttribute('aria-expanded', isTarget ? 'true' : 'false');
    });
  }

  items.forEach(item => {
    const trigger = item.querySelector('.services-acc__trigger');
    if (!trigger) return;

    item.addEventListener('mouseenter', () => openItem(item));

    trigger.addEventListener('click', () => {
      const wasOpen = item.classList.contains('is-open');
      if (wasOpen) {
        item.classList.remove('is-open');
        trigger.setAttribute('aria-expanded', 'false');
      } else {
        openItem(item);
      }
    });
  });

  accordion.addEventListener('mouseleave', () => {
    items.forEach(el => {
      el.classList.remove('is-open');
      const btn = el.querySelector('.services-acc__trigger');
      if (btn) btn.setAttribute('aria-expanded', 'false');
    });
  });
})();

/* ── SERVICES GRAVITY BACKGROUND LOGOS ─── */
(() => {
  const container = document.getElementById('servicesGravity');
  const section = document.getElementById('services');
  if (!container || !section) return;

  const LOGOS = [
    { name: 'Next.js', color: '#ffffff', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9" fill="#050505" stroke="none"/><path d="M9 15V9l7 9M15 9v3.5" stroke="#fff"/></svg>' },
    { name: 'PHP', color: '#777bb4', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><ellipse cx="12" cy="12" rx="10" ry="6" fill="#777bb4" stroke="none"/><path d="M7 14v-4h2a1.5 1.5 0 0 1 0 3H7M12 10v4M15 14v-4h2a1.5 1.5 0 0 1 0 3h-2" stroke="#10131a"/></svg>' },
    { name: 'HTML', color: '#e34f26', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 3h16l-1.5 16L12 21l-6.5-2L4 3z" fill="#e34f26" stroke="none"/><text x="7" y="17" font-size="13" font-weight="900" fill="#fff" stroke="none">5</text></svg>' },
    { name: 'JavaScript', color: '#f7df1e', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="4" width="16" height="16" fill="#f7df1e" stroke="none"/><text x="6" y="17" font-size="10" font-weight="900" fill="#111" stroke="none">JS</text></svg>' },
    { name: 'TypeScript', color: '#3178c6', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="4" width="16" height="16" fill="#3178c6" stroke="none"/><text x="6" y="17" font-size="10" font-weight="900" fill="#fff" stroke="none">TS</text></svg>' },
    { name: 'Godot', color: '#478cbf', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 10l2-4 3 1.5L12 6l2 1.5L17 6l2 4v5a6 6 0 0 1-14 0v-5z"/><circle cx="9.5" cy="13" r="1" fill="currentColor"/><circle cx="14.5" cy="13" r="1" fill="currentColor"/></svg>' },
    { name: 'Unreal Engine', color: '#ffffff', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M9 8.5v5a3 3 0 0 0 6 0v-5"/></svg>' },
    { name: 'Blender', color: '#e87d0d', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="13" cy="13" r="5"/><circle cx="13" cy="13" r="1.8" fill="currentColor"/><path d="M4 13h4M6 8l4.5 2.5M9 5l3 4"/></svg>' },
    { name: 'Python', color: '#3776ab', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 4c-3 0-4 1.2-4 3v2h4v1H7c-2 0-3 1.2-3 3.5S5 17 7 17h1v-2c0-1.5 1-2.5 2.5-2.5h4c1.5 0 2.5-1 2.5-2.5V7c0-1.8-1-3-5-3z"/><path d="M12 20c3 0 4-1.2 4-3v-2h-4v-1h5c2 0 3-1.2 3-3.5S19 7 17 7h-1v2c0 1.5-1 2.5-2.5 2.5h-4C8 11.5 7 12.5 7 14v3c0 1.8 1 3 5 3z"/></svg>' },
    { name: 'Supabase', color: '#3ecf8e', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M13 3L5 14h6l-1 7 9-11h-6l0-7z"/></svg>' },
    { name: 'GitHub', color: '#ffffff', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 19c-4 1.2-4-2-6-2.5m12 4.5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/></svg>' },
    { name: 'Claude Code', color: '#d97757', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9"/></svg>' },
    { name: 'Gemini', color: '#a58bfa', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3c1 5 4 8 9 9-5 1-8 4-9 9-1-5-4-8-9-9 5-1 8-4 9-9z"/></svg>' },
    { name: 'Antigravity', color: '#8b5cf6', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 4l6 15-6-3.5L6 19l6-15z"/></svg>' },
    { name: 'Codex', color: '#10a37f', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 6l-3 12"/></svg>' }
  ];

  let started = false;
  const radius = 48;
  const diameter = radius * 2;
  const bodies = [];
  let rafId = null;

  function spawnLogo(item, index) {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || 520;
    const el = document.createElement('div');
    el.className = 'gravity-logo';
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', item.name);
    el.title = item.name;
    el.style.setProperty('--logo-color', item.color);
    el.innerHTML = `${item.svg}<span>${item.name}</span>`;
    container.appendChild(el);

    bodies.push({
      el,
      entered: false,
      x: w + diameter + Math.random() * 150,
      y: h * (0.16 + Math.random() * 0.48),
      vx: -(13 + Math.random() * 7),
      vy: -8 - Math.random() * 8,
      angle: (Math.random() - 0.5) * 30,
      va: -(2 + Math.random() * 3)
    });
  }

  function step() {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || 520;
    const restitution = 0.86;

    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i];
      b.x += b.vx;
      b.y += b.vy;
      b.angle += b.va;
      b.va *= 0.985;

      if (!b.entered && b.x <= w - diameter) b.entered = true;
      if (b.entered) {
        if (b.x < 0) {
          b.x = 0;
          b.vx = Math.abs(b.vx) * restitution;
        } else if (b.x + diameter > w) {
          b.x = w - diameter;
          b.vx = -Math.abs(b.vx) * restitution;
        }

      if (b.y < 0) {
        b.y = 0;
        b.vy = Math.abs(b.vy) * restitution;
      } else if (b.y + diameter > h) {
        b.y = h - diameter;
        b.vy = -Math.abs(b.vy) * restitution;
      }
    }

    for (let i = 0; i < bodies.length; i++) {
      for (let j = i + 1; j < bodies.length; j++) {
        const a = bodies[i];
        const b = bodies[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 0 && dist < diameter) {
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = (diameter - dist) * 0.5;
          a.x -= nx * overlap;
          a.y -= ny * overlap;
          b.x += nx * overlap;
          b.y += ny * overlap;

          const relativeVelocity = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (relativeVelocity < 0) {
            const impulse = -(1 + restitution) * relativeVelocity * 0.5;
            a.vx -= impulse * nx;
            a.vy -= impulse * ny;
            b.vx += impulse * nx;
            b.vy += impulse * ny;
          }
        }
      }
    }

    for (const b of bodies) {
      b.el.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0) rotate(${b.angle.toFixed(1)}deg)`;
    }

    rafId = requestAnimationFrame(step);
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !started) {
        started = true;
        observer.disconnect();
        LOGOS.forEach((item, i) => spawnLogo(item, i));
        if (!rafId) rafId = requestAnimationFrame(step);
      }
    });
  }, { threshold: 0.2 });

  observer.observe(section);
})();
