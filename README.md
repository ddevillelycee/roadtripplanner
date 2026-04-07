# 🗺️ Road Trip Planner

Éditeur et visionneuse de road trips cartographiques. Créez de belles présentations interactives de vos voyages avec carte, itinéraire routier, photos et points d'intérêt.

![Mode Présentation](https://img.shields.io/badge/mode-présentation-5b9bd5) ![Mode Édition](https://img.shields.io/badge/mode-édition-e8a838)

## ✨ Fonctionnalités

- **Mode Édition** — Ajoutez et modifiez vos étapes via un formulaire complet
- **3 types d'étapes** — Nuitées 🏨, Haltes ☕, Visites 📍 avec codes couleur
- **Itinéraire routier** — Calcul automatique via OSRM (fallback MapTiler)
- **Recherche d'images** — Unsplash intégré + URL directe
- **Points d'intérêt** — Cliquez sur la carte pour ajouter des lieux à visiter
- **Mode Présentation** — Rendu narratif élégant avec panneau latéral animé
- **Export HTML** — Fichier standalone à partager ou héberger
- **Import/Export JSON** — Sauvegardez et rechargez vos voyages

## 🚀 Installation

### Prérequis

- [Node.js](https://nodejs.org/) v18+
- [Git](https://git-scm.com/)
- Un compte [MapTiler](https://www.maptiler.com/) (gratuit)
- Optionnel : un compte [Unsplash Developer](https://unsplash.com/developers)

### Étapes

```bash
# 1. Cloner le repo
git clone https://github.com/VOTRE_USER/road-trip-planner.git
cd road-trip-planner

# 2. Installer les dépendances
npm install

# 3. Configurer les variables d'environnement
cp .env.example .env
# → Éditez .env avec votre clé Unsplash (optionnel)

# 4. Lancer le serveur de dev
npm run dev
```

L'app s'ouvre sur http://localhost:5173

### Build production

```bash
npm run build    # → dossier dist/
npm run preview  # → preview du build
```

## 🌐 Déploiement Vercel

1. Poussez le repo sur GitHub
2. Connectez-vous à [vercel.com](https://vercel.com)
3. **Import** → sélectionnez le repo
4. Ajoutez la variable d'environnement `VITE_UNSPLASH_KEY` dans les settings
5. **Deploy** — Vercel détecte Vite automatiquement

## 📁 Structure du projet

```
road-trip-planner/
├── index.html              # Point d'entrée HTML
├── package.json
├── vite.config.js
├── tailwind.config.js
├── vercel.json             # Config Vercel
├── .env.example            # Variables d'environnement
└── src/
    ├── main.jsx            # Entry React
    ├── App.jsx             # Composant principal
    ├── styles/
    │   └── index.css       # Tailwind + styles globaux
    ├── components/
    │   ├── MapView.jsx     # Carte MapLibre GL
    │   ├── StepCard.jsx    # Carte d'étape (sidebar)
    │   ├── StepEditor.jsx  # Formulaire d'édition
    │   ├── DetailPanel.jsx # Panneau présentation
    │   ├── ImageSearchModal.jsx
    │   ├── Icons.jsx       # Icônes SVG
    │   └── ui.jsx          # Boutons, inputs, selects
    ├── data/
    │   └── demoTrip.js     # Données démo San Remo
    └── utils/
        ├── constants.js    # Couleurs, types, config
        ├── routing.js      # OSRM + MapTiler
        ├── imageSearch.js  # API Unsplash
        └── exportHTML.js   # Générateur HTML standalone
```

## 🔑 Clés API

| Service | Gratuit | Usage |
|---------|---------|-------|
| **MapTiler** | ✅ (100k requêtes/mois) | Fonds de carte |
| **OSRM** | ✅ (serveur public) | Calcul d'itinéraire |
| **Unsplash** | ✅ (50 req/h démo) | Recherche d'images |

## 📋 Roadmap

- [ ] Drag & drop pour réordonner les étapes
- [ ] Upload de photos locales
- [ ] Estimation coût carburant / péages
- [ ] Export PDF
- [ ] Mode multi-voyage
- [ ] PWA (offline)

---

*Construit avec React, Vite, MapLibre GL, Tailwind CSS*
