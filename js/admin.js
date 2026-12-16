/**
 * Grupo Pacheco (Corporación Domingo Savio)
 * Módulo del Panel de Control CMS Independiente (admin.html)
 * Gestiona Sistemas, Unidades del Holding, Misión/Visión y Respaldo JSON
 */

const TAB_META = {
  'tab-sistemas': {
    title: 'Sistemas & Intranet',
    subtitle: 'Administra los accesos directos, enlaces y descripciones del hub digital.'
  },
  'tab-unidades': {
    title: 'Unidades del Holding',
    subtitle: 'Gestiona las empresas, colegios, clínicas y alianzas estratégicas del grupo.'
  },
  'tab-novedades': {
    title: 'Novedades & Agenda',
    subtitle: 'Publica comunicados del Grupo y gestiona los próximos eventos institucionales.'
  },
  'tab-cumpleanos': {
    title: 'Cumpleaños',
    subtitle: 'Carga individual o masiva (CSV) sin año para el bloque semanal.'
  },
  'tab-responsables': {
    title: 'Responsables de Actualización',
    subtitle: 'Asigna titular, suplente y fecha de revisión por cada sección.'
  },
  'tab-institucional': {
    title: 'Identidad & Gestión Documental',
    subtitle: 'Actualiza Misión, Visión y el enlace oficial de Gestión Documental.'
  }
};

const TYPE_LABELS = {
  Interno: 'Sistema Interno',
  Externo: 'ERP / Externo',
  M365: 'Documentación & M365'
};

const CATEGORY_LABELS = {
  Educacion: 'Educación',
  Salud: 'Salud',
  Entretenimiento: 'Entretenimiento',
  Inmobiliario: 'Inmobiliario',
  Hoteleria: 'Hotelería'
};

const AdminPage = {
  activeTab: 'tab-sistemas',
  sysSearch: '',
  sysTypeFilter: 'todos',
  unitSearch: '',
  unitCatFilter: 'todos',
  modalMode: null, // 'sistema' | 'unidad'
  editingId: null,
  pendingLogoVal: '',

  init() {
    window.PachecoStore.init();
    this.setupTheme();
    this.bindNavigation();
    this.bindFilters();
    this.bindModal();
    this.bindInstitutionalForm();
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
        }
        closeSidebar();
      });
    });
  },

  /* ================= BUSCADORES Y FILTROS ================= */
  bindFilters() {
    const sysSearchEl = document.querySelector('#search-sistemas');
    sysSearchEl?.addEventListener('input', (e) => {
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

    const unitSearchEl = document.querySelector('#search-unidades');
    unitSearchEl?.addEventListener('input', (e) => {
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

    document.querySelector('#btn-new-sistema')?.addEventListener('click', () => this.openModal('sistema', null));
    document.querySelector('#btn-new-unidad')?.addEventListener('click', () => this.openModal('unidad', null));
    document.querySelector('#btn-new-comunicado')?.addEventListener('click', () => this.openModal('comunicado', null));
    document.querySelector('#btn-new-agenda')?.addEventListener('click', () => this.openModal('agenda', null));
    document.querySelector('#btn-new-cumpleano')?.addEventListener('click', () => this.openModal('cumpleano', null));
    document.querySelector('#btn-csv-cumpleanos')?.addEventListener('click', () => this.openModal('csv-cumpleanos', null));
    document.querySelector('#btn-new-responsable')?.addEventListener('click', () => this.openModal('responsable', null));
  },

  /* ================= RENDERIZADO DE TABLAS ================= */
  renderAll() {
    this.renderSystemsTable();
    this.renderUnitsTable();
    this.renderNovedadesTab();
    this.renderCumpleanosTab();
    this.renderResponsablesTab();
    this.loadInstitutionalValues();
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
        : `<i class="${this.escapeHtml(sys.icono || 'ri-link-m')}"></i>`;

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
              <button type="button" class="action-btn edit" data-action="edit-sys" data-id="${this.escapeHtml(sys.id)}" title="Editar">
                <i class="ri-edit-line"></i>
              </button>
              <button type="button" class="action-btn delete" data-action="del-sys" data-id="${this.escapeHtml(sys.id)}" title="Eliminar">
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

    tbody.innerHTML = list.map(unit => `
      <tr>
        <td>
          <div class="table-unit-logo">
            <img src="${this.escapeHtml(unit.logo_img || 'assets/images/Logo.jpeg')}" alt="${this.escapeHtml(unit.nombre)}">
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
          <a href="${this.escapeHtml(unit.url || '#')}" target="_blank" rel="noopener noreferrer" class="url-link">
            <span>${this.escapeHtml(unit.url || '')}</span>
            <i class="ri-external-link-line"></i>
          </a>
        </td>
        <td>
          <div class="table-actions">
            <button type="button" class="action-btn edit" data-action="edit-unit" data-id="${this.escapeHtml(unit.id)}" title="Editar">
              <i class="ri-edit-line"></i>
            </button>
            <button type="button" class="action-btn delete" data-action="del-unit" data-id="${this.escapeHtml(unit.id)}" title="Eliminar">
              <i class="ri-delete-bin-line"></i>
            </button>
          </div>
        </td>
      </tr>
    `).join('');

    tbody.querySelectorAll('[data-action="edit-unit"]').forEach(btn => {
      btn.addEventListener('click', () => this.openModal('unidad', btn.getAttribute('data-id')));
    });
    tbody.querySelectorAll('[data-action="del-unit"]').forEach(btn => {
      btn.addEventListener('click', () => this.deleteUnidad(btn.getAttribute('data-id')));
    });
  },

  /* ================= MODAL AMPLIO DE CREACIÓN / EDICIÓN ================= */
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
      if (e.key === 'Escape' && overlay?.classList.contains('open')) {
        this.closeModal();
      }
    });

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      this.handleModalSubmit();
    });
  },

  openResponsableModal(id) {
    this.openModal('responsable', id);
  },

  openModal(mode, id) {
    this.modalMode = mode;
    this.editingId = id;
    const db = window.PachecoStore.get();

    const item = id
      ? (mode === 'sistema'
          ? db.sistemas.find(s => s.id === id)
          : mode === 'unidad'
            ? db.unidades.find(u => u.id === id)
            : mode === 'responsable'
              ? (db.responsables || []).find(r => r.id === id)
              : null)
      : null;

    this.pendingLogoVal = item?.logo_img || '';

    const titleEl = document.querySelector('#modal-title');
    const subtitleEl = document.querySelector('#modal-subtitle');
    const formEl = document.querySelector('#modal-form');

    if (mode === 'sistema') {
      titleEl.textContent = item ? `Editar: ${item.nombre}` : 'Nuevo Sistema o Enlace';
      subtitleEl.textContent = 'Configura el acceso que aparecerá en el Hub de Sistemas.';
      formEl.innerHTML = this.buildSystemFormHtml(item);
      this.bindMediaControls('sistema', item?.icono || 'ri-link-m');
    } else if (mode === 'unidad') {
      titleEl.textContent = item ? `Editar: ${item.nombre}` : 'Nueva Unidad del Holding';
      subtitleEl.textContent = 'Configura la empresa o institución del catálogo corporativo.';
      formEl.innerHTML = this.buildUnitFormHtml(item);
      this.bindMediaControls('unidad');
    } else if (mode === 'comunicado') {
      titleEl.textContent = 'Nuevo Comunicado del Grupo';
      subtitleEl.textContent = 'Se mostrará en la sección Novedades del Grupo.';
      formEl.innerHTML = `
        <div class="form-row-2">
          <div class="form-group">
            <label class="form-label" for="m-com-ambito">Ámbito *</label>
            <input type="text" id="m-com-ambito" class="form-control" required value="Grupo" placeholder="Grupo, Educación, Salud...">
          </div>
          <div class="form-group">
            <label class="form-label" for="m-com-fecha">Fecha *</label>
            <input type="text" id="m-com-fecha" class="form-control" required value="${new Date().toLocaleDateString('es-BO')}">
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="m-com-titulo">Título *</label>
          <input type="text" id="m-com-titulo" class="form-control" required placeholder="Ej. Calendario de cierre de gestión">
        </div>
        <div class="form-group">
          <label class="form-label" for="m-com-area">Área Emisora *</label>
          <input type="text" id="m-com-area" class="form-control" required value="Comunicación corporativa">
        </div>
        <div class="form-group">
          <label class="form-label" for="m-com-resumen">Resumen *</label>
          <textarea id="m-com-resumen" class="form-control" rows="3" required placeholder="Texto breve del comunicado..."></textarea>
        </div>
        <label style="display:inline-flex; align-items:center; gap:8px; font-size:0.85rem; font-weight:600; cursor:pointer;">
          <input type="checkbox" id="m-com-destacado"> Fijar como comunicado principal destacado
        </label>
      `;
    } else if (mode === 'agenda') {
      titleEl.textContent = 'Nuevo Evento de Agenda';
      subtitleEl.textContent = 'Próximo evento institucional con fecha, lugar y área.';
      formEl.innerHTML = `
        <div class="form-row-2">
          <div class="form-group">
            <label class="form-label" for="m-ag-dia">Día (2 dígitos) *</label>
            <input type="text" id="m-ag-dia" class="form-control" required placeholder="19" maxlength="2">
          </div>
          <div class="form-group">
            <label class="form-label" for="m-ag-mes">Mes (3 letras) *</label>
            <input type="text" id="m-ag-mes" class="form-control" required value="DIC" maxlength="3">
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="m-ag-titulo">Título del Evento *</label>
          <input type="text" id="m-ag-titulo" class="form-control" required placeholder="Ej. Reunión general del Grupo">
        </div>
        <div class="form-row-2">
          <div class="form-group">
            <label class="form-label" for="m-ag-hora">Hora</label>
            <input type="text" id="m-ag-hora" class="form-control" placeholder="10:00">
          </div>
          <div class="form-group">
            <label class="form-label" for="m-ag-lugar">Lugar *</label>
            <input type="text" id="m-ag-lugar" class="form-control" required placeholder="Teams / Sala de capacitación">
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="m-ag-area">Área Organizadora *</label>
          <input type="text" id="m-ag-area" class="form-control" required placeholder="Gestión Humana / Sistemas">
        </div>
      `;
    } else if (mode === 'cumpleano') {
      titleEl.textContent = 'Nuevo Cumpleaños';
      subtitleEl.textContent = 'Solo día y mes (sin año), nombre, cargo y empresa.';
      formEl.innerHTML = `
        <div class="form-group">
          <label class="form-label" for="m-cum-nombre">Nombre Completo *</label>
          <input type="text" id="m-cum-nombre" class="form-control" required placeholder="Ej. María Fernanda Rojas">
        </div>
        <div class="form-row-2">
          <div class="form-group">
            <label class="form-label" for="m-cum-cargo">Cargo *</label>
            <input type="text" id="m-cum-cargo" class="form-control" required placeholder="Directora Académica">
          </div>
          <div class="form-group">
            <label class="form-label" for="m-cum-empresa">Empresa *</label>
            <input type="text" id="m-cum-empresa" class="form-control" required placeholder="UPDS / Colegio Domingo Savio">
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-group">
            <label class="form-label" for="m-cum-dia">Día (1-31) *</label>
            <input type="number" id="m-cum-dia" class="form-control" min="1" max="31" required>
          </div>
          <div class="form-group">
            <label class="form-label" for="m-cum-mes">Mes (1-12) *</label>
            <input type="number" id="m-cum-mes" class="form-control" min="1" max="12" required>
          </div>
        </div>
      `;
    } else if (mode === 'csv-cumpleanos') {
      titleEl.textContent = 'Carga Masiva CSV (Gestión Humana)';
      subtitleEl.textContent = 'Pega el listado mensual (Nombre,Cargo,Empresa,Dia,Mes). Reemplaza la lista actual para limpiar bajas.';
      formEl.innerHTML = `
        <div class="form-group">
          <label class="form-label" for="m-csv-text">Listado CSV (una persona por línea) *</label>
          <textarea id="m-csv-text" class="form-control" rows="7" required placeholder="María Fernanda Rojas,Directora Académica,Colegio Domingo Savio,15,12&#10;Jorge Luis Camacho,Jefe de Sistemas,UPDS,16,12"></textarea>
        </div>
      `;
    } else if (mode === 'responsable') {
      titleEl.textContent = item ? `Editar Responsable: ${item.seccion}` : 'Nuevo Responsable de Sección';
      subtitleEl.textContent = 'Define titular, suplente y fecha de revisión.';
      formEl.innerHTML = `
        <div class="form-group">
          <label class="form-label" for="m-resp-seccion">Sección *</label>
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
            <label class="form-label" for="m-resp-freq">Frecuencia</label>
            <select id="m-resp-freq" class="form-control">
              <option value="Semanal" ${item?.frecuencia === 'Semanal' ? 'selected' : ''}>Semanal</option>
              <option value="Mensual" ${!item || item?.frecuencia === 'Mensual' ? 'selected' : ''}>Mensual</option>
              <option value="Trimestral" ${item?.frecuencia === 'Trimestral' ? 'selected' : ''}>Trimestral</option>
              <option value="Semestral" ${item?.frecuencia === 'Semestral' ? 'selected' : ''}>Semestral</option>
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
      <div class="form-group">
        <label class="form-label" for="m-sys-name">Nombre del Sistema *</label>
        <input type="text" id="m-sys-name" class="form-control" required value="${this.escapeHtml(sys?.nombre || '')}" placeholder="Ej: SAP S/4HANA Cloud">
      </div>

      <div class="form-row-2">
        <div class="form-group">
          <label class="form-label" for="m-sys-type">Tipo de Sistema *</label>
          <select id="m-sys-type" class="form-control" required>
            <option value="Interno" ${tipo === 'Interno' ? 'selected' : ''}>Sistema Interno</option>
            <option value="Externo" ${tipo === 'Externo' ? 'selected' : ''}>ERP / Externo</option>
            <option value="M365" ${tipo === 'M365' ? 'selected' : ''}>Documentación & M365</option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label" for="m-sys-url">URL de Acceso *</label>
          <input type="url" id="m-sys-url" class="form-control" required value="${this.escapeHtml(sys?.url || '')}" placeholder="https://...">
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">Logotipo o Ícono del Sistema</label>
        <div class="media-upload-box">
          <div class="media-preview-tile ${hasLogo ? 'unit-preview' : ''}" id="m-preview-tile" style="${hasLogo ? '' : `background: ${this.escapeHtml(sys?.color || '#009B8E')};`}">
            <img id="m-preview-img" src="${hasLogo ? this.escapeHtml(sys.logo_img) : ''}" alt="Preview" style="${hasLogo ? '' : 'display:none;'}">
            <i id="m-preview-icon" class="${this.escapeHtml(sys?.icono || 'ri-link-m')}" style="${hasLogo ? 'display:none;' : ''}"></i>
          </div>
          <div class="media-controls">
            <label class="btn btn-outline btn-sm" style="cursor: pointer;">
              <i class="ri-upload-2-line"></i> Subir Imagen...
              <input type="file" id="m-file-input" accept="image/*" style="display: none;">
            </label>
            <button type="button" id="m-remove-logo" class="btn btn-outline btn-sm" style="${hasLogo ? '' : 'display:none;'}">
              <i class="ri-delete-bin-line"></i> Usar Ícono
            </button>
          </div>
        </div>
        <div class="form-row-2" style="margin-top: 10px;">
          <input type="text" id="m-logo-url" class="form-control" value="${this.escapeHtml(logoUrl)}" placeholder="O pegar URL/ruta de imagen...">
          <input type="text" id="m-sys-icon" class="form-control" value="${this.escapeHtml(sys?.icono || '')}" placeholder="Clase RemixIcon (ej: ri-cloud-line)">
        </div>
      </div>

      <div class="form-group" style="margin-bottom: 0;">
        <label class="form-label" for="m-sys-desc">Descripción Breve *</label>
        <textarea id="m-sys-desc" class="form-control" required placeholder="Propósito de la plataforma y usuarios habilitados...">${this.escapeHtml(sys?.descripcion || '')}</textarea>
      </div>
    `;
  },

  buildUnitFormHtml(unit) {
    const cat = unit?.categoria || 'Educacion';
    const currentLogo = unit?.logo_img || 'assets/images/Logo.jpeg';
    const logoUrl = currentLogo.startsWith('data:') ? '' : currentLogo;

    return `
      <div class="form-group">
        <label class="form-label" for="m-unit-name">Nombre de la Unidad *</label>
        <input type="text" id="m-unit-name" class="form-control" required value="${this.escapeHtml(unit?.nombre || '')}" placeholder="Ej: CardioSalud Bolivia">
      </div>

      <div class="form-row-2">
        <div class="form-group">
          <label class="form-label" for="m-unit-cat">Categoría *</label>
          <select id="m-unit-cat" class="form-control" required>
            <option value="Educacion" ${cat === 'Educacion' ? 'selected' : ''}>Educación</option>
            <option value="Salud" ${cat === 'Salud' ? 'selected' : ''}>Salud</option>
            <option value="Entretenimiento" ${cat === 'Entretenimiento' ? 'selected' : ''}>Entretenimiento</option>
            <option value="Inmobiliario" ${cat === 'Inmobiliario' ? 'selected' : ''}>Inmobiliario</option>
            <option value="Hoteleria" ${cat === 'Hoteleria' ? 'selected' : ''}>Hotelería</option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label" for="m-unit-url">URL Oficial *</label>
          <input type="url" id="m-unit-url" class="form-control" required value="${this.escapeHtml(unit?.url || '')}" placeholder="https://...">
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">Logotipo de la Unidad</label>
        <div class="media-upload-box">
          <div class="media-preview-tile unit-preview">
            <img id="m-preview-img" src="${this.escapeHtml(currentLogo)}" alt="Preview">
          </div>
          <div class="media-controls">
            <label class="btn btn-outline btn-sm" style="cursor: pointer;">
              <i class="ri-upload-2-line"></i> Subir Logo...
              <input type="file" id="m-file-input" accept="image/*" style="display: none;">
            </label>
            <button type="button" id="m-remove-logo" class="btn btn-outline btn-sm" style="${currentLogo !== 'assets/images/Logo.jpeg' ? '' : 'display:none;'}">
              <i class="ri-delete-bin-line"></i> Predeterminado
            </button>
          </div>
        </div>
        <input type="text" id="m-logo-url" class="form-control" style="margin-top: 10px;" value="${this.escapeHtml(logoUrl)}" placeholder="O pegar URL/ruta (ej: assets/images/UPDS.jpg)">
      </div>

      <div class="form-group" style="margin-bottom: 0;">
        <label class="form-label" for="m-unit-desc">Descripción Detallada *</label>
        <textarea id="m-unit-desc" class="form-control" required placeholder="Alcance, propuesta de valor y cobertura...">${this.escapeHtml(unit?.descripcion || '')}</textarea>
      </div>
    `;
  },

  bindMediaControls(mode, fallbackIcon = 'ri-link-m') {
    const fileInput = document.querySelector('#m-file-input');
    const urlInput = document.querySelector('#m-logo-url');
    const iconInput = document.querySelector('#m-sys-icon');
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
      if (mode === 'sistema') {
        if (previewTile) {
          previewTile.classList.remove('unit-preview');
          previewTile.style.background = '#009B8E';
        }
        if (previewImg) {
          previewImg.src = '';
          previewImg.style.display = 'none';
        }
        if (previewIcon) {
          previewIcon.style.display = 'block';
          previewIcon.className = (iconInput?.value.trim()) || fallbackIcon;
        }
        this.pendingLogoVal = '';
      } else {
        if (previewImg) {
          previewImg.src = 'assets/images/Logo.jpeg';
          previewImg.style.display = 'block';
        }
        this.pendingLogoVal = 'assets/images/Logo.jpeg';
      }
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

    iconInput?.addEventListener('input', (e) => {
      const cls = e.target.value.trim() || fallbackIcon;
      if (previewIcon && !this.pendingLogoVal) {
        previewIcon.className = cls;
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
      const customIcon = document.querySelector('#m-sys-icon').value.trim();
      const logoUrl = document.querySelector('#m-logo-url').value.trim();
      const logoImg = this.pendingLogoVal || logoUrl || '';

      if (!nombre || !url || !descripcion) {
        this.toast('Complete los campos obligatorios (*).', 'error');
        return;
      }

      const defaultIcon = tipo === 'M365' ? 'ri-microsoft-line' : (tipo === 'Externo' ? 'ri-cloud-line' : 'ri-apps-2-line');
      const defaultColor = tipo === 'M365' ? '#0078D4' : (tipo === 'Externo' ? '#0284C7' : '#009B8E');
      const payload = {
        nombre,
        tipo,
        url,
        descripcion,
        icono: customIcon || defaultIcon,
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
      const logoImg = this.pendingLogoVal || logoUrl || 'assets/images/Logo.jpeg';

      if (!nombre || !url || !descripcion) {
        this.toast('Complete los campos obligatorios (*).', 'error');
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
      const ambito = document.querySelector('#m-com-ambito').value.trim();
      const fecha = document.querySelector('#m-com-fecha').value.trim();
      const titulo = document.querySelector('#m-com-titulo').value.trim();
      const area = document.querySelector('#m-com-area').value.trim();
      const resumen = document.querySelector('#m-com-resumen').value.trim();
      const destacado = document.querySelector('#m-com-destacado').checked;
      window.PachecoStore.addComunicado({ ambito, fecha, titulo, area, resumen, contenido: resumen, destacado });
      this.toast('Comunicado publicado en Novedades.', 'success');
    } else if (this.modalMode === 'agenda') {
      const dia = document.querySelector('#m-ag-dia').value.trim().padStart(2, '0');
      const mes = document.querySelector('#m-ag-mes').value.trim().toUpperCase();
      const titulo = document.querySelector('#m-ag-titulo').value.trim();
      const hora = document.querySelector('#m-ag-hora').value.trim();
      const lugar = document.querySelector('#m-ag-lugar').value.trim();
      const area = document.querySelector('#m-ag-area').value.trim();
      window.PachecoStore.addAgenda({ dia, mes, titulo, hora, lugar, area });
      this.toast('Evento agregado a la Agenda.', 'success');
    } else if (this.modalMode === 'cumpleano') {
      const nombre = document.querySelector('#m-cum-nombre').value.trim();
      const cargo = document.querySelector('#m-cum-cargo').value.trim();
      const empresa = document.querySelector('#m-cum-empresa').value.trim();
      const dia = parseInt(document.querySelector('#m-cum-dia').value, 10);
      const mes = parseInt(document.querySelector('#m-cum-mes').value, 10);
      window.PachecoStore.addCumpleano({ nombre, cargo, empresa, dia, mes, activo: true });
      this.toast(`Cumpleaños agregado: ${nombre}.`, 'success');
    } else if (this.modalMode === 'csv-cumpleanos') {
      const raw = document.querySelector('#m-csv-text').value.trim();
      const parsed = raw.split(/\r?\n/).map((line, i) => {
        const parts = line.split(/[,;]/).map(p => p.trim());
        if (parts.length < 5) return null;
        const dia = parseInt(parts[3], 10);
        const mes = parseInt(parts[4], 10);
        if (!parts[0] || isNaN(dia) || isNaN(mes)) return null;
        return { id: 'cum-' + Date.now() + '-' + i, nombre: parts[0], cargo: parts[1], empresa: parts[2], dia, mes, activo: true };
      }).filter(Boolean);
      if (!parsed.length) {
        this.toast('Formato CSV inválido. Usa: Nombre,Cargo,Empresa,Dia,Mes', 'error');
        return;
      }
      window.PachecoStore.replaceCumpleanos(parsed);
      this.toast(`Se cargaron ${parsed.length} cumpleaños activos.`, 'success');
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
    }

    this.closeModal();
    this.renderAll();
  },

  deleteSistema(id) {
    const sys = window.PachecoStore.get().sistemas.find(s => s.id === id);
    if (!sys) return;
    if (confirm(`¿Eliminar el acceso "${sys.nombre}" del hub de sistemas?`)) {
      window.PachecoStore.deleteSistema(id);
      this.toast(`Sistema eliminado: ${sys.nombre}`, 'success');
      this.renderAll();
    }
  },

  deleteUnidad(id) {
    const unit = window.PachecoStore.get().unidades.find(u => u.id === id);
    if (!unit) return;
    if (confirm(`¿Eliminar la unidad "${unit.nombre}" del holding?`)) {
      window.PachecoStore.deleteUnidad(id);
      this.toast(`Unidad eliminada: ${unit.nombre}`, 'success');
      this.renderAll();
    }
  },

  /* ================= NOVEDADES, CUMPLEAÑOS Y RESPONSABLES ================= */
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
      const list = nov.comunicados || [];
      comBody.innerHTML = list.length ? list.map(c => `
        <tr>
          <td data-label="Ámbito"><span class="badge badge-info">${this.escapeHtml(c.ambito || 'Grupo')}</span></td>
          <td data-label="Título"><strong>${this.escapeHtml(c.titulo)}</strong> ${c.destacado ? '<span class="badge badge-success">Destacado</span>' : ''}</td>
          <td data-label="Área">${this.escapeHtml(c.area || '-')}</td>
          <td data-label="Fecha">${this.escapeHtml(c.fecha || '-')}</td>
          <td data-label="Acciones" style="text-align: right;">
            <button type="button" class="action-btn delete" title="Eliminar" onclick="AdminPage.deleteComunicado('${c.id}')"><i class="ri-delete-bin-6-line"></i></button>
          </td>
        </tr>
      `).join('') : '<tr><td colspan="5" style="text-align:center; padding:24px; color:var(--text-muted);">No hay comunicados registrados.</td></tr>';
    }

    const agBody = document.querySelector('#tbody-agenda');
    if (agBody) {
      const list = nov.agenda || [];
      agBody.innerHTML = list.length ? list.map(a => `
        <tr>
          <td data-label="Fecha"><strong>${this.escapeHtml(a.dia)} ${this.escapeHtml(a.mes)}</strong></td>
          <td data-label="Evento">${this.escapeHtml(a.titulo)}</td>
          <td data-label="Hora y Lugar">${this.escapeHtml([a.hora, a.lugar].filter(Boolean).join(' · '))}</td>
          <td data-label="Área">${this.escapeHtml(a.area || '-')}</td>
          <td data-label="Acciones" style="text-align: right;">
            <button type="button" class="action-btn delete" title="Eliminar" onclick="AdminPage.deleteAgenda('${a.id}')"><i class="ri-delete-bin-6-line"></i></button>
          </td>
        </tr>
      `).join('') : '<tr><td colspan="5" style="text-align:center; padding:24px; color:var(--text-muted);">No hay eventos en agenda.</td></tr>';
    }
  },

  renderCumpleanosTab() {
    const db = window.PachecoStore.get();
    const list = db.cumpleanos || [];
    const tbody = document.querySelector('#tbody-cumpleanos');
    if (!tbody) return;

    tbody.innerHTML = list.length ? list.map(c => `
      <tr>
        <td data-label="Colaborador"><strong>${this.escapeHtml(c.nombre)}</strong></td>
        <td data-label="Cargo">${this.escapeHtml(c.cargo)}</td>
        <td data-label="Empresa">${this.escapeHtml(c.empresa)}</td>
        <td data-label="Día / Mes">${String(c.dia).padStart(2, '0')} / ${String(c.mes).padStart(2, '0')}</td>
        <td data-label="Acciones" style="text-align: right;">
          <button type="button" class="action-btn delete" title="Eliminar" onclick="AdminPage.deleteCumpleano('${c.id}')"><i class="ri-delete-bin-6-line"></i></button>
        </td>
      </tr>
    `).join('') : '<tr><td colspan="5" style="text-align:center; padding:24px; color:var(--text-muted);">Sin cumpleaños registrados.</td></tr>';
  },

  renderResponsablesTab() {
    const db = window.PachecoStore.get();
    const list = db.responsables || [];
    const tbody = document.querySelector('#tbody-responsables');
    if (!tbody) return;

    tbody.innerHTML = list.length ? list.map(r => `
      <tr>
        <td data-label="Sección"><strong>${this.escapeHtml(r.seccion)}</strong></td>
        <td data-label="Titular">${this.escapeHtml(r.titular)}</td>
        <td data-label="Suplente">${this.escapeHtml(r.suplente)}</td>
        <td data-label="Última Revisión">${this.escapeHtml(r.ultima_revision)}</td>
        <td data-label="Frecuencia"><span class="badge badge-info">${this.escapeHtml(r.frecuencia || 'Mensual')}</span></td>
        <td data-label="Acciones" style="text-align: right;">
          <button type="button" class="action-btn" title="Editar" onclick="AdminPage.openResponsableModal('${r.id}')"><i class="ri-edit-line"></i></button>
          <button type="button" class="action-btn delete" title="Eliminar" onclick="AdminPage.deleteResponsable('${r.id}')"><i class="ri-delete-bin-6-line"></i></button>
        </td>
      </tr>
    `).join('') : '<tr><td colspan="6" style="text-align:center; padding:24px; color:var(--text-muted);">Sin responsables registrados.</td></tr>';
  },

  deleteComunicado(id) {
    if (confirm('¿Eliminar este comunicado?')) {
      window.PachecoStore.deleteComunicado(id);
      this.toast('Comunicado eliminado.', 'success');
      this.renderNovedadesTab();
    }
  },

  deleteAgenda(id) {
    if (confirm('¿Eliminar este evento de la agenda?')) {
      window.PachecoStore.deleteAgenda(id);
      this.toast('Evento eliminado.', 'success');
      this.renderNovedadesTab();
    }
  },

  deleteCumpleano(id) {
    if (confirm('¿Dar de baja este registro de cumpleaños?')) {
      window.PachecoStore.deleteCumpleano(id);
      this.toast('Registro eliminado.', 'success');
      this.renderCumpleanosTab();
    }
  },

  deleteResponsable(id) {
    if (confirm('¿Eliminar este responsable?')) {
      window.PachecoStore.deleteResponsable(id);
      this.toast('Responsable eliminado.', 'success');
      this.renderResponsablesTab();
    }
  },

  /* ================= MISIÓN, VISIÓN & GESTIÓN DOCUMENTAL ================= */
  loadInstitutionalValues() {
    const { empresa, gestion_documental } = window.PachecoStore.get();
    const mEl = document.querySelector('#input-mision');
    const vEl = document.querySelector('#input-vision');
    const gdTitle = document.querySelector('#input-gd-titulo');
    const gdUrl = document.querySelector('#input-gd-url');
    if (mEl && empresa?.mision) mEl.value = empresa.mision;
    if (vEl && empresa?.vision) vEl.value = empresa.vision;
    if (gdTitle && gestion_documental?.titulo) gdTitle.value = gestion_documental.titulo;
    if (gdUrl && gestion_documental?.url) gdUrl.value = gestion_documental.url;
  },

  bindInstitutionalForm() {
    document.querySelector('#form-institucional')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const mision = document.querySelector('#input-mision').value.trim();
      const vision = document.querySelector('#input-vision').value.trim();
      const gdTitulo = document.querySelector('#input-gd-titulo')?.value.trim();
      const gdUrl = document.querySelector('#input-gd-url')?.value.trim();
      window.PachecoStore.updateMisionVision(mision, vision);
      if (gdUrl) {
        window.PachecoStore.updateGestionDocumental({ titulo: gdTitulo || 'Gestión Documental Corporativa', url: gdUrl });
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
