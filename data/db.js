/* ============================================================
   WarehouseOpt V1 — Base de données fictive + DB Manager
   Persistance : localStorage
   ============================================================ */

const DB_KEY = 'warehouseopt_v1';

/* ---- DONNÉES PAR DÉFAUT ---- */
const DEFAULT_DB = {
  config: {
    name: 'Entrepôt Lyon-Est',
    manager: 'El Khamlichi Badreddine',
    address: '12 rue des Logisticiens, 69120 Vaulx-en-Velin',
    surface: 5000,
    employees: 24,
    alertCritical: 90,
    alertWarn: 75,
    dlcDays: 7,
    minRotation: 1.5
  },

  zones: [
    { id:'A', name:'Zone A', type:'Stockage Sec',       surface:900,  maxPalettes:80,  tempMin:15, tempMax:25, color:'#6366f1', bg:'#ede9fe' },
    { id:'B', name:'Zone B', type:'Chambre Froide',     surface:600,  maxPalettes:40,  tempMin:2,  tempMax:8,  color:'#0ea5e9', bg:'#e0f2fe' },
    { id:'C', name:'Zone C', type:'Textile / Saisonnier',surface:750, maxPalettes:60,  tempMin:12, tempMax:22, color:'#f59e0b', bg:'#fef3c7' },
    { id:'D', name:'Zone D', type:'Sécurisé (Élec.)',   surface:400,  maxPalettes:30,  tempMin:18, tempMax:24, color:'#10b981', bg:'#d1fae5' },
    { id:'E', name:'Zone E', type:'Jardinerie / Ext.',  surface:800,  maxPalettes:70,  tempMin:5,  tempMax:30, color:'#f97316', bg:'#ffedd5' },
    { id:'F', name:'Zone F', type:'Gros Volumes',       surface:550,  maxPalettes:50,  tempMin:10, tempMax:20, color:'#8b5cf6', bg:'#ede9fe' }
  ],

  products: [
    { id:'P001', name:'Tomates cerises bio',       category:'Alimentaire frais',  unit:'carton' },
    { id:'P002', name:'Fromage AOP Comté',         category:'Alimentaire frais',  unit:'palette' },
    { id:'P003', name:'Téléviseurs 55"',           category:'Électronique',       unit:'carton' },
    { id:'P004', name:'Smartphones Android',       category:'Électronique',       unit:'carton' },
    { id:'P005', name:'Vestes hiver femme',        category:'Textile',            unit:'carton' },
    { id:'P006', name:'T-shirts été unisexe',      category:'Textile',            unit:'carton' },
    { id:'P007', name:'Plants de tomates',         category:'Jardinerie',         unit:'plateau' },
    { id:'P008', name:'Engrais gazon 25kg',        category:'Jardinerie',         unit:'sac' },
    { id:'P009', name:'Perceuse visseuse 18V',     category:'Bricolage',          unit:'carton' },
    { id:'P010', name:'Crème hydratante SPF50',    category:'Cosmétique',         unit:'carton' },
    { id:'P011', name:'Canapé 3 places velours',   category:'Mobilier',           unit:'palette' },
    { id:'P012', name:'Lait UHT 1L x12',          category:'Alimentaire frais',  unit:'carton' }
  ],

  palettes: [
    { id:'PAL-001', productId:'P001', type:'EUR', zone:'B', qty:12, weight:8400,  entryDate:'2026-04-20', dlc:'2026-05-10', priority:'high',   operator:'Dupont M.', note:'' },
    { id:'PAL-002', productId:'P002', type:'EUR', zone:'B', qty:8,  weight:6000,  entryDate:'2026-04-22', dlc:'2026-06-01', priority:'normal', operator:'Martin L.', note:'' },
    { id:'PAL-003', productId:'P003', type:'ISO', zone:'D', qty:20, weight:14000, entryDate:'2026-04-15', dlc:'',           priority:'normal', operator:'Dupont M.', note:'Fragile' },
    { id:'PAL-004', productId:'P004', type:'ISO', zone:'D', qty:15, weight:9000,  entryDate:'2026-04-18', dlc:'',           priority:'high',   operator:'Kowalski A.', note:'' },
    { id:'PAL-005', productId:'P005', type:'EUR', zone:'C', qty:30, weight:12000, entryDate:'2026-03-10', dlc:'',           priority:'low',    operator:'Martin L.', note:'Fin saison' },
    { id:'PAL-006', productId:'P006', type:'DEMI',zone:'C', qty:25, weight:5000,  entryDate:'2026-04-01', dlc:'',           priority:'normal', operator:'Dupont M.', note:'' },
    { id:'PAL-007', productId:'P007', type:'DEMI',zone:'E', qty:40, weight:3200,  entryDate:'2026-04-25', dlc:'2026-05-12', priority:'high',   operator:'Kowalski A.', note:'Pic printemps' },
    { id:'PAL-008', productId:'P008', type:'EUR', zone:'E', qty:35, weight:17500, entryDate:'2026-04-10', dlc:'',           priority:'normal', operator:'Martin L.', note:'' },
    { id:'PAL-009', productId:'P009', type:'EUR', zone:'A', qty:18, weight:10800, entryDate:'2026-04-08', dlc:'',           priority:'normal', operator:'Dupont M.', note:'' },
    { id:'PAL-010', productId:'P010', type:'DEMI',zone:'A', qty:22, weight:4400,  entryDate:'2026-04-12', dlc:'2026-07-15', priority:'normal', operator:'Kowalski A.', note:'' },
    { id:'PAL-011', productId:'P011', type:'US',  zone:'F', qty:6,  weight:18000, entryDate:'2026-03-20', dlc:'',           priority:'low',    operator:'Martin L.', note:'Grand format' },
    { id:'PAL-012', productId:'P012', type:'EUR', zone:'B', qty:10, weight:7200,  entryDate:'2026-04-28', dlc:'2026-05-08', priority:'high',   operator:'Dupont M.', note:'DLC proche!' },
    { id:'PAL-013', productId:'P003', type:'ISO', zone:'D', qty:12, weight:8400,  entryDate:'2026-04-20', dlc:'',           priority:'normal', operator:'Kowalski A.', note:'' },
    { id:'PAL-014', productId:'P006', type:'EUR', zone:'C', qty:18, weight:3600,  entryDate:'2026-04-25', dlc:'',           priority:'normal', operator:'Martin L.', note:'' },
    { id:'PAL-015', productId:'P008', type:'EUR', zone:'E', qty:28, weight:14000, entryDate:'2026-04-15', dlc:'',           priority:'low',    operator:'Dupont M.', note:'' }
  ],

  movements: [
    { id:'MV-001', productId:'P001', type:'EUR', zone:'B', operation:'in',       qty:12, date:'2026-04-20', operator:'Dupont M.',   note:'Réception BL#4421' },
    { id:'MV-002', productId:'P007', type:'DEMI',zone:'E', operation:'in',       qty:40, date:'2026-04-25', operator:'Kowalski A.', note:'Pic printemps' },
    { id:'MV-003', productId:'P005', type:'EUR', zone:'C', operation:'out',      qty:5,  date:'2026-04-27', operator:'Martin L.',   note:'Commande client #882' },
    { id:'MV-004', productId:'P012', type:'EUR', zone:'B', operation:'in',       qty:10, date:'2026-04-28', operator:'Dupont M.',   note:'Urgence DLC' },
    { id:'MV-005', productId:'P003', type:'ISO', zone:'D', operation:'transfer', qty:8,  date:'2026-04-29', operator:'Kowalski A.', note:'Réorganisation Zone D' },
    { id:'MV-006', productId:'P009', type:'EUR', zone:'A', operation:'out',      qty:4,  date:'2026-04-30', operator:'Martin L.',   note:'Expédition Lyon' },
    { id:'MV-007', productId:'P010', type:'DEMI',zone:'A', operation:'in',       qty:22, date:'2026-05-01', operator:'Dupont M.',   note:'Réception printemps' },
    { id:'MV-008', productId:'P002', type:'EUR', zone:'B', operation:'out',      qty:3,  date:'2026-05-02', operator:'Kowalski A.', note:'Livraison GMS' },
    { id:'MV-009', productId:'P006', type:'EUR', zone:'C', operation:'in',       qty:18, date:'2026-05-02', operator:'Martin L.',   note:'Collection été 2026' },
    { id:'MV-010', productId:'P011', type:'US',  zone:'F', operation:'in',       qty:6,  date:'2026-05-03', operator:'Dupont M.',   note:'Mobilier salon' }
  ],

  seasonCoefficients: [
    { category:'Alimentaire frais', spring:1.10, summer:1.35, autumn:0.95, winter:0.88 },
    { category:'Électronique',      spring:0.90, summer:0.85, autumn:1.20, winter:1.45 },
    { category:'Textile',           spring:1.25, summer:1.10, autumn:1.30, winter:0.80 },
    { category:'Jardinerie',        spring:1.60, summer:1.40, autumn:0.60, winter:0.30 },
    { category:'Bricolage',         spring:1.30, summer:1.20, autumn:1.00, winter:0.85 },
    { category:'Cosmétique',        spring:1.15, summer:1.50, autumn:0.95, winter:0.90 },
    { category:'Mobilier',          spring:1.10, summer:0.90, autumn:1.05, winter:0.80 }
  ],

  activityHistory: {
    labels: ['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'],
    entries: [18, 24, 15, 28, 32, 12, 8],
    exits:   [14, 18, 20, 22, 25, 10, 5]
  },

  forecastMonthly: {
    labels: ['Jan','Fév','Mar','Avr','Mai','Jun','Jul','Aoû','Sep','Oct','Nov','Déc'],
    hist2025:  [120,110,140,155,175,195,210,205,160,150,170,185],
    real2026:  [125,115,145,160,null,null,null,null,null,null,null,null],
    forecast2026:[null,null,null,null,185,215,235,228,168,155,178,195]
  }
};

/* ---- DB MANAGER ---- */
const DBManager = {
  _data: null,

  load() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      this._data = raw ? JSON.parse(raw) : JSON.parse(JSON.stringify(DEFAULT_DB));
    } catch(e) {
      this._data = JSON.parse(JSON.stringify(DEFAULT_DB));
    }
    return this;
  },

  save() {
    localStorage.setItem(DB_KEY, JSON.stringify(this._data));
    return this;
  },

  reset() {
    this._data = JSON.parse(JSON.stringify(DEFAULT_DB));
    this.save();
    return this;
  },

  get(key) { return this._data[key]; },
  set(key, val) { this._data[key] = val; this.save(); return this; },

  /* --- Palettes CRUD --- */
  getPalettes() { return this._data.palettes || []; },

  addPalette(pal) {
    const id = 'PAL-' + String(Date.now()).slice(-6);
    const newPal = { id, ...pal };
    this._data.palettes.push(newPal);
    this.save();
    return newPal;
  },

  updatePalette(id, updates) {
    const idx = this._data.palettes.findIndex(p => p.id === id);
    if (idx !== -1) {
      this._data.palettes[idx] = { ...this._data.palettes[idx], ...updates };
      this.save();
    }
    return this._data.palettes[idx];
  },

  deletePalette(id) {
    this._data.palettes = this._data.palettes.filter(p => p.id !== id);
    this.save();
  },

  /* --- Movements --- */
  getMovements() { return this._data.movements || []; },

  addMovement(mv) {
    const id = 'MV-' + String(Date.now()).slice(-6);
    const newMv = { id, ...mv };
    this._data.movements.unshift(newMv);
    if (this._data.movements.length > 200) this._data.movements = this._data.movements.slice(0,200);
    this.save();
    return newMv;
  },

  /* --- Zones --- */
  getZones() { return this._data.zones || []; },

  updateZone(id, updates) {
    const idx = this._data.zones.findIndex(z => z.id === id);
    if (idx !== -1) {
      this._data.zones[idx] = { ...this._data.zones[idx], ...updates };
      this.save();
    }
  },

  /* Zone occupation calculée dynamiquement */
  getZoneStats(zoneId) {
    const zone = this._data.zones.find(z => z.id === zoneId);
    if (!zone) return null;
    const palettes = this._data.palettes.filter(p => p.zone === zoneId);
    const totalPal = palettes.reduce((s,p) => s + (p.qty||0), 0);
    const SURFACE_MAP = { EUR:0.96, ISO:1.20, DEMI:0.48, US:1.24 };
    const usedSurface = palettes.reduce((s,p) => s + (p.qty||0)*(SURFACE_MAP[p.type]||0.96), 0);
    const occupation = Math.min(100, Math.round((totalPal / (zone.maxPalettes||1)) * 100));
    return { ...zone, totalPalettes: totalPal, usedSurface: Math.round(usedSurface*10)/10, occupation };
  },

  getAllZoneStats() {
    return this._data.zones.map(z => this.getZoneStats(z.id));
  },

  /* --- Products --- */
  getProducts() { return this._data.products || []; },

  addProduct(prod) {
    const id = 'P' + String(Date.now()).slice(-3).padStart(3,'0');
    const newProd = { id, ...prod };
    this._data.products.push(newProd);
    this.save();
    return newProd;
  },

  getProductById(id) { return this._data.products.find(p => p.id === id); },

  /* --- Config --- */
  getConfig() { return this._data.config; },
  saveConfig(cfg) { this._data.config = { ...this._data.config, ...cfg }; this.save(); },

  /* --- KPIs globaux --- */
  getGlobalKPIs() {
    const zones = this.getAllZoneStats();
    const totalPal = zones.reduce((s,z) => s + z.totalPalettes, 0);
    const totalMax = zones.reduce((s,z) => s + z.maxPalettes, 0);
    const globalOccup = Math.round((totalPal / totalMax) * 100);

    const today = new Date();
    const dlcAlert = this._data.palettes.filter(p => {
      if (!p.dlc) return false;
      const diff = (new Date(p.dlc) - today) / 86400000;
      return diff >= 0 && diff <= (this._data.config.dlcDays || 7);
    });

    // Score optimisation : 100 - pénalités
    let score = 100;
    if (globalOccup > 90) score -= 20;
    else if (globalOccup > 75) score -= 10;
    if (dlcAlert.length > 3) score -= 15;
    else if (dlcAlert.length > 0) score -= 5;
    zones.forEach(z => { if (z.occupation > 95) score -= 5; });
    score = Math.max(0, Math.min(100, score));

    return { globalOccup, totalPal, totalMax, dlcAlert, score };
  },

  /* --- Alertes dynamiques --- */
  getAlerts() {
    const alerts = [];
    const today = new Date();
    const cfg = this._data.config;

    // DLC
    this._data.palettes.forEach(p => {
      if (!p.dlc) return;
      const product = this.getProductById(p.productId);
      const prodName = product ? product.name : p.productId;
      const diff = Math.round((new Date(p.dlc) - today) / 86400000);
      if (diff < 0) {
        alerts.push({ level:'critical', icon:'🚨', title:`DLC dépassée — ${prodName}`, body:`Palette ${p.id} (Zone ${p.zone}) — DLC dépassée depuis ${Math.abs(diff)} jour(s). Action immédiate requise.`, time: p.dlc });
      } else if (diff <= cfg.dlcDays) {
        alerts.push({ level:'warning', icon:'⚠️', title:`DLC imminente — ${prodName}`, body:`Palette ${p.id} (Zone ${p.zone}) — DLC dans ${diff} jour(s) le ${p.dlc}.`, time: p.dlc });
      }
    });

    // Occupation zones
    this.getAllZoneStats().forEach(z => {
      if (z.occupation >= cfg.alertCritical) {
        alerts.push({ level:'critical', icon:'🚨', title:`Zone ${z.id} — Saturation critique`, body:`${z.name} est à ${z.occupation}% d'occupation (${z.totalPalettes}/${z.maxPalettes} palettes). Redistribution urgente.`, time:'' });
      } else if (z.occupation >= cfg.alertWarn) {
        alerts.push({ level:'warning', icon:'⚠️', title:`Zone ${z.id} — Taux élevé`, body:`${z.name} atteint ${z.occupation}% d'occupation. Surveiller l'évolution.`, time:'' });
      }
    });

    // Saisonnalité
    const month = today.getMonth();
    if (month >= 4 && month <= 7) {
      alerts.push({ level:'info', icon:'☀️', title:'Pic saisonnier Été approche', body:'Prévoir +30% capacité en Zone B et Zone E pour juin–août. Réserver espace Jardinerie et Alimentaire frais.', time:'' });
    }
    if (month >= 2 && month <= 3) {
      alerts.push({ level:'info', icon:'🌸', title:'Saison Printemps active', body:'Pic Jardinerie en cours. Zone E à surveiller. Coefficients saisonniers appliqués.', time:'' });
    }

    // Info système
    alerts.push({ level:'success', icon:'✅', title:'Synchronisation BD réussie', body:'Toutes les données sont sauvegardées en localStorage. Dernière sync : ' + new Date().toLocaleTimeString('fr-FR'), time:'' });

    return alerts;
  },

  /* --- Rotation stats --- */
  getRotationData() {
    const categories = ['Alimentaire frais','Électronique','Textile','Jardinerie','Cosmétique','Bricolage'];
    // Simulation : rotations hebdo sur 12 semaines
    const base = { 'Alimentaire frais':3.2,'Électronique':1.1,'Textile':0.8,'Jardinerie':2.4,'Cosmétique':1.6,'Bricolage':0.9 };
    const data = {};
    categories.forEach(cat => {
      data[cat] = Array.from({length:12}, (_,i) => {
        const noise = (Math.random() - 0.5) * 0.4;
        return Math.max(0.2, +(base[cat] + noise).toFixed(2));
      });
    });
    return { categories, data };
  }
};

/* Init auto */
DBManager.load();
