# Guide des Tests E2E — Offline/Online Behavior

## Vue d'ensemble

Les tests E2E couvrent le comportement offline/online, la persistance du cache et les stratégies Workbox. Ils utilisent Vitest + React Testing Library.

## Fichiers de test

### 1. **App.offline.test.jsx**
Teste le comportement de l'app lors des changements de connectivité.

- ✓ Détection online/offline
- ✓ Events `online` et `offline`
- ✓ Persistance auth dans localStorage
- ✓ Restauration état après reconnexion
- ✓ Indicateur offline visible

```bash
npm test -- App.offline.test.jsx
```

### 2. **workbox.strategies.test.js**
Valide les stratégies Workbox : cache-first, network-first, TTL, cleanup.

- ✓ Patterns d'assets (JS/CSS/fonts)
- ✓ Patterns d'images (TTL 7j)
- ✓ Patterns d'API (NetworkFirst, 5s timeout)
- ✓ Patterns HTML (3s timeout)
- ✓ Cleanup automatique des caches
- ✓ Navigate fallback (`/index.html`)
- ✓ Deny patterns (`/api/*`, `/admin/*`)

```bash
npm test -- workbox.strategies.test.js
```

### 3. **api.client.test.js**
Teste le client API avec gestion d'erreurs et headers.

- ✓ Endpoints `signup`, `login`, `chat`
- ✓ Authorization header avec JWT
- ✓ Gestion des erreurs JSON
- ✓ Gestion des erreurs réseau
- ✓ Content-Type headers

```bash
npm test -- api.client.test.js
```

### 4. **App.test.jsx** (mise à jour)
Test unitaire principal de l'app.

- ✓ Rendu du header JarvisEdu
- ✓ Affichage formulaire login

```bash
npm test -- App.test.jsx
```

## Exécution des tests

### Tous les tests
```bash
npm test -- --run
```

### Tests en watch mode (développement)
```bash
npm test
```

### Test spécifique
```bash
npm test -- offline.test
```

### Avec couverture
```bash
npm test -- --coverage
```

## Résultats attendus

```
Test Files  4 passed (4)
      Tests  39 passed (39)
   Duration  ~2s
```

## Comportements testés

### 1. Offline Detection
- ✅ `navigator.onLine` toggle
- ✅ Event listeners `online` / `offline`
- ✅ UI update avec indicateur `📡 Offline`

### 2. Cache Validation
- ✅ Cache-first pour assets (max 60 entries, 30j TTL)
- ✅ Cache-first pour images (max 100 entries, 7j TTL)
- ✅ Network-first pour API (5m fallback TTL)
- ✅ Network-first pour HTML (1d TTL)

### 3. API Fallback
- ✅ Request timeout à 5s
- ✅ Cache utilisé en cas de failure
- ✅ Status codes 0 et 200 cachés

### 4. Auth Persistence
- ✅ Token stocké dans localStorage
- ✅ User data sauvegardé/restauré
- ✅ Logout clear tout

## Debugging

### Voir l'activité du cache
```javascript
// Dans la console du navigateur (après build et run)
window.__jarvis_cacheDebug.getCacheInfo()
```

### Voir l'indicateur de cache en dev
Clic sur 🔍 Cache button (coin bas-gauche) pour ouvrir le panel de debug.

### Logs Vitest
```bash
npm test -- --reporter=verbose
```

## Notes

- Tests isolés avec `beforeEach` / `afterEach` pour éviter état pollué
- Mocking de `navigator.onLine` pour simuler connectivité
- Pas de tests d'intégration backend (mock seulement)
- Tests validant patterns regex et config, pas le SW généré lui-même

## À ajouter (futur)

- [ ] Tests avec des vraies requêtes backend (testcontainers)
- [ ] Tests de synchronisation hors ligne (Background Sync API)
- [ ] Tests de performance du cache (cache hit rate)
- [ ] Tests sur vrais appareils mobiles (Capacitor)
