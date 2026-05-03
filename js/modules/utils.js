/* ============================================================
   WarehouseOpt V1 — Utilitaires / Helpers
   ============================================================ */

const Utils = {

  /* ---- Formatage ---- */
  formatDate(dateStr) {
    if (!dateStr) return '—';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('fr-FR', { day:'2-digit', month:'2-digit', year:'numeric' });
    } catch { return dateStr; }
  },

  formatDateShort(dateStr) {
    if (!dateStr) return '—';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('fr-FR', { day:'2-digit', month:'short' });
    } catch { return dateStr; }
  },

  formatWeight(kg) {
    if (kg >= 1000) return (kg/1000).toFixed(1) + ' t';
    return kg + ' kg';
  },

  formatSurface(m2) {
    return m2.toFixed(1) + ' m²';
  },

  formatPercent(val) {
    return val + '%';
  },

  /* ---- DLC helpers ---- */
  getDLCStatus(dlcStr) {
    if (!dlcStr) return null;
    const today = new Date();
    const dlc = new Date(dlcStr);
    const diff = Math.round((dlc - today) / 86400000);
    if (diff < 0)  return { label:'Expiré',   color:'var(--danger)',  tag:'tag-red',    days: diff };
    if (diff <= 3) return { label:`J-${diff}`, color:'var(--danger)',  tag:'tag-red',    days: diff };
    if (diff <= 7) return { label:`J-${diff}`, color:'var(--warning)', tag:'tag-yellow', days: diff };
    return { label: this.formatDate(dlcStr), color:'var(--success)', tag:'tag-green',   days: diff };
  },

  /* ---- Priorité badge ---- */
  getPriorityTag(priority) {
    const map = {
      high:   { label:'Haute',    cls:'tag-red' },
      normal: { label:'Normale',  cls:'tag-blue' },
      low:    { label:'Basse',    cls:'tag-gray' }
    };
    return map[priority] || map.normal;
  },

  /* ---- Opération badge ---- */
  getOperationTag(op) {
    const map = {
      in:       { label:'Entrée',    cls:'tag-green' },
      out:      { label:'Sortie',    cls:'tag-red' },
      transfer: { label:'Transfert', cls:'tag-blue' }
    };
    return map[op] || { label: op, cls:'tag-gray' };
  },

  /* ---- Type palette badge ---- */
  getPaletteTypeTag(type) {
    const map = {
      EUR:  'tag-blue',
      ISO:  'tag-green',
      DEMI: 'tag-purple',
      US:   'tag-yellow'
    };
    return map[type] || 'tag-gray';
  },

  /* ---- Couleur occupation ---- */
  getOccupationColor(pct) {
    if (pct >= 90) return 'var(--danger)';
    if (pct >= 75) return 'var(--warning)';
    if (pct >= 50) return 'var(--primary)';
    return 'var(--success)';
  },

  /* ---- Surface palette ---- */
  PALETTE_SURFACE: { EUR:0.96, ISO:1.20, DEMI:0.48, US:1.24 },
  PALETTE_MAXKG:   { EUR:1000, ISO:1500, DEMI:500,  US:1200 },

  getPaletteSurface(type) {
    return this.PALETTE_SURFACE[type] || 0.96;
  },

  /* ---- Saison courante ---- */
  getCurrentSeason() {
    const month = new Date().getMonth(); // 0=Jan
    if (month >= 2 && month <= 4) return { name:'Printemps', emoji:'🌸', color:'#06b6d4', key:'spring' };
    if (month >= 5 && month <= 7) return { name:'Été',       emoji:'☀️', color:'#f59e0b', key:'summer' };
    if (month >= 8 && month <= 10) return { name:'Automne',  emoji:'🍂', color:'#f97316', key:'autumn' };
    return { name:'Hiver', emoji:'❄️', color:'#3b82f6', key:'winter' };
  },

  /* ---- Toast notifications ---- */
  toast(message, type = 'default', duration = 3000) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    const icons = { success:'✅', error:'❌', warning:'⚠️', default:'ℹ️' };
    el.innerHTML = `<span>${icons[type]||icons.default}</span><span>${message}</span>`;
    container.appendChild(el);
    setTimeout(() => {
      el.style.animation = 'toastIn .25s ease reverse';
      setTimeout(() => el.remove(), 250);
    }, duration);
  },

  /* ---- Générer badge HTML ---- */
  tag(label, cls) {
    return `<span class="tag ${cls}">${label}</span>`;
  },

  /* ---- Tronquer texte ---- */
  truncate(str, max = 30) {
    if (!str) return '—';
    return str.length > max ? str.slice(0, max) + '…' : str;
  },

  /* ---- Export CSV ---- */
  exportCSV(data, filename = 'export.csv') {
    if (!data || data.length === 0) {
      this.toast('Aucune donnée à exporter', 'warning');
      return;
    }
    const headers = Object.keys(data[0]);
    const rows = data.map(row =>
      headers.map(h => {
        const val = row[h] ?? '';
        const str = String(val).replace(/"/g, '""');
        return str.includes(',') || str.includes('"') || str.includes('\n') ? `"${str}"` : str;
      }).join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type:'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
    this.toast(`CSV exporté : ${filename}`, 'success');
  },

  /* ---- Debounce ---- */
  debounce(fn, delay = 300) {
    let t;
    return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), delay); };
  },

  /* ---- Confirm dialog simple ---- */
  confirm(message) {
    return window.confirm(message);
  }
};
