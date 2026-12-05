document.addEventListener('DOMContentLoaded', () => {
  // FULLSCREEN NAVIGATION MENU TOGGLE
  const menuBtn = document.getElementById('menuBtn');
  const menuOverlay = document.getElementById('menuOverlay');
  const menuText = document.getElementById('menuText');
  const menuIcon = document.getElementById('menuIcon');

  function setMenuState(isOpen) {
    if (!menuOverlay) return;
    menuOverlay.classList.toggle('is-active', isOpen);
    document.body.classList.toggle('menu-open', isOpen);

    if (menuBtn) {
      menuBtn.setAttribute('aria-expanded', String(isOpen));
    }
    if (menuText) {
      menuText.textContent = isOpen ? 'CLOSE' : 'MENU';
    }
    if (menuIcon) {
      menuIcon.className = isOpen ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
    }
  }

  if (menuBtn && menuOverlay) {
    menuBtn.addEventListener('click', () => {
      const willOpen = !menuOverlay.classList.contains('is-active');
      setMenuState(willOpen);
    });
  }

  // DYNAMIC PREVIEW IMAGE HOVER ON MENU LINKS
  const menuLinks = document.querySelectorAll('.menu-link');
  const previewImages = document.querySelectorAll('.menu-preview-img');

  function activatePreview(targetId) {
    previewImages.forEach((preview) => {
      preview.classList.remove('is-active');
    });

    const activePreview = document.getElementById(targetId);
    if (activePreview) {
      activePreview.classList.add('is-active');
    }
  }

  // FIND AND MARK THE CURRENT PAGE
  const currentPage =
    window.location.pathname.split('/').pop() || 'index.html';

  let currentPreviewId = 'prev-home';

  menuLinks.forEach((link) => {
    const linkPage = link.getAttribute('href');

    if (linkPage === currentPage) {
      link.classList.add('is-current');
      currentPreviewId = link.getAttribute('data-preview') || 'prev-home';
    } else {
      link.classList.remove('is-current');
    }

    // Change preview when hovering or focusing over a menu link
    link.addEventListener('mouseenter', () => {
      activatePreview(link.getAttribute('data-preview'));
    });

    link.addEventListener('focus', () => {
      activatePreview(link.getAttribute('data-preview'));
    });

    // Close menu smoothly when a link is clicked
    link.addEventListener('click', () => {
      setMenuState(false);
    });
  });

  // Show the preview for the current page initially
  activatePreview(currentPreviewId);

  // SUBTLE INTERACTIVE TILT ON HERO CARD (DESKTOP POINTERS)
  const heroCard = document.getElementById('heroCard');
  const homeView = document.getElementById('home-view');

  if (heroCard && homeView && window.matchMedia('(pointer: fine)').matches) {
    homeView.addEventListener('mousemove', (e) => {
      const rect = homeView.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;

      const rotateY = x * 8;
      const rotateX = -y * 8;

      heroCard.style.transform = `translate(-50%, -50%) perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) rotate(-1.5deg)`;
    });

    homeView.addEventListener('mouseleave', () => {
      heroCard.style.transform = '';
    });
  }

  // CLOSE MENU OR CERTIFICATE MODAL WITH ESCAPE
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (menuOverlay && menuOverlay.classList.contains('is-active')) {
        setMenuState(false);
      }
      closeCertModal();
    }
  });
});

// CERTIFICATE MODAL LIGHTBOX FUNCTIONS (KEPT FOR CERTIFICATES PAGE)
function openCertModal(certId) {
  const modal = document.getElementById('certModal');
  const modalContainer = document.getElementById('modalContainer');

  const sourceImage = document.getElementById(`${certId}-img`);
  const sourceSvg = document.getElementById(`${certId}-svg`);
  const sourceCertificate = sourceImage || sourceSvg;

  if (modal && modalContainer && sourceCertificate) {
    modalContainer.innerHTML = sourceCertificate.outerHTML;
    modal.classList.add('is-open');
  }
}

function closeCertModal() {
  const modal = document.getElementById('certModal');
  if (modal) {
    modal.classList.remove('is-open');
  }
}