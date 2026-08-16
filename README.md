# 📱 GVS+ — Formation & Informatique

**Application mobile PWA (Progressive Web App) complète** pour la gestion de formations, cours, annonces et inscriptions.

## 🚀 Fonctionnalités

✅ Installation sur écran d'accueil (PWA)
✅ Support mode offline
✅ Thème clair/sombre
✅ Responsive design
✅ Authentification utilisateur
✅ Annonces et formations
✅ Supports de cours
✅ Panel administrateur

## 📱 Installation mobile

### iPhone/iPad (Safari)
1. Partage → Sur l'écran d'accueil

### Android (Chrome)
1. Menu (⋮) → Installer l'application

## 🔐 Admin

Mot de passe: `GVS+2026` (à changer)

## 📝 Pour le développeur

### Structure
```
index.html          - Interface
app.js              - Logique métier
styles.css          - Styles PWA
service-worker.js   - Support offline
manifest.json       - Configuration PWA
```

### API à implémenter

**Authentification**
```
POST /api/login
POST /api/signup
```

**Données**
```
GET  /api/formations
GET  /api/announcements
GET  /api/courses
GET  /api/stats
```

**Admin**
```
POST /api/admin/login
POST /api/admin/formations
POST /api/admin/announcements
POST /api/admin/courses
```

## 🧪 Tests

1. DevTools → Lighthouse (vérifier score PWA)
2. Network tab → Offline mode
3. Application → Service Workers

## 🌐 Déploiement

**Local:**
```bash
python -m http.server 8000
```

**Production (Vercel):**
```bash
npm install -g vercel
vercel
```

## 📞 Support

+229 01 90 59 93 29
+229 01 60 24 32 48

---

**GVS+ © 2026 - Formation & Informatique**