import './App.css';
import React, { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './components/Login';
import Chat from './components/Chat';
import PWAUpdateNotification from './components/PWAUpdateNotification';

function AppInner() {
  const { user } = useAuth();
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (
    <div className="App-root">
      <header className="App-top">
        <h1>JarvisEdu — Prototype</h1>
        <div className="tag">MVP: Chat éducatif</div>
        {!isOnline && <div className="offline-indicator">📡 Offline</div>}
      </header>
      <main className="App-main">
        {!user ? <Login /> : <Chat />}
      </main>
      <PWAUpdateNotification />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  );
}
