/**
 * Grupo Pacheco (Corporación Domingo Savio)
 * Módulo de Renderizado en el DOM (render.js)
 * Transforma los datos en componentes UI modernos, accesibles y reactivos
 */

const Render = {
  // Estado local para los filtros interactivos
  currentUnitFilter: 'todos',
  currentSystemFilter: 'todos',
  currentSystemSearch: '',
  currentHistoryIdx: 0,
  currentGhTab: 'manual',
  activeMatrixSrv: null,
  activeMatrixBiz: null,

  /**
   * Renderiza todos los bloques de la página
   */
  all(db) {
    if (!db) return;
    this.empresa(db.empresa);
    this.liderazgo(db.liderazgo);
    this.historia(db.historia);
    this.valores(db.empresa.valores);
    this.campoJuego(db.empresa.campo_juego);
    this.gestionHumana(db.gestion_humana);
    this.organigrama(db.organigrama);
    this.unidades(db.unidades, this.currentUnitFilter);
    this.sistemas(db.sistemas, this.currentSystemFilter, this.currentSystemSearch);
  },

  /**
   * Datos institucionales
   */
  empresa(empresa) {
    if (!empresa) return;

    const propEl = document.querySelector('#display-proposito');
    if (propEl && empresa.proposito) propEl.textContent = empresa.proposito;

    // Actualizar Misión y Visión
    const misionEl = document.querySelector('#display-mision');
    if (misionEl && empresa.mision) misionEl.textContent = empresa.mision;

    const visionEl = document.querySelector('#display-vision');
    if (visionEl && empresa.vision) visionEl.textContent = empresa.vision;
  },

  /**
   * Liderazgo (Ing. Víctor Pacheco Llerena & Ing. Norma Pacheco Suárez)
   */
  liderazgo(lideres = []) {
    const container = document.querySelector('#liderazgo-grid');
    if (!container) return;

    container.innerHTML = lideres.map(lid => `
      <article class="leader-card" data-id="${lid.id}">
        <div class="leader-visual">
          <img src="${lid.foto}" alt="${lid.nombre}" class="leader-photo" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500'"/>
        </div>
        <div class="leader-content">
          <span class="leader-role-tag">${lid.cargo}</span>
          <h3 class="leader-name">${lid.nombre}</h3>
          <p class="leader-bio">${lid.resena}</p>
        </div>
      </article>
    `).join('');
  },

  /**
   * Valores Institucionales
   */
  valores(valores = []) {
    const container = document.querySelector('#valores-container');
    if (!container) return;

    container.innerHTML = valores.map((v, idx) => `
      <div class="value-card">
        <div class="value-number">0${idx + 1}</div>
        <h4 class="value-title">${v.titulo}</h4>
        <p class="value-desc">${v.desc}</p>
      </div>
    `).join('');
  },

  /**
   * Nuestro Campo de Juego (5 comportamientos clave)
   */
  campoJuego(items = []) {
    const container = document.querySelector('#campo-juego-container');
    if (!container) return;

    const icons = [
      'ri-hand-heart-line',
      'ri-plant-line',
      'ri-lightbulb-flash-line',
      'ri-compass-discover-line',
      'ri-rocket-2-line'
    ];

    container.innerHTML = items.map((item, idx) => `
      <div class="campo-card">
        <div class="campo-card-top">
          <span class="campo-icon"><i class="${icons[idx % icons.length]}"></i></span>
          <h4 class="campo-title">${item.titulo}</h4>
        </div>
        <div class="campo-lema">${item.lema}</div>
        <div class="campo-divider"></div>
        <p class="campo-desc">${item.desc}</p>
      </div>
    `).join('');
  },

  /**
   * Línea de Tiempo Interactiva: Nuestra Historia (5 etapas)
   */
  historia(etapas = []) {
    const container = document.querySelector('#historia-container');
    if (!container || etapas.length === 0) return;

    if (this.currentHistoryIdx >= etapas.length) this.currentHistoryIdx = 0;
    if (this.currentHistoryIdx < 0) this.currentHistoryIdx = etapas.length - 1;
    const active = etapas[this.currentHistoryIdx];

    container.innerHTML = `
      <div class="timeline-track" role="tablist">
        ${etapas.map((et, idx) => `
          <button type="button" class="timeline-node-btn ${idx === this.currentHistoryIdx ? 'active' : ''}" data-hidx="${idx}">
            <span class="timeline-node-dot">${idx + 1}</span>
            <span class="timeline-node-period">${et.periodo}</span>
            <span class="timeline-node-label">${et.titulo}</span>
          </button>
        `).join('')}
      </div>

      <div class="timeline-stage-card">
        <div class="timeline-stage-head">
          <h4>${active.titulo}</h4>
        </div>

        <div class="timeline-plain-text">
          ${active.hitos.map(h => `<p>${h.texto}</p>`).join('')}
        </div>
      </div>
    `;

    container.querySelectorAll('.timeline-node-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.currentHistoryIdx = Number(btn.getAttribute('data-hidx')) || 0;
        this.historia(etapas);
      });
    });
  },

  /**
   * Sección Gestión Humana: Manual de Funciones & Objetivos de Desempeño
   */
  gestionHumana(gh) {
    const container = document.querySelector('#gestion-humana-container');
    if (!container || !gh) return;

    const session = window.PachecoAuth ? window.PachecoAuth.getSession() : null;
    const userEmail = session?.email || 'usuario@pacheco-group.com';
    const colab = gh.colaborador || {};
    const manual = gh.manual_funciones || {};
    const objetivos = gh.objetivos || [];

    const totalPeso = objetivos.reduce((acc, o) => acc + (o.peso || 0), 0) || 100;
    const avanceGlobal = Math.round(
      objetivos.reduce((acc, o) => acc + ((o.avance || 0) * (o.peso || 0)), 0) / totalPeso
    );

    const manualHtml = `
      <div class="gh-manual-grid">
        <div class="gh-profile-card">
          <div class="gh-profile-badge"><i class="ri-user-settings-line"></i> Ficha del Colaborador</div>
          <h4 class="gh-role-title">${colab.cargo || ''}</h4>
          <ul class="gh-meta-list">
            <li><span>Colaborador</span><strong>${userEmail}</strong></li>
            <li><span>Área</span><strong>${colab.area || ''}</strong></li>
            <li><span>Empresa</span><strong>${colab.empresa || ''}</strong></li>
            <li><span>Reporta a</span><strong>${colab.reporta_a || ''}</strong></li>
            <li><span>Periodo</span><strong>${colab.gestion || ''}</strong></li>
          </ul>
        </div>

        <div class="gh-functions-card">
          <div class="gh-block-section">
            <h4><i class="ri-focus-2-line"></i> Propósito del Puesto</h4>
            <p>${manual.proposito_puesto || ''}</p>
          </div>

          <div class="gh-block-section">
            <h4><i class="ri-list-check-2"></i> Funciones y Responsabilidades</h4>
            <ul class="gh-functions-list">
              ${(manual.funciones || []).map(f => `<li><i class="ri-checkbox-circle-line"></i><span>${f}</span></li>`).join('')}
            </ul>
          </div>

          <div class="gh-block-section">
            <h4><i class="ri-sparkling-line"></i> Competencias del Campo de Juego</h4>
            <div class="gh-competencies">
              ${(manual.competencias || []).map(c => `<span class="gh-comp-chip">${c}</span>`).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    const objetivosHtml = `
      <div class="gh-objectives-wrap">
        <div class="gh-global-progress-card">
          <div>
            <span class="gh-global-label">Seguimiento al Desempeño · ${colab.gestion || 'Gestión Actual'}</span>
            <h4>Avance Global Ponderado</h4>
          </div>
          <div class="gh-global-score">
            <strong>${avanceGlobal}%</strong>
            <div class="gh-progress-track">
              <div class="gh-progress-fill" style="width: ${avanceGlobal}%;"></div>
            </div>
          </div>
        </div>

        <div class="gh-objectives-grid">
          ${objetivos.map(obj => {
            const done = obj.avance >= 100 || obj.estado === 'Cumplido';
            return `
              <article class="gh-objective-card">
                <div class="gh-obj-top">
                  <span class="gh-obj-weight">Peso: ${obj.peso}%</span>
                  <span class="gh-obj-status ${done ? 'done' : 'progress'}">${obj.estado}</span>
                </div>
                <h4 class="gh-obj-title">${obj.titulo}</h4>
                <p class="gh-obj-kpi"><strong>Meta:</strong> ${obj.indicador}</p>
                <div class="gh-obj-bar-row">
                  <div class="gh-progress-track">
                    <div class="gh-progress-fill ${done ? 'done' : ''}" style="width: ${obj.avance}%;"></div>
                  </div>
                  <span class="gh-obj-pct">${obj.avance}%</span>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      </div>
    `;

    container.innerHTML = `
      <div class="gh-tabs-bar">
        <button type="button" class="gh-tab-btn ${this.currentGhTab === 'manual' ? 'active' : ''}" data-gh="manual">
          <i class="ri-file-user-line"></i> <span>Mi Manual de Funciones</span>
        </button>
        <button type="button" class="gh-tab-btn ${this.currentGhTab === 'objetivos' ? 'active' : ''}" data-gh="objetivos">
          <i class="ri-bar-chart-grouped-line"></i> <span>Mis Objetivos de Desempeño</span>
        </button>
      </div>
      ${this.currentGhTab === 'manual' ? manualHtml : objetivosHtml}
    `;

    container.querySelectorAll('.gh-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.currentGhTab = btn.getAttribute('data-gh') || 'manual';
        this.gestionHumana(gh);
      });
    });
  },

  /**
   * Organigrama Corporativo Matricial (Macroestructura)
   */
  organigrama(org) {
    const container = document.querySelector('#organigrama-container');
    if (!container || !org) return;

    const services = org.servicios_corporativos || [];
    const businesses = org.negocios || [];
    const hasFilter = Boolean(this.activeMatrixSrv || this.activeMatrixBiz);

    container.innerHTML = `
      <div class="org-wrapper">
        <!-- Gobernanza & CEO -->
        <div class="org-top-tier">
          <div class="org-gov-chain">
            ${(org.gobernanza || []).map((g, idx) => `
              ${idx > 0 ? '<i class="ri-arrow-right-s-line org-gov-arrow"></i>' : ''}
              <span class="org-gov-pill">${g}</span>
            `).join('')}
          </div>

          <div class="org-vertical-connector"></div>

          <div class="org-ceo-row">
            <div class="org-ceo-card">
              <img src="${org.ceo?.foto || 'assets/images/Norma Pacheco.jpg'}" alt="${org.ceo?.nombre || 'CEO'}" class="org-ceo-photo" />
              <div>
                <h4 class="org-ceo-name">${org.ceo?.nombre || ''}</h4>
                <span class="org-ceo-role">${org.ceo?.cargo || ''}</span>
              </div>
            </div>

            <div class="org-advisory-stack">
              ${(org.asesorias || []).map(a => `<span class="org-advisory-pill">${a}</span>`).join('')}
            </div>
          </div>
        </div>

        <!-- Barra de interacción de la Matriz -->
        <div class="org-matrix-toolbar">
          <span class="org-matrix-hint">
            <i class="ri-cursor-line"></i> Haz clic en un Servicio Corporativo o Unidad de Negocio para resaltar su interacción transversal
          </span>
          ${hasFilter ? `<button type="button" class="org-reset-btn" id="org-reset-focus">Ver toda la matriz</button>` : ''}
        </div>

        <!-- Matriz Desktop -->
        <div class="org-matrix-desktop">
          <div class="org-matrix-grid" style="grid-template-columns: 200px repeat(${services.length}, minmax(135px, 1fr));">
            <div class="org-matrix-corner">
              <span>Negocios ↓</span>
              <span>Servicios →</span>
            </div>
            ${services.map(s => `
              <button type="button" class="org-srv-node ${this.activeMatrixSrv === s.id ? 'active' : ''}" data-srv="${s.id}">
                <strong>${s.responsable}</strong>
                <span>${s.area}</span>
              </button>
            `).join('')}

            ${businesses.map(b => `
              <button type="button" class="org-biz-node ${this.activeMatrixBiz === b.id ? 'active' : ''}" data-biz="${b.id}" style="--biz-color: ${b.color || 'var(--color-primary)'};">
                <span class="org-biz-tag">Negocio</span>
                <strong>${b.nombre}</strong>
                <span class="org-biz-lead">${b.responsable}</span>
              </button>
              ${services.map(s => {
                const lit = !hasFilter || this.activeMatrixSrv === s.id || this.activeMatrixBiz === b.id;
                return `
                  <div class="org-matrix-cell" title="${s.area} ↔ Negocio ${b.nombre}">
                    <span class="org-dot ${lit ? 'lit' : 'dim'}"></span>
                  </div>
                `;
              }).join('')}
            `).join('')}
          </div>
        </div>

        <!-- Vista Apilada Móvil / Tablet -->
        <div class="org-mobile-stack">
          <div class="org-mobile-group">
            <h4 class="org-mobile-heading"><i class="ri-customer-service-line"></i> Servicios Corporativos (Centro de Costos)</h4>
            <div class="org-mobile-cards">
              ${services.map(s => `
                <div class="org-mobile-card">
                  <strong>${s.responsable}</strong>
                  <span>${s.area}</span>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="org-mobile-group">
            <h4 class="org-mobile-heading"><i class="ri-building-2-line"></i> Negocios (Centro de Beneficios)</h4>
            <div class="org-mobile-cards">
              ${businesses.map(b => `
                <div class="org-mobile-card biz" style="border-left-color: ${b.color || 'var(--color-primary)'};">
                  <strong>Negocio ${b.nombre}</strong>
                  <span>${b.responsable}</span>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('.org-srv-node').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-srv');
        this.activeMatrixSrv = this.activeMatrixSrv === id ? null : id;
        this.organigrama(org);
      });
    });

    container.querySelectorAll('.org-biz-node').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-biz');
        this.activeMatrixBiz = this.activeMatrixBiz === id ? null : id;
        this.organigrama(org);
      });
    });

    container.querySelector('#org-reset-focus')?.addEventListener('click', () => {
      this.activeMatrixSrv = null;
      this.activeMatrixBiz = null;
      this.organigrama(org);
    });
  },

  /**
   * Determina el número de columnas independientes para las unidades
   */
  getUnitsColCount() {
    const w = window.innerWidth;
    if (w < 640) return 1;
    if (w < 1000) return 2;
    if (w < 1300) return 3;
    return 4;
  },

  /**
   * Ecosistema de Unidades de Negocio (Filtrables)
   * Formato idéntico al Portal de Sistemas (fila compacta con desplegable limpio y borde verde)
   */
  unidades(unidades = [], filter = 'todos') {
    this.currentUnitFilter = filter;
    const container = document.querySelector('#unidades-grid');
    if (!container) return;

    const filtered = filter === 'todos'
      ? unidades
      : unidades.filter(u => u.categoria.toLowerCase() === filter.toLowerCase());

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="empty-state" style="width: 100%; text-align: center; padding: 40px; color: var(--text-muted);">
          <i class="ri-folder-info-line" style="font-size: 2rem;"></i>
          <p>No se encontraron unidades en esta categoría.</p>
        </div>
      `;
      return;
    }

    const colCount = this.getUnitsColCount();
    const columns = Array.from({ length: colCount }, () => []);

    filtered.forEach((u, idx) => {
      columns[idx % colCount].push(u);
    });

    const renderUnitCardHtml = (u) => `
      <div class="unit-card ${u.estado === 'Inactivo' ? 'unit-inactive' : ''}" data-id="${u.id}" data-url="${u.url || ''}">
        <div class="unit-card-main-row">
          <div class="unit-brand-logo-wrap">
            <img src="${u.logo_img || 'assets/images/Logo.jpeg'}" alt="${u.nombre}" class="unit-brand-logo-img" />
          </div>

          <h4 class="unit-title">
            <a href="${u.url || '#'}" target="_blank" rel="noopener noreferrer" class="unit-title-link">
              ${u.nombre}
            </a>
          </h4>

          <button type="button" class="unit-desc-toggle" title="Ver información" aria-label="Ver información de ${u.nombre}">
            <i class="ri-arrow-down-s-line"></i>
          </button>
        </div>

        <div class="unit-desc-wrapper">
          <p class="unit-desc">${u.descripcion}</p>
        </div>
      </div>
    `;

    container.innerHTML = columns.map(colItems => `
      <div class="unit-col">
        ${colItems.map(u => renderUnitCardHtml(u)).join('')}
      </div>
    `).join('');

    // Eventos de interacción: acordeón exclusivo y navegación al enlace oficial
    container.querySelectorAll('.unit-card').forEach(card => {
      const toggleBtn = card.querySelector('.unit-desc-toggle');
      if (toggleBtn) {
        toggleBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const isCurrentlyOpen = card.classList.contains('desc-open');

          container.querySelectorAll('.unit-card.desc-open').forEach(otherCard => {
            otherCard.classList.remove('desc-open');
          });

          if (!isCurrentlyOpen) {
            card.classList.add('desc-open');
          }
        });
      }

      const descWrapper = card.querySelector('.unit-desc-wrapper');
      if (descWrapper) {
        descWrapper.addEventListener('click', (e) => {
          e.stopPropagation();
        });
      }

      card.addEventListener('click', (e) => {
        if (e.target.closest('.unit-desc-toggle') || e.target.closest('.unit-desc-wrapper')) {
          return;
        }
        // Si hace clic en el enlace del título, el navegador ya navega naturalmente.
        // Si hace clic en el resto de la tarjeta, abre el enlace oficial en pestaña nueva.
        if (!e.target.closest('.unit-title-link')) {
          const url = card.getAttribute('data-url');
          if (url && url !== '#') {
            window.open(url, '_blank', 'noopener,noreferrer');
          }
        }
      });
    });

    // Cerrar al hacer clic fuera
    if (!this._unitsOutsideClickBound) {
      document.addEventListener('click', (e) => {
        if (!e.target.closest('.unit-card')) {
          document.querySelectorAll('.unit-card.desc-open').forEach(c => c.classList.remove('desc-open'));
        }
      });
      this._unitsOutsideClickBound = true;
    }

    // Escucha de resize para recalcular columnas
    if (!this._unitsResizeBound) {
      let lastCols = colCount;
      window.addEventListener('resize', () => {
        clearTimeout(this._unitsResizeTimer);
        this._unitsResizeTimer = setTimeout(() => {
          const newCols = this.getUnitsColCount();
          if (newCols !== lastCols) {
            lastCols = newCols;
            const db = window.PachecoStore ? window.PachecoStore.get() : null;
            if (db && db.unidades) {
              this.unidades(db.unidades, this.currentUnitFilter);
            }
          }
        }, 150);
      });
      this._unitsResizeBound = true;
    }
  },

  getSystemsColCount() {
    const w = window.innerWidth;
    if (w < 640) return 1;
    if (w < 1000) return 2;
    if (w < 1300) return 3;
    return 4;
  },

  /**
   * Hub de Sistemas e Intranet (Inspirado en SharePoint UPDS)
   * Renderizado en columnas independientes (Masonry tracks):
   * Al abrir un desplegable, solo baja la tarjeta que está debajo en SU MISMA COLUMNA.
   * Las demás columnas se mantienen fijas en su posición.
   */
  sistemas(sistemas = [], filterType = 'todos', searchQuery = '') {
    this.currentSystemFilter = filterType;
    this.currentSystemSearch = searchQuery;
    const container = document.querySelector('#sistemas-grid');
    if (!container) return;

    let list = [...sistemas];

    // Filtro por tipo de sistema
    if (filterType !== 'todos') {
      list = list.filter(s => (s.tipo || '').toLowerCase() === filterType.toLowerCase());
    }

    // Filtro por búsqueda instantánea
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(s =>
        s.nombre.toLowerCase().includes(q) ||
        (s.categoria && s.categoria.toLowerCase().includes(q)) ||
        (s.descripcion && s.descripcion.toLowerCase().includes(q))
      );
    }

    if (list.length === 0) {
      container.innerHTML = `
        <div class="empty-systems-state" style="width: 100%; text-align: center; padding: 40px; color: var(--text-muted);">
          <i class="ri-search-eye-line" style="font-size: 2rem;"></i>
          <h4>No se encontraron sistemas</h4>
          <p>Pruebe con otro término de búsqueda (ej. SAADS, SAP, Galileo, Teams).</p>
        </div>
      `;
      return;
    }

    // Distribuir los elementos en columnas independientes para que el desplegable
    // solo empuje hacia abajo a las tarjetas de su propia columna vertical
    const colCount = this.getSystemsColCount();
    const columns = Array.from({ length: colCount }, () => []);

    list.forEach((sys, idx) => {
      columns[idx % colCount].push(sys);
    });

    const renderCardHtml = (sys) => `
      <div class="system-card" data-id="${sys.id}" data-url="${sys.url}">
        <div class="system-card-main-row">
          <div class="system-icon-box ${sys.logo_img ? 'has-logo' : ''}" style="${sys.logo_img ? '' : `background: ${sys.color || 'var(--color-primary)'};`}">
            ${sys.logo_img ? `<img src="${sys.logo_img}" alt="${sys.nombre}" class="system-logo-img" />` : `<i class="${sys.icono || 'ri-link-m'}"></i>`}
          </div>

          <h4 class="system-title">
            <a href="${sys.url}" target="_blank" rel="noopener noreferrer" class="system-title-link">
              ${sys.nombre}
            </a>
          </h4>

          <button type="button" class="system-desc-toggle" title="Ver descripción" aria-label="Ver descripción de ${sys.nombre}">
            <i class="ri-arrow-down-s-line"></i>
          </button>
        </div>

        <div class="system-desc-wrapper">
          <p class="system-desc">${sys.descripcion}</p>
        </div>
      </div>
    `;

    container.innerHTML = columns.map(colItems => `
      <div class="system-col">
        ${colItems.map(sys => renderCardHtml(sys)).join('')}
      </div>
    `).join('');

    // Eventos de interacción: desplegable al lado del título (acordeón exclusivo) y apertura del sistema
    container.querySelectorAll('.system-card').forEach(card => {
      const toggleBtn = card.querySelector('.system-desc-toggle');
      if (toggleBtn) {
        toggleBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const isCurrentlyOpen = card.classList.contains('desc-open');

          // Cierra cualquier otro desplegable abierto para que solo uno esté visible
          container.querySelectorAll('.system-card.desc-open').forEach(otherCard => {
            otherCard.classList.remove('desc-open');
          });

          // Si el actual estaba cerrado, se abre (empujando hacia abajo las tarjetas de su columna)
          if (!isCurrentlyOpen) {
            card.classList.add('desc-open');
          }
        });
      }

      const descWrapper = card.querySelector('.system-desc-wrapper');
      if (descWrapper) {
        descWrapper.addEventListener('click', (e) => {
          e.stopPropagation();
        });
      }

      card.addEventListener('click', (e) => {
        if (e.target.closest('.system-desc-toggle') || e.target.closest('.system-desc-wrapper')) {
          return;
        }
        const url = card.getAttribute('data-url');
        if (url) {
          window.open(url, '_blank', 'noopener,noreferrer');
        }
      });
    });

    // Cerrar automáticamente si el usuario hace clic fuera de las tarjetas
    if (!this._systemsOutsideClickBound) {
      document.addEventListener('click', (e) => {
        if (!e.target.closest('.system-card')) {
          document.querySelectorAll('.system-card.desc-open').forEach(c => c.classList.remove('desc-open'));
        }
      });
      this._systemsOutsideClickBound = true;
    }

    // Escucha de redimensionamiento de pantalla para recalcular columnas si cambia el breakpoint
    if (!this._systemsResizeBound) {
      let lastCols = colCount;
      window.addEventListener('resize', () => {
        clearTimeout(this._systemsResizeTimer);
        this._systemsResizeTimer = setTimeout(() => {
          const newCols = this.getSystemsColCount();
          if (newCols !== lastCols) {
            lastCols = newCols;
            const db = window.PachecoStore ? window.PachecoStore.get() : null;
            if (db && db.sistemas) {
              this.sistemas(db.sistemas, this.currentSystemFilter, this.currentSystemSearch);
            }
          }
        }, 150);
      });
      this._systemsResizeBound = true;
    }
  }
};

window.PachecoRender = Render;
