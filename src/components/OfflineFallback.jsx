import React from 'react';

export default function OfflineFallback() {
  return (
    <div className="offline-fallback">
      <div className="offline-icon">📡</div>
      <h2>Mode hors ligne</h2>
      <p>Vous êtes actuellement en mode hors ligne.</p>
      <p className="small-text">Les données chargées précédemment sont disponibles en cache.</p>
      <div className="status">
        <span className="pulse"></span>
        En attente de connexion...
      </div>
    </div>
  );
}
