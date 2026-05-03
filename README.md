# 🏭 WarehouseOpt — Gestion d'Entrepôt Connecté V1

Solution complète de gestion et d'optimisation d'entrepôt logistique avec saisonnalité, gestion des surfaces palettes et optimisation automatique.

## 🚀 Fonctionnalités

- **Dashboard** — KPIs temps réel : taux d'occupation, palettes stockées, alertes actives, surface disponible
- **Plan Entrepôt 2D** — Visualisation interactive des zones et allées avec niveaux d'occupation
- **Palettes & Stocks** — Gestion complète : types EUR/ISO/DEMI/US, filtrage par zone/type/priorité, CRUD
- **Saisonnalité** — Prévisions de charge par mois, coefficient saisonnier, alertes pic de charge
- **Optimisation IA** — Score d'optimisation, recommandations automatiques (consolidation, urgences)
- **Alertes** — Système de notifications avec niveaux critique/warning/info
- **Configuration** — Paramètres entrepôt, zones, types palettes, seuils

## 📁 Structure du Projet

```
warehouseopt/
├── index.html              # Point d'entrée principal
├── css/
│   └── main.css            # Design system complet
├── data/
│   └── db.js               # Base de données fictive + gestionnaire localStorage
└── js/
    ├── app.js              # Contrôleur principal, router, événements
    └── modules/
        ├── utils.js        # Utilitaires (debounce, formatage, dates)
        ├── charts.js       # Graphiques Chart.js (occupation, saisonnalité, etc.)
        └── pages.js        # Rendus des 7 pages de l'application
```

## 🛠️ Technologies

- **HTML5 / CSS3 / JavaScript ES6+** — Pure vanilla, aucune dépendance framework
- **Chart.js 4.4** — Graphiques interactifs
- **localStorage** — Persistance des données côté client (BD fictive)

## ▶️ Démarrage

1. Cloner le repo :
   ```bash
   git clone https://github.com/BadreddineEK/warehouseopt.git
   cd warehouseopt
   ```
2. Ouvrir `index.html` dans un navigateur (ou servir avec un serveur local)
3. C'est tout — aucune installation requise !

## 📊 Données Fictives

La BD inclut :
- 3 zones (Zone A Froid, Zone B Standard, Zone C Surgelé)
- 4 types de palettes (EUR 0.96m², ISO 1.00m², DEMI 0.48m², US 1.22m²)
- 15 articles en stock avec saisonnalité configurée
- 12 mois de prévisions de charge
- Alertes et notifications pré-configurées

## 📄 Licence

MIT — Badreddine EK © 2024
