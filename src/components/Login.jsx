import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

export default function Login() {
  const { login, signup } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState('login');
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      const res = mode === 'login' ? await login({ email, password }) : await signup({ email, password });
      if (!res.ok) setError(res.error || 'Erreur');
    } catch (e) {
      setError(e.message || 'Erreur');
    }
  };

  return (
    <div className="card login-card">
      <h2>{mode === 'login' ? 'Se connecter' : 'Créer un compte'}</h2>
      <form onSubmit={submit}>
        <label>
          Email
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
        </label>
        <label>
          Mot de passe
          <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required />
        </label>
        {error && <div className="error">{error}</div>}
        <div className="actions">
          <button type="submit" className="btn primary">{mode === 'login' ? 'Connexion' : 'S’inscrire'}</button>
          <button type="button" className="btn link" onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}>
            {mode === 'login' ? "Créer un compte" : 'Retour'}
          </button>
        </div>
      </form>
    </div>
  );
}
