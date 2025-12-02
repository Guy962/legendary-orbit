import './App.css';
import React from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './components/Login';
import Chat from './components/Chat';

function AppInner() {
  const { user } = useAuth();
  return (
    <div className="App-root">
      <header className="App-top">
        <h1>JarvisEdu — Prototype</h1>
        <div className="tag">MVP: Chat éducatif</div>
      </header>
      <main className="App-main">
        {!user ? <Login /> : <Chat />}
      </main>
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
