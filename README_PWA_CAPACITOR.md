# PWA & Capacitor (APK) — Guide rapide

Ce repo contient une configuration minimale pour transformer la web-app en PWA et préparer une build Android via Capacitor.

Étapes locales pour générer un APK (machine avec Android SDK + Java + Android Studio):

1. Installer dépendances (root):

```bash
npm install
```

2. Construire la web app (Vite) :

```bash
npm run build:web
```

3. Initialiser Capacitor (si pas déjà fait) et ajouter Android :

```bash
npx cap init
# (si demandé, renseigne appId/appName ou utilise `capacitor.config.json`)
npx cap add android
```

4. Copier les fichiers web vers le projet native et synchroniser :

```bash
npm run cap:copy
npm run cap:sync
```

5. Ouvrir Android Studio pour construire l'APK :

```bash
npm run cap:open-android
```

6. Dans Android Studio : build → Build Bundle(s) / APK(s) → Build APK(s)

Remarques :
- `capacitor.config.json` est configuré pour utiliser `dist` (sortie Vite). Assure-toi d'avoir construit avant d'ajouter/synchroniser.
- Ici on n'ajoute pas `@capacitor/android` dans le repo pour éviter environnement natif lourd dans cet environnement conteneurisé; utilise les commandes `npx cap add android` sur ta machine locale.
- Pour CI automatisé, tu peux utiliser GitHub Actions avec un runner Android ou GitHub-hosted runners with Java/Android SDK.

Service Worker:
- `public/sw.js` est fourni comme implementation minimale pour mise en cache. Pour production, considère Workbox ou un service worker plus robuste.
