/**
 * Grupo Pacheco (Corporación Domingo Savio)
 * Módulo del Panel de Control CMS Independiente (admin.html)
 * Diseñado para una administración simple, clara y sin pasos técnicos
 */

const TAB_META = {
  'tab-sistemas': {
    title: 'Sistemas & Intranet',
    subtitle: 'Administra los accesos directos, enlaces y descripciones del hub digital.'
  },
  'tab-unidades': {
    title: 'Unidades del Holding',
    subtitle: 'Gestiona las empresas, instituciones y alianzas estratégicas del grupo.'
  },
  'tab-novedades': {
    title: 'Comunicados & Agenda',
    subtitle: 'Publica avisos corporativos y administra los próximos eventos institucionales.'
  },
  'tab-cumpleanos': {
    title: 'Cumpleaños',
    subtitle: 'Carga individual o masiva (CSV) con día y mes sin año para el bloque semanal.'
  },
  'tab-gestion-humana': {
    title: 'Gestión Humana',
    subtitle: 'Administra el perfil del puesto, manual de funciones y objetivos de desempeño.'
  },
  'tab-responsables': {
    title: 'Responsables de Actualización',
    subtitle: 'Define titular, suplente, frecuencia y fecha de revisión por cada sección.'
  },
  'tab-institucional': {
    title: 'Identidad & Gestión Documental',
    subtitle: 'Actualiza el enlace oficial a SharePoint, la Misión y la Visión Corporativa.'
  }
};

const TYPE_LABELS = {
  Interno: 'Sistema Interno',
  Externo: 'ERP / Externo',
  M365: 'M365 & Docs'
};

const CATEGORY_LABELS = {
  Educacion: 'Educación',
  Salud: 'Salud',
  Entretenimiento: 'Entretenimiento',
  Inmobiliario: 'Inmobiliario',
  Hoteleria: 'Hotelería'
};

const MONTHS_SHORT = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
const MONTHS_LONG = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

const SYSTEM_ICON_OPTIONS = [
  { cls: 'ri-apps-2-line', label: 'Aplicaciones' },
  { cls: 'ri-cloud-line', label: 'Nube' },
  { cls: 'ri-mail-line', label: 'Correo' },
  { cls: 'ri-folder-shield-2-line', label: 'Documentos' },
  { cls: 'ri-bar-chart-box-line', label: 'Reportes / BI' },
  { cls: 'ri-team-line', label: 'Talento / RRHH' },
  { cls: 'ri-customer-service-2-line', label: 'Soporte' },
  { cls: 'ri-bank-card-line', label: 'Finanzas / ERP' }
];

const AdminPage = {
  activeTab: 'tab-sistemas',
  sysSearch: '',
  sysTypeFilter: 'todos',
  unitSearch: '',
  unitCatFilter: 'todos',
  comSearch: '',
  cumSearch: '',
  modalMode: null,
  editingId: null,
  pendingLogoVal: '',
  selectedIcon: 'ri-apps-2-line',
  confirmCallback: null,

  init() {
    window.PachecoStore.init();
    this.setupTheme();
    this.bindNavigation();
    this.bindFilters();
    this.bindModal();
    this.bindConfirmModal();
    this.bindInstitutionalForm();
    this.bindGestionHumanaForm();
    this.renderAll();
  },

  escapeHtml(str = '') {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  /* ================= TEMA CLARO / OSCURO ================= */
  setupTheme() {
    const THEME_KEY = 'pacheco_theme';
    const saved = localStorage.getItem(THEME_KEY);
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initial = saved || (prefersDark ? 'dark' : 'light');
    this.applyTheme(initial);

    const btn = document.querySelector('#admin-theme-toggle');
    if (btn) {
      btn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') || 'light';
        const next = current === 'dark' ? 'light' : 'dark';
        this.applyTheme(next);
        localStorage.setItem(THEME_KEY, next);
      });
    }
  },

  applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const btn = document.querySelector('#admin-theme-toggle');
    if (btn) {
      const label = theme === 'dark' ? 'Cambiar a Modo Claro' : 'Cambiar a Modo Oscuro';
      btn.setAttribute('title', label);
      btn.setAttribute('aria-label', label);
    }
  },

  /* ================= NAVEGACIÓN & SIDEBAR MÓVIL ================= */
  bindNavigation() {
    const navItems = document.querySelectorAll('.admin-nav-item');
    const sidebar = document.querySelector('#admin-sidebar');
    const backdrop = document.querySelector('#sidebar-backdrop');
    const openBtn = document.querySelector('#mobile-sidebar-btn');
    const closeBtn = document.querySelector('#sidebar-close-btn');

    const closeSidebar = () => {
      sidebar?.classList.remove('open');
      backdrop?.classList.remove('open');
    };

    openBtn?.addEventListener('click', () => {
      sidebar?.classList.add('open');
      backdrop?.classList.add('open');
    });
    closeBtn?.addEventListener('click', closeSidebar);
    backdrop?.addEventListener('click', closeSidebar);

    navItems.forEach(item => {
      item.addEventListener('click', () => {
        const target = item.getAttribute('data-tab');
        if (!target) return;

        this.activeTab = target;
        navItems.forEach(btn => btn.classList.remove('active'));
        item.classList.add('active');

        document.querySelectorAll('.tab-view').forEach(section => {
          section.style.display = section.id === target ? 'block' : 'none';
        });

        const meta = TAB_META[target];
        if (meta) {
          document.querySelector('#admin-page-title').textContent = meta.title;
          document.querySelector('#admin-page-subtitle').textContent = meta.subtitle;
        }

        if (target === 'tab-institucional') {
          this.loadInstitutionalValues();
        } else if (target === 'tab-gestion-humana') {
          this.renderGestionHumanaTab();
        }
        closeSidebar();
      });
    });
  },

  /* ================= BUSCADORES Y FILTROS ================= */
  bindFilters() {
    document.querySelector('#search-sistemas')?.addEventListener('input', (e) => {
      this.sysSearch = e.target.value.toLowerCase().trim();
      this.renderSystemsTable();
    });

    document.querySelectorAll('#filter-sistemas-pills .filter-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('#filter-sistemas-pills .filter-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        this.sysTypeFilter = pill.getAttribute('data-type') || 'todos';
        this.renderSystemsTable();
      });
    });

    document.querySelector('#search-unidades')?.addEventListener('input', (e) => {
      this.unitSearch = e.target.value.toLowerCase().trim();
      this.renderUnitsTable();
    });

    document.querySelectorAll('#filter-unidades-pills .filter-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('#filter-unidades-pills .filter-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        this.unitCatFilter = pill.getAttribute('data-cat') || 'todos';
        this.renderUnitsTable();
      });
    });

    document.querySelector('#search-comunicados')?.addEventListener('input', (e) => {
      this.comSearch = e.target.value.toLowerCase().trim();
      this.renderNovedadesTab();
    });

    document.querySelector('#search-cumpleanos')?.addEventListener('input', (e) => {
      this.cumSearch = e.target.value.toLowerCase().trim();
      this.renderCumpleanosTab();
    });

    document.querySelector('#btn-new-sistema')?.addEventListener('click', () => this.openModal('sistema', null));
    document.querySelector('#btn-new-unidad')?.addEventListener('click', () => this.openModal('unidad', null));
    document.querySelector('#btn-new-comunicado')?.addEventListener('click', () => this.openModal('comunicado', null));
    document.querySelector('#btn-new-agenda')?.addEventListener('click', () => this.openModal('agenda', null));
    document.querySelector('#btn-new-cumpleano')?.addEventListener('click', () => this.openModal('cumpleano', null));
    document.querySelector('#btn-csv-cumpleanos')?.addEventListener('click', () => this.openModal('csv-cumpleanos', null));
    document.querySelector('#btn-new-responsable')?.addEventListener('click', () => this.openModal('responsable', null));
    document.querySelector('#btn-new-objetivo')?.addEventListener('click', () => this.openModal('objetivo', null));
  },

  /* ================= RENDERIZADO GENERAL & CONTADORES ================= */
  renderAll() {
    this.updateNavCounts();
    this.renderSystemsTable();
    this.renderUnitsTable();
    this.renderNovedadesTab();
    this.renderCumpleanosTab();
    this.renderGestionHumanaTab();
    this.renderResponsablesTab();
    this.loadInstitutionalValues();
  },

  updateNavCounts() {
    const db = window.PachecoStore.get();
    const setCount = (id, n) => {
      const el = document.querySelector(id);
      if (el) el.textContent = String(n);
    };
    setCount('#nav-count-sistemas', (db.sistemas || []).length);
    setCount('#nav-count-unidades', (db.unidades || []).length);
    const novTotal = (db.novedades?.comunicados || []).length + (db.novedades?.agenda || []).length;
    setCount('#nav-count-novedades', novTotal);
    setCount('#nav-count-cumpleanos', (db.cumpleanos || []).length);
    setCount('#nav-count-responsables', (db.responsables || []).length);
  },

  renderSystemsTable() {
    const tbody = document.querySelector('#tbody-sistemas');
    if (!tbody) return;

    const { sistemas = [] } = window.PachecoStore.get();
    let list = [...sistemas];

    if (this.sysTypeFilter !== 'todos') {
      list = list.filter(s => (s.tipo || '').toLowerCase() === this.sysTypeFilter.toLowerCase());
    }
    if (this.sysSearch) {
      const q = this.sysSearch;
      list = list.filter(s =>
        (s.nombre || '').toLowerCase().includes(q) ||
        (s.tipo || '').toLowerCase().includes(q) ||
        (s.url || '').toLowerCase().includes(q)
      );
    }

    if (list.length === 0) {
      tbody.innerHTML = `<tr class="empty-table-row"><td colspan="5">No se encontraron sistemas con los filtros actuales.</td></tr>`;
      return;
    }

    tbody.innerHTML = list.map(sys => {
      const badgeClass = (sys.tipo || '').toLowerCase();
      const iconHtml = sys.logo_img
        ? `<img src="${this.escapeHtml(sys.logo_img)}" alt="${this.escapeHtml(sys.nombre)}">`
        : `<i class="${this.escapeHtml(sys.icono || 'ri-apps-2-line')}"></i>`;

      return `
        <tr>
          <td>
            <div class="table-item-icon ${sys.logo_img ? 'has-logo' : ''}" style="${sys.logo_img ? '' : `background: ${this.escapeHtml(sys.color || '#009B8E')};`}">
              ${iconHtml}
            </div>
          </td>
          <td>
            <div class="cell-title">${this.escapeHtml(sys.nombre)}</div>
            <div class="cell-desc">${this.escapeHtml(sys.descripcion || '')}</div>
          </td>
          <td>
            <span class="type-badge ${badgeClass}">${this.escapeHtml(TYPE_LABELS[sys.tipo] || sys.tipo || 'Interno')}</span>
          </td>
          <td>
            <a href="${this.escapeHtml(sys.url || '#')}" target="_blank" rel="noopener noreferrer" class="url-link">
              <span>${this.escapeHtml(sys.url || '')}</span>
              <i class="ri-external-link-line"></i>
            </a>
          </td>
          <td>
            <div class="table-actions">
              <button type="button" class="action-btn edit" data-action="edit-sys" data-id="${this.escapeHtml(sys.id)}" title="Editar sistema">
                <i class="ri-edit-line"></i>
              </button>
              <button type="button" class="action-btn delete" data-action="del-sys" data-id="${this.escapeHtml(sys.id)}" title="Eliminar sistema">
                <i class="ri-delete-bin-line"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    tbody.querySelectorAll('[data-action="edit-sys"]').forEach(btn => {
      btn.addEventListener('click', () => this.openModal('sistema', btn.getAttribute('data-id')));
    });
    tbody.querySelectorAll('[data-action="del-sys"]').forEach(btn => {
      btn.addEventListener('click', () => this.deleteSistema(btn.getAttribute('data-id')));
    });
  },

  renderUnitsTable() {
    const tbody = document.querySelector('#tbody-unidades');
    if (!tbody) return;

    const { unidades = [] } = window.PachecoStore.get();
    let list = [...unidades];

    if (this.unitCatFilter !== 'todos') {
      list = list.filter(u => (u.categoria || '').toLowerCase() === this.unitCatFilter.toLowerCase());
    }
    if (this.unitSearch) {
      const q = this.unitSearch;
      list = list.filter(u =>
        (u.nombre || '').toLowerCase().includes(q) ||
        (u.categoria || '').toLowerCase().includes(q) ||
        (u.url || '').toLowerCase().includes(q)
      );
    }

    if (list.length === 0) {
      tbody.innerHTML = `<tr class="empty-table-row"><td colspan="5">No se encontraron unidades con los filtros actuales.</td></tr>`;
      return;
    }

    tbody.innerHTML = list.map(unit => {
      const hasLogo = Boolean(unit.logo_img);
      const hasUrl = Boolean(unit.url && unit.url.trim());
      return `
        <tr>
          <td>
            <div class="table-unit-logo">
              ${hasLogo
                ? `<img src="${this.escapeHtml(unit.logo_img)}" alt="${this.escapeHtml(unit.nombre)}">`
                : `<i class="${this.escapeHtml(unit.icono || 'ri-building-line')}" style="color: ${this.escapeHtml(unit.color || '#009B8E')};"></i>`}
            </div>
          </td>
          <td>
            <div class="cell-title">${this.escapeHtml(unit.nombre)}</div>
            <div class="cell-desc">${this.escapeHtml(unit.descripcion || '')}</div>
          </td>
          <td>
            <span class="type-badge">${this.escapeHtml(CATEGORY_LABELS[unit.categoria] || unit.categoria || 'Educación')}</span>
          </td>
          <td>
            ${hasUrl
              ? `<a href="${this.escapeHtml(unit.url)}" target="_blank" rel="noopener noreferrer" class="url-link"><span>${this.escapeHtml(unit.url)}</span><i class="ri-external-link-line"></i></a>`
              : `<span class="muted-placeholder">En apertura (sin enlace)</span>`}
          </td>
          <td>
            <div class="table-actions">
              <button type="button" class="action-btn edit" data-action="edit-unit" data-id="${this.escapeHtml(unit.id)}" title="Editar unidad">
                <i class="ri-edit-line"></i>
              </button>
              <button type="button" class="action-btn delete" data-action="del-unit" data-id="${this.escapeHtml(unit.id)}" title="Eliminar unidad">
                <i class="ri-delete-bin-line"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    tbody.querySelectorAll('[data-action="edit-unit"]').forEach(btn => {
      btn.addEventListener('click', () => this.openModal('unidad', btn.getAttribute('data-id')));
    });
    tbody.querySelectorAll('[data-action="del-unit"]').forEach(btn => {
      btn.addEventListener('click', () => this.deleteUnidad(btn.getAttribute('data-id')));
    });
  },

  /* ================= MODAL DE CONFIRMACIÓN ================= */
  bindConfirmModal() {
    const overlay = document.querySelector('#confirm-modal');
    const closeBtn = document.querySelector('#confirm-close-btn');
    const cancelBtn = document.querySelector('#confirm-cancel-btn');
    const okBtn = document.querySelector('#confirm-ok-btn');

    const close = () => {
      overlay?.classList.remove('open');
      this.confirmCallback = null;
    };

    closeBtn?.addEventListener('click', close);
    cancelBtn?.addEventListener('click', close);
    overlay?.addEventListener('click', (e) => {
      if (e.target === overlay) close();
    });
    okBtn?.addEventListener('click', () => {
      const cb = this.confirmCallback;
      close();
      if (cb) cb();
    });
  },

  openConfirm(title, message, onConfirm) {
    const overlay = document.querySelector('#confirm-modal');
    const titleEl = document.querySelector('#confirm-title');
    const msgEl = document.querySelector('#confirm-message');
    if (titleEl) titleEl.textContent = title;
    if (msgEl) msgEl.textContent = message;
    this.confirmCallback = onConfirm;
    overlay?.classList.add('open');
  },

  /* ================= MODAL DE CREACIÓN / EDICIÓN ================= */
  bindModal() {
    const overlay = document.querySelector('#admin-modal');
    const closeBtn = document.querySelector('#modal-close-btn');
    const cancelBtn = document.querySelector('#modal-cancel-btn');
    const form = document.querySelector('#modal-form');

    closeBtn?.addEventListener('click', () => this.closeModal());
    cancelBtn?.addEventListener('click', () => this.closeModal());
    overlay?.addEventListener('click', (e) => {
      if (e.target === overlay) this.closeModal();
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (document.querySelector('#confirm-modal')?.classList.contains('open')) {
          document.querySelector('#confirm-modal')?.classList.remove('open');
          this.confirmCallback = null;
        } else if (overlay?.classList.contains('open')) {
          this.closeModal();
        }
      }
    });

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      this.handleModalSubmit();
    });
  },

  openModal(mode, id) {
    this.modalMode = mode;
    this.editingId = id;
    const db = window.PachecoStore.get();

    let item = null;
    if (id) {
      if (mode === 'sistema') item = (db.sistemas || []).find(s => s.id === id);
      else if (mode === 'unidad') item = (db.unidades || []).find(u => u.id === id);
      else if (mode === 'comunicado') item = (db.novedades?.comunicados || []).find(c => c.id === id);
      else if (mode === 'agenda') item = (db.novedades?.agenda || []).find(a => a.id === id);
      else if (mode === 'cumpleano') item = (db.cumpleanos || []).find(c => c.id === id);
      else if (mode === 'responsable') item = (db.responsables || []).find(r => r.id === id);
      else if (mode === 'objetivo') item = (db.gestion_humana?.objetivos || []).find(o => o.id === id);
    }

    this.pendingLogoVal = item?.logo_img || '';
    this.selectedIcon = item?.icono || 'ri-apps-2-line';

    const eyebrowEl = document.querySelector('#modal-eyebrow');
    const titleEl = document.querySelector('#modal-title');
    const subtitleEl = document.querySelector('#modal-subtitle');
    const submitBtn = document.querySelector('#modal-submit-btn');
    const formEl = document.querySelector('#modal-form');

    if (submitBtn) submitBtn.innerHTML = `<i class="ri-save-line"></i> ${item ? 'Guardar Cambios' : 'Guardar Registro'}`;

    if (mode === 'sistema') {
      eyebrowEl.textContent = 'Sistemas & Intranet';
      titleEl.textContent = item ? `Editar: ${item.nombre}` : 'Nuevo Sistema';
      subtitleEl.textContent = 'Completa los datos básicos del acceso para el hub digital.';
      formEl.innerHTML = this.buildSystemFormHtml(item);
      this.bindMediaControls('sistema', this.selectedIcon);
      this.bindIconPicker();
    } else if (mode === 'unidad') {
      eyebrowEl.textContent = 'Unidades del Holding';
      titleEl.textContent = item ? `Editar: ${item.nombre}` : 'Nueva Unidad del Holding';
      subtitleEl.textContent = 'El sitio web y logotipo son opcionales para unidades en apertura.';
      formEl.innerHTML = this.buildUnitFormHtml(item);
      this.bindMediaControls('unidad');
    } else if (mode === 'comunicado') {
      eyebrowEl.textContent = 'Comunicados del Grupo';
      titleEl.textContent = item ? 'Editar Comunicado' : 'Nuevo Comunicado';
      subtitleEl.textContent = 'Se mostrará en la campana de avisos de todo el portal.';
      const todayStr = new Date().toLocaleDateString('es-BO');
      formEl.innerHTML = `
        <div class="form-section-box">
          <div class="form-group">
            <label class="form-label" for="m-com-titulo">Título del Comunicado *</label>
            <input type="text" id="m-com-titulo" class="form-control" required value="${this.escapeHtml(item?.titulo || '')}" placeholder="Ej. Calendario de cierre de gestión 2026">
          </div>
          <div class="form-row-2">
            <div class="form-group">
              <label class="form-label" for="m-com-ambito">Ámbito *</label>
              <select id="m-com-ambito" class="form-control" required>
                ${['Grupo', 'Educación', 'Salud', 'Entretenimiento', 'Inmobiliario', 'Hotelería'].map(opt =>
                  `<option value="${opt}" ${(item?.ambito || 'Grupo') === opt ? 'selected' : ''}>${opt}</option>`
                ).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="m-com-fecha">Fecha de Publicación *</label>
              <input type="text" id="m-com-fecha" class="form-control" required value="${this.escapeHtml(item?.fecha || todayStr)}" placeholder="DD/MM/AAAA">
            </div>
          </div>
          <div class="form-group">
            <label class="form-label" for="m-com-area">Área Emisora *</label>
            <input type="text" id="m-com-area" class="form-control" required value="${this.escapeHtml(item?.area || 'Comunicación corporativa')}" placeholder="Ej. Gestión Humana, Tecnología...">
          </div>
        </div>

        <div class="form-section-box">
          <div class="form-group">
            <label class="form-label" for="m-com-resumen">Resumen Breve (visible en la lista) *</label>
            <textarea id="m-com-resumen" class="form-control" rows="2" required placeholder="Una o dos líneas con la idea principal...">${this.escapeHtml(item?.resumen || '')}</textarea>
          </div>
          <div class="form-group">
            <label class="form-label" for="m-com-contenido">Detalle Completo (al hacer clic en Leer detalle)</label>
            <textarea id="m-com-contenido" class="form-control" rows="3" placeholder="Texto completo del aviso corporativo (opcional)...">${this.escapeHtml(item?.contenido || '')}</textarea>
          </div>
          <label class="admin-switch" for="m-com-destacado" style="margin-top: 4px;">
            <input type="checkbox" id="m-com-destacado" ${item?.destacado ? 'checked' : ''}>
            <span class="admin-switch-track"></span>
            <span class="admin-switch-label">Marcar como comunicado destacado</span>
          </label>
        </div>
      `;
    } else if (mode === 'agenda') {
      eyebrowEl.textContent = 'Agenda Institucional';
      titleEl.textContent = item ? 'Editar Evento de Agenda' : 'Nuevo Evento de Agenda';
      subtitleEl.textContent = 'Indica fecha, hora, lugar y área organizadora del evento.';
      const currentMes = (item?.mes || MONTHS_SHORT[new Date().getMonth()]).toUpperCase();
      formEl.innerHTML = `
        <div class="form-section-box">
          <div class="form-group">
            <label class="form-label" for="m-ag-titulo">Nombre del Evento *</label>
            <input type="text" id="m-ag-titulo" class="form-control" required value="${this.escapeHtml(item?.titulo || '')}" placeholder="Ej. Reunión general del Grupo">
          </div>
          <div class="form-row-2">
            <div class="form-group">
              <label class="form-label" for="m-ag-dia">Día (1 a 31) *</label>
              <input type="number" id="m-ag-dia" class="form-control" min="1" max="31" required value="${this.escapeHtml(item?.dia || '')}" placeholder="18">
            </div>
            <div class="form-group">
              <label class="form-label" for="m-ag-mes">Mes *</label>
              <select id="m-ag-mes" class="form-control" required>
                ${MONTHS_SHORT.map((m, idx) =>
                  `<option value="${m}" ${currentMes === m ? 'selected' : ''}>${MONTHS_LONG[idx]} (${m})</option>`
                ).join('')}
              </select>
            </div>
          </div>
        </div>

        <div class="form-section-box">
          <div class="form-row-2">
            <div class="form-group">
              <label class="form-label" for="m-ag-hora">Hora</label>
              <input type="text" id="m-ag-hora" class="form-control" value="${this.escapeHtml(item?.hora || '')}" placeholder="Ej. 10:00">
            </div>
            <div class="form-group">
              <label class="form-label" for="m-ag-lugar">Lugar o Plataforma *</label>
              <input type="text" id="m-ag-lugar" class="form-control" required value="${this.escapeHtml(item?.lugar || '')}" placeholder="Microsoft Teams / Sala de capacitación">
            </div>
          </div>
          <div class="form-group">
            <label class="form-label" for="m-ag-area">Área Organizadora *</label>
            <input type="text" id="m-ag-area" class="form-control" required value="${this.escapeHtml(item?.area || '')}" placeholder="Ej. Gestión Humana, Sistemas...">
          </div>
          <div class="form-group">
            <label class="form-label" for="m-ag-detalle">Descripción (visible en "Ver más")</label>
            <textarea id="m-ag-detalle" class="form-control" rows="2" placeholder="Detalles adicionales para los asistentes...">${this.escapeHtml(item?.detalle || '')}</textarea>
          </div>
        </div>
      `;
    } else if (mode === 'cumpleano') {
      eyebrowEl.textContent = 'Cumpleaños · Gestión Humana';
      titleEl.textContent = item ? 'Editar Cumpleaños' : 'Nuevo Cumpleaños';
      subtitleEl.textContent = 'Solo se registra día y mes (sin año de nacimiento).';
      const companies = ['Grupo Pacheco', 'UPDS', 'Colegio Domingo Savio', 'Colegio Británico Tarija', 'ITDS', 'INDOSA', 'SFIC', 'Clínica CardioSalud', 'Play Land', 'Westgate', 'Amara Hotels'];
      const currentMonth = item?.mes || (new Date().getMonth() + 1);
      formEl.innerHTML = `
        <div class="form-section-box">
          <div class="form-group">
            <label class="form-label" for="m-cum-nombre">Nombre Completo *</label>
            <input type="text" id="m-cum-nombre" class="form-control" required value="${this.escapeHtml(item?.nombre || '')}" placeholder="Ej. María Fernanda Rojas">
          </div>
          <div class="form-row-2">
            <div class="form-group">
              <label class="form-label" for="m-cum-cargo">Cargo *</label>
              <input type="text" id="m-cum-cargo" class="form-control" required value="${this.escapeHtml(item?.cargo || '')}" placeholder="Ej. Directora Académica">
            </div>
            <div class="form-group">
              <label class="form-label" for="m-cum-empresa">Empresa *</label>
              <input type="text" id="m-cum-empresa" class="form-control" list="holding-companies-list" required value="${this.escapeHtml(item?.empresa || '')}" placeholder="Selecciona o escribe la empresa...">
              <datalist id="holding-companies-list">
                ${companies.map(c => `<option value="${c}"></option>`).join('')}
              </datalist>
            </div>
          </div>
          <div class="form-row-2">
            <div class="form-group">
              <label class="form-label" for="m-cum-dia">Día (1 a 31) *</label>
              <input type="number" id="m-cum-dia" class="form-control" min="1" max="31" required value="${this.escapeHtml(item?.dia || '')}">
            </div>
            <div class="form-group">
              <label class="form-label" for="m-cum-mes">Mes *</label>
              <select id="m-cum-mes" class="form-control" required>
                ${MONTHS_LONG.map((name, idx) =>
                  `<option value="${idx + 1}" ${Number(currentMonth) === idx + 1 ? 'selected' : ''}>${name}</option>`
                ).join('')}
              </select>
            </div>
          </div>
        </div>
      `;
    } else if (mode === 'csv-cumpleanos') {
      eyebrowEl.textContent = 'Carga Masiva · Fase 1';
      titleEl.textContent = 'Importar Listado de Cumpleaños (CSV)';
      subtitleEl.textContent = 'Sube un archivo .csv desde Excel o pega las filas. Reemplaza el listado actual para limpiar bajas.';
      if (submitBtn) submitBtn.innerHTML = `<i class="ri-upload-2-line"></i> Importar Listado`;
      formEl.innerHTML = `
        <div class="form-section-box">
          <div class="csv-toolbar">
            <label class="btn btn-outline btn-sm" style="cursor: pointer;">
              <i class="ri-folder-open-line"></i> Seleccionar archivo .CSV
              <input type="file" id="m-csv-file" accept=".csv,.txt,text/csv" style="display: none;">
            </label>
            <button type="button" class="btn btn-outline btn-sm" id="btn-download-csv-tpl">
              <i class="ri-download-2-line"></i> Descargar plantilla Excel (.csv)
            </button>
          </div>
          <div class="form-group">
            <label class="form-label" for="m-csv-text">Contenido (Nombre, Cargo, Empresa, Día, Mes) *</label>
            <textarea id="m-csv-text" class="form-control" rows="7" required placeholder="María Fernanda Rojas,Directora Académica,Colegio Domingo Savio,15,12&#10;Jorge Luis Camacho,Jefe de Sistemas,UPDS,16,12"></textarea>
            <span class="form-help">Acepta comas (,) o punto y coma (;) exportados desde Excel. La primera fila de encabezados se ignora automáticamente.</span>
          </div>
          <div class="csv-status-bar">
            <span>Registros válidos detectados:</span>
            <strong id="csv-valid-count">0 colaboradores</strong>
          </div>
        </div>
      `;
      this.bindCsvHelper();
    } else if (mode === 'responsable') {
      eyebrowEl.textContent = 'Gobernanza del Portal';
      titleEl.textContent = item ? `Editar: ${item.seccion}` : 'Nuevo Responsable de Sección';
      subtitleEl.textContent = 'Asigna titular, suplente y frecuencia de actualización.';
      formEl.innerHTML = `
        <div class="form-section-box">
          <div class="form-group">
            <label class="form-label" for="m-resp-seccion">Sección del Portal *</label>
            <input type="text" id="m-resp-seccion" class="form-control" required value="${this.escapeHtml(item?.seccion || '')}" placeholder="Ej. Novedades y Comunicados">
          </div>
          <div class="form-row-2">
            <div class="form-group">
              <label class="form-label" for="m-resp-titular">Responsable Titular *</label>
              <input type="text" id="m-resp-titular" class="form-control" required value="${this.escapeHtml(item?.titular || '')}">
            </div>
            <div class="form-group">
              <label class="form-label" for="m-resp-suplente">Suplente *</label>
              <input type="text" id="m-resp-suplente" class="form-control" required value="${this.escapeHtml(item?.suplente || '')}">
            </div>
          </div>
          <div class="form-row-2">
            <div class="form-group">
              <label class="form-label" for="m-resp-fecha">Última Revisión *</label>
              <input type="date" id="m-resp-fecha" class="form-control" required value="${this.escapeHtml(item?.ultima_revision || new Date().toISOString().slice(0, 10))}">
            </div>
            <div class="form-group">
              <label class="form-label" for="m-resp-freq">Frecuencia de Revisión</label>
              <select id="m-resp-freq" class="form-control">
                ${['Semanal', 'Mensual', 'Trimestral', 'Semestral'].map(f =>
                  `<option value="${f}" ${(item?.frecuencia || 'Mensual') === f ? 'selected' : ''}>${f}</option>`
                ).join('')}
              </select>
            </div>
          </div>
        </div>
      `;
    } else if (mode === 'objetivo') {
      eyebrowEl.textContent = 'Gestión Humana · Desempeño';
      titleEl.textContent = item ? 'Editar Objetivo de Desempeño' : 'Nuevo Objetivo de Desempeño';
      subtitleEl.textContent = 'Define el título, meta, peso porcentual y nivel de avance.';
      formEl.innerHTML = `
        <div class="form-section-box">
          <div class="form-group">
            <label class="form-label" for="m-obj-titulo">Título del Objetivo *</label>
            <input type="text" id="m-obj-titulo" class="form-control" required value="${this.escapeHtml(item?.titulo || '')}" placeholder="Ej. Consolidación de Identidad Visual Grupo Pacheco">
          </div>
          <div class="form-group">
            <label class="form-label" for="m-obj-indicador">Meta / Indicador *</label>
            <textarea id="m-obj-indicador" class="form-control" rows="2" required placeholder="Ej. 100% de unidades alineadas al manual de marca corporativo">${this.escapeHtml(item?.indicador || '')}</textarea>
          </div>
          <div class="form-row-2">
            <div class="form-group">
              <label class="form-label" for="m-obj-peso">Peso (%) *</label>
              <input type="number" id="m-obj-peso" class="form-control" min="1" max="100" required value="${this.escapeHtml(item?.peso ?? 25)}">
            </div>
            <div class="form-group">
              <label class="form-label" for="m-obj-avance">Avance (%) *</label>
              <input type="number" id="m-obj-avance" class="form-control" min="0" max="100" required value="${this.escapeHtml(item?.avance ?? 0)}">
            </div>
          </div>
          <div class="form-group">
            <label class="form-label" for="m-obj-estado">Estado</label>
            <select id="m-obj-estado" class="form-control">
              <option value="En curso" ${(item?.estado || 'En curso') === 'En curso' ? 'selected' : ''}>En curso</option>
              <option value="Cumplido" ${item?.estado === 'Cumplido' ? 'selected' : ''}>Cumplido</option>
            </select>
          </div>
        </div>
      `;
    }

    document.querySelector('#admin-modal')?.classList.add('open');
  },

  closeModal() {
    document.querySelector('#admin-modal')?.classList.remove('open');
    this.modalMode = null;
    this.editingId = null;
    this.pendingLogoVal = '';
  },

  buildSystemFormHtml(sys) {
    const tipo = sys?.tipo || 'Interno';
    const logoUrl = sys?.logo_img && !sys.logo_img.startsWith('data:') ? sys.logo_img : '';
    const hasLogo = Boolean(sys?.logo_img);

    return `
      <div class="form-section-box">
        <div class="form-group">
          <label class="form-label" for="m-sys-name">Nombre del Sistema *</label>
          <input type="text" id="m-sys-name" class="form-control" required value="${this.escapeHtml(sys?.nombre || '')}" placeholder="Ej. SAP Business, SALAR, Teams...">
        </div>
        <div class="form-row-2">
          <div class="form-group">
            <label class="form-label" for="m-sys-type">Categoría *</label>
            <select id="m-sys-type" class="form-control" required>
              <option value="Interno" ${tipo === 'Interno' ? 'selected' : ''}>Sistema Interno</option>
              <option value="Externo" ${tipo === 'Externo' ? 'selected' : ''}>ERP / Externo</option>
              <option value="M365" ${tipo === 'M365' ? 'selected' : ''}>M365 & Docs</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="m-sys-url">Enlace de Acceso (URL) *</label>
            <input type="url" id="m-sys-url" class="form-control" required value="${this.escapeHtml(sys?.url || '')}" placeholder="https://...">
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="m-sys-desc">Descripción Breve (al desplegar la tarjeta) *</label>
          <textarea id="m-sys-desc" class="form-control" rows="2" required placeholder="Explica brevemente para qué sirve este sistema...">${this.escapeHtml(sys?.descripcion || '')}</textarea>
        </div>
      </div>

      <div class="form-section-box">
        <label class="form-label">Logotipo o Ícono</label>
        <div class="media-upload-box">
          <div class="media-preview-tile ${hasLogo ? 'unit-preview' : ''}" id="m-preview-tile" style="${hasLogo ? '' : `background: ${this.escapeHtml(sys?.color || '#009B8E')};`}">
            <img id="m-preview-img" src="${hasLogo ? this.escapeHtml(sys.logo_img) : ''}" alt="Preview" style="${hasLogo ? '' : 'display:none;'}">
            <i id="m-preview-icon" class="${this.escapeHtml(this.selectedIcon)}" style="${hasLogo ? 'display:none;' : ''}"></i>
          </div>
          <div class="media-controls">
            <label class="btn btn-outline btn-sm" style="cursor: pointer;">
              <i class="ri-upload-2-line"></i> Subir imagen
              <input type="file" id="m-file-input" accept="image/*" style="display: none;">
            </label>
            <button type="button" id="m-remove-logo" class="btn btn-outline btn-sm" style="${hasLogo ? '' : 'display:none;'}">
              <i class="ri-refresh-line"></i> Usar ícono
            </button>
          </div>
        </div>

        <input type="text" id="m-logo-url" class="form-control" style="margin-top: 10px;" value="${this.escapeHtml(logoUrl)}" placeholder="O pega la ruta/URL de una imagen (opcional)">

        <span class="form-help" style="margin-top: 10px;">Si no subes logotipo, elige un ícono:</span>
        <div class="icon-picker-grid" id="m-icon-picker">
          ${SYSTEM_ICON_OPTIONS.map(opt => `
            <button type="button" class="icon-pick-btn ${this.selectedIcon === opt.cls ? 'active' : ''}" data-icon="${opt.cls}" title="${opt.label}">
              <i class="${opt.cls}"></i>
            </button>
          `).join('')}
        </div>
      </div>
    `;
  },

  buildUnitFormHtml(unit) {
    const cat = unit?.categoria || 'Educacion';
    const currentLogo = unit?.logo_img || '';
    const logoUrl = currentLogo.startsWith('data:') ? '' : currentLogo;
    const hasLogo = Boolean(currentLogo);

    return `
      <div class="form-section-box">
        <div class="form-group">
          <label class="form-label" for="m-unit-name">Nombre de la Empresa o Unidad *</label>
          <input type="text" id="m-unit-name" class="form-control" required value="${this.escapeHtml(unit?.nombre || '')}" placeholder="Ej. Amara Hotels">
        </div>
        <div class="form-row-2">
          <div class="form-group">
            <label class="form-label" for="m-unit-cat">Sector *</label>
            <select id="m-unit-cat" class="form-control" required>
              <option value="Educacion" ${cat === 'Educacion' ? 'selected' : ''}>Educación</option>
              <option value="Salud" ${cat === 'Salud' ? 'selected' : ''}>Salud</option>
              <option value="Entretenimiento" ${cat === 'Entretenimiento' ? 'selected' : ''}>Entretenimiento</option>
              <option value="Inmobiliario" ${cat === 'Inmobiliario' ? 'selected' : ''}>Inmobiliario</option>
              <option value="Hoteleria" ${cat === 'Hoteleria' ? 'selected' : ''}>Hotelería</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="m-unit-url">Sitio Web Oficial (opcional)</label>
            <input type="url" id="m-unit-url" class="form-control" value="${this.escapeHtml(unit?.url || '')}" placeholder="https://... (dejar vacío si aún no tiene)">
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="m-unit-desc">Descripción *</label>
          <textarea id="m-unit-desc" class="form-control" rows="3" required placeholder="Breve descripción de la unidad de negocio...">${this.escapeHtml(unit?.descripcion || '')}</textarea>
        </div>
      </div>

      <div class="form-section-box">
        <label class="form-label">Logotipo (opcional)</label>
        <div class="media-upload-box">
          <div class="media-preview-tile unit-preview" id="m-preview-tile">
            <img id="m-preview-img" src="${hasLogo ? this.escapeHtml(currentLogo) : ''}" alt="Preview" style="${hasLogo ? '' : 'display:none;'}">
            <i id="m-preview-icon" class="${this.escapeHtml(unit?.icono || 'ri-building-line')}" style="color: ${this.escapeHtml(unit?.color || '#009B8E')}; ${hasLogo ? 'display:none;' : ''}"></i>
          </div>
          <div class="media-controls">
            <label class="btn btn-outline btn-sm" style="cursor: pointer;">
              <i class="ri-upload-2-line"></i> Subir logo
              <input type="file" id="m-file-input" accept="image/*" style="display: none;">
            </label>
            <button type="button" id="m-remove-logo" class="btn btn-outline btn-sm" style="${hasLogo ? '' : 'display:none;'}">
              <i class="ri-delete-bin-line"></i> Quitar logo
            </button>
          </div>
        </div>
        <input type="text" id="m-logo-url" class="form-control" style="margin-top: 10px;" value="${this.escapeHtml(logoUrl)}" placeholder="O pega la ruta/URL del logo (ej. assets/images/UPDS.jpg)">
      </div>
    `;
  },

  bindIconPicker() {
    const picker = document.querySelector('#m-icon-picker');
    const previewIcon = document.querySelector('#m-preview-icon');
    picker?.querySelectorAll('.icon-pick-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const cls = btn.getAttribute('data-icon');
        if (!cls) return;
        this.selectedIcon = cls;
        picker.querySelectorAll('.icon-pick-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        if (previewIcon) previewIcon.className = cls;
      });
    });
  },

  parseCsvBirthdays(raw = '') {
    return raw.split(/\r?\n/).map((line, i) => {
      const clean = line.trim();
      if (!clean) return null;
      const parts = clean.split(/[,;\t]/).map(p => p.trim().replace(/^"|"$/g, ''));
      if (parts.length < 5) return null;
      const dia = parseInt(parts[3], 10);
      const mes = parseInt(parts[4], 10);
      if (!parts[0] || isNaN(dia) || isNaN(mes) || dia < 1 || dia > 31 || mes < 1 || mes > 12) return null;
      return {
        id: 'cum-' + Date.now() + '-' + i,
        nombre: parts[0],
        cargo: parts[1] || 'Colaborador',
        empresa: parts[2] || 'Grupo Pacheco',
        dia,
        mes,
        activo: true
      };
    }).filter(Boolean);
  },

  bindCsvHelper() {
    const fileInput = document.querySelector('#m-csv-file');
    const textarea = document.querySelector('#m-csv-text');
    const countEl = document.querySelector('#csv-valid-count');
    const tplBtn = document.querySelector('#btn-download-csv-tpl');

    const updateCount = () => {
      const valid = this.parseCsvBirthdays(textarea?.value || '');
      if (countEl) countEl.textContent = `${valid.length} ${valid.length === 1 ? 'colaborador' : 'colaboradores'}`;
    };

    textarea?.addEventListener('input', updateCount);

    fileInput?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (textarea) {
          textarea.value = String(ev.target.result || '');
          updateCount();
        }
      };
      reader.readAsText(file, 'UTF-8');
    });

    tplBtn?.addEventListener('click', () => {
      const csvSample = [
        'Nombre,Cargo,Empresa,Dia,Mes',
        'María Fernanda Rojas,Directora Académica,Colegio Domingo Savio,15,12',
        'Jorge Luis Camacho,Jefe de Sistemas,UPDS,16,12',
        'Ricardo Vaca,Coordinador de Ventas,Play Land,20,12'
      ].join('\n');
      const blob = new Blob(['\uFEFF' + csvSample], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'plantilla-cumpleanos-grupo-pacheco.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    });
  },

  bindMediaControls(mode, fallbackIcon = 'ri-apps-2-line') {
    const fileInput = document.querySelector('#m-file-input');
    const urlInput = document.querySelector('#m-logo-url');
    const removeBtn = document.querySelector('#m-remove-logo');
    const previewTile = document.querySelector('#m-preview-tile');
    const previewImg = document.querySelector('#m-preview-img');
    const previewIcon = document.querySelector('#m-preview-icon');

    const showImage = (src) => {
      if (previewTile) {
        previewTile.classList.add('unit-preview');
        previewTile.style.background = '';
      }
      if (previewImg) {
        previewImg.src = src;
        previewImg.style.display = 'block';
      }
      if (previewIcon) previewIcon.style.display = 'none';
      if (removeBtn) removeBtn.style.display = 'inline-flex';
    };

    const showDefault = () => {
      if (mode === 'sistema' && previewTile) {
        previewTile.classList.remove('unit-preview');
        previewTile.style.background = '#009B8E';
      }
      if (previewImg) {
        previewImg.src = '';
        previewImg.style.display = 'none';
      }
      if (previewIcon) {
        previewIcon.style.display = 'block';
        if (mode === 'sistema') previewIcon.className = this.selectedIcon || fallbackIcon;
      }
      this.pendingLogoVal = '';
      if (urlInput) urlInput.value = '';
      if (fileInput) fileInput.value = '';
      if (removeBtn) removeBtn.style.display = 'none';
    };

    fileInput?.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      if (file.size > 1.5 * 1024 * 1024) {
        this.toast('La imagen no debe superar 1.5 MB.', 'error');
        return;
      }
      const reader = new FileReader();
      reader.onload = (ev) => {
        this.pendingLogoVal = ev.target.result;
        if (urlInput) urlInput.value = '';
        showImage(ev.target.result);
      };
      reader.readAsDataURL(file);
    });

    urlInput?.addEventListener('input', (e) => {
      const val = e.target.value.trim();
      if (val) {
        this.pendingLogoVal = val;
        showImage(val);
      } else {
        showDefault();
      }
    });

    removeBtn?.addEventListener('click', showDefault);
  },

  handleModalSubmit() {
    if (this.modalMode === 'sistema') {
      const nombre = document.querySelector('#m-sys-name').value.trim();
      const tipo = document.querySelector('#m-sys-type').value;
      const url = document.querySelector('#m-sys-url').value.trim();
      const descripcion = document.querySelector('#m-sys-desc').value.trim();
      const logoUrl = document.querySelector('#m-logo-url').value.trim();
      const logoImg = this.pendingLogoVal || logoUrl || '';

      if (!nombre || !url || !descripcion) {
        this.toast('Complete los campos obligatorios (*).', 'error');
        return;
      }

      const defaultColor = tipo === 'M365' ? '#0078D4' : (tipo === 'Externo' ? '#0284C7' : '#009B8E');
      const payload = {
        nombre,
        tipo,
        url,
        descripcion,
        icono: this.selectedIcon || 'ri-apps-2-line',
        logo_img: logoImg,
        color: defaultColor
      };

      if (this.editingId) {
        window.PachecoStore.updateSistema(this.editingId, payload);
        this.toast(`Sistema "${nombre}" actualizado.`, 'success');
      } else {
        window.PachecoStore.addSistema(payload);
        this.toast(`Sistema "${nombre}" agregado.`, 'success');
      }
    } else if (this.modalMode === 'unidad') {
      const nombre = document.querySelector('#m-unit-name').value.trim();
      const categoria = document.querySelector('#m-unit-cat').value;
      const url = document.querySelector('#m-unit-url').value.trim();
      const descripcion = document.querySelector('#m-unit-desc').value.trim();
      const logoUrl = document.querySelector('#m-logo-url').value.trim();
      const logoImg = this.pendingLogoVal || logoUrl || '';

      if (!nombre || !descripcion) {
        this.toast('Complete el nombre y la descripción de la unidad.', 'error');
        return;
      }

      const payload = { nombre, categoria, url, descripcion, logo_img: logoImg };
      if (this.editingId) {
        window.PachecoStore.updateUnidad(this.editingId, payload);
        this.toast(`Unidad "${nombre}" actualizada.`, 'success');
      } else {
        window.PachecoStore.addUnidad(payload);
        this.toast(`Unidad "${nombre}" agregada.`, 'success');
      }
    } else if (this.modalMode === 'comunicado') {
      const ambito = document.querySelector('#m-com-ambito').value;
      const fecha = document.querySelector('#m-com-fecha').value.trim();
      const titulo = document.querySelector('#m-com-titulo').value.trim();
      const area = document.querySelector('#m-com-area').value.trim();
      const resumen = document.querySelector('#m-com-resumen').value.trim();
      const contenido = document.querySelector('#m-com-contenido').value.trim() || resumen;
      const destacado = document.querySelector('#m-com-destacado').checked;
      const payload = { ambito, fecha, titulo, area, resumen, contenido, destacado };

      if (this.editingId) {
        window.PachecoStore.updateComunicado(this.editingId, payload);
        this.toast('Comunicado actualizado.', 'success');
      } else {
        window.PachecoStore.addComunicado(payload);
        this.toast('Comunicado publicado en el portal.', 'success');
      }
    } else if (this.modalMode === 'agenda') {
      const dia = String(parseInt(document.querySelector('#m-ag-dia').value, 10) || 1).padStart(2, '0');
      const mes = document.querySelector('#m-ag-mes').value.trim().toUpperCase();
      const titulo = document.querySelector('#m-ag-titulo').value.trim();
      const hora = document.querySelector('#m-ag-hora').value.trim();
      const lugar = document.querySelector('#m-ag-lugar').value.trim();
      const area = document.querySelector('#m-ag-area').value.trim();
      const detalle = document.querySelector('#m-ag-detalle').value.trim();
      const payload = { dia, mes, titulo, hora, lugar, area, detalle };

      if (this.editingId) {
        window.PachecoStore.updateAgenda(this.editingId, payload);
        this.toast('Evento de agenda actualizado.', 'success');
      } else {
        window.PachecoStore.addAgenda(payload);
        this.toast('Evento agregado a la Agenda.', 'success');
      }
    } else if (this.modalMode === 'cumpleano') {
      const nombre = document.querySelector('#m-cum-nombre').value.trim();
      const cargo = document.querySelector('#m-cum-cargo').value.trim();
      const empresa = document.querySelector('#m-cum-empresa').value.trim();
      const dia = parseInt(document.querySelector('#m-cum-dia').value, 10);
      const mes = parseInt(document.querySelector('#m-cum-mes').value, 10);
      const payload = { nombre, cargo, empresa, dia, mes, activo: true };

      if (this.editingId) {
        window.PachecoStore.updateCumpleano(this.editingId, payload);
        this.toast(`Cumpleaños actualizado: ${nombre}.`, 'success');
      } else {
        window.PachecoStore.addCumpleano(payload);
        this.toast(`Cumpleaños agregado: ${nombre}.`, 'success');
      }
    } else if (this.modalMode === 'csv-cumpleanos') {
      const parsed = this.parseCsvBirthdays(document.querySelector('#m-csv-text').value);
      if (!parsed.length) {
        this.toast('No se encontraron filas válidas. Usa: Nombre, Cargo, Empresa, Día, Mes', 'error');
        return;
      }
      window.PachecoStore.replaceCumpleanos(parsed);
      this.toast(`Se importaron ${parsed.length} cumpleaños activos.`, 'success');
    } else if (this.modalMode === 'responsable') {
      const payload = {
        seccion: document.querySelector('#m-resp-seccion').value.trim(),
        titular: document.querySelector('#m-resp-titular').value.trim(),
        suplente: document.querySelector('#m-resp-suplente').value.trim(),
        ultima_revision: document.querySelector('#m-resp-fecha').value,
        frecuencia: document.querySelector('#m-resp-freq').value
      };
      if (this.editingId) {
        window.PachecoStore.updateResponsable(this.editingId, payload);
        this.toast('Responsable actualizado.', 'success');
      } else {
        window.PachecoStore.addResponsable(payload);
        this.toast('Responsable agregado.', 'success');
      }
    } else if (this.modalMode === 'objetivo') {
      const avance = Math.max(0, Math.min(100, parseInt(document.querySelector('#m-obj-avance').value, 10) || 0));
      const peso = Math.max(1, Math.min(100, parseInt(document.querySelector('#m-obj-peso').value, 10) || 10));
      const estadoSelect = document.querySelector('#m-obj-estado').value;
      const payload = {
        titulo: document.querySelector('#m-obj-titulo').value.trim(),
        indicador: document.querySelector('#m-obj-indicador').value.trim(),
        peso,
        avance,
        estado: avance >= 100 ? 'Cumplido' : estadoSelect
      };
      if (this.editingId) {
        window.PachecoStore.updateObjetivo(this.editingId, payload);
        this.toast('Objetivo de desempeño actualizado.', 'success');
      } else {
        window.PachecoStore.addObjetivo(payload);
        this.toast('Objetivo de desempeño agregado.', 'success');
      }
    }

    this.closeModal();
    this.renderAll();
  },

  deleteSistema(id) {
    const sys = window.PachecoStore.get().sistemas.find(s => s.id === id);
    if (!sys) return;
    this.openConfirm(
      '¿Eliminar este sistema?',
      `Se quitará el acceso "${sys.nombre}" del hub de sistemas del portal.`,
      () => {
        window.PachecoStore.deleteSistema(id);
        this.toast(`Sistema eliminado: ${sys.nombre}`, 'success');
        this.renderAll();
      }
    );
  },

  deleteUnidad(id) {
    const unit = window.PachecoStore.get().unidades.find(u => u.id === id);
    if (!unit) return;
    this.openConfirm(
      '¿Eliminar esta unidad?',
      `Se quitará "${unit.nombre}" del listado de Unidades Estratégicas del holding.`,
      () => {
        window.PachecoStore.deleteUnidad(id);
        this.toast(`Unidad eliminada: ${unit.nombre}`, 'success');
        this.renderAll();
      }
    );
  },

  /* ================= COMUNICADOS, AGENDA, CUMPLEAÑOS Y RESPONSABLES ================= */
  renderNovedadesTab() {
    const db = window.PachecoStore.get();
    const nov = db.novedades || { mostrar_agenda: true, comunicados: [], agenda: [] };

    const toggleEl = document.querySelector('#toggle-mostrar-agenda');
    if (toggleEl) {
      toggleEl.checked = nov.mostrar_agenda !== false;
      if (!toggleEl.dataset.bound) {
        toggleEl.addEventListener('change', () => {
          window.PachecoStore.toggleAgenda(toggleEl.checked);
          this.toast(toggleEl.checked ? 'Agenda visible en el portal.' : 'Agenda ocultada del portal.', 'success');
        });
        toggleEl.dataset.bound = '1';
      }
    }

    const comBody = document.querySelector('#tbody-comunicados');
    if (comBody) {
      let list = [...(nov.comunicados || [])];
      if (this.comSearch) {
        const q = this.comSearch;
        list = list.filter(c =>
          (c.titulo || '').toLowerCase().includes(q) ||
          (c.area || '').toLowerCase().includes(q) ||
          (c.ambito || '').toLowerCase().includes(q)
        );
      }

      comBody.innerHTML = list.length ? list.map(c => `
        <tr>
          <td><span class="type-badge slate">${this.escapeHtml(c.ambito || 'Grupo')}</span></td>
          <td>
            <div class="cell-title">
              ${this.escapeHtml(c.titulo)}
              ${c.destacado ? '<span class="type-badge featured">Destacado</span>' : ''}
            </div>
            <div class="cell-desc">${this.escapeHtml(c.resumen || '')}</div>
          </td>
          <td>${this.escapeHtml(c.area || '-')}</td>
          <td><span class="date-chip-cms">${this.escapeHtml(c.fecha || '-')}</span></td>
          <td>
            <div class="table-actions">
              <button type="button" class="action-btn edit" data-action="edit-com" data-id="${this.escapeHtml(c.id)}" title="Editar comunicado">
                <i class="ri-edit-line"></i>
              </button>
              <button type="button" class="action-btn delete" data-action="del-com" data-id="${this.escapeHtml(c.id)}" title="Eliminar comunicado">
                <i class="ri-delete-bin-line"></i>
              </button>
            </div>
          </td>
        </tr>
      `).join('') : '<tr class="empty-table-row"><td colspan="5">No se encontraron comunicados.</td></tr>';

      comBody.querySelectorAll('[data-action="edit-com"]').forEach(btn => {
        btn.addEventListener('click', () => this.openModal('comunicado', btn.getAttribute('data-id')));
      });
      comBody.querySelectorAll('[data-action="del-com"]').forEach(btn => {
        btn.addEventListener('click', () => this.deleteComunicado(btn.getAttribute('data-id')));
      });
    }

    const agBody = document.querySelector('#tbody-agenda');
    if (agBody) {
      const list = nov.agenda || [];
      agBody.innerHTML = list.length ? list.map(a => `
        <tr>
          <td><span class="date-chip-cms">${this.escapeHtml(a.dia)} ${this.escapeHtml(a.mes)}</span></td>
          <td>
            <div class="cell-title">${this.escapeHtml(a.titulo)}</div>
            ${a.detalle ? `<div class="cell-desc">${this.escapeHtml(a.detalle)}</div>` : ''}
          </td>
          <td>${this.escapeHtml([a.hora, a.lugar].filter(Boolean).join(' · '))}</td>
          <td>${this.escapeHtml(a.area || '-')}</td>
          <td>
            <div class="table-actions">
              <button type="button" class="action-btn edit" data-action="edit-ag" data-id="${this.escapeHtml(a.id)}" title="Editar evento">
                <i class="ri-edit-line"></i>
              </button>
              <button type="button" class="action-btn delete" data-action="del-ag" data-id="${this.escapeHtml(a.id)}" title="Eliminar evento">
                <i class="ri-delete-bin-line"></i>
              </button>
            </div>
          </td>
        </tr>
      `).join('') : '<tr class="empty-table-row"><td colspan="5">No hay eventos registrados en la agenda.</td></tr>';

      agBody.querySelectorAll('[data-action="edit-ag"]').forEach(btn => {
        btn.addEventListener('click', () => this.openModal('agenda', btn.getAttribute('data-id')));
      });
      agBody.querySelectorAll('[data-action="del-ag"]').forEach(btn => {
        btn.addEventListener('click', () => this.deleteAgenda(btn.getAttribute('data-id')));
      });
    }
  },

  renderCumpleanosTab() {
    const db = window.PachecoStore.get();
    let list = [...(db.cumpleanos || [])];
    if (this.cumSearch) {
      const q = this.cumSearch;
      list = list.filter(c =>
        (c.nombre || '').toLowerCase().includes(q) ||
        (c.cargo || '').toLowerCase().includes(q) ||
        (c.empresa || '').toLowerCase().includes(q)
      );
    }

    const tbody = document.querySelector('#tbody-cumpleanos');
    if (!tbody) return;

    tbody.innerHTML = list.length ? list.map(c => {
      const mesLabel = MONTHS_SHORT[(Number(c.mes) || 1) - 1] || String(c.mes).padStart(2, '0');
      return `
        <tr>
          <td><div class="cell-title">${this.escapeHtml(c.nombre)}</div></td>
          <td>${this.escapeHtml(c.cargo)}</td>
          <td><span class="type-badge slate">${this.escapeHtml(c.empresa)}</span></td>
          <td><span class="date-chip-cms">${String(c.dia).padStart(2, '0')} ${mesLabel}</span></td>
          <td>
            <div class="table-actions">
              <button type="button" class="action-btn edit" data-action="edit-cum" data-id="${this.escapeHtml(c.id)}" title="Editar cumpleaños">
                <i class="ri-edit-line"></i>
              </button>
              <button type="button" class="action-btn delete" data-action="del-cum" data-id="${this.escapeHtml(c.id)}" title="Dar de baja">
                <i class="ri-delete-bin-line"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('') : '<tr class="empty-table-row"><td colspan="5">No se encontraron cumpleaños registrados.</td></tr>';

    tbody.querySelectorAll('[data-action="edit-cum"]').forEach(btn => {
      btn.addEventListener('click', () => this.openModal('cumpleano', btn.getAttribute('data-id')));
    });
    tbody.querySelectorAll('[data-action="del-cum"]').forEach(btn => {
      btn.addEventListener('click', () => this.deleteCumpleano(btn.getAttribute('data-id')));
    });
  },

  renderResponsablesTab() {
    const db = window.PachecoStore.get();
    const list = db.responsables || [];
    const tbody = document.querySelector('#tbody-responsables');
    if (!tbody) return;

    tbody.innerHTML = list.length ? list.map(r => `
      <tr>
        <td><div class="cell-title">${this.escapeHtml(r.seccion)}</div></td>
        <td>${this.escapeHtml(r.titular)}</td>
        <td>${this.escapeHtml(r.suplente)}</td>
        <td><span class="date-chip-cms">${this.escapeHtml(r.ultima_revision)}</span></td>
        <td><span class="type-badge">${this.escapeHtml(r.frecuencia || 'Mensual')}</span></td>
        <td>
          <div class="table-actions">
            <button type="button" class="action-btn edit" data-action="edit-resp" data-id="${this.escapeHtml(r.id)}" title="Editar responsable">
              <i class="ri-edit-line"></i>
            </button>
            <button type="button" class="action-btn delete" data-action="del-resp" data-id="${this.escapeHtml(r.id)}" title="Eliminar responsable">
              <i class="ri-delete-bin-line"></i>
            </button>
          </div>
        </td>
      </tr>
    `).join('') : '<tr class="empty-table-row"><td colspan="6">Sin responsables registrados.</td></tr>';

    tbody.querySelectorAll('[data-action="edit-resp"]').forEach(btn => {
      btn.addEventListener('click', () => this.openModal('responsable', btn.getAttribute('data-id')));
    });
    tbody.querySelectorAll('[data-action="del-resp"]').forEach(btn => {
      btn.addEventListener('click', () => this.deleteResponsable(btn.getAttribute('data-id')));
    });
  },

  deleteComunicado(id) {
    const item = (window.PachecoStore.get().novedades?.comunicados || []).find(c => c.id === id);
    this.openConfirm(
      '¿Eliminar este comunicado?',
      `El aviso "${item?.titulo || ''}" dejará de mostrarse en el centro de comunicados.`,
      () => {
        window.PachecoStore.deleteComunicado(id);
        this.toast('Comunicado eliminado.', 'success');
        this.renderAll();
      }
    );
  },

  deleteAgenda(id) {
    const item = (window.PachecoStore.get().novedades?.agenda || []).find(a => a.id === id);
    this.openConfirm(
      '¿Eliminar este evento?',
      `Se quitará "${item?.titulo || ''}" de la Agenda Institucional.`,
      () => {
        window.PachecoStore.deleteAgenda(id);
        this.toast('Evento eliminado de la agenda.', 'success');
        this.renderAll();
      }
    );
  },

  deleteCumpleano(id) {
    const item = (window.PachecoStore.get().cumpleanos || []).find(c => c.id === id);
    this.openConfirm(
      '¿Dar de baja este cumpleaños?',
      `Se retirará a "${item?.nombre || ''}" de la lista de cumpleaños del portal.`,
      () => {
        window.PachecoStore.deleteCumpleano(id);
        this.toast('Registro dado de baja.', 'success');
        this.renderAll();
      }
    );
  },

  deleteResponsable(id) {
    const item = (window.PachecoStore.get().responsables || []).find(r => r.id === id);
    this.openConfirm(
      '¿Eliminar este responsable?',
      `Se eliminará la asignación de la sección "${item?.seccion || ''}".`,
      () => {
        window.PachecoStore.deleteResponsable(id);
        this.toast('Responsable eliminado.', 'success');
        this.renderAll();
      }
    );
  },

  /* ================= GESTIÓN HUMANA (PERFIL, FUNCIONES Y OBJETIVOS) ================= */
  renderGestionHumanaTab() {
    const db = window.PachecoStore.get();
    const gh = db.gestion_humana || { colaborador: {}, manual_funciones: { funciones: [] }, objetivos: [] };

    const cargoEl = document.querySelector('#input-gh-cargo');
    const areaEl = document.querySelector('#input-gh-area');
    const propEl = document.querySelector('#input-gh-proposito');
    if (cargoEl) cargoEl.value = gh.colaborador?.cargo || '';
    if (areaEl) areaEl.value = gh.colaborador?.area || '';
    if (propEl) propEl.value = gh.manual_funciones?.proposito_puesto || '';

    this.renderGhFunctionsInputs(gh.manual_funciones?.funciones || []);

    const tbody = document.querySelector('#tbody-objetivos');
    if (!tbody) return;
    const objetivos = gh.objetivos || [];

    tbody.innerHTML = objetivos.length ? objetivos.map(obj => {
      const done = obj.avance >= 100 || obj.estado === 'Cumplido';
      return `
        <tr>
          <td>
            <div class="cell-title">${this.escapeHtml(obj.titulo)}</div>
            <div class="cell-desc">Meta: ${this.escapeHtml(obj.indicador || '')}</div>
          </td>
          <td><span class="type-badge slate">${this.escapeHtml(obj.peso)}%</span></td>
          <td>
            <div class="mini-progress-wrap">
              <div class="mini-progress-track">
                <div class="mini-progress-fill" style="width: ${Math.min(100, Math.max(0, Number(obj.avance) || 0))}%;"></div>
              </div>
              <span class="mini-progress-pct">${this.escapeHtml(obj.avance)}%</span>
            </div>
          </td>
          <td>
            <span class="type-badge ${done ? '' : 'm365'}">${this.escapeHtml(obj.estado || (done ? 'Cumplido' : 'En curso'))}</span>
          </td>
          <td>
            <div class="table-actions">
              <button type="button" class="action-btn edit" data-action="edit-obj" data-id="${this.escapeHtml(obj.id)}" title="Editar objetivo">
                <i class="ri-edit-line"></i>
              </button>
              <button type="button" class="action-btn delete" data-action="del-obj" data-id="${this.escapeHtml(obj.id)}" title="Eliminar objetivo">
                <i class="ri-delete-bin-line"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('') : '<tr class="empty-table-row"><td colspan="5">No hay objetivos de desempeño registrados.</td></tr>';

    tbody.querySelectorAll('[data-action="edit-obj"]').forEach(btn => {
      btn.addEventListener('click', () => this.openModal('objetivo', btn.getAttribute('data-id')));
    });
    tbody.querySelectorAll('[data-action="del-obj"]').forEach(btn => {
      btn.addEventListener('click', () => this.deleteObjetivo(btn.getAttribute('data-id')));
    });
  },

  renderGhFunctionsInputs(list = []) {
    const container = document.querySelector('#gh-fn-editor-list');
    if (!container) return;
    const rows = list.length ? list : [''];
    container.innerHTML = rows.map((fn, idx) => `
      <div class="gh-fn-editor-row">
        <input type="text" class="form-control gh-fn-input" value="${this.escapeHtml(fn)}" placeholder="Describe una función o responsabilidad clave..." required>
        <button type="button" class="action-btn delete gh-fn-remove" data-idx="${idx}" title="Quitar función">
          <i class="ri-delete-bin-line"></i>
        </button>
      </div>
    `).join('');

    container.querySelectorAll('.gh-fn-remove').forEach(btn => {
      btn.addEventListener('click', () => {
        const allInputs = Array.from(container.querySelectorAll('.gh-fn-input')).map(i => i.value);
        if (allInputs.length <= 1) {
          this.toast('Debe quedar al menos una función registrada.', 'error');
          return;
        }
        allInputs.splice(Number(btn.getAttribute('data-idx')), 1);
        this.renderGhFunctionsInputs(allInputs);
      });
    });
  },

  bindGestionHumanaForm() {
    document.querySelector('#btn-add-gh-fn')?.addEventListener('click', () => {
      const container = document.querySelector('#gh-fn-editor-list');
      if (!container) return;
      const current = Array.from(container.querySelectorAll('.gh-fn-input')).map(i => i.value);
      current.push('');
      this.renderGhFunctionsInputs(current);
      const inputs = container.querySelectorAll('.gh-fn-input');
      inputs[inputs.length - 1]?.focus();
    });

    document.querySelector('#form-gh-perfil')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const cargo = document.querySelector('#input-gh-cargo').value.trim();
      const area = document.querySelector('#input-gh-area').value.trim();
      const proposito_puesto = document.querySelector('#input-gh-proposito').value.trim();
      const funciones = Array.from(document.querySelectorAll('.gh-fn-input'))
        .map(i => i.value.trim())
        .filter(Boolean);

      if (!cargo || !area || !proposito_puesto || !funciones.length) {
        this.toast('Completa cargo, área, propósito y al menos una función.', 'error');
        return;
      }
      window.PachecoStore.updateGestionHumanaPerfil({ cargo, area, proposito_puesto, funciones });
      this.toast('Manual de funciones y perfil actualizados.', 'success');
    });
  },

  deleteObjetivo(id) {
    const item = (window.PachecoStore.get().gestion_humana?.objetivos || []).find(o => o.id === id);
    this.openConfirm(
      '¿Eliminar este objetivo?',
      `Se quitará "${item?.titulo || ''}" de Mis Objetivos de Desempeño.`,
      () => {
        window.PachecoStore.deleteObjetivo(id);
        this.toast('Objetivo eliminado.', 'success');
        this.renderGestionHumanaTab();
      }
    );
  },

  /* ================= MISIÓN, VISIÓN & GESTIÓN DOCUMENTAL ================= */
  loadInstitutionalValues() {
    const { empresa, gestion_documental } = window.PachecoStore.get();
    const mEl = document.querySelector('#input-mision');
    const vEl = document.querySelector('#input-vision');
    const gdTitle = document.querySelector('#input-gd-titulo');
    const gdSub = document.querySelector('#input-gd-sub');
    const gdUrl = document.querySelector('#input-gd-url');
    const testBtn = document.querySelector('#btn-test-gd-url');

    if (mEl && empresa?.mision) mEl.value = empresa.mision;
    if (vEl && empresa?.vision) vEl.value = empresa.vision;
    if (gdTitle && gestion_documental?.titulo) gdTitle.value = gestion_documental.titulo;
    if (gdSub && gestion_documental?.subtitulo) gdSub.value = gestion_documental.subtitulo;
    if (gdUrl && gestion_documental?.url) {
      gdUrl.value = gestion_documental.url;
      if (testBtn) testBtn.setAttribute('href', gestion_documental.url);
    }
  },

  bindInstitutionalForm() {
    const gdUrl = document.querySelector('#input-gd-url');
    const testBtn = document.querySelector('#btn-test-gd-url');
    gdUrl?.addEventListener('input', () => {
      const val = gdUrl.value.trim();
      if (testBtn) testBtn.setAttribute('href', val || '#');
    });

    document.querySelector('#form-institucional')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const mision = document.querySelector('#input-mision').value.trim();
      const vision = document.querySelector('#input-vision').value.trim();
      const gdTitulo = document.querySelector('#input-gd-titulo')?.value.trim();
      const gdSub = document.querySelector('#input-gd-sub')?.value.trim();
      const gdUrlVal = document.querySelector('#input-gd-url')?.value.trim();

      window.PachecoStore.updateMisionVision(mision, vision);
      if (gdUrlVal) {
        window.PachecoStore.updateGestionDocumental({
          titulo: gdTitulo || 'Gestión Documental Corporativa',
          subtitulo: gdSub || 'Procedimientos, políticas y formularios vigentes',
          url: gdUrlVal
        });
      }
      this.toast('Identidad y enlace de Gestión Documental guardados.', 'success');
    });
  },

  /* ================= TOAST ================= */
  toast(message, type = 'success') {
    const container = document.querySelector('#toast-container');
    if (!container) return;

    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `
      <i class="${type === 'success' ? 'ri-checkbox-circle-fill' : 'ri-error-warning-fill'}"></i>
      <span>${this.escapeHtml(message)}</span>
    `;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }
};

document.addEventListener('DOMContentLoaded', () => AdminPage.init());
