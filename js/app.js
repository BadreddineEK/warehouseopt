/* ============================================================
   WarehouseOpt V1 — Contrôleur Principal (App)
   ============================================================ */

const App = {
  _currentPage: 'dashboard',
  _sidebarCollapsed: false,

  PAGE_TITLES: {
    dashboard:    'Dashboard — Vue Globale',
    warehouse:    'Plan Entrepôt 2D',
    palettes:     'Palettes & Stocks',
    seasonality:  'Saisonnalité & Prévisions',
    optimization: 'Optimisation IA',
    alertes:      'Centre d\'Alertes',
    config:       'Configuration'
  },

  /* ══ INIT ══ */
  init() {
    DBManager.load();
    this._bindNavigation();
    this._bindForms();
    this._bindFilters();
    this.navigate('dashboard');
    // Refresh toutes les 60s
    setInterval(() => {
      if (this._currentPage === 'dashboard') Pages.renderDashboard();
      if (this._currentPage === 'alertes')   Pages.renderAlertes();
    }, 60000);
  },

  /* ══ NAVIGATION ══ */
  navigate(page) {
    // Désactiver ancienne page
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

    // Activer nouvelle
    const pageEl = document.getElementById('page-' + page);
    const navEl  = document.querySelector(`.nav-item[data-page="${page}"]`);
    if (pageEl) pageEl.classList.add('active');
    if (navEl)  navEl.classList.add('active');

    // Titre
    const titleEl = document.getElementById('page-title');
    if (titleEl) titleEl.textContent = this.PAGE_TITLES[page] || page;

    this._currentPage = page;

    // Render page
    switch(page) {
      case 'dashboard':    Pages.renderDashboard();    break;
      case 'warehouse':    Pages.renderWarehouse();    break;
      case 'palettes':     Pages.renderPalettes();     break;
      case 'seasonality':  Pages.renderSeasonality();  break;
      case 'optimization': Pages.renderOptimization(); break;
      case 'alertes':      Pages.renderAlertes();      break;
      case 'config':       Pages.renderConfig();       break;
    }

    // Scroll top
    document.getElementById('content')?.scrollTo(0, 0);
  },

  _bindNavigation() {
    document.querySelectorAll('.nav-item[data-page]').forEach(item => {
      item.addEventListener('click', () => this.navigate(item.dataset.page));
    });
  },

  toggleSidebar() {
    this._sidebarCollapsed = !this._sidebarCollapsed;
    document.getElementById('sidebar').classList.toggle('collapsed', this._sidebarCollapsed);
    document.getElementById('main').classList.toggle('sidebar-collapsed', this._sidebarCollapsed);
  },

  /* ══ MODALS ══ */
  openModal(id) {
    const modal = document.getElementById(id);
    if (modal) {
      modal.classList.add('open');
      // Pré-remplir les selects
      Pages._populatePaletteFilters?.();
      this._populateModalSelects(id);
    }
  },

  closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) {
      modal.classList.remove('open');
      const form = modal.querySelector('form');
      if (form) form.reset();
    }
  },

  _populateModalSelects(modalId) {
    const productSelects = document.querySelectorAll('#mv-product, #pal-product');
    productSelects.forEach(sel => {
      if (sel.options.length === 0) {
        DBManager.getProducts().forEach(p => {
          const opt = document.createElement('option');
          opt.value = p.id;
          opt.textContent = p.name + ' (' + p.category + ')';
          sel.appendChild(opt);
        });
      }
    });

    const zoneSelects = document.querySelectorAll('#mv-zone, #pal-zone, #edit-pal-zone');
    zoneSelects.forEach(sel => {
      if (sel.options.length === 0) {
        DBManager.getZones().forEach(z => {
          const opt = document.createElement('option');
          opt.value = z.id;
          opt.textContent = z.name + ' — ' + z.type;
          sel.appendChild(opt);
        });
      }
    });

    // Date par défaut = aujourd'hui
    const today = new Date().toISOString().split('T')[0];
    ['mv-date', 'pal-entry'].forEach(id => {
      const el = document.getElementById(id);
      if (el && !el.value) el.value = today;
    });
  },

  /* ══ ZONE DETAIL MODAL ══ */
  showZoneDetail(zoneId) {
    const z = DBManager.getZoneStats(zoneId);
    if (!z) return;
    const palettes = DBManager.getPalettes().filter(p => p.zone === zoneId);
    const SURFACE_MAP = { EUR:0.96, ISO:1.20, DEMI:0.48, US:1.24 };

    document.getElementById('modal-zone-title').textContent = `${z.name} — ${z.type}`;
    document.getElementById('modal-zone-body').innerHTML = `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:16px;">
        <div class="card kpi" style="margin:0">
          <div class="kpi-label">Occupation</div>
          <div class="kpi-value" style="color:${Utils.getOccupationColor(z.occupation)}">${z.occupation}%</div>
          <div class="kpi-sub">${z.totalPalettes} / ${z.maxPalettes} palettes</div>
        </div>
        <div class="card kpi" style="margin:0">
          <div class="kpi-label">Surface utilisée</div>
          <div class="kpi-value">${Utils.formatSurface(z.usedSurface)}</div>
          <div class="kpi-sub">sur ${z.surface} m² total</div>
        </div>
        <div class="card kpi" style="margin:0">
          <div class="kpi-label">Température</div>
          <div class="kpi-value" style="font-size:1.2rem">${z.tempMin}°C – ${z.tempMax}°C</div>
          <div class="kpi-sub">${z.type}</div>
        </div>
        <div class="card kpi" style="margin:0">
          <div class="kpi-label">Nb familles produits</div>
          <div class="kpi-value">${[...new Set(palettes.map(p => { const prod = DBManager.getProductById(p.productId); return prod?.category||''; }))].filter(Boolean).length}</div>
          <div class="kpi-sub">catégories distinctes</div>
        </div>
      </div>
      <div class="card-title" style="margin-bottom:8px;">📦 Palettes dans cette zone (${palettes.length})</div>
      <div class="table-wrap">
        <table class="table-sm">
          <thead><tr><th>ID</th><th>Produit</th><th>Type</th><th>Qté</th><th>Poids</th><th>DLC</th></tr></thead>
          <tbody>
            ${palettes.length === 0
              ? '<tr><td colspan="6" style="text-align:center;color:var(--muted)">Zone vide</td></tr>'
              : palettes.map(p => {
                  const prod = DBManager.getProductById(p.productId);
                  const dlcStatus = Utils.getDLCStatus(p.dlc);
                  return `<tr>
                    <td><code style="font-size:.7rem;color:var(--primary)">${p.id}</code></td>
                    <td>${Utils.truncate(prod?.name||p.productId, 22)}</td>
                    <td>${Utils.tag(p.type, Utils.getPaletteTypeTag(p.type))}</td>
                    <td>${p.qty}</td>
                    <td>${Utils.formatWeight(p.weight||0)}</td>
                    <td>${dlcStatus ? Utils.tag(dlcStatus.label, dlcStatus.tag) : '—'}</td>
                  </tr>`;
                }).join('')
            }
          </tbody>
        </table>
      </div>
    `;
    this.openModal('modal-zone');
  },

  /* ══ EDIT ZONE MODAL ══ */
  openEditZoneModal(zoneId) {
    const z = DBManager.getZones().find(z => z.id === zoneId);
    if (!z) return;
    document.getElementById('edit-zone-id').value    = z.id;
    document.getElementById('edit-zone-type').value  = z.type;
    document.getElementById('edit-zone-surface').value = z.surface;
    document.getElementById('edit-zone-max').value   = z.maxPalettes;
    document.getElementById('edit-zone-tempmin').value = z.tempMin;
    document.getElementById('edit-zone-tempmax').value = z.tempMax;
    this.openModal('modal-edit-zone');
  },

  /* ══ EDIT PALETTE MODAL ══ */
  openEditPaletteModal(palId) {
    const p = DBManager.getPalettes().find(p => p.id === palId);
    if (!p) return;
    document.getElementById('edit-pal-id').value = p.id;
    document.getElementById('edit-pal-qty').value = p.qty;
    document.getElementById('edit-pal-weight').value = p.weight || '';
    document.getElementById('edit-pal-dlc').value = p.dlc || '';
    document.getElementById('edit-pal-priority').value = p.priority || 'normal';
    // Zones dans le select
    const zSel = document.getElementById('edit-pal-zone');
    if (zSel.options.length === 0) {
      DBManager.getZones().forEach(z => {
        const opt = document.createElement('option');
        opt.value = z.id; opt.textContent = z.name + ' — ' + z.type;
        zSel.appendChild(opt);
      });
    }
    zSel.value = p.zone;
    this.openModal('modal-edit-palette');
  },

  /* ══ DELETE PALETTE ══ */
  deletePalette(id) {
    if (!Utils.confirm(`Supprimer la palette ${id} ? Cette action est irréversible.`)) return;
    DBManager.deletePalette(id);
    Pages._renderPaletteTable();
    Utils.toast('Palette supprimée', 'success');
  },

  /* ══ EXPORT CSV ══ */
  handleExportCSV() {
    const palettes = DBManager.getPalettes().map(p => {
      const prod = DBManager.getProductById(p.productId);
      return {
        id: p.id,
        produit: prod?.name || p.productId,
        categorie: prod?.category || '',
        type_palette: p.type,
        zone: p.zone,
        quantite: p.qty,
        poids_kg: p.weight || 0,
        date_entree: p.entryDate,
        dlc: p.dlc || '',
        priorite: p.priority,
        operateur: p.operator,
        note: p.note || ''
      };
    });
    Utils.exportCSV(palettes, 'warehouseopt_stock_' + new Date().toISOString().split('T')[0] + '.csv');
  },

  /* ══ RESET DB ══ */
  handleResetDB() {
    if (!Utils.confirm('Réinitialiser toutes les données à l\'état démo ? Cette action est irréversible.')) return;
    DBManager.reset();
    Charts.destroyAll();
    Pages.renderDashboard();
    this.navigate('dashboard');
    Utils.toast('Données réinitialisées !', 'success');
  },

  /* ══ BIND FORMS ══ */
  _bindForms() {
    // Ajout mouvement
    document.getElementById('form-add-movement')?.addEventListener('submit', e => {
      e.preventDefault();
      const mv = {
        productId: document.getElementById('mv-product').value,
        type:      document.getElementById('mv-type').value,
        zone:      document.getElementById('mv-zone').value,
        operation: document.getElementById('mv-operation').value,
        qty:       parseInt(document.getElementById('mv-qty').value) || 1,
        date:      document.getElementById('mv-date').value,
        operator:  document.getElementById('mv-operator').value || 'Anonyme',
        note:      document.getElementById('mv-note').value || ''
      };
      if (!mv.productId || !mv.zone) { Utils.toast('Produit et zone requis', 'error'); return; }
      DBManager.addMovement(mv);
      this.closeModal('modal-add-movement');
      Pages._renderMovements?.();
      Pages.renderDashboard();
      Utils.toast('Mouvement enregistré ✅', 'success');
    });

    // Ajout palette
    document.getElementById('form-add-palette')?.addEventListener('submit', e => {
      e.preventDefault();
      const pal = {
        productId: document.getElementById('pal-product').value,
        type:      document.getElementById('pal-type').value,
        zone:      document.getElementById('pal-zone').value,
        qty:       parseInt(document.getElementById('pal-qty').value) || 1,
        weight:    parseFloat(document.getElementById('pal-weight').value) || 0,
        entryDate: document.getElementById('pal-entry').value,
        dlc:       document.getElementById('pal-dlc').value || '',
        priority:  document.getElementById('pal-priority').value,
        operator:  document.getElementById('pal-operator').value || 'Anonyme',
        note:      document.getElementById('pal-note').value || ''
      };
      if (!pal.productId || !pal.zone) { Utils.toast('Produit et zone requis', 'error'); return; }
      DBManager.addPalette(pal);
      this.closeModal('modal-add-palette');
      Pages.renderPalettes();
      Utils.toast('Palette ajoutée ✅', 'success');
    });

    // Modifier palette
    document.getElementById('form-edit-palette')?.addEventListener('submit', e => {
      e.preventDefault();
      const id = document.getElementById('edit-pal-id').value;
      DBManager.updatePalette(id, {
        zone:     document.getElementById('edit-pal-zone').value,
        qty:      parseInt(document.getElementById('edit-pal-qty').value) || 1,
        weight:   parseFloat(document.getElementById('edit-pal-weight').value) || 0,
        dlc:      document.getElementById('edit-pal-dlc').value || '',
        priority: document.getElementById('edit-pal-priority').value
      });
      this.closeModal('modal-edit-palette');
      Pages.renderPalettes();
      Utils.toast('Palette modifiée ✅', 'success');
    });

    // Modifier zone
    document.getElementById('form-edit-zone')?.addEventListener('submit', e => {
      e.preventDefault();
      const id = document.getElementById('edit-zone-id').value;
      DBManager.updateZone(id, {
        type:        document.getElementById('edit-zone-type').value,
        surface:     parseFloat(document.getElementById('edit-zone-surface').value) || 0,
        maxPalettes: parseInt(document.getElementById('edit-zone-max').value) || 1,
        tempMin:     parseFloat(document.getElementById('edit-zone-tempmin').value),
        tempMax:     parseFloat(document.getElementById('edit-zone-tempmax').value)
      });
      this.closeModal('modal-edit-zone');
      Pages.renderWarehouse();
      Utils.toast('Zone mise à jour ✅', 'success');
    });

    // Config
    document.getElementById('form-config')?.addEventListener('submit', e => {
      e.preventDefault();
      DBManager.saveConfig({
        name:          document.getElementById('conf-name').value,
        manager:       document.getElementById('conf-manager').value,
        address:       document.getElementById('conf-address').value,
        surface:       parseFloat(document.getElementById('conf-surface').value) || 5000,
        employees:     parseInt(document.getElementById('conf-employees').value) || 0,
        alertCritical: parseInt(document.getElementById('conf-alert-crit').value) || 90,
        alertWarn:     parseInt(document.getElementById('conf-alert-warn').value) || 75,
        dlcDays:       parseInt(document.getElementById('conf-dlc-days').value) || 7,
        minRotation:   parseFloat(document.getElementById('conf-min-rot').value) || 1.5
      });
      Utils.toast('Configuration sauvegardée ✅', 'success');
    });

    // Ajout produit
    document.getElementById('form-add-product')?.addEventListener('submit', e => {
      e.preventDefault();
      const prod = DBManager.addProduct({
        name:     document.getElementById('new-prod-name').value,
        category: document.getElementById('new-prod-cat').value,
        unit:     document.getElementById('new-prod-unit').value || 'unité'
      });
      this.closeModal('modal-add-product');
      // Rafraîchir les selects
      ['mv-product', 'pal-product'].forEach(id => {
        const sel = document.getElementById(id);
        if (sel) {
          const opt = document.createElement('option');
          opt.value = prod.id; opt.textContent = prod.name + ' (' + prod.category + ')';
          sel.appendChild(opt);
        }
      });
      Utils.toast('Produit ajouté : ' + prod.name, 'success');
    });

    // Fermeture modale au clic sur l'overlay
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
      overlay.addEventListener('click', e => {
        if (e.target === overlay) this.closeModal(overlay.id);
      });
    });

    // Touche ESC
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-overlay.open').forEach(m => this.closeModal(m.id));
      }
    });
  },

  /* ══ FILTRES PALETTES ══ */
  _bindFilters() {
    const searchInput = document.getElementById('pal-search');
    if (searchInput) {
      searchInput.addEventListener('input', Utils.debounce(() => Pages._renderPaletteTable(), 250));
    }
    ['pal-filter-zone', 'pal-filter-type', 'pal-filter-prio'].forEach(id => {
      document.getElementById(id)?.addEventListener('change', () => Pages._renderPaletteTable());
    });
  }
};

/* ══ DÉMARRAGE ══ */
document.addEventListener('DOMContentLoaded', () => App.init());
