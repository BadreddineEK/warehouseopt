/* ============================================================
   WarehouseOpt V1 — Renderers de pages
   ============================================================ */

const Pages = {

  /* ══════════════ DASHBOARD ══════════════ */
  renderDashboard() {
    const kpis = DBManager.getGlobalKPIs();

    // KPI 1 — occupation
    const occEl = document.getElementById('kpi-occup-val');
    const occSub = document.getElementById('kpi-occup-sub');
    if (occEl) occEl.textContent = kpis.globalOccup + '%';
    if (occSub) occSub.textContent = `${kpis.totalPal} / ${kpis.totalMax} palettes max`;

    // KPI 2 — palettes
    const palEl = document.getElementById('kpi-palettes-val');
    if (palEl) palEl.textContent = kpis.totalPal;

    // KPI 3 — DLC
    const dlcEl = document.getElementById('kpi-dlc-val');
    const dlcSub = document.getElementById('kpi-dlc-sub');
    if (dlcEl) dlcEl.textContent = kpis.dlcAlert.length;
    if (dlcSub) dlcSub.textContent = kpis.dlcAlert.length > 0 ? 'dans les ' + DBManager.getConfig().dlcDays + ' prochains jours' : 'Aucune DLC imminente';

    // KPI 4 — score
    const scoreEl = document.getElementById('kpi-score-val');
    if (scoreEl) {
      scoreEl.textContent = kpis.score + '/100';
      scoreEl.style.color = kpis.score >= 80 ? 'var(--success)' : kpis.score >= 60 ? 'var(--warning)' : 'var(--danger)';
    }

    // Zone occupation bars
    const zonesEl = document.getElementById('zone-bars');
    if (zonesEl) {
      const zones = DBManager.getAllZoneStats();
      zonesEl.innerHTML = zones.map(z => `
        <div class="zone-bar-item">
          <div class="zone-bar-label">
            <span>${z.name} <small style="color:var(--muted)">${z.type}</small></span>
            <span style="color:${Utils.getOccupationColor(z.occupation)};font-weight:700">${z.occupation}%</span>
          </div>
          <div class="progress-bar-wrap">
            <div class="progress-bar" style="width:${z.occupation}%;background:${Utils.getOccupationColor(z.occupation)};"></div>
          </div>
        </div>
      `).join('');
    }

    // Alertes dashboard
    const alertsEl = document.getElementById('dashboard-alerts');
    if (alertsEl) {
      const alerts = DBManager.getAlerts().slice(0, 4);
      alertsEl.innerHTML = alerts.length === 0
        ? '<p style="color:var(--muted);font-size:.82rem;">Aucune alerte active.</p>'
        : alerts.map(a => `
            <div class="alert alert-${a.level === 'critical' ? 'danger' : a.level === 'warning' ? 'warning' : a.level === 'success' ? 'success' : 'info'}">
              <span class="alert-icon">${a.icon}</span>
              <div class="alert-body"><b>${a.title}</b>${a.body}</div>
            </div>
          `).join('');
    }

    // Mouvements
    this._renderMovements();

    // Graphiques
    setTimeout(() => {
      Charts.renderActivity('chart-activity');
      Charts.renderZoneDonut('chart-zone-donut');
    }, 50);

    // Badge alertes
    const alertCount = DBManager.getAlerts().filter(a => a.level === 'critical' || a.level === 'warning').length;
    document.querySelectorAll('#notif-badge, #notif-badge-top').forEach(el => { el.textContent = alertCount; });
  },

  _renderMovements() {
    const tbody = document.getElementById('tbody-movements');
    if (!tbody) return;
    const movements = DBManager.getMovements().slice(0, 15);
    tbody.innerHTML = movements.map(mv => {
      const product = DBManager.getProductById(mv.productId);
      const opTag = Utils.getOperationTag(mv.operation);
      const typeTag = Utils.getPaletteTypeTag(mv.type);
      return `
        <tr>
          <td><code style="font-size:.72rem;color:var(--primary)">${mv.id}</code></td>
          <td><b>${Utils.truncate(product ? product.name : mv.productId, 28)}</b></td>
          <td>${Utils.tag(mv.type, typeTag)}</td>
          <td><span style="font-weight:600">Zone ${mv.zone}</span></td>
          <td>${Utils.tag(opTag.label, opTag.cls)}</td>
          <td><b>${mv.qty}</b></td>
          <td>${Utils.formatDate(mv.date)}</td>
          <td>${mv.operator}</td>
        </tr>`;
    }).join('');
    if (tbody.innerHTML === '') tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;color:var(--muted);padding:20px">Aucun mouvement enregistré</td></tr>';
  },

  /* ══════════════ WAREHOUSE (PLAN) ══════════════ */
  renderWarehouse() {
    const vizEl = document.getElementById('warehouse-viz');
    if (vizEl) {
      const zones = DBManager.getAllZoneStats();
      vizEl.innerHTML = zones.map(z => `
        <div class="zone-cell" style="background:${z.bg};color:${z.color};" onclick="App.showZoneDetail('${z.id}')">
          <div>
            <div class="zone-name">${z.name}</div>
            <div class="zone-type">${z.type}</div>
          </div>
          <div>
            <div class="zone-occup">${z.occupation}%</div>
            <div class="zone-pal">${z.totalPalettes} / ${z.maxPalettes} pal. · ${Utils.formatSurface(z.usedSurface)} utilisés</div>
            <div class="zone-bar"><div class="zone-bar-fill" style="width:${z.occupation}%"></div></div>
          </div>
        </div>
      `).join('');
    }

    // Tableau zones
    const tbody = document.getElementById('tbody-zones');
    if (tbody) {
      const zones = DBManager.getAllZoneStats();
      tbody.innerHTML = zones.map(z => `
        <tr>
          <td><span style="font-weight:800;color:${z.color}">${z.name}</span></td>
          <td>${z.surface} m²</td>
          <td>${z.type}</td>
          <td>
            <div style="display:flex;align-items:center;gap:8px;">
              <div class="progress-bar-wrap" style="width:80px;">
                <div class="progress-bar" style="width:${z.occupation}%;background:${Utils.getOccupationColor(z.occupation)}"></div>
              </div>
              <span style="font-weight:700;color:${Utils.getOccupationColor(z.occupation)}">${z.occupation}%</span>
            </div>
          </td>
          <td>${z.totalPalettes} / ${z.maxPalettes}</td>
          <td>${Utils.formatSurface(z.usedSurface)}</td>
          <td>${z.tempMin}°C – ${z.tempMax}°C</td>
          <td>${Utils.tag(z.occupation >= 90 ? 'Critique' : z.occupation >= 75 ? 'Élevé' : 'Normal', z.occupation >= 90 ? 'tag-red' : z.occupation >= 75 ? 'tag-yellow' : 'tag-green')}</td>
          <td><button class="btn btn-outline btn-sm" onclick="App.openEditZoneModal('${z.id}')">✏️ Modifier</button></td>
        </tr>
      `).join('');
    }
  },

  /* ══════════════ PALETTES ══════════════ */
  renderPalettes() {
    this._renderPaletteTable();
    this._refreshPaletteCharts();
    this._populatePaletteFilters();
  },

  _populatePaletteFilters() {
    const zoneFilter = document.getElementById('pal-filter-zone');
    if (zoneFilter && zoneFilter.options.length <= 1) {
      DBManager.getZones().forEach(z => {
        const opt = document.createElement('option');
        opt.value = z.id; opt.textContent = z.name;
        zoneFilter.appendChild(opt);
      });
    }
    // Produit selects dans modals
    ['mv-product', 'pal-product'].forEach(id => {
      const sel = document.getElementById(id);
      if (sel && sel.options.length === 0) {
        DBManager.getProducts().forEach(p => {
          const opt = document.createElement('option');
          opt.value = p.id; opt.textContent = p.name + ' (' + p.category + ')';
          sel.appendChild(opt);
        });
      }
    });
    ['mv-zone', 'pal-zone', 'edit-pal-zone'].forEach(id => {
      const sel = document.getElementById(id);
      if (sel && sel.options.length === 0) {
        DBManager.getZones().forEach(z => {
          const opt = document.createElement('option');
          opt.value = z.id; opt.textContent = z.name + ' — ' + z.type;
          sel.appendChild(opt);
        });
      }
    });
  },

  _renderPaletteTable(palettes = null) {
    const tbody = document.getElementById('tbody-palettes');
    if (!tbody) return;

    let data = palettes || DBManager.getPalettes();

    // Filtres
    const search = document.getElementById('pal-search')?.value?.toLowerCase() || '';
    const zoneF  = document.getElementById('pal-filter-zone')?.value || '';
    const typeF  = document.getElementById('pal-filter-type')?.value || '';
    const prioF  = document.getElementById('pal-filter-prio')?.value || '';

    if (search) data = data.filter(p => {
      const prod = DBManager.getProductById(p.productId);
      return (prod?.name||'').toLowerCase().includes(search) || p.id.toLowerCase().includes(search);
    });
    if (zoneF) data = data.filter(p => p.zone === zoneF);
    if (typeF) data = data.filter(p => p.type === typeF);
    if (prioF) data = data.filter(p => p.priority === prioF);

    const countLabel = document.getElementById('palette-count-label');
    if (countLabel) countLabel.textContent = `${data.length} résultat(s)`;

    const SURFACE_MAP = { EUR:0.96, ISO:1.20, DEMI:0.48, US:1.24 };

    tbody.innerHTML = data.map(p => {
      const product = DBManager.getProductById(p.productId);
      const typeTag = Utils.getPaletteTypeTag(p.type);
      const prioTag = Utils.getPriorityTag(p.priority);
      const dlcStatus = Utils.getDLCStatus(p.dlc);
      const surface = ((p.qty||0) * (SURFACE_MAP[p.type]||0.96)).toFixed(1);
      return `
        <tr>
          <td><code style="font-size:.72rem;color:var(--primary)">${p.id}</code></td>
          <td>
            <b>${Utils.truncate(product ? product.name : p.productId, 25)}</b>
            ${p.note ? `<div style="font-size:.7rem;color:var(--muted)">${p.note}</div>` : ''}
          </td>
          <td>${Utils.tag(p.type, typeTag)}</td>
          <td><span style="font-weight:600">Zone ${p.zone}</span></td>
          <td><b>${p.qty}</b></td>
          <td>${Utils.formatWeight(p.weight||0)}</td>
          <td>${surface} m²</td>
          <td>${Utils.formatDate(p.entryDate)}</td>
          <td>${dlcStatus ? Utils.tag(dlcStatus.label, dlcStatus.tag) : Utils.tag('—', 'tag-gray')}</td>
          <td>${Utils.tag(prioTag.label, prioTag.cls)}</td>
          <td style="display:flex;gap:4px">
            <button class="btn btn-outline btn-sm" onclick="App.openEditPaletteModal('${p.id}')">✏️</button>
            <button class="btn btn-danger btn-sm" onclick="App.deletePalette('${p.id}')">🗑️</button>
          </td>
        </tr>`;
    }).join('');

    if (tbody.innerHTML === '') tbody.innerHTML = '<tr><td colspan="11" style="text-align:center;color:var(--muted);padding:20px">Aucune palette trouvée</td></tr>';
  },

  _refreshPaletteCharts() {
    setTimeout(() => {
      Charts.renderPalettePie('chart-palette-pie');
      Charts.renderPaletteSurface('chart-palette-surface');
      Charts.renderRotation('chart-rotation');
    }, 50);
  },

  /* ══════════════ SAISONNALITÉ ══════════════ */
  renderSeasonality() {
    const season = Utils.getCurrentSeason();
    const badge = document.getElementById('current-season-badge');
    const chip = document.getElementById('season-chip');
    if (badge) { badge.textContent = season.emoji + ' ' + season.name; badge.style.background = season.color + '22'; badge.style.color = season.color; }
    if (chip) chip.textContent = season.emoji + ' ' + season.name;

    // Coefficients table
    const tbody = document.getElementById('tbody-season-coeffs');
    if (tbody) {
      const coeffs = DBManager.get('seasonCoefficients');
      tbody.innerHTML = coeffs.map(c => `
        <tr>
          <td><b>${c.category}</b></td>
          <td>${Utils.tag('×' + c.spring.toFixed(2), c.spring > 1 ? 'tag-green' : 'tag-gray')}</td>
          <td>${Utils.tag('×' + c.summer.toFixed(2), c.summer > 1 ? 'tag-yellow' : 'tag-gray')}</td>
          <td>${Utils.tag('×' + c.autumn.toFixed(2), c.autumn > 1 ? 'tag-green' : 'tag-gray')}</td>
          <td>${Utils.tag('×' + c.winter.toFixed(2), c.winter > 1 ? 'tag-blue' : 'tag-gray')}</td>
        </tr>
      `).join('');
    }

    setTimeout(() => Charts.renderSeasonal('chart-seasonal'), 50);
  },

  /* ══════════════ OPTIMISATION ══════════════ */
  renderOptimization() {
    const kpis = DBManager.getGlobalKPIs();
    Charts.renderScoreGauge('chart-score-gauge', kpis.score);

    // Progress bars axes
    const axes = [
      { label:'Taux d\'occupation', value: Math.max(0,100 - kpis.globalOccup), color:'#6366f1', icon:'📦' },
      { label:'Gestion DLC',        value: Math.max(0,100 - kpis.dlcAlert.length*10), color:'#f59e0b', icon:'⏰' },
      { label:'Rotation des stocks',value: 72, color:'#10b981', icon:'🔄' },
      { label:'Affectation zones',   value: 68, color:'#0ea5e9', icon:'🗺️' },
      { label:'Saisonnalité',        value: 85, color:'#8b5cf6', icon:'📅' }
    ];
    const pbEl = document.getElementById('optim-progress-bars');
    if (pbEl) {
      pbEl.innerHTML = axes.map(a => `
        <div style="margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;font-size:.78rem;font-weight:600;margin-bottom:5px;">
            <span>${a.icon} ${a.label}</span>
            <span style="color:${a.color}">${a.value}/100</span>
          </div>
          <div class="progress-bar-wrap">
            <div class="progress-bar" style="width:${a.value}%;background:${a.color}"></div>
          </div>
        </div>
      `).join('');
    }

    // Recommandations
    const recEl = document.getElementById('optim-recommendations');
    if (recEl) {
      const recs = [];
      if (kpis.globalOccup > 75) recs.push({ icon:'📦', text:'Redistribuer palettes Zone D→Zone A pour libérer 15% de capacité', tag:'tag-yellow' });
      if (kpis.dlcAlert.length > 0) recs.push({ icon:'⚠️', text:`${kpis.dlcAlert.length} palette(s) à DLC imminente — Expédition prioritaire requise`, tag:'tag-red' });
      recs.push({ icon:'🌸', text:'Printemps : Pré-allouer Zone E +25% pour la Jardinerie', tag:'tag-blue' });
      recs.push({ icon:'🔄', text:'Alimentaire frais : Rotation >3×/sem atteinte, continuer', tag:'tag-green' });
      recs.push({ icon:'📊', text:'Textile hiver en Zone C : transfert vers Zone F suggéré', tag:'tag-purple' });

      recEl.innerHTML = recs.slice(0,4).map(r => `
        <div style="display:flex;align-items:flex-start;gap:8px;margin-bottom:10px;padding:10px;background:var(--surface2);border-radius:8px;">
          <span style="font-size:1rem">${r.icon}</span>
          <div style="font-size:.78rem">${r.text}</div>
          ${Utils.tag('Action', r.tag)}
        </div>
      `).join('');
    }

    setTimeout(() => Charts.renderOptimBar('chart-optim-before'), 50);
  },

  /* ══════════════ ALERTES ══════════════ */
  renderAlertes() {
    const alerts = DBManager.getAlerts();
    const crits = alerts.filter(a => a.level === 'critical').length;
    const warns = alerts.filter(a => a.level === 'warning').length;

    const critEl = document.getElementById('alert-count-crit');
    const warnEl = document.getElementById('alert-count-warn');
    if (critEl) critEl.textContent = crits;
    if (warnEl) warnEl.textContent = warns;

    document.querySelectorAll('#notif-badge, #notif-badge-top').forEach(el => { el.textContent = crits + warns; });

    const listEl = document.getElementById('alertes-list');
    if (!listEl) return;

    if (alerts.length === 0) {
      listEl.innerHTML = '<div class="alert alert-success"><span class="alert-icon">✅</span><div class="alert-body"><b>Aucune alerte</b>Tout fonctionne normalement.</div></div>';
      return;
    }

    const clsMap = { critical:'danger', warning:'warning', info:'info', success:'success' };
    listEl.innerHTML = alerts.map(a => `
      <div class="alert alert-${clsMap[a.level]||'info'}">
        <span class="alert-icon">${a.icon}</span>
        <div class="alert-body">
          <b>${a.title}</b>${a.body}
          ${a.time ? `<div class="alert-time">📅 ${a.time}</div>` : ''}
        </div>
      </div>
    `).join('');
  },

  /* ══════════════ CONFIG ══════════════ */
  renderConfig() {
    const cfg = DBManager.getConfig();
    const fields = [
      ['conf-name',       cfg.name],
      ['conf-manager',    cfg.manager],
      ['conf-address',    cfg.address],
      ['conf-surface',    cfg.surface],
      ['conf-employees',  cfg.employees],
      ['conf-alert-crit', cfg.alertCritical],
      ['conf-alert-warn', cfg.alertWarn],
      ['conf-dlc-days',   cfg.dlcDays],
      ['conf-min-rot',    cfg.minRotation]
    ];
    fields.forEach(([id, val]) => {
      const el = document.getElementById(id);
      if (el) el.value = val || '';
    });
  }
};
