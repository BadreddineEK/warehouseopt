/* ============================================================
   WarehouseOpt V1 — Gestionnaire de graphiques (Chart.js)
   ============================================================ */

const Charts = {
  _instances: {},

  /* ---- Utilitaire destruction propre ---- */
  destroy(id) {
    if (this._instances[id]) {
      this._instances[id].destroy();
      delete this._instances[id];
    }
  },

  destroyAll() {
    Object.keys(this._instances).forEach(id => this.destroy(id));
  },

  _defaults: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { font: { family: 'Inter', size: 11 }, color: '#64748b' } }
    }
  },

  /* ---- Graphique activité (bar) ---- */
  renderActivity(canvasId) {
    this.destroy(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;
    const history = DBManager.get('activityHistory');
    this._instances[canvasId] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: history.labels,
        datasets: [
          {
            label: 'Entrées',
            data: history.entries,
            backgroundColor: 'rgba(99,102,241,.75)',
            borderRadius: 4
          },
          {
            label: 'Sorties',
            data: history.exits,
            backgroundColor: 'rgba(239,68,68,.65)',
            borderRadius: 4
          }
        ]
      },
      options: {
        ...this._defaults,
        scales: {
          x: { grid: { display: false }, ticks: { color: '#64748b', font: { size: 11 } } },
          y: { grid: { color: '#f1f5f9' }, ticks: { color: '#64748b', font: { size: 11 } } }
        }
      }
    });
  },

  /* ---- Donut répartition zones ---- */
  renderZoneDonut(canvasId) {
    this.destroy(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;
    const zones = DBManager.getAllZoneStats();
    this._instances[canvasId] = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: zones.map(z => z.name),
        datasets: [{
          data: zones.map(z => z.totalPalettes),
          backgroundColor: zones.map(z => z.color),
          borderWidth: 2,
          borderColor: '#fff',
          hoverOffset: 6
        }]
      },
      options: {
        ...this._defaults,
        cutout: '65%',
        plugins: {
          ...this._defaults.plugins,
          legend: {
            position: 'bottom',
            labels: { font: { family:'Inter', size:10 }, color:'#64748b', padding: 10, boxWidth: 10 }
          }
        }
      }
    });
  },

  /* ---- Score optimisation (gauge doughnut) ---- */
  renderScoreGauge(canvasId, score) {
    this.destroy(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;
    const color = score >= 80 ? '#10b981' : score >= 60 ? '#f59e0b' : '#ef4444';
    this._instances[canvasId] = new Chart(ctx, {
      type: 'doughnut',
      data: {
        datasets: [{
          data: [score, 100 - score],
          backgroundColor: [color, '#f1f5f9'],
          borderWidth: 0,
          hoverOffset: 0
        }]
      },
      options: {
        ...this._defaults,
        cutout: '72%',
        plugins: { legend: { display: false }, tooltip: { enabled: false } },
        animation: { duration: 1000 }
      }
    });
    const el = document.getElementById('optim-score-num');
    const lbl = document.getElementById('optim-score-label');
    if (el) { el.textContent = score; el.style.color = color; }
    if (lbl) lbl.textContent = score + ' / 100';
  },

  /* ---- Distribution palettes (pie) ---- */
  renderPalettePie(canvasId) {
    this.destroy(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;
    const palettes = DBManager.getPalettes();
    const counts = {};
    palettes.forEach(p => { counts[p.type] = (counts[p.type]||0) + (p.qty||0); });
    const types = Object.keys(counts);
    const colors = { EUR:'#6366f1', ISO:'#10b981', DEMI:'#8b5cf6', US:'#f59e0b' };
    this._instances[canvasId] = new Chart(ctx, {
      type: 'pie',
      data: {
        labels: types,
        datasets: [{
          data: types.map(t => counts[t]),
          backgroundColor: types.map(t => colors[t]||'#94a3b8'),
          borderWidth: 2, borderColor: '#fff', hoverOffset: 8
        }]
      },
      options: {
        ...this._defaults,
        plugins: {
          ...this._defaults.plugins,
          legend: { position:'bottom', labels:{ font:{family:'Inter',size:11}, color:'#64748b', padding:12, boxWidth:12 } }
        }
      }
    });
  },

  /* ---- Surface par type palette (bar horizontal) ---- */
  renderPaletteSurface(canvasId) {
    this.destroy(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;
    const palettes = DBManager.getPalettes();
    const SURFACE = { EUR:0.96, ISO:1.20, DEMI:0.48, US:1.24 };
    const surfaces = {};
    palettes.forEach(p => {
      surfaces[p.type] = (surfaces[p.type]||0) + (p.qty||0) * (SURFACE[p.type]||0.96);
    });
    const types = ['EUR','ISO','DEMI','US'];
    const colors = { EUR:'#6366f1', ISO:'#10b981', DEMI:'#8b5cf6', US:'#f59e0b' };
    this._instances[canvasId] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: types,
        datasets: [{
          label: 'Surface (m²)',
          data: types.map(t => Math.round((surfaces[t]||0)*10)/10),
          backgroundColor: types.map(t => colors[t]),
          borderRadius: 6
        }]
      },
      options: {
        ...this._defaults,
        indexAxis: 'y',
        scales: {
          x: { grid:{color:'#f1f5f9'}, ticks:{color:'#64748b',font:{size:11}} },
          y: { grid:{display:false},   ticks:{color:'#64748b',font:{size:11}} }
        },
        plugins: { legend:{ display:false } }
      }
    });
  },

  /* ---- Rotation par catégorie (line) ---- */
  renderRotation(canvasId) {
    this.destroy(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;
    const { categories, data } = DBManager.getRotationData();
    const palette = ['#6366f1','#10b981','#f59e0b','#ef4444','#8b5cf6','#0ea5e9'];
    const weeks = Array.from({length:12}, (_,i) => `S${i+1}`);
    this._instances[canvasId] = new Chart(ctx, {
      type: 'line',
      data: {
        labels: weeks,
        datasets: categories.map((cat, i) => ({
          label: cat,
          data: data[cat],
          borderColor: palette[i % palette.length],
          backgroundColor: 'transparent',
          tension: 0.35,
          pointRadius: 3,
          borderWidth: 2
        }))
      },
      options: {
        ...this._defaults,
        scales: {
          x: { grid:{color:'#f1f5f9'}, ticks:{color:'#64748b',font:{size:10}} },
          y: { grid:{color:'#f1f5f9'}, ticks:{color:'#64748b',font:{size:10}}, title:{display:true,text:'rotations/sem',color:'#64748b',font:{size:10}} }
        },
        plugins: {
          ...this._defaults.plugins,
          legend: { position:'bottom', labels:{font:{family:'Inter',size:10},color:'#64748b',padding:10,boxWidth:10,boxHeight:2} }
        }
      }
    });
  },

  /* ---- Saisonnalité (line : historique + prévisions) ---- */
  renderSeasonal(canvasId) {
    this.destroy(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;
    const fc = DBManager.get('forecastMonthly');
    this._instances[canvasId] = new Chart(ctx, {
      type: 'line',
      data: {
        labels: fc.labels,
        datasets: [
          {
            label: '2025 Historique',
            data: fc.hist2025,
            borderColor: '#94a3b8',
            backgroundColor: 'rgba(148,163,184,.1)',
            tension: 0.35, borderWidth: 2, pointRadius: 3, fill: true
          },
          {
            label: '2026 Réel',
            data: fc.real2026,
            borderColor: '#6366f1',
            backgroundColor: 'rgba(99,102,241,.1)',
            tension: 0.35, borderWidth: 2.5, pointRadius: 4, fill: true
          },
          {
            label: '2026 Prévision',
            data: fc.forecast2026,
            borderColor: '#f59e0b',
            backgroundColor: 'rgba(245,158,11,.05)',
            tension: 0.35, borderWidth: 2, borderDash: [6,3], pointRadius: 3, fill: false
          }
        ]
      },
      options: {
        ...this._defaults,
        scales: {
          x: { grid:{display:false}, ticks:{color:'#64748b',font:{size:11}} },
          y: { grid:{color:'#f1f5f9'}, ticks:{color:'#64748b',font:{size:11}} }
        },
        plugins: {
          ...this._defaults.plugins,
          legend: { position:'bottom', labels:{font:{family:'Inter',size:11},color:'#64748b',padding:12,boxWidth:12} }
        }
      }
    });
  },

  /* ---- Optimisation avant/après (bar) ---- */
  renderOptimBar(canvasId) {
    this.destroy(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;
    const zones = DBManager.getAllZoneStats();
    const labels = zones.map(z => z.name);
    const avant = zones.map(z => z.occupation);
    // Simulation après optimisation : réduction 5-15%
    const apres = avant.map(v => Math.max(0, Math.round(v * (0.85 + Math.random()*0.10))));
    this._instances[canvasId] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          { label:'Avant (actuel)', data:avant, backgroundColor:'rgba(239,68,68,.65)', borderRadius:4 },
          { label:'Après optimisation', data:apres, backgroundColor:'rgba(16,185,129,.65)', borderRadius:4 }
        ]
      },
      options: {
        ...this._defaults,
        scales: {
          x: { grid:{display:false}, ticks:{color:'#64748b',font:{size:11}} },
          y: {
            grid:{color:'#f1f5f9'}, ticks:{color:'#64748b',font:{size:11}},
            max: 100,
            title:{display:true,text:"Occupation (%)",color:'#64748b',font:{size:10}}
          }
        }
      }
    });
  }
};
