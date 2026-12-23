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

  /**
   * Renderiza todos los bloques de la página
   */
  all(db) {
    if (!db) return;
    this.empresa(db.empresa);
    this.gestionDocumental(db.gestion_documental);
    this.novedades(db.novedades, db.cumpleanos);
    this.valoresStrip(db.empresa?.valores);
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
   * Enlace único a Gestión Documental (SharePoint)
   */
  gestionDocumental(gd) {
    if (!gd) return;
    const link = document.querySelector('#gestion-documental-link');
    const title = document.querySelector('#gestion-documental-title');
    const sub = document.querySelector('#gestion-documental-sub');
    if (link && gd.url) link.setAttribute('href', gd.url);
    if (title && gd.titulo) title.textContent = gd.titulo;
    if (sub && gd.subtitulo) sub.textContent = gd.subtitulo;
  },

  /**
   * Nuestros Valores Corporativos (tarjetas abiertas igual que Nuestro Campo de Juego)
   */
  valoresStrip(valores = []) {
    const container = document.querySelector('#valores-strip-container');
    if (!container || !valores.length) return;
    const ICONS = [
      'ri-empathize-line',
      'ri-hand-heart-line',
      'ri-sparkling-2-line',
      'ri-shield-check-line',
      'ri-heart-3-line'
    ];
    container.innerHTML = valores.map((v, idx) => `
      <div class="campo-card">
        <div class="campo-card-top">
          <span class="campo-icon"><i class="${ICONS[idx % ICONS.length]}"></i></span>
          <h4 class="campo-title">${v.titulo}</h4>
        </div>
        <div class="campo-divider"></div>
        <p class="campo-desc">${v.desc || ''}</p>
      </div>
    `).join('');
  },

  /**
   * Opción 3 Híbrida:
   * - Campana + Panel deslizable para Comunicados (en todas las páginas)
   * - Cintilla fina para el Comunicado Destacado (en index.html)
   * - Barra lateral derecha para Agenda Institucional y Cumpleaños sin año (en index.html)
   */
  novedades(nov, cumples = []) {
    if (!nov) return;

    const comunicados = nov.comunicados || [];
    const destacado = comunicados.find(c => c.destacado) || comunicados[0];
    const mostrarAgenda = nov.mostrar_agenda !== false && (nov.agenda || []).length > 0;

    // 1. Contador de la Campana (siempre visible cuando hay comunicados)
    const bellBadge = document.querySelector('#bell-count-badge');
    if (bellBadge) {
      if (comunicados.length > 0) {
        bellBadge.textContent = String(comunicados.length);
        bellBadge.style.display = 'inline-flex';
      } else {
        bellBadge.style.display = 'none';
      }
    }

    // 2. Lista de Comunicados dentro del Panel Deslizable (Campana)
    const drawerList = document.querySelector('#com-drawer-list');
    if (drawerList) {
      drawerList.innerHTML = comunicados.length ? comunicados.map(c => {
        const isFeat = destacado && c.id === destacado.id;
        return `
          <article class="com-drawer-card ${isFeat ? 'featured' : ''}" data-com-id="${c.id}">
            <div class="com-drawer-card-top">
              <span class="com-drawer-tag ${isFeat ? 'featured' : ''}">
                ${isFeat ? `DESTACADO · ${(c.ambito || 'Grupo').toUpperCase()}` : (c.ambito || 'Grupo')}
              </span>
              <span class="com-drawer-date">${c.fecha || ''}</span>
            </div>
            <h4>${c.titulo}</h4>
            <p>${c.resumen || ''}</p>
            <div class="com-drawer-meta">
              <span>${c.area || 'Comunicación corporativa'}</span>
              <span class="com-drawer-more">Leer detalle <i class="ri-arrow-right-s-line"></i></span>
            </div>
          </article>
        `;
      }).join('') : '<p class="cumples-empty">No hay comunicados publicados actualmente.</p>';

      drawerList.querySelectorAll('[data-com-id]').forEach(card => {
        card.addEventListener('click', () => {
          const id = card.getAttribute('data-com-id');
          const item = comunicados.find(c => c.id === id);
          if (item) this.openComunicadoModal(item);
        });
      });
    }

    // 3. Barra Lateral Derecha: Agenda Institucional + Cumpleaños (sin año)
    const sideContainer = document.querySelector('#sidebar-agenda-cumples');
    if (!sideContainer) return;

    const MONTHS = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const activeBirthdays = (cumples || [])
      .filter(c => c.activo !== false && c.dia && c.mes)
      .map(c => {
        let bDate = new Date(now.getFullYear(), c.mes - 1, c.dia);
        let diff = Math.round((bDate - todayStart) / 86400000);
        if (diff < 0) {
          bDate = new Date(now.getFullYear() + 1, c.mes - 1, c.dia);
          diff = Math.round((bDate - todayStart) / 86400000);
        }
        const initials = (c.nombre || 'GP')
          .split(/\s+/)
          .filter(Boolean)
          .slice(0, 2)
          .map(w => w[0].toUpperCase())
          .join('');
        const dayStr = String(c.dia).padStart(2, '0') + ' ' + (MONTHS[c.mes - 1] || '');
        return { ...c, diff, initials, dayStr };
      })
      .sort((a, b) => a.diff - b.diff);

    const hoyList = activeBirthdays.filter(c => c.diff === 0);
    const semanaList = activeBirthdays.filter(c => c.diff >= 1 && c.diff <= 7);
    const proximosList = (!hoyList.length && !semanaList.length) ? activeBirthdays.slice(0, 4) : [];
    const secondaryList = (semanaList.length ? semanaList : proximosList).slice(0, hoyList.length ? 3 : 4);
    const secondaryLabel = semanaList.length ? 'Esta semana' : (proximosList.length ? 'Próximos' : '');

    const allAgenda = nov.agenda || [];
    const previewAgenda = allAgenda.slice(0, 3);

    sideContainer.innerHTML = `
      ${mostrarAgenda ? `
        <div class="novedades-side-card">
          <div class="novedades-side-header-row">
            <h4>Agenda Institucional</h4>
            <span class="side-header-pill">Próximos</span>
          </div>

          <div class="agenda-list">
            ${previewAgenda.length ? previewAgenda.map(ev => `
              <button type="button" class="agenda-row" data-open-agenda="${ev.id}">
                <div class="agenda-date-box">
                  <strong>${ev.dia}</strong>
                  <span>${ev.mes}</span>
                </div>
                <div class="agenda-item-info">
                  <strong>${ev.titulo}</strong>
                  <span>${[ev.hora, ev.lugar].filter(Boolean).join(' · ')}</span>
                </div>
                <i class="ri-arrow-right-s-line agenda-row-chevron"></i>
              </button>
            `).join('') : '<p class="cumples-empty">No hay eventos programados próximamente.</p>'}
          </div>

          <button type="button" class="side-card-footer-btn" id="open-agenda-modal-btn">
            <span>Ver más</span>
            <i class="ri-arrow-right-up-line"></i>
          </button>
        </div>
      ` : ''}

      <div class="novedades-side-card">
        <div class="novedades-side-header-row">
          <h4>Cumpleaños</h4>
          ${secondaryLabel ? `<span class="side-header-pill">${secondaryLabel}</span>` : ''}
        </div>

        <div class="cumples-groups">
          ${hoyList.map(c => `
            <div class="cumple-today-card">
              <div class="cumple-avatar today-solid">${c.initials}</div>
              <div class="cumple-info">
                <div class="cumple-today-top">
                  <strong>${c.nombre}</strong>
                  <span class="cumple-today-pill">¡Hoy!</span>
                </div>
                <span>${c.cargo} · ${c.empresa}</span>
              </div>
            </div>
          `).join('')}

          ${secondaryList.length ? `
            <div class="cumples-group">
              ${secondaryList.map(c => `
                <div class="cumple-row">
                  <div class="cumple-avatar">${c.initials}</div>
                  <div class="cumple-info">
                    <strong>${c.nombre}</strong>
                    <span>${c.cargo} · ${c.empresa}</span>
                  </div>
                  <span class="cumple-date-pill">${c.dayStr}</span>
                </div>
              `).join('')}
            </div>
          ` : ''}

          ${!hoyList.length && !secondaryList.length ? `
            <p class="cumples-empty">No hay cumpleaños registrados para esta semana.</p>
          ` : ''}
        </div>

        <button type="button" class="side-card-footer-btn" id="open-cumples-modal-btn">
          <span>Ver más</span>
          <i class="ri-arrow-right-up-line"></i>
        </button>
      </div>
    `;

    // Abrir modal de Agenda al hacer clic en "Ver más" o en cualquier evento
    sideContainer.querySelector('#open-agenda-modal-btn')?.addEventListener('click', () => {
      this.openAgendaModal(allAgenda);
    });
    sideContainer.querySelectorAll('[data-open-agenda]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.openAgendaModal(allAgenda, btn.getAttribute('data-open-agenda'));
      });
    });

    // Abrir modal de Cumpleaños al hacer clic en "Ver más"
    sideContainer.querySelector('#open-cumples-modal-btn')?.addEventListener('click', () => {
      this.openCumpleanosModal(activeBirthdays);
    });
  },

  openAgendaModal(agendaList = [], highlightId = null) {
    const backdrop = document.querySelector('#side-detail-modal-backdrop');
    const badge = document.querySelector('#side-modal-badge');
    const title = document.querySelector('#side-modal-title');
    const body = document.querySelector('#side-modal-body');
    if (!backdrop) return;

    if (badge) badge.textContent = 'Agenda Corporativa';
    if (title) title.textContent = 'Agenda Institucional';
    if (body) {
      if (!agendaList.length) {
        body.innerHTML = `<p class="cumples-empty">No hay eventos registrados en la agenda institucional.</p>`;
      } else {
        body.innerHTML = `
          <div class="agenda-modal-list">
            ${agendaList.map(ev => `
              <article class="agenda-modal-card ${highlightId === ev.id ? 'highlighted' : ''}">
                <div class="agenda-cal-formal">
                  <span class="agenda-cal-month">${ev.mes}</span>
                  <strong class="agenda-cal-day">${ev.dia}</strong>
                </div>
                <div class="agenda-modal-content">
                  <h4>${ev.titulo}</h4>
                  <div class="agenda-modal-meta">
                    ${ev.hora ? `<span><i class="ri-time-line"></i> ${ev.hora}</span>` : ''}
                    ${ev.lugar ? `<span><i class="ri-map-pin-line"></i> ${ev.lugar}</span>` : ''}
                    ${ev.area ? `<span><i class="ri-building-4-line"></i> ${ev.area}</span>` : ''}
                  </div>
                  ${ev.detalle ? `<p class="agenda-modal-desc">${ev.detalle}</p>` : ''}
                </div>
              </article>
            `).join('')}
          </div>
        `;
      }
    }

    backdrop.classList.add('open');
    backdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  },

  openCumpleanosModal(activeBirthdays = []) {
    const backdrop = document.querySelector('#side-detail-modal-backdrop');
    const badge = document.querySelector('#side-modal-badge');
    const title = document.querySelector('#side-modal-title');
    const body = document.querySelector('#side-modal-body');
    if (!backdrop) return;

    if (badge) badge.textContent = 'Gestión Humana';
    if (title) title.textContent = 'Cumpleaños del Grupo';
    if (body) {
      if (!activeBirthdays.length) {
        body.innerHTML = `<p class="cumples-empty">No hay cumpleaños registrados actualmente.</p>`;
      } else {
        const renderList = (items) => {
          if (!items.length) {
            return `<p class="cumples-empty" style="padding: 18px 16px; text-align: center;">No se encontraron coincidencias.</p>`;
          }
          return items.map(c => `
            <div class="cumple-modal-item ${c.diff === 0 ? 'is-today' : ''}">
              <div class="cumple-avatar formal ${c.diff === 0 ? 'today-solid' : ''}">${c.initials}</div>
              <div class="cumple-modal-info">
                <div class="cumple-modal-top">
                  <strong>${c.nombre}</strong>
                  ${c.diff === 0 ? '<span class="cumple-today-pill">Hoy</span>' : ''}
                </div>
                <div class="cumple-modal-sub">
                  <span class="cumple-modal-role">${c.cargo}</span>
                  <span class="cumple-modal-sep">·</span>
                  <span class="cumple-modal-company">${c.empresa}</span>
                </div>
              </div>
              <span class="cumple-date-formal">${c.dayStr}</span>
            </div>
          `).join('');
        };

        body.innerHTML = `
          <div class="cumple-modal-toolbar">
            <div class="cumple-modal-search">
              <i class="ri-search-line"></i>
              <input type="text" id="cumple-modal-search-input" placeholder="Buscar por nombre, cargo o empresa..." autocomplete="off" />
            </div>
            <span class="cumple-modal-note">Día y mes · sin año</span>
          </div>
          <div class="cumple-modal-list" id="cumple-modal-list">
            ${renderList(activeBirthdays)}
          </div>
        `;

        const input = body.querySelector('#cumple-modal-search-input');
        const listEl = body.querySelector('#cumple-modal-list');
        input?.addEventListener('input', () => {
          const q = input.value.trim().toLowerCase();
          const filtered = !q ? activeBirthdays : activeBirthdays.filter(c =>
            (c.nombre || '').toLowerCase().includes(q) ||
            (c.cargo || '').toLowerCase().includes(q) ||
            (c.empresa || '').toLowerCase().includes(q)
          );
          if (listEl) listEl.innerHTML = renderList(filtered);
        });
      }
    }

    backdrop.classList.add('open');
    backdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  },

  openComunicadoModal(item) {
    const backdrop = document.querySelector('#comunicado-modal-backdrop');
    const badge = document.querySelector('#com-modal-badge');
    const title = document.querySelector('#com-modal-title');
    const body = document.querySelector('#com-modal-body');
    if (!backdrop || !item) return;

    if (badge) badge.textContent = `Comunicado · ${item.ambito || 'Grupo'}`;
    if (title) title.textContent = item.titulo || '';
    if (body) {
      body.innerHTML = `
        <div class="com-modal-sheet">
          <div class="com-modal-meta">
            <span><i class="ri-building-4-line"></i> ${item.area || 'Comunicación Corporativa'}</span>
            <span><i class="ri-calendar-event-line"></i> ${item.fecha || ''}</span>
          </div>
          <p class="com-modal-lead">${item.resumen || ''}</p>
          ${item.contenido ? `<p class="com-modal-text">${item.contenido}</p>` : ''}
        </div>
      `;
    }
    backdrop.classList.add('open');
    backdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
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
   * Liderazgo (Víctor Pacheco Llerena & MSc. Norma Pacheco Suárez)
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
   * Sección Gestión Humana: Popover de Perfil + Modal de Manual de Funciones & Objetivos
   */
  gestionHumana(gh) {
    if (!gh) return;

    const session = window.PachecoAuth ? window.PachecoAuth.getSession() : null;
    const userName = gh.colaborador?.nombre || session?.name || 'Usuario Grupo Pacheco';
    const userEmail = session?.email || 'usuario@pacheco-group.com';
    const colab = gh.colaborador || {};
    const manual = gh.manual_funciones || {};
    const objetivos = gh.objetivos || [];

    // Actualizar datos del cuadrito desplegable de Perfil
    const nameEl = document.querySelector('#profile-name-display');
    const emailEl = document.querySelector('#profile-email-display');
    const cargoEl = document.querySelector('#profile-cargo-display');
    const areaEl = document.querySelector('#profile-area-display');
    if (nameEl) nameEl.textContent = userName;
    if (emailEl) emailEl.textContent = userEmail;
    if (cargoEl) cargoEl.textContent = colab.cargo || '-';
    if (areaEl) areaEl.textContent = colab.area || '-';

    const container = document.querySelector('#gestion-humana-container');
    if (!container) return;

    const totalPeso = objetivos.reduce((acc, o) => acc + (o.peso || 0), 0) || 100;
    const avanceGlobal = Math.round(
      objetivos.reduce((acc, o) => acc + ((o.avance || 0) * (o.peso || 0)), 0) / totalPeso
    );

    const manualHtml = `
      <div class="gh-manual-stack">
        <section class="gh-sheet-card accent-primary">
          <span class="gh-sheet-eyebrow">Propósito del Puesto</span>
          <p class="gh-sheet-purpose">${manual.proposito_puesto || ''}</p>
        </section>

        <section class="gh-sheet-card accent-slate">
          <div class="gh-sheet-head">
            <span class="gh-sheet-eyebrow slate">Funciones y Responsabilidades</span>
          </div>
          <ul class="gh-functions-list">
            ${(manual.funciones || []).map(f => `
              <li>
                <span class="gh-fn-bullet" aria-hidden="true"></span>
                <span>${f}</span>
              </li>
            `).join('')}
          </ul>
        </section>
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
              <article class="gh-objective-card ${done ? 'is-done' : ''}">
                <div class="gh-obj-top">
                  <span class="gh-obj-weight">Peso ${obj.peso}%</span>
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
      <div class="gh-tabs-wrap">
        <div class="gh-tabs-bar" role="tablist">
          <button type="button" role="tab" class="gh-tab-btn ${this.currentGhTab === 'manual' ? 'active' : ''}" data-gh="manual" aria-selected="${this.currentGhTab === 'manual'}">
            Mi Manual de Funciones
          </button>
          <button type="button" role="tab" class="gh-tab-btn ${this.currentGhTab === 'objetivos' ? 'active' : ''}" data-gh="objetivos" aria-selected="${this.currentGhTab === 'objetivos'}">
            Mis Objetivos de Desempeño
          </button>
        </div>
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
    const gov = org.gobernanza || [];

    const renderAvatar = (item, fallbackIcon = 'ri-user-line', bg = 'var(--color-primary)') => {
      if (item.foto) {
        return `<img src="${item.foto}" alt="${item.responsable || item.nombre}" class="org-node-avatar" />`;
      }
      return `<span class="org-node-icon" style="background: ${bg};"><i class="${item.icono || fallbackIcon}"></i></span>`;
    };

    container.innerHTML = `
      <div class="org-wrapper">
        <!-- Gobernanza & CEO -->
        <div class="org-top-tier">
          <div class="org-gov-chain">
            ${gov.map((g, idx) => `
              ${idx > 0 ? '<span class="org-gov-line"></span>' : ''}
              <button type="button" class="org-gov-pill org-clickable" data-org-type="top" data-org-node="gov-${idx}">${g}</button>
            `).join('')}
          </div>

          <div class="org-vertical-connector"></div>

          <div class="org-ceo-row">
            <button type="button" class="org-ceo-card org-clickable" data-org-type="top" data-org-node="ceo">
              <img src="${org.ceo?.foto || 'assets/images/Norma Pacheco.jpg'}" alt="${org.ceo?.nombre || 'CEO'}" class="org-ceo-photo" />
              <div style="text-align: left;">
                <h4 class="org-ceo-name">${org.ceo?.nombre || ''}</h4>
                <span class="org-ceo-role">${org.ceo?.cargo || ''}</span>
              </div>
            </button>

            <div class="org-advisory-stack">
              ${(org.asesorias || []).map((a, idx) => `<button type="button" class="org-advisory-pill org-clickable" data-org-type="top" data-org-node="adv-${idx}">${a}</button>`).join('')}
            </div>
          </div>
        </div>

        <!-- Matriz Desktop -->
        <div class="org-matrix-desktop">
          <div class="org-matrix-grid" style="grid-template-columns: 230px repeat(${services.length}, minmax(140px, 1fr));">
            <div class="org-matrix-corner" aria-hidden="true">
              <svg class="org-corner-diag" viewBox="0 0 100 100" preserveAspectRatio="none">
                <line x1="0" y1="0" x2="100" y2="100" />
              </svg>
              <div class="org-corner-axis org-corner-srv">
                <span class="org-corner-title">Servicios <i class="ri-arrow-right-line"></i></span>
                <span class="org-corner-sub">Centro de Costos</span>
              </div>
              <div class="org-corner-axis org-corner-biz">
                <span class="org-corner-title"><i class="ri-arrow-down-line"></i> Negocios</span>
                <span class="org-corner-sub">Centro de Beneficios</span>
              </div>
            </div>
            ${services.map(s => `
              <button type="button" class="org-srv-node org-clickable" data-org-type="srv" data-org-node="${s.id}" aria-pressed="false">
                ${renderAvatar(s)}
                <strong>${s.responsable}</strong>
                <span>${s.area}</span>
              </button>
            `).join('')}

            ${businesses.map(b => `
              <button type="button" class="org-biz-node org-clickable" data-org-type="biz" data-org-node="${b.id}" style="--biz-color: ${b.color || 'var(--color-primary)'};" aria-pressed="false">
                ${renderAvatar(b, 'ri-building-2-line', b.color || 'var(--color-primary)')}
                <div class="org-biz-text">
                  <span class="org-biz-tag">Negocio</span>
                  <strong>${b.nombre}</strong>
                  <span class="org-biz-lead">${b.responsable}</span>
                </div>
              </button>
              ${services.map(s => `
                <div class="org-matrix-cell" data-srv="${s.id}" data-biz="${b.id}" style="--biz-color: ${b.color || 'var(--color-primary)'};" title="${s.area} ↔ Negocio ${b.nombre}">
                  <span class="org-dot lit"></span>
                </div>
              `).join('')}
            `).join('')}
          </div>
        </div>

        <!-- Vista Apilada Móvil / Tablet -->
        <div class="org-mobile-stack">
          <div class="org-mobile-group">
            <h4 class="org-mobile-heading"><i class="ri-customer-service-line"></i> Servicios Corporativos (Centro de Costos)</h4>
            <div class="org-mobile-cards">
              ${services.map(s => `
                <button type="button" class="org-mobile-card org-clickable" data-org-type="srv" data-org-node="${s.id}" aria-pressed="false">
                  ${renderAvatar(s)}
                  <div class="org-mobile-card-text">
                    <strong>${s.responsable}</strong>
                    <span>${s.area}</span>
                  </div>
                </button>
              `).join('')}
            </div>
          </div>

          <div class="org-mobile-group">
            <h4 class="org-mobile-heading"><i class="ri-building-2-line"></i> Negocios (Centro de Beneficios)</h4>
            <div class="org-mobile-cards">
              ${businesses.map(b => `
                <button type="button" class="org-mobile-card biz org-clickable" data-org-type="biz" data-org-node="${b.id}" style="border-left-color: ${b.color || 'var(--color-primary)'}; --biz-color: ${b.color || 'var(--color-primary)'};" aria-pressed="false">
                  ${renderAvatar(b, 'ri-building-2-line', b.color || 'var(--color-primary)')}
                  <div class="org-mobile-card-text">
                    <strong>Negocio ${b.nombre}</strong>
                    <span>${b.responsable}</span>
                  </div>
                </button>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    let activeNodeId = null;

    const clearSelection = () => {
      activeNodeId = null;
      container.querySelectorAll('.org-clickable').forEach(el => {
        el.classList.remove('org-selected', 'org-dimmed', 'org-related');
        el.setAttribute('aria-pressed', 'false');
      });
      container.querySelectorAll('.org-matrix-cell').forEach(cell => {
        cell.classList.remove('org-cell-highlight', 'org-cell-dim');
      });
    };

    const selectNode = (nodeId, nodeType) => {
      if (!nodeId || activeNodeId === nodeId) {
        clearSelection();
        return;
      }

      clearSelection();
      activeNodeId = nodeId;

      // Destacar el nodo seleccionado (desktop y móvil)
      container.querySelectorAll(`.org-clickable[data-org-node="${nodeId}"]`).forEach(el => {
        el.classList.add('org-selected');
        el.setAttribute('aria-pressed', 'true');
      });

      if (nodeType === 'srv') {
        // Atenuar los otros servicios; mantener visibles todos los negocios vinculados
        container.querySelectorAll('.org-clickable[data-org-type="srv"]').forEach(el => {
          if (el.getAttribute('data-org-node') !== nodeId) el.classList.add('org-dimmed');
        });
        container.querySelectorAll('.org-clickable[data-org-type="biz"]').forEach(el => {
          el.classList.add('org-related');
        });
        // Iluminar toda la columna de la matriz
        container.querySelectorAll('.org-matrix-cell').forEach(cell => {
          if (cell.getAttribute('data-srv') === nodeId) {
            cell.classList.add('org-cell-highlight');
          } else {
            cell.classList.add('org-cell-dim');
          }
        });
      } else if (nodeType === 'biz') {
        // Atenuar los otros negocios; mantener visibles todos los servicios transversales
        container.querySelectorAll('.org-clickable[data-org-type="biz"]').forEach(el => {
          if (el.getAttribute('data-org-node') !== nodeId) el.classList.add('org-dimmed');
        });
        container.querySelectorAll('.org-clickable[data-org-type="srv"]').forEach(el => {
          el.classList.add('org-related');
        });
        // Iluminar toda la fila de la matriz
        container.querySelectorAll('.org-matrix-cell').forEach(cell => {
          if (cell.getAttribute('data-biz') === nodeId) {
            cell.classList.add('org-cell-highlight');
          } else {
            cell.classList.add('org-cell-dim');
          }
        });
      }
    };

    container.querySelectorAll('.org-clickable').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        selectNode(btn.getAttribute('data-org-node'), btn.getAttribute('data-org-type'));
      });
    });

    // Clic fuera de las tarjetas limpia el enfoque
    container.addEventListener('click', (e) => {
      if (!e.target.closest('.org-clickable')) {
        clearSelection();
      }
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

    const renderUnitCardHtml = (u) => {
      const hasUrl = Boolean(u.url && u.url !== '#');
      const logoMarkup = u.logo_img
        ? `<img src="${u.logo_img}" alt="${u.nombre}" class="unit-brand-logo-img" />`
        : `<i class="${u.icono || 'ri-hotel-line'} unit-brand-icon-fallback" style="color: ${u.color || 'var(--color-primary)'};"></i>`;
      const titleMarkup = hasUrl
        ? `<a href="${u.url}" target="_blank" rel="noopener noreferrer" class="unit-title-link">${u.nombre}</a>`
        : `<span class="unit-title-link unit-title-static">${u.nombre}</span>`;

      return `
      <div class="unit-card ${u.estado === 'Inactivo' ? 'unit-inactive' : ''}" data-id="${u.id}" data-url="${hasUrl ? u.url : ''}">
        <div class="unit-card-main-row">
          <div class="unit-brand-logo-wrap">
            ${logoMarkup}
          </div>

          <h4 class="unit-title">
            ${titleMarkup}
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
    };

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
    if (w < 1100) return 2;
    return 3;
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
