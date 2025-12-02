import React, { useEffect, useState } from 'react';

/**
 * Cache Management Utility — expone des infos sur l'état du cache
 * Utile pour debug / monitoring en dev
 */
export async function getCacheInfo() {
  if (!('caches' in window)) return null;
  const cacheNames = await caches.keys();
  const info = {};
  for (const name of cacheNames) {
    const cache = await caches.open(name);
    const keys = await cache.keys();
    info[name] = keys.map(req => req.url);
  }
  return info;
}

/**
 * Hook pour exposer les infos cache
 */
export function useCacheDebug() {
  const [cacheInfo, setCacheInfo] = useState({});

  useEffect(() => {
    const updateCache = async () => {
      const info = await getCacheInfo();
      if (info) setCacheInfo(info);
    };
    updateCache();
    const timer = setInterval(updateCache, 5000);
    return () => clearInterval(timer);
  }, []);

  // Exposer sur window pour debug en dev
  useEffect(() => {
    window.__jarvis_cacheDebug = { getCacheInfo, cacheInfo };
  }, [cacheInfo]);

  return cacheInfo;
}

/**
 * Composant DevTools cache (à ajouter en dev seulement)
 */
export function CacheDebugPanel() {
  const cacheInfo = useCacheDebug();
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <div className="cache-debug-button" onClick={() => setOpen(true)}>
        🔍 Cache
      </div>
    );
  }

  return (
    <div className="cache-debug-panel">
      <button className="close-btn" onClick={() => setOpen(false)}>✕</button>
      <h4>Cache Debug</h4>
      {Object.entries(cacheInfo).map(([name, urls]) => (
        <div key={name} className="cache-section">
          <strong>{name}</strong>
          <ul>
            {urls.slice(0, 5).map((url, i) => (
              <li key={i} className="cache-url" title={url}>
                {url.split('/').pop() || url}
              </li>
            ))}
            {urls.length > 5 && <li className="cache-more">+{urls.length - 5} more</li>}
          </ul>
        </div>
      ))}
    </div>
  );
}
