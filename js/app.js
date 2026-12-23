/**
 * Grupo Pacheco (Corporación Domingo Savio)
 * Módulo Principal de Inicialización, Modo Claro/Oscuro y Eventos Globales (app.js)
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Inicializar Modo Claro / Oscuro
  setupThemeToggle();

  // 2. Inicializar Almacén Local de Datos (LocalStorage: 'GRUPO_PACHECO_DB')
  const db = window.PachecoStore.init();

  // 3. Renderizar Interfaz Inicial
  window.PachecoRender.all(db);

  // 4. Reactividad Pura: cuando el Store cambie (en esta o en la pestaña de admin.html),
  // se re-renderizan los componentes del DOM instantáneamente sin recargar la página.
  window.addEventListener('pacheco:store-changed', (e) => {
    window.PachecoRender.all(e.detail);
  });

  window.addEventListener('storage', (e) => {
    if (e.key === 'GRUPO_PACHECO_DB' && e.newValue) {
      window.PachecoRender.all(window.PachecoStore.get());
    }
  });

  // 6. Configurar Filtros, Búsqueda, Menú Móvil y Perfil/Modal Gestión Humana
  setupCategoryFilters();
  setupSystemHubInteractivity();
  setupMobileNav();
  setupProfileAndGhModal();
});

/**
 * Control del Modo Claro y Modo Oscuro con Persistencia en LocalStorage
 */
function setupThemeToggle() {
  const toggleBtn = document.querySelector('#theme-toggle');
  const THEME_KEY = 'pacheco_theme';

  // Obtener preferencia guardada o preferencia del sistema operativo
  const savedTheme = localStorage.getItem(THEME_KEY);
  const systemPrefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const initialTheme = savedTheme || (systemPrefersDark ? 'dark' : 'light');

  applyTheme(initialTheme);

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      const nextTheme = current === 'dark' ? 'light' : 'dark';
      applyTheme(nextTheme);
      localStorage.setItem(THEME_KEY, nextTheme);
    });
  }

  // Escuchar cambios en la preferencia del sistema operativo
  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      if (!localStorage.getItem(THEME_KEY)) {
        applyTheme(e.matches ? 'dark' : 'light');
      }
    });
  }
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const toggleBtn = document.querySelector('#theme-toggle');
  if (toggleBtn) {
    toggleBtn.setAttribute('title', theme === 'dark' ? 'Cambiar a Modo Claro' : 'Cambiar a Modo Oscuro');
    toggleBtn.setAttribute('aria-label', theme === 'dark' ? 'Cambiar a Modo Claro' : 'Cambiar a Modo Oscuro');
  }

  // Notificar a componentes que puedan requerir redibujado específico
  window.dispatchEvent(new CustomEvent('pacheco:theme-changed', { detail: { theme } }));
}

/**
 * Filtros de Categoría para Unidades de Negocio
 */
function setupCategoryFilters() {
  const filterBtns = document.querySelectorAll('.unit-filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-cat') || 'todos';

      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const db = window.PachecoStore.get();
      window.PachecoRender.unidades(db.unidades, cat);
    });
  });
}

/**
 * Barra de Búsqueda Instantánea y Filtros del Hub de Sistemas (SharePoint / M365 / ERP)
 */
function setupSystemHubInteractivity() {
  const searchInput = document.querySelector('#sys-search-input');
  const clearBtn = document.querySelector('#sys-search-clear');
  const typeFilterBtns = document.querySelectorAll('.sys-filter-pill');

  let currentType = 'todos';
  let currentSearch = '';

  const triggerFilter = () => {
    const db = window.PachecoStore.get();
    window.PachecoRender.sistemas(db.sistemas, currentType, currentSearch);

    // También filtrar las Apps M365 con el mismo buscador unificado
    const q = currentSearch.trim().toLowerCase();
    document.querySelectorAll('#m365-apps-strip .m365-app-item').forEach(app => {
      const name = (app.textContent || '').toLowerCase();
      const title = (app.getAttribute('title') || '').toLowerCase();
      const match = !q || name.includes(q) || title.includes(q);
      app.style.display = match ? '' : 'none';
    });
  };

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      currentSearch = e.target.value;
      if (clearBtn) {
        clearBtn.style.display = currentSearch.trim() ? 'flex' : 'none';
      }
      triggerFilter();
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      if (searchInput) {
        searchInput.value = '';
        searchInput.focus();
      }
      currentSearch = '';
      clearBtn.style.display = 'none';
      triggerFilter();
    });
  }

  typeFilterBtns.forEach(pill => {
    pill.addEventListener('click', () => {
      typeFilterBtns.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');

      currentType = pill.getAttribute('data-type') || 'todos';
      triggerFilter();
    });
  });
}

/**
 * Control del Menú Móvil y Sombra con Scroll
 */
function setupMobileNav() {
  const toggleBtn = document.querySelector('#mobile-menu-toggle');
  const navMenu = document.querySelector('#main-nav-menu');
  const navbar = document.querySelector('.site-header');

  if (toggleBtn && navMenu) {
    toggleBtn.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('open');
      toggleBtn.setAttribute('aria-expanded', isOpen);
      toggleBtn.innerHTML = isOpen
        ? '<i class="ri-close-line"></i>'
        : '<i class="ri-menu-3-line"></i>';
    });

    // Cerrar al pulsar un link y marcar activo
    navMenu.querySelectorAll('.nav-anchor').forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        toggleBtn.innerHTML = '<i class="ri-menu-3-line"></i>';
      });
    });
  }

  // Resaltar enlace activo en el navbar al hacer clic o desplazarse
  const navLinks = Array.from(document.querySelectorAll('.nav-anchor'));
  const setActiveNav = (hash) => {
    navLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === hash);
    });
  };

  let scrollLockUntil = 0;
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        setActiveNav(href);
        scrollLockUntil = Date.now() + 700;
      }
    });
  });

  const sections = navLinks
    .map(link => {
      const href = link.getAttribute('href');
      return href && href.startsWith('#') ? document.querySelector(href) : null;
    })
    .filter(Boolean);

  const updateActiveOnScroll = () => {
    if (Date.now() < scrollLockUntil || !sections.length) return;
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24) {
      setActiveNav('#' + sections[sections.length - 1].id);
      return;
    }
    const offset = window.scrollY + 130;
    let currentId = sections[0].id;
    for (const sec of sections) {
      if (sec.offsetTop <= offset) {
        currentId = sec.id;
      }
    }
    setActiveNav('#' + currentId);
  };

  if (sections.length) {
    if (window.location.hash && navLinks.some(l => l.getAttribute('href') === window.location.hash)) {
      setActiveNav(window.location.hash);
    } else {
      updateActiveOnScroll();
    }
  }

  window.addEventListener('scroll', () => {
    if (window.scrollY > 30) {
      navbar?.classList.add('scrolled');
    } else {
      navbar?.classList.remove('scrolled');
    }
    updateActiveOnScroll();
  }, { passive: true });
}

/**
 * Control del cuadrito desplegable de Perfil y Modal de Gestión Humana
 */
function setupProfileAndGhModal() {
  const wrap = document.querySelector('#profile-menu-wrap');
  const triggerBtn = document.querySelector('#profile-menu-btn');
  const popover = document.querySelector('#profile-popover');
  const openModalBtn = document.querySelector('#open-gh-modal-btn');
  const modalBackdrop = document.querySelector('#gh-modal-backdrop');
  const closeModalBtn = document.querySelector('#gh-modal-close');
  const comModalBackdrop = document.querySelector('#comunicado-modal-backdrop');
  const comModalClose = document.querySelector('#com-modal-close');
  const sideModalBackdrop = document.querySelector('#side-detail-modal-backdrop');
  const sideModalClose = document.querySelector('#side-modal-close');
  const bellBtn = document.querySelector('#bell-trigger-btn');
  const bellBadge = document.querySelector('#bell-count-badge');
  const drawer = document.querySelector('#com-drawer');
  const drawerBackdrop = document.querySelector('#com-drawer-backdrop');
  const drawerClose = document.querySelector('#com-drawer-close');
  const drawerUnitsLink = document.querySelector('#com-drawer-units-link');

  const closePopover = () => {
    popover?.classList.remove('open');
    triggerBtn?.setAttribute('aria-expanded', 'false');
  };

  const openDrawer = () => {
    closePopover();
    drawer?.classList.add('open');
    drawer?.setAttribute('aria-hidden', 'false');
    drawerBackdrop?.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  const closeDrawer = () => {
    drawer?.classList.remove('open');
    drawer?.setAttribute('aria-hidden', 'true');
    drawerBackdrop?.classList.remove('open');
    if (!modalBackdrop?.classList.contains('open') && !comModalBackdrop?.classList.contains('open') && !sideModalBackdrop?.classList.contains('open')) {
      document.body.style.overflow = '';
    }
  };

  window.openComunicadosDrawer = openDrawer;

  const openModal = () => {
    closePopover();
    if (!modalBackdrop) return;
    modalBackdrop.classList.add('open');
    modalBackdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    if (modalBackdrop) {
      modalBackdrop.classList.remove('open');
      modalBackdrop.setAttribute('aria-hidden', 'true');
    }
    if (comModalBackdrop) {
      comModalBackdrop.classList.remove('open');
      comModalBackdrop.setAttribute('aria-hidden', 'true');
    }
    if (sideModalBackdrop) {
      sideModalBackdrop.classList.remove('open');
      sideModalBackdrop.setAttribute('aria-hidden', 'true');
    }
    document.body.style.overflow = '';
  };

  triggerBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = popover?.classList.toggle('open');
    triggerBtn.setAttribute('aria-expanded', String(Boolean(isOpen)));
  });

  popover?.addEventListener('click', (e) => e.stopPropagation());

  openModalBtn?.addEventListener('click', openModal);
  closeModalBtn?.addEventListener('click', closeModal);
  comModalClose?.addEventListener('click', closeModal);
  sideModalClose?.addEventListener('click', closeModal);
  bellBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    openDrawer();
  });
  drawerClose?.addEventListener('click', closeDrawer);
  drawerBackdrop?.addEventListener('click', closeDrawer);
  drawerUnitsLink?.addEventListener('click', closeDrawer);

  modalBackdrop?.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeModal();
  });

  comModalBackdrop?.addEventListener('click', (e) => {
    if (e.target === comModalBackdrop) closeModal();
  });

  sideModalBackdrop?.addEventListener('click', (e) => {
    if (e.target === sideModalBackdrop) closeModal();
  });

  document.addEventListener('click', (e) => {
    if (wrap && !wrap.contains(e.target)) {
      closePopover();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closePopover();
      closeModal();
      closeDrawer();
    }
  });
}
