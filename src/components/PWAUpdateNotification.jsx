import React, { useEffect, useState } from 'react';

/**
 * PWA Update Toast — notifie l'utilisateur quand une nouvelle version est disponible
 */
export default function PWAUpdateNotification({ updateSW }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    // Listen for SW update prompt (exposed by vite-plugin-pwa)
    if (typeof window !== 'undefined' && window.__jarvis_updateSW) {
      // Virtual pwa-register exposes the update function
      // We can listen to install/activate events via Service Worker API
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          setShow(true);
        });
      }
    }
  }, [updateSW]);

  if (!show) return null;

  return (
    <div className="pwa-notification">
      <div className="pwa-content">
        <span>✨ Une nouvelle version de JarvisEdu est disponible</span>
        <div className="pwa-actions">
          <button
            className="btn primary-small"
            onClick={() => {
              if (window.__jarvis_updateSW) {
                window.__jarvis_updateSW();
              }
              setShow(false);
              window.location.reload();
            }}
          >
            Recharger
          </button>
          <button
            className="btn link-small"
            onClick={() => setShow(false)}
          >
            Plus tard
          </button>
        </div>
      </div>
    </div>
  );
}
