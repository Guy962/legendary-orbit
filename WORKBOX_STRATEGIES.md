# Stratégies Workbox — Documentation

## Vue d'ensemble

La configuration PWA de JarvisEdu utilise plusieurs stratégies de cache via Workbox pour optimiser les performances et l'expérience offline.

## Stratégies implémentées

### 1. **Cache-First (Assets et Images)**

Utilisée pour :
- JavaScript, CSS, fonts (`.js`, `.css`, `.woff`, `.woff2`)
- Images (`png`, `jpg`, `jpeg`, `svg`, `gif`)

**Comportement** :
- Vérifie d'abord le cache local
- Si trouvé et valide, retourne immédiatement
- Sinon, requête réseau et mise en cache pour la prochaine fois

**TTL** :
- Assets : 30 jours
- Images : 7 jours

**Cas d'usage** : Ces ressources changent rarement et il est sûr de servir une version légèrement obsolète.

---

### 2. **Network-First (API & Documents)**

Utilisée pour :
- Appels API backend (`http://localhost:4000/*`)
- Documents HTML (`.html`)

**Comportement** :
- Tente d'abord la requête réseau (plus frais)
- Si la requête échoue ou timeout (5 secondes), utilise le cache
- Ajoute la réponse au cache pour la prochaine tentative

**TTL** :
- API : 5 minutes (fallback court pour fraîcheur)
- Documents : 1 jour

**Cas d'usage** : Les données critiques doivent être à jour. Le cache sert de fallback en cas de déconnexion.

---

### 3. **Cleanup & Expiration**

- **`cleanupOutdatedCaches`** : supprime automatiquement les anciennes versions de caches
- **`maxEntries`** : limite le nombre d'items par cache (ex. 60 pour assets, 50 pour API)
- **`expiration`** : date d'expiration basée sur TTL
- **`skipWaiting`** : active immédiatement les mises à jour de SW
- **`clientsClaim`** : reprend le contrôle des clients existants sans recharge

---

## Fichiers générés

Après `npm run build`:
- `dist/sw.js` — service worker généré par Workbox
- `dist/workbox-*.js` — runtime Workbox
- `dist/manifest.webmanifest` — manifest PWA

---

## Debug en développement

Le composant `CacheDebugPanel` expose les infos cache via :
```javascript
// En console du navigateur
window.__jarvis_cacheDebug.getCacheInfo()
// Retourne objet avec caches et URLs stockées
```

Pour voir l'activité du cache :
1. DevTools → Application → Cache Storage
2. Rafraîchir la page, observer les nouvelles entrées

---

## Comportement offline

### Page d'accueil (navigateFallback)
- Configure `/index.html` comme fallback si URL n'est pas en cache
- Route `/api/*` et `/admin/*` excluées (ne jamais fallback sur ces chemins)

### Chat offline
- Messages envoyés avant la reconnexion sont **pas synchronisés** (MVP minimal)
- Future : implémenter queue de sync en arrière-plan via Background Sync API

### Détection online/offline
- App affiche indicateur `📡 Offline` quand `navigator.onLine === false`
- Détecte changements réseau via `online` et `offline` events

---

## Recommandations production

1. **HTTPS obligatoire** : les Service Workers ne fonctionnent qu'en HTTPS (sauf localhost)
2. **Versioning** : change `appId` ou ajoute hash de build pour forcer mise à jour
3. **Monitoring** : setup Sentry ou autre pour capturer erreurs SW
4. **Progressive Enhancement** : page degradée doit rester lisible en offline
5. **Cache Strategies** : revoir TTL selon patterns réels d'usage

---

## Commandes utiles

```bash
# Build avec génération du SW
npm run build:web

# Tester localement (ouvre http://localhost:5173)
npm run pwa:serve

# Inspecter le SW généré
cat dist/sw.js

# Sync avec Capacitor
npm run cap:sync
```

---

## Ressources

- [Workbox Strategies](https://developers.google.com/web/tools/workbox/modules/workbox-strategies)
- [vite-plugin-pwa](https://vite-plugin-pwa.netlify.app/)
- [Web App Manifest](https://www.w3.org/TR/appmanifest/)
