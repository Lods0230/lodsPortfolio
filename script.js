
document.addEventListener('DOMContentLoaded', () => {
  // 1. FULLSCREEN NAVIGATION MENU TOGGLE + STAGGER + SWIPE-TO-CLOSE
  const menuBtn = document.getElementById('menuBtn');
  const menuOverlay = document.getElementById('menuOverlay');
  const menuText = document.getElementById('menuText');
  const menuIcon = document.getElementById('menuIcon');
  const menuListItems = document.querySelectorAll('.menu-items li');
  const menuLinks = document.querySelectorAll('.menu-link');
  const previewImages = document.querySelectorAll('.menu-preview-img');

  // Assign stagger index to each <li> for cascading CSS transitions
  menuListItems.forEach((item, index) => {
    item.style.setProperty('--stagger', index);
  });

  function triggerHaptic(ms = 12) {
    if ('vibrate' in navigator) {
      navigator.vibrate(ms);
    }
  }

  function setMenuState(isOpen) {
    if (!menuOverlay) return;
    menuOverlay.classList.toggle('is-active', isOpen);
    document.body.classList.toggle('menu-open', isOpen);

    if (menuBtn) {
      menuBtn.setAttribute('aria-expanded', String(isOpen));
      menuBtn.classList.toggle('is-open', isOpen);
    }
    if (menuText) {
      menuText.textContent = isOpen ? 'CLOSE' : 'MENU';
    }
    if (menuIcon) {
      menuIcon.className = isOpen ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
    }

    triggerHaptic(10);
  }

  if (menuBtn && menuOverlay) {
    menuBtn.addEventListener('click', () => {
      const willOpen = !menuOverlay.classList.contains('is-active');
      setMenuState(willOpen);
    });

    // Touch-swipe up or left on the overlay to close smoothly on mobile
    let touchStartX = 0;
    let touchStartY = 0;

    menuOverlay.addEventListener(
      'touchstart',
      (e) => {
        touchStartX = e.changedTouches[0].screenX;
        touchStartY = e.changedTouches[0].screenY;
      },
      { passive: true }
    );

    menuOverlay.addEventListener(
      'touchend',
      (e) => {
        const deltaX = e.changedTouches[0].screenX - touchStartX;
        const deltaY = e.changedTouches[0].screenY - touchStartY;

        // Close if user swipes up (> 60px) or left (< -60px)
        if (deltaY < -60 || deltaX < -60) {
          setMenuState(false);
        }
      },
      { passive: true }
    );
  }

  // 2. DYNAMIC PREVIEW IMAGE HOVER & TOUCH PREVIEW
  function activatePreview(targetId) {
    previewImages.forEach((preview) => {
      preview.classList.remove('is-active');
    });

    const activePreview = document.getElementById(targetId);
    if (activePreview) {
      activePreview.classList.add('is-active');
    }
  }

  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  let currentPreviewId = 'prev-home';

  menuLinks.forEach((link) => {
    const linkPage = link.getAttribute('href');
    const previewId = link.getAttribute('data-preview');

    if (linkPage === currentPage) {
      link.classList.add('is-current');
      currentPreviewId = previewId || 'prev-home';
    } else {
      link.classList.remove('is-current');
    }

    link.addEventListener('mouseenter', () => activatePreview(previewId));
    link.addEventListener('focus', () => activatePreview(previewId));

    // Preview on touchstart before navigation completes on mobile
    link.addEventListener(
      'touchstart',
      () => {
        if (previewId) activatePreview(previewId);
      },
      { passive: true }
    );

    // Close the menu without preventing the browser's normal link navigation.
    link.addEventListener('click', () => {
      setMenuState(false);
    });
  });

  activatePreview(currentPreviewId);

  // 3. BUTTER-SMOOTH HERO TILT (DESKTOP MOUSE + MOBILE TOUCH PARALLAX)
  const heroCard = document.getElementById('heroCard');
  const homeView = document.getElementById('home-view');
  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  if (heroCard && homeView && !prefersReducedMotion) {
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = null;

    const lerp = (start, end, factor) => start + (end - start) * factor;

    function updateTilt() {
      currentX = lerp(currentX, targetX, 0.12);
      currentY = lerp(currentY, targetY, 0.12);

      // Keep tilt gentler on narrow mobile screens
      const isMobile = window.innerWidth <= 640;
      const intensity = isMobile ? 5 : 9;

      const rotateY = currentX * intensity;
      const rotateX = -currentY * intensity;
      const baseTilt = isMobile ? -2 : -3;

      heroCard.style.transform = `translate(-50%, -50%) perspective(900px) rotateX(${rotateX.toFixed(
        2
      )}deg) rotateY(${rotateY.toFixed(2)}deg) rotate(${baseTilt}deg)`;

      if (
        Math.abs(targetX - currentX) > 0.001 ||
        Math.abs(targetY - currentY) > 0.001
      ) {
        rafId = requestAnimationFrame(updateTilt);
      } else {
        rafId = null;
      }
    }

    function setTargetFromPoint(clientX, clientY) {
      const rect = homeView.getBoundingClientRect();
      targetX = (clientX - rect.left) / rect.width - 0.5;
      targetY = (clientY - rect.top) / rect.height - 0.5;
      if (!rafId) rafId = requestAnimationFrame(updateTilt);
    }

    function resetTilt() {
      targetX = 0;
      targetY = 0;
      if (!rafId) rafId = requestAnimationFrame(updateTilt);
    }

    // Desktop pointer
    homeView.addEventListener('mousemove', (e) => {
      setTargetFromPoint(e.clientX, e.clientY);
    });
    homeView.addEventListener('mouseleave', resetTilt);

    // Mobile touch drag
    homeView.addEventListener(
      'touchmove',
      (e) => {
        if (e.touches.length > 0) {
          setTargetFromPoint(e.touches[0].clientX, e.touches[0].clientY);
        }
      },
      { passive: true }
    );
    homeView.addEventListener('touchend', resetTilt);
  }

  // 4. SCROLL-REVEAL OBSERVER FOR CARDS & SECTIONS
  const revealTargets = document.querySelectorAll(
    '.reveal-on-scroll, .cert-item, .project-card, .seminar-card'
  );

  if ('IntersectionObserver' in window && revealTargets.length > 0) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealTargets.forEach((el) => revealObserver.observe(el));
  }

  // 5. RESPONSIVE VIEWPORT RESIZE SAFEGUARD
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (heroCard) heroCard.style.transform = '';
      if (
        window.innerWidth > 992 &&
        menuOverlay &&
        menuOverlay.classList.contains('is-active')
      ) {
        setMenuState(false);
      }
    }, 150);
  });

  // 6. CLOSE MENU OR CERTIFICATE MODAL WITH ESCAPE OR BACKDROP CLICK
  const certModal = document.getElementById('certModal');
  if (certModal) {
    certModal.addEventListener('click', (e) => {
      if (e.target === certModal) {
        closeCertModal();
      }
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (menuOverlay && menuOverlay.classList.contains('is-active')) {
        setMenuState(false);
      }
      closeCertModal();
    }
  });
});

// CERTIFICATE MODAL LIGHTBOX FUNCTIONS
function openCertModal(certId) {
  const modal = document.getElementById('certModal');
  const modalContainer = document.getElementById('modalContainer');

  const sourceImage = document.getElementById(`${certId}-img`);
  const sourceSvg = document.getElementById(`${certId}-svg`);
  const sourceCertificate = sourceImage || sourceSvg;

  if (modal && modalContainer && sourceCertificate) {
    modalContainer.innerHTML = sourceCertificate.outerHTML;
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }
}

function closeCertModal() {
  const modal = document.getElementById('certModal');
  if (modal) {
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
  }
}
